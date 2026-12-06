# ATLAS platform integration matrix — DEMO

**Status: DEMO / unverified.** This matrix is a design and test plan, not a claim that ATLAS has been installed or validated in every host. Every platform entry below must remain visibly labeled `DEMO` until a reproducible end-to-end test is recorded for the exact product, version, OS, account tier, transport, and setup path.

## Core rule: where can the agent reach the runtime?

MCP is a protocol, not a bridge through a sandbox boundary. A local `stdio` MCP server runs as a child process of a client on that same machine. It is a fit for desktop/CLI agents that can launch local commands. A web agent whose tools execute in a provider cloud cannot launch a process on the user's PC or read its files. It needs either (a) a remotely reachable, authenticated MCP endpoint, or (b) an explicit upload/mount of a static pack into that agent's own workspace/sandbox. A local tunnel is another bridge but adds a persistent network/security dependency and is not in the initial demo.

“Sandbox” is not one uniform capability: some products provide a temporary execution container with mounted project files, some run tools on a remote provider, and some web chat products expose no user-controlled filesystem at all. Never assume that browser access implies access to local files, shell, MCP, or uploaded data.

## DEMO support targets and case-by-case route

| Product/surface | Execution location and documented path | ATLAS DEMO integration route | Important caveat |
|---|---|---|---|
| Claude Code | Local terminal; local stdio MCP documented | Local pack + stdio MCP | Exact OS/version/config still needs a smoke test. |
| Codex CLI / desktop / IDE | Local client; local stdio MCP documented | Local pack + stdio MCP | Cloud-hosted tasks must not be assumed to see PC files; use a separately approved remote endpoint or attach files. |
| Cursor | Local editor/CLI; MCP documented | Local pack + stdio MCP | Validate editor and CLI separately. |
| Claude Desktop | Desktop app; local stdio plus remote custom connectors documented | Local stdio for PC; remote HTTPS connector for web/cloud surfaces | Claude web/custom connectors connect from Anthropic cloud, not from the PC; local config is not shared with claude.ai. |
| VS Code / GitHub Copilot | Local IDE/CLI offers stdio MCP; hosted agents are separate execution surfaces | Local stdio in IDE/CLI; remote MCP or explicit repository files for cloud agent | Do not conflate Copilot CLI, IDE chat, cloud agent, and copilot.microsoft.com. |
| Gemini CLI | Local CLI MCP documented | Local stdio; remote MCP where supported by the specific CLI version | Consumer Gemini web app is a separate surface; eligibility and custom-app availability vary. |
| Gemini web app | Cloud service; custom MCP app via URL documented for eligible accounts | Remote HTTPS MCP demo only | Google help conditions/rollout can vary by region, account and plan; no local stdio from web. |
| ChatGPT web | Provider cloud; custom MCP uses remote endpoint, not local stdio | Remote HTTPS MCP demo; local PC connection only through an explicitly configured secure tunnel | Plan/workspace eligibility, admin approval, and product mode constrain availability. In particular, not every web mode/agent flow can use custom apps. |
| Cline | Local IDE/CLI; stdio MCP documented | Local stdio | Test extension and CLI; sandbox mode can restrict local filesystem/process access. |
| Windsurf / Cascade | Local editor; stdio and remote MCP documented | Local stdio; remote HTTPS for hosted contexts if supported | Verify current product naming/config path and enterprise policy. |
| Roo Code | Local editor; stdio MCP documented | Local stdio | Test exact extension build and configuration. |
| Perplexity web / API | Web surface uses remote MCP; Agent API offers remote MCP/connectors and isolated sandbox features | Remote HTTPS endpoint for web/API; pack files must be deliberately provided to any sandbox | API Agent and consumer web are distinct products; connector credentials do not automatically become sandbox file access. |
| Microsoft Copilot web / M365 | Cloud surface; commonly mediated through a published agent/connector and remote endpoint | Treat as remote/tenant integration DEMO; do not advertise generic stdio support | Consumer Copilot, Microsoft 365 Copilot, Copilot Studio and VS Code Copilot are different hosts and have different admin/licensing requirements. |

## Safe demo boundaries

- Current ATLAS MCP implementation is local stdio and read-only. It is **not** a remote HTTP service and is not reachable from web agents.
- The remote/web route is a future/demo target requiring a separately designed Streamable HTTP server, authentication, TLS, access controls, privacy notice, deployment, monitoring, and explicit consent. Do not expose the current local process to the network or create an unauthenticated public endpoint.
- No remote hosting, account, tunnel, telemetry, or data upload is enabled by this pack.
- A pack copied/uploaded into a cloud sandbox is a snapshot in that sandbox, not a live link to the user's PC. Use only user-approved files and disclose that the provider may process them.
- Read/search are the only intended capabilities. Never add writes, shell execution, skill installation, or automatic updates to the demo integration.

## Test gate before changing DEMO to verified

Record product/surface, version/build, OS, account tier, installation steps, transport, successful `initialize`, `tools/list`, one `atlas_search`, one `atlas_read`, read-only boundary check, and whether data stayed local. Keep logs scrubbed of user data. A platform is only verified for the tested configuration, not for every account or variant.

## Primary documentation consulted

- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
- Codex MCP: https://developers.openai.com/codex/mcp
- Cursor MCP: https://docs.cursor.com/context/mcp
- VS Code Copilot MCP: https://code.visualstudio.com/docs/copilot/chat/mcp-servers
- Gemini CLI MCP: https://google.github.io/gemini-cli/docs/tools/mcp-server.html
- Cline MCP: https://docs.cline.bot/mcp/mcp-overview
- Windsurf MCP: https://docs.windsurf.com/plugins/cascade/mcp
- Roo Code MCP transports: https://docs.roocode.com/features/mcp/server-transports
- ChatGPT custom MCP and local-server limitation: https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt
- Claude remote connectors: https://support.anthropic.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp
- Perplexity connectors and sandbox: https://docs.perplexity.ai/docs/agent-api/tools/connectors
