# 7. Security and privacy

Security requirements depend on data, users, integrations and deployment. Start with the threat model and trust boundaries; use the framework's current official security guidance and OWASP material as references, not as a substitute for an application-specific review.

## Minimum design questions

- What data is collected, where does it go, who can access it, and how long is it retained?
- Which inputs, URLs, files, API responses, CMS entries and user-generated text are untrusted?
- What changes state or causes side effects? What confirmation, authorization, audit and recovery is needed?
- Which secrets, identity providers, third-party scripts and dependencies are involved?
- What is the impact if an endpoint, account, package or deployment credential is compromised?

## Web implementation checks

- Validate and encode data by context; avoid unsafe HTML injection and unsafe URL handling.
- Enforce authorization on the server for each protected action/resource; hiding a button is not access control.
- Use secure session/cookie settings and current CSRF protections where relevant; protect authentication and recovery flows.
- Restrict CORS to actual origins, set security headers appropriately, and use HTTPS in deployment.
- Keep secrets out of client bundles, logs, URLs, source maps and error messages. Rotate exposed credentials.
- Minimize third-party scripts and permissions; pin/review dependencies and lockfiles; monitor advisories.
- Protect file upload, redirect, query and API boundaries against abuse; rate-limit where appropriate.
- For agent/tool integrations, apply least privilege, explicit user consent and auditability. Prompt instructions do not constitute a security boundary.

## If using Ponte Local

Ponte Local is a third-party remote-PC execution bridge, not part of ATLAS and not required to build the site. A web agent without its own local shell may still reach the user's PC through an already configured bridge, but that crosses a significant trust boundary. Only consider it when the user explicitly asks for PC operation. Read the current upstream instructions and code, explain the data flow and enabled actions, never run the user's local `start` command on the agent host, do not enable unrestricted command modes by default, and require explicit approval for consequential actions. The website-building workflow should work without it.

## Sources

- OWASP, [Top 10 (2025)](https://owasp.org/www-project-top-ten/) — awareness categories, not a complete checklist.
- OWASP, [ASVS](https://owasp.org/www-project-application-security-verification-standard/) — security verification requirements to tailor to risk.
- OWASP, [Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — focused implementation references.
- Ponte Local, [upstream repository](https://github.com/micsxnn/ponte-local) and [SKILL.md](https://github.com/micsxnn/ponte-local/blob/main/SKILL.md) — third-party system; read current source/terms before use. No upstream code is included here.
