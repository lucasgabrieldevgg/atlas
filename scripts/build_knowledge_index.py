#!/usr/bin/env python3
"""Generate agent-pack/index/knowledge-index.json from the pack's Markdown sources.

The generated index is what bin/atlas.py searches. If the index is missing,
bin/atlas.py falls back to scanning the Markdown files directly, so a fresh
extraction of the zip still works.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "agent-pack"
OUT = PACK / "index" / "knowledge-index.json"

VERSION_FILE = PACK / "version.json"


def _version_metadata() -> tuple:
    """Version and snapshot come from agent-pack/version.json — one source of truth."""
    try:
        data = json.loads(VERSION_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        print(f"error: cannot read {VERSION_FILE.relative_to(ROOT)}", file=sys.stderr)
        raise SystemExit(2)
    return data.get("pack", "atlas-agent-pack"), data["version"], data["snapshot"]


PACK_NAME, VERSION, SNAPSHOT = _version_metadata()
WORD_RE = re.compile(r"[a-z0-9]+")
URL_RE = re.compile(r"https?://[^\s)\]`]+")


def area_of(rel: str) -> str:
    if rel.startswith("protocols/"):
        return "protocol"
    if rel.startswith("knowledge/"):
        parts = rel.split("/")
        return "knowledge/" + parts[1] if len(parts) > 2 else "knowledge"
    if rel.startswith(".agents/"):
        return "skill"
    if rel.startswith("sources/"):
        return "sources"
    return "orientation"


def md_title(text: str) -> str:
    for raw in text.splitlines():
        if raw.startswith("# "):
            return raw[2:].strip()
    return ""


def md_headings(text: str) -> list:
    heads = []
    for raw in text.splitlines():
        if raw.startswith("### "):
            heads.append(raw[4:].strip())
        elif raw.startswith("## "):
            heads.append(raw[3:].strip())
    return heads


def md_summary(text: str, limit: int = 320) -> str:
    skip = ("#", ">", "|", "-", "*", "```")
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith(skip):
            continue
        clean = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)
        clean = re.sub(r"[*_`]", "", clean)
        if len(clean) > 40:
            return clean[:limit].rstrip() + ("..." if len(clean) > limit else "")
    return ""


def md_license(text: str) -> str:
    m = re.match(r"^---\s*\n(.*?)\n---", text, re.S)
    if m:
        lm = re.search(r"(?m)^license:\s*(.+)$", m.group(1))
        if lm:
            return lm.group(1).strip()
    return "CC BY 4.0 (ATLAS original)"


def entry_from_file(path: Path) -> dict:
    rel = path.relative_to(PACK).as_posix()
    text = path.read_text(encoding="utf-8", errors="replace")
    headings = md_headings(text)
    kw = WORD_RE.findall((md_title(text) + " " + " ".join(headings) + " " + path.stem.replace("-", " ").replace("_", " ")).lower())
    kw = [k for k in dict.fromkeys(kw) if len(k) > 3]
    return {
        "id": rel[:-3] if rel.endswith(".md") else rel,
        "title": md_title(text) or rel,
        "area": area_of(rel),
        "path": rel,
        "summary": md_summary(text),
        "keywords": kw,
        "headings": headings[:8],
        "sources": [u.rstrip(".,;)") for u in URL_RE.findall(text)][:8],
        "license": md_license(text),
        "reviewed": SNAPSHOT,
    }


def registry_sources() -> list:
    reg = PACK / "sources" / "registry.md"
    out = []
    if not reg.is_file():
        return out
    for line in reg.read_text(encoding="utf-8").splitlines():
        if not line.startswith("| S"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 5:
            continue
        link = re.search(r"\((https?://[^)]+)\)", cells[1])
        out.append({
            "id": cells[0],
            "title": re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cells[1]),
            "url": link.group(1) if link else "",
            "type": cells[2],
            "accessed": cells[3],
            "notes": cells[4],
        })
    return out


def main() -> int:
    # `skills/` is a generated web-safe mirror of `.agents/skills/`, kept only
    # because static hosts skip dot-directories. Indexing both would duplicate
    # every skill entry.
    def indexed(path: Path) -> bool:
        rel_parts = path.relative_to(PACK).parts
        return not (rel_parts and rel_parts[0] == "skills")

    entries = [entry_from_file(p) for p in sorted(PACK.rglob("*.md")) if indexed(p)]
    catalog = PACK / "catalog" / "skills.json"
    skills = []
    if catalog.is_file():
        skills = json.loads(catalog.read_text(encoding="utf-8")).get("skills", [])
    index = {
        "pack": PACK_NAME,
        "version": VERSION,
        "generated": SNAPSHOT,
        "note": "Generated index. Read-only. Knowledge snapshot; verify volatile facts against the listed sources.",
        "entries": entries,
        "skills": skills,
        "sources": registry_sources(),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(index, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Built {OUT.relative_to(ROOT)}: {len(entries)} entries, {len(skills)} catalog skills, {len(index['sources'])} sources.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
