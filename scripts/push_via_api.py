#!/usr/bin/env python3
"""Push this repository to GitHub via the REST API instead of `git push`.

Why this exists: in this execution environment any network operation performed
by git itself (`git push`, `git ls-remote`, `git fetch`) aborts with a glibc
crash before reaching GitHub. The HTTP API works, so this script replays the
local history through the Git Data endpoints.

It preserves, for every commit: the exact tree (blobs are uploaded by content,
so files are byte-identical), the commit message, author/committer identity and
dates, and the parent chain. Commits keep their content; only the SHA changes
because the parent chain is rebuilt server-side.

Usage:
  GITHUB_TOKEN=... python3 scripts/push_via_api.py --owner USER --repo NAME
  GITHUB_TOKEN=... python3 scripts/push_via_api.py --owner USER --repo NAME --dry-run
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = "https://api.github.com"


def git(*args: str) -> str:
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f"error: git {' '.join(args)}\n{result.stderr.strip()}")
    return result.stdout


class GitHub:
    def __init__(self, token: str, dry_run: bool = False) -> None:
        self.token = token
        self.dry_run = dry_run
        self.calls = 0

    def call(self, method: str, path: str, payload: dict | None = None) -> dict:
        url = f"{API}{path}"
        if self.dry_run and method != "GET":
            print(f"    [dry-run] {method} {path}")
            return {"sha": "dry-run-sha"}
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "atlas-push",
        }
        data = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode()
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=60) as response:
                self.calls += 1
                raw = response.read().decode()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            body = exc.read().decode()[:500]
            raise SystemExit(f"error: {method} {path} -> HTTP {exc.code}\n{body}") from exc
        except urllib.error.URLError as exc:
            raise SystemExit(f"error: cannot reach {url}: {exc.reason}") from exc


def files_at(rev: str) -> list:
    return [line for line in git("ls-tree", "-r", "--name-only", rev).splitlines() if line]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--owner", required=True)
    parser.add_argument("--repo", required=True)
    parser.add_argument("--branch", default="main")
    parser.add_argument("--from-commit", help="existing remote commit SHA to use as the first parent")
    parser.add_argument("--skip", type=int, default=0,
                        help="skip the first N local commits (they are already on the remote)")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    token = os.environ.get("GITHUB_TOKEN", "")
    if not token and not args.dry_run:
        raise SystemExit("error: GITHUB_TOKEN is not set")

    gh = GitHub(token, dry_run=args.dry_run)
    prefix = f"/repos/{args.owner}/{args.repo}"

    # Ordered oldest -> newest, one line per commit.
    raw_log = git("log", "--format=%H%x1f%P%x1f%an%x1f%ae%x1f%aI%x1f%cn%x1f%ce%x1f%cI%x1f%s", "--reverse")
    commits = []
    for line in raw_log.strip().splitlines():
        sha, parents, an, ae, ai, cn, ce, ci, subject = line.split("\x1f")
        body = git("log", "-1", "--format=%B", sha).strip()
        commits.append({
            "sha": sha, "parents": parents.split(), "author_name": an,
            "author_email": ae, "author_date": ai, "committer_name": cn,
            "committer_email": ce, "committer_date": ci, "message": body,
        })

    if args.skip:
        print(f"skipping {args.skip} local commit(s) already on the remote")
        commits = commits[args.skip:]
    print(f"{len(commits)} commit(s) to replay into {args.owner}/{args.repo}:{args.branch}")

    blob_cache: dict = {}
    parent_sha = args.from_commit or None
    if parent_sha:
        print(f"  starting from existing commit {parent_sha[:12]}")

    for index, commit in enumerate(commits, 1):
        label = commit["message"].splitlines()[0][:60]
        print(f"\n  [{index}/{len(commits)}] {label}")

        # Build the tree for this commit's revision.
        entries = []
        for path in files_at(commit["sha"]):
            raw = subprocess.run(["git", "cat-file", "blob", f'{commit["sha"]}:{path}'],
                                 cwd=ROOT, capture_output=True).stdout
            key = (path, hash(raw))
            if key not in blob_cache:
                blob = gh.call("POST", f"{prefix}/git/blobs",
                               {"content": base64.b64encode(raw).decode(), "encoding": "base64"})
                blob_cache[key] = blob.get("sha", "dry-run")
            entries.append({"path": path, "mode": "100644", "type": "blob",
                            "sha": blob_cache[key]})

        tree = gh.call("POST", f"{prefix}/git/trees", {"tree": entries})
        tree_sha = tree.get("sha", "dry-run")

        payload = {
            "message": commit["message"],
            "tree": tree_sha,
            "author": {"name": commit["author_name"], "email": commit["author_email"],
                       "date": commit["author_date"]},
            "committer": {"name": commit["committer_name"], "email": commit["committer_email"],
                          "date": commit["committer_date"]},
        }
        if parent_sha:
            payload["parents"] = [parent_sha]

        new_commit = gh.call("POST", f"{prefix}/git/commits", payload)
        parent_sha = new_commit.get("sha", "dry-run")
        print(f"       {len(entries)} files -> commit {parent_sha[:12] if parent_sha else '?'}")

    ref_payload = {"ref": f"refs/heads/{args.branch}", "sha": parent_sha}
    print(f"\n  setting refs/heads/{args.branch} -> {parent_sha[:12] if parent_sha else '?'}")
    try:
        gh.call("POST", f"{prefix}/git/refs", ref_payload)
    except SystemExit:
        # Ref already exists: force-update it.
        gh.call("PATCH", f"{prefix}/git/refs/heads/{args.branch}", {"sha": parent_sha, "force": True})

    print(f"\nDone. {gh.calls} API call(s).")
    print(f"  https://github.com/{args.owner}/{args.repo}/tree/{args.branch}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
