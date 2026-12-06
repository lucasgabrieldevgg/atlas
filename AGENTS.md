# ATLAS Website — Repository Instructions

These instructions are for agents changing this website/repository. They are distinct from the portable guidance offered to visitors in `agent-pack/AGENTS.md`.

## Project

- Static, English-language ATLAS knowledge/skills library and agent-orientation site.
- `index.html` is the primary page and currently contains inline styles and scripts.
- `app.js`, `data.js`, `styles.css`, and `biblioteca/` contain the earlier catalog implementation; inspect references before editing or removing them.
- `agent-pack/` is the portable Markdown source of truth for the downloadable agent orientation package.
- `scripts/validate_agent_pack.py` validates pack structure and local links.
- `scripts/build_agent_pack.py` builds `agent-pack.zip` for download.

## Working rules

- Keep claims evidence-based. Do not state that ATLAS eliminates hallucinations, guarantees safety, or improves accuracy by a percentage without an evaluation supporting that exact claim.
- Keep the agent pack and the website consistent; the pack is normative, while the site summarizes and links to it.
- Preserve attribution and verified licenses; unknown license means do not redistribute the source.
- Keep the first-use experience focused. No fake metrics, fake “peer-reviewed” claims, or decorative demo interactions presented as product capability.
- Motion must have purpose, use reduced-motion alternatives, and avoid hiding essential content.
- After pack edits, run `python3 scripts/validate_agent_pack.py` and rebuild `python3 scripts/build_agent_pack.py`.
- Check all links, installation commands, responsive behavior, and claims before reporting done. Do not claim a check was run unless it was.
