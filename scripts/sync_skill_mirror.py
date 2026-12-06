#!/usr/bin/env python3
"""Mirror pack skill files into a web-safe path.

Static hosts commonly ignore dot-directories (`.agents/`), so a link to
`agent-pack/.agents/skills/.../SKILL.md` can 404 even though the file exists
in the repository. This mirrors each skill into `agent-pack/skills/<name>/`
so the site can link to a path that is guaranteed to be served.

The mirror is generated, not edited: `scripts/check_all.sh` fails if it drifts.
"""
from __future__ import annotations

import filecmp
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "agent-pack"
SOURCE = PACK / ".agents" / "skills"
MIRROR = PACK / "skills"

HEADER = """> Generated mirror. The canonical file is `agent-pack/.agents/skills/{name}/{rel}`.
> This copy exists because static hosts often skip dot-directories.
> Do not edit here: run `python3 scripts/sync_skill_mirror.py`.

"""


def files_of(directory: Path) -> list:
    return sorted(p for p in directory.rglob("*") if p.is_file())


def build() -> int:
    if not SOURCE.is_dir():
        print(f"error: {SOURCE} not found", file=sys.stderr)
        return 2
    if MIRROR.exists():
        shutil.rmtree(MIRROR)
    count = 0
    for skill_dir in sorted(SOURCE.iterdir()):
        if not skill_dir.is_dir():
            continue
        for path in files_of(skill_dir):
            rel = path.relative_to(skill_dir)
            target = MIRROR / skill_dir.name / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            if path.suffix == ".md":
                text = path.read_text(encoding="utf-8")
                target.write_text(HEADER.format(name=skill_dir.name, rel=rel.as_posix()) + text, encoding="utf-8")
            else:
                target.write_bytes(path.read_bytes())
            count += 1
    print(f"Mirrored {count} skill file(s) into agent-pack/skills/")
    return 0


def check() -> int:
    """Compare the mirror with the source, ignoring the added header."""
    if not MIRROR.is_dir():
        print("skill mirror is missing (run: python3 scripts/sync_skill_mirror.py)")
        return 1
    problems = []
    for skill_dir in sorted(SOURCE.iterdir()):
        if not skill_dir.is_dir():
            continue
        for path in files_of(skill_dir):
            rel = path.relative_to(skill_dir)
            mirrored = MIRROR / skill_dir.name / rel
            if not mirrored.is_file():
                problems.append(f"missing: skills/{skill_dir.name}/{rel.as_posix()}")
                continue
            if path.suffix == ".md":
                expected = HEADER.format(name=skill_dir.name, rel=rel.as_posix()) + path.read_text(encoding="utf-8")
                if mirrored.read_text(encoding="utf-8") != expected:
                    problems.append(f"stale: skills/{skill_dir.name}/{rel.as_posix()}")
            elif not filecmp.cmp(path, mirrored, shallow=False):
                problems.append(f"differs: skills/{skill_dir.name}/{rel.as_posix()}")
    if problems:
        print("skill mirror is out of sync:")
        for problem in problems:
            print(f"  {problem}")
        print("\nFix with: python3 scripts/sync_skill_mirror.py")
        return 1
    print("skill mirror matches .agents/skills/")
    return 0


if __name__ == "__main__":
    if "--check" in sys.argv:
        sys.exit(check())
    sys.exit(build())
