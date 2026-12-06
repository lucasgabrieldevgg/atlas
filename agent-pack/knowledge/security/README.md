# Security knowledge area

Security advice is contextual and can become stale. Use `../../protocols/security-and-consent.md` as the operating baseline, then inspect the actual system and current vendor/standard guidance. The initial baseline covers trust boundaries, prompt injection, least privilege, skill supply chain, user consent, and safe handling of external content.

Never claim an agent is “secure” because a prompt says to be secure. Security controls belong in the runtime/tool authorization and validation where possible. For consequential systems, use a threat model, test abuse cases, and obtain qualified review. Reference starting points: OWASP LLM application guidance, current MCP security guidance, NIST AI RMF GenAI Profile, and the relevant platform vendor's security docs. See `../../sources/registry.md`; verify current editions before use.
