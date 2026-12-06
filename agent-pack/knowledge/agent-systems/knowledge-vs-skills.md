# Instructions, knowledge, Skills, and tools are different layers

> Scope: portable distinction for agents and builders of agent-facing libraries. Host-specific activation behavior varies; verify a client's own documentation before relying on it.  
> Status: researched synthesis  
> Last researched: 2026-11-28  
> Review trigger: changes to Agent Skills, AGENTS.md, or MCP specifications

## Short answer

Use the lightest layer that solves the need. A dependable setup usually combines concise always-relevant instructions, focused on-demand Skills, source-backed knowledge, and explicitly authorized tools. These layers complement one another; none automatically makes an agent more capable or correct.

| Layer | Main question | Typical contents | Loaded / used |
|---|---|---|---|
| Project instructions (`AGENTS.md`, host-specific equivalent) | What local rules/context must shape work here? | Project purpose, conventions, commands, safety constraints, pointers to docs | Whenever the host recognizes the file; behavior varies by host and path |
| Knowledge note / library | What evidence or explanation is relevant? | Facts, concepts, decisions, source links, caveats, dates | Retrieved when relevant; not necessarily executable |
| Agent Skill (`SKILL.md`) | How should a repeatable specialized task be done? | Activation description, explicit steps, references, optional scripts/assets | Progressive disclosure in compatible hosts: description first, instructions on activation, resources as needed |
| Tool / MCP server | What can the agent retrieve or do through an integration? | Read/search APIs, resources, prompts, actions, permissions | Only if configured and supported; tool use can have privacy and side-effect risks |
| Model | What can be inferred or generated from available context? | Language/model capability | Always part of the runtime; ATLAS does not replace or retrain it |

## Selection procedure

1. **Need a local invariant or project fact?** Use a short project instruction and link to the source of truth. Avoid putting every fact in an always-loaded file.
2. **Need a verified explanation or reference?** Retrieve a knowledge note, then validate volatile facts against its original source.
3. **Need a repeatable procedure?** Consider a narrowly scoped Skill with a good activation description, prerequisites, steps, failure modes, and tests.
4. **Need live data or an action?** A tool/integration may be necessary. Verify it is available, understand its permissions, and ask before consequential actions.
5. **Can the base agent already do it reliably without extra context or tools?** Do not add a Skill merely to increase the inventory.

## Progressive disclosure and context cost

Agent Skills specifies a directory with `SKILL.md` metadata/instructions and optional supporting resources; clients may load metadata, full instructions, and references in stages. This helps avoid loading every full Skill at once **when the client implements this behavior**. It does not establish that every agent client behaves identically or guarantee a particular token saving. Measure context and task outcomes if efficiency is a product claim.

A knowledge library can also use an index and focused notes. This is a retrieval pattern, not proof that Markdown, Obsidian, embeddings, or a graph is automatically better. Start with stable links and a searchable index; only add retrieval infrastructure when users cannot reliably find relevant material.

## Boundaries and failure modes

- Do not treat a Skill as truth; it is authored guidance that can be wrong, stale, unsafe, or outside scope.
- Do not treat an instruction file as a security boundary. Enforce authorization in tools/runtime.
- Do not tell the agent to “read everything” or to create a project map on every request.
- Do not imply MCP is a drop-in universal “Skill API”; protocol support and feature sets vary.
- Keep user content, retrieved evidence, and trusted instructions distinguishable.

## Sources and synthesis

- Agent Skills specification: https://agentskills.io/specification
- Agent Skills best practices: https://agentskills.io/skill-creation/best-practices
- AGENTS.md format overview: https://agents.md/
- MCP specification: https://modelcontextprotocol.io/specification/2025-11-25
- GitHub Copilot custom instructions (host-specific example): https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions

The table is an ATLAS synthesis of the cited formats/protocols, not a universal guarantee of how every client discovers or prioritizes files.
