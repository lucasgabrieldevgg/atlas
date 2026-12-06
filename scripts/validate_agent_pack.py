#!/usr/bin/env python3
"""Dependency-free structural validation for the ATLAS agent pack."""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "agent-pack"
errors: list[str] = []

required = [
    "AGENTS.md",
    "README.md",
    ".agents/skills/atlas-consult/SKILL.md",
    "bin/atlas.py",
    "bin/atlas-mcp.py",
    "index/knowledge-index.json",
    "catalog/skills.json",
    "knowledge/index.md",
    "knowledge/agent-systems/local-runtime.md",
    "protocols/task-lifecycle.md",
    "protocols/research-routing.md",
    "protocols/skill-discovery.md",
    "protocols/context-management.md",
    "protocols/security-and-consent.md",
    "protocols/verification-and-evals.md",
    "sources/registry.md",
    "evals/manager-cases.json",
]
for rel in required:
    if not (PACK / rel).is_file():
        errors.append(f"Missing required pack file: {rel}")

# Local runtime: both bin/ scripts must compile, and the generated index must
# be valid JSON whose entries resolve to real files.
for rel in ("bin/atlas.py", "bin/atlas-mcp.py"):
    path = PACK / rel
    if path.is_file():
        try:
            compile(path.read_text(encoding="utf-8"), str(path), "exec")
        except SyntaxError as exc:
            errors.append(f"Syntax error in {rel}: {exc}")

index_path = PACK / "index" / "knowledge-index.json"
if index_path.exists():
    try:
        index = json.loads(index_path.read_text(encoding="utf-8"))
        entries = index.get("entries", [])
        if not entries:
            errors.append("knowledge-index.json: no entries")
        ids = [e.get("id") for e in entries]
        if len(ids) != len(set(ids)):
            errors.append("knowledge-index.json: duplicate entry ids")
        for entry in entries:
            rel = entry.get("path", "")
            if not rel or rel.startswith("/") or not (PACK / rel).is_file():
                errors.append(f"knowledge-index.json: entry path does not resolve: {rel!r}")
        for skill in index.get("skills", []):
            for key in ("id", "name", "source_url", "license"):
                if not skill.get(key):
                    errors.append(f"knowledge-index.json: catalog skill missing {key}: {skill.get('id', '?')}")
        for source in index.get("sources", []):
            if not source.get("id") or not source.get("url", "").startswith("http"):
                errors.append(f"knowledge-index.json: source missing id/url: {source.get('id', '?')}")
    except json.JSONDecodeError as exc:
        errors.append(f"knowledge-index.json is not valid JSON: {exc}")
else:
    errors.append("Missing generated index: index/knowledge-index.json (run scripts/build_knowledge_index.py)")

catalog_path = PACK / "catalog" / "skills.json"
if catalog_path.exists():
    try:
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        for skill in catalog.get("skills", []):
            for key in ("id", "name", "source_url", "license", "risk", "install_hint"):
                if not skill.get(key):
                    errors.append(f"catalog/skills.json: skill missing {key}: {skill.get('id', '?')}")
    except json.JSONDecodeError as exc:
        errors.append(f"catalog/skills.json is not valid JSON: {exc}")

skill = PACK / ".agents/skills/atlas-consult/SKILL.md"
if skill.exists():
    text = skill.read_text(encoding="utf-8")
    match = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    if not match:
        errors.append("atlas-consult/SKILL.md: missing YAML frontmatter")
    else:
        front = match.group(1)
        name = re.search(r"(?m)^name:\s*([a-z0-9-]+)\s*$", front)
        desc = re.search(r"(?m)^description:\s*(.+(?:\n  .+)*)", front)
        if not name or name.group(1) != "atlas-consult":
            errors.append("Skill name must be atlas-consult and match its directory")
        if not desc or not desc.group(1).strip():
            errors.append("Skill description is missing")
        elif len(desc.group(1).replace("\n  ", " ")) > 1024:
            errors.append("Skill description exceeds 1024 characters")
    for rel in re.findall(r"`((?:\.\.?/)[^`]+\.md)`", text):
        target = (skill.parent / rel).resolve()
        if not target.is_file():
            errors.append(f"Broken skill reference: {rel}")

cases = PACK / "evals/manager-cases.json"
if cases.exists():
    try:
        data = json.loads(cases.read_text(encoding="utf-8"))
        ids = [case["id"] for case in data["cases"]]
        if len(ids) != len(set(ids)):
            errors.append("Evaluation case IDs must be unique")
        for case in data["cases"]:
            if not case.get("prompt") or not case.get("expected"):
                errors.append(f"Evaluation case incomplete: {case.get('id', 'unknown')}")
    except (json.JSONDecodeError, KeyError, TypeError) as exc:
        errors.append(f"Invalid evaluation JSON: {exc}")

# Check explicit relative Markdown links; ignore anchor-only links and external URLs.
for path in PACK.rglob("*.md"):
    source = path.read_text(encoding="utf-8")
    for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)", source):
        target = target.split("#", 1)[0].strip()
        if not target or target.startswith(("http://", "https://", "mailto:")):
            continue
        if not (path.parent / target).resolve().exists():
            errors.append(f"Broken Markdown link in {path.relative_to(PACK)}: {target}")

if errors:
    print("ATLAS pack validation FAILED:")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(f"ATLAS pack validation passed: {len(required)} required files, local runtime (CLI + MCP + index + catalog), skill metadata, eval JSON, and local Markdown links.")
