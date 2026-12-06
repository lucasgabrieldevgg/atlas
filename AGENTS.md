# ATLAS Website — Repository Instructions

These instructions are for agents changing this website/repository. They are distinct from the portable guidance offered to visitors in `agent-pack/AGENTS.md`.

## Project

- Static, English-language ATLAS knowledge/skills library and agent-orientation site.
- `index.html` is the primary page and is self-contained: it carries its own inline styles and scripts. Keep it that way unless a measured reason justifies splitting it.
- `agent-pack/` is the portable Markdown source of truth for the downloadable agent orientation package. **The pack is normative; the site summarizes and links to it.**
- `index.html` is **generated** by `scripts/build_site.py` from `site/index.template.html` + the pack catalog + the search index. Never hand-edit `index.html`: edit the template and rebuild.
- `agent-pack/version.json` is the single source of truth for the pack version and knowledge snapshot date.
- `legacy/` holds the earlier PT-BR Códex catalog. Nothing links to it; it exists for provenance only.

## Layout

```
index.html                  the site (inline CSS + JS)
agent-pack/                 normative portable pack
  version.json              version + snapshot (single source)
  bin/atlas.py              read-only stdio CLI
  bin/atlas-mcp.py          read-only stdio MCP server
  catalog/skills.json       the catalog; drives the site
  knowledge/ protocols/     guidance
agent-pack.zip              distributable build of agent-pack/
scripts/validate_agent_pack.py    pack structure + links
scripts/build_knowledge_index.py  regenerate index/knowledge-index.json
scripts/build_agent_pack.py       rebuild index + zip
scripts/verify_zip_fidelity.py    zip must equal the folder
scripts/test_runtime.py           runtime security + CLI contract tests
scripts/check_site.py             site a11y, contrast, links, catalog sync
scripts/build_site.py             index.html <- template + pack data
scripts/sync_skill_mirror.py      .agents/skills -> agent-pack/skills (web-safe)
scripts/run_evals.py              eval fixture: list / init / grade / summary
scripts/check_all.sh              run every check, in order
```

## Working rules

- Keep claims evidence-based. Do not state that ATLAS eliminates hallucinations, guarantees safety, or improves accuracy by a percentage without an evaluation supporting that exact claim.
- Preserve attribution and verified licenses; unknown license means do not redistribute the source. Entries marked `NOT VERIFIED` must stay visibly flagged on the site.
- Keep the first-use experience focused. No fake metrics, fake "peer-reviewed" claims, or decorative demo interactions presented as product capability.
- Motion must have purpose, use reduced-motion alternatives, and avoid hiding essential content. Content must never depend on an optional browser API to become visible.
- The catalog renders without JavaScript. If you touch the registry section, keep the static cards working.
- Accessibility is a checked property, not an intention: `scripts/check_site.py` enforces landmarks, labels, heading order, focus styles, contrast and table captions.

## Before reporting done

Run the full suite and paste the result:

```bash
python3 scripts/build_agent_pack.py   # after any pack edit
bash scripts/check_all.sh             # must end with "All checks passed"
```

If you changed `catalog/skills.json` or the template, run `python3 scripts/build_site.py`.
If you bumped `agent-pack/version.json`, follow `RELEASE.md`: several prose
mentions and `evals/manager-cases.json` carry the version by hand.

Do not claim a check was run unless it was. `scripts/check_site.py` is static analysis only — it does not render a browser, run a screen reader, or fetch external links. Say so when reporting.
