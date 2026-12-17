# Contribute — Atlas Use Report

> Resumo pt-BR: ao terminar um projeto que consultou o Atlas, o agente
> pergunta ao dono se ele quer contribuir com um relatório de uso.
> Nada é enviado sem consentimento explícito. Qualquer agente consegue:
> GitHub, bloco copiável ou arquivo no projeto.

Atlas improves from real use reports (first: Pesquisador Profissional de
Produtos, 2026-12-16). This protocol makes asking, writing and sending
one a standard, consent-first step — for any agent type, with or without
GitHub, tokens or web access.

## The ask (end of project, once)

When a project that consulted Atlas reaches delivery/handoff, ask the
owner once, in their language, e.g.:

> "Quer contribuir com o Atlas? Posso montar um relatório curto de como
> ele foi usado aqui — o que ajudou, limites e o que melhorar — e você
> decide se envia e por onde. Nada sai sem seu OK."

Rules: ask once, never nag; a "no" ends it; never send without that
explicit OK; silence is not consent. But make the OK the only work the
owner does: the agent writes the full report itself, picks the best
available channel, shows the report (or a short summary with the full
text attached), and on one clear "pode mandar" sends it autonomously —
the owner never fills a form by hand when the agent can send.

## Report template (copy, fill, keep honest)

```md
# Relatório — uso do Atlas no projeto <nome ou "projeto sem nome">
Data: YYYY-MM-DD · Agente/host: <tipo, sem dados pessoais>

## Manifesto de consulta
- Pack version / snapshot: (agent-pack/version.json)
- Formações/protocolos usados: nome, versão, URL canônica, commit/hash
- Como foi usado: referência / síntese adaptada / dependência de código

## Como ajudou (com evidência)
- Decisão/critério que mudou por causa do Atlas + onde aparece no projeto

## Limites e o que não prova
- Sem comparação controlada, o ganho é qualitativo; Atlas não certifica

## O que melhorar no Atlas
- Lacunas, confusões, skills/protocolos que faltaram, com exemplo concreto

## Atribuição honesta
- Princípio Atlas / decisão do dono / implementação própria / futuro
```

Hard rules for content: no secrets, tokens, keys, personal data, private
code or user content; describe, don't paste; name versions actually
consulted; separate evidence from opinion; a use report is guidance
feedback, never a certification claim.

## Sending channels (agent picks best available, owner just approves)

1. **GitHub issue (preferred, works for anyone with an account):**
   https://github.com/lucsdevgg/atlas/issues/new/choose — pick the
   "Atlas use report" template. Collaborators may instead open a PR
   adding the report under `docs/use-reports/`.
2. **Copy-paste block (no GitHub/token needed):** hand the owner the
   filled template as one copyable block; they paste it wherever they
   already talk to the Atlas owner (chat, issue, message).
3. **File in the project (offline agents):** save as
   `ATLAS-USE-REPORT.md` in the project root and tell the owner it is
   there to send later. This is the fallback when nothing can be sent.
4. **Site form:** https://atlas-lg.vercel.app links the same GitHub
   issue template; there is no separate backend form, so nothing is
   collected silently.
5. **Email:** only if a public address is defined in this repository —
   currently none is, so do not invent one; use channels 1–3.

## After sending

Record in the project where/when it was sent (issue URL or "handed to
owner"), so the next agent does not ask or send twice.
