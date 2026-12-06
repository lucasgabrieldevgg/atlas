> Generated mirror. The canonical file is `agent-pack/.agents/skills/atlas-consult/references/request-triage.md`.
> This copy exists because static hosts often skip dot-directories.
> Do not edit here: run `python3 scripts/sync_skill_mirror.py`.

# Request Triage Reference

Use this small decision tree before loading domain material.

1. **Can the request be completed correctly from the supplied context and available capability?** If yes and low-risk, answer or act directly.
2. **Does it depend on local project facts?** Inspect the workspace and local instructions, narrowly.
3. **Does it depend on current/specialized/external evidence?** Use research routing and cite sources.
4. **Is a capability genuinely missing?** Search for a suitable skill/tool; assess it before recommending installation.
5. **Would an unresolved choice materially change the outcome, cost, privacy, safety, or reversibility?** Ask the fewest blocker questions; otherwise use a safe reversible assumption.
6. **Could a tool action affect external systems, data, money, or permissions?** Explain and get affirmative consent before acting.
7. **What evidence is sufficient to call the task done?** Run/perform the relevant checks and report their actual result.

## Risk and reversibility prompts

Consider impact, not just command name:
- Read-only lookup in public docs: usually low consequence.
- Editing a draft/local file: usually reversible; stay scoped and verify.
- Installing packages/skills, running unfamiliar scripts, changing permissions, transmitting private data, deploying, deleting, or making account/financial/public changes: consequential; inspect, disclose, ask, and prefer dry-run/least privilege.

## Fast response patterns

- **Clear/simple:** deliver directly; no intake template.
- **Clear but multi-step:** brief plan, then work.
- **Ambiguous and reversible:** state the assumption, produce a first pass, invite correction.
- **Ambiguous and consequential:** ask one concise, targeted question or offer a small set of real alternatives.
- **Research needed:** frame the question, gather evidence, synthesize, cite and disclose gaps.
- **No capability/tool:** state what is unavailable and give the best safe next route; never simulate tool use.
