#!/usr/bin/env python3
"""Verify that agent-pack.zip is byte-identical to the agent-pack/ folder.

The zip is the downloadable artifact; if it drifts from the source folder,
visitors get stale or wrong content. Runs in CI via scripts/check_all.sh.
"""
from pathlib import Path
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "agent-pack"
ZIP = ROOT / "agent-pack.zip"  # local build artifact; not committed (see RELEASE.md)

EXCLUDE_PARTS = {"__pycache__", ".DS_Store"}


def folder_files() -> dict:
    out = {}
    for path in sorted(PACK.rglob("*")):
        if not path.is_file() or any(part in EXCLUDE_PARTS for part in path.parts):
            continue
        out[path.relative_to(PACK).as_posix()] = path.read_bytes()
    return out


def main() -> int:
    if not ZIP.is_file():
        # The zip is a local build artifact, not a committed file: binary
        # artifacts cannot be reviewed in a diff and drift silently. Absence
        # is fine; a present-but-stale zip is not.
        print("agent-pack.zip not present (local artifact; build_agent_pack.py creates it)")
        return 0

    folder = folder_files()
    with ZipFile(ZIP) as archive:
        zipped = {n: archive.read(n) for n in archive.namelist() if not n.endswith("/")}

    errors = []
    only_zip = sorted(set(zipped) - set(folder))
    only_disk = sorted(set(folder) - set(zipped))
    differing = sorted(k for k in set(zipped) & set(folder) if zipped[k] != folder[k])

    if only_zip:
        errors.append(f"in zip but not in folder: {', '.join(only_zip[:5])}")
    if only_disk:
        errors.append(f"in folder but not in zip: {', '.join(only_disk[:5])}")
    if differing:
        errors.append(f"content differs: {', '.join(differing[:5])}")

    # Root-ready: no single top-level directory wrapping the pack.
    wrapped = [n for n in zipped if "/" not in n]
    if not wrapped:
        errors.append("zip has no root-level files; it must unpack directly into a workspace")

    if errors:
        print("agent-pack.zip is NOT in sync with agent-pack/:")
        for err in errors:
            print(f"- {err}")
        print("\nRebuild with: python3 scripts/build_agent_pack.py")
        return 1

    print(f"agent-pack.zip matches agent-pack/ ({len(folder)} files, root-ready)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
