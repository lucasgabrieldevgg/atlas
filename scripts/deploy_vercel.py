#!/usr/bin/env python3
"""Deploy the built ATLAS site to Vercel production over the REST API.

Used by `.github/workflows/deploy-site.yml` on every push to `main`. The site
is static (no build step): this script only runs `scripts/build_agent_pack.py`
first (for `agent-pack.zip`), walks the files not excluded by `.vercelignore`,
and creates a production deployment in the Vercel project named by
`VERCEL_PROJECT_ID`.

Environment:
  VERCEL_TOKEN        Vercel access token (required)
  VERCEL_ORG_ID       Vercel team/org id (optional for personal scope)
  VERCEL_PROJECT_ID   Vercel project id (required)
  VERCEL_PROJECT_NAME project name for the deployment URL (default: atlas)
"""

from __future__ import annotations

import base64
import fnmatch
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = "https://api.vercel.com"
ALWAYS_IGNORED_DIRS = {".git", ".github", ".vercel", "node_modules", "__pycache__"}


def ignore_rules() -> list[str]:
    path = ROOT / ".vercelignore"
    if not path.is_file():
        return []
    rules = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            rules.append(line)
    return rules


def ignored(rel: str, is_dir: bool, rules: list[str]) -> bool:
    name = rel.rsplit("/", 1)[-1]
    if is_dir and name in ALWAYS_IGNORED_DIRS:
        return True
    for rule in rules:
        if rule.endswith("/"):
            if name == rule[:-1]:
                return True
            if rel == rule[:-1] or rel.startswith(rule):
                return True
        elif rule.startswith("*."):
            if fnmatch.fnmatch(name, rule):
                return True
        elif "/" in rule:
            if rel == rule or rel.startswith(rule.rstrip("/") + "/"):
                return True
        elif fnmatch.fnmatch(name, rule):
            return True
    return False


def collect_files() -> list:
    rules = ignore_rules()
    files = []
    for base, dirs, names in os.walk(str(ROOT)):
        base_path = Path(base)
        dirs[:] = sorted(
            d for d in dirs if not ignored((base_path / d).relative_to(ROOT).as_posix(), True, rules)
        )
        for name in sorted(names):
            path = base_path / name
            rel = path.relative_to(ROOT).as_posix()
            if ignored(rel, False, rules):
                continue
            files.append((rel, path.read_bytes()))
    return files


def request(url: str, token: str, payload: dict = None, method: str = "GET") -> dict:
    headers = {
        "Authorization": "Bearer " + token,
        "Accept": "application/json",
        "User-Agent": "atlas-deploy",
    }
    body = None
    if payload is not None:
        body = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=180) as response:
            raw = response.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:1000]
        raise SystemExit("error: %s %s -> HTTP %s\n%s" % (method, url, exc.code, detail))


def main() -> int:
    token = os.environ.get("VERCEL_TOKEN", "").strip()
    team = os.environ.get("VERCEL_ORG_ID", "").strip()
    project_id = os.environ.get("VERCEL_PROJECT_ID", "").strip()
    project_name = os.environ.get("VERCEL_PROJECT_NAME", "atlas").strip() or "atlas"
    if not token:
        raise SystemExit("error: VERCEL_TOKEN is not set")
    if not project_id:
        raise SystemExit("error: VERCEL_PROJECT_ID is not set")
    if not (ROOT / "agent-pack.zip").is_file():
        raise SystemExit("error: agent-pack.zip is missing; run python3 scripts/build_agent_pack.py first")

    files = collect_files()
    total = sum(len(data) for _, data in files)
    print("deploying %d files (%d bytes) to Vercel project %s" % (len(files), total, project_id))

    payload = {
        "name": project_name,
        "project": project_id,
        "target": "production",
        "projectSettings": {
            "framework": None,
            "buildCommand": None,
            "installCommand": None,
            "outputDirectory": None,
        },
        "files": [
            {"file": rel, "encoding": "base64", "data": base64.b64encode(data).decode("ascii")}
            for rel, data in files
        ],
    }
    query = "?skipAutoDetectionConfirmation=1"
    if team:
        query = "?teamId=" + team + "&skipAutoDetectionConfirmation=1"
    created = request(API + "/v13/deployments" + query, token, payload=payload, method="POST")
    deployment_id = created.get("id", "")
    if not deployment_id:
        raise SystemExit("error: Vercel did not return a deployment id: %s" % json.dumps(created)[:400])
    print("deployment %s: %s" % (deployment_id, created.get("url")))

    poll = API + "/v13/deployments/" + deployment_id + (("?teamId=" + team) if team else "")
    current = created
    for _ in range(60):
        state = current.get("readyState") or current.get("status")
        if state == "READY":
            aliases = current.get("alias") or []
            print("ready: https://%s" % current.get("url"))
            for alias in aliases:
                print("alias: https://%s" % alias)
            return 0
        if state in ("ERROR", "CANCELED"):
            print("deployment failed (%s): %s" % (state, current.get("errorMessage")))
            return 1
        time.sleep(4)
        current = request(poll, token)
    raise SystemExit("error: deployment did not become READY in time (last state: %s)" % current.get("readyState"))


if __name__ == "__main__":
    sys.exit(main())
