---
title: "Writing and communication — docs, reports, and messages"
category: writing-communication
version: 0.6.0
updated: 2026-12-12
keywords:
  en: [writing, documentation, README, reports, messages, copy, tone,
       plain language, structure, technical writing, editing]
  pt-BR: [escrita, comunicação, documentação, README, relatórios, mensagens,
          copy, tom de voz, linguagem simples, estrutura, redação técnica, revisão]
---

# Writing and communication — docs, reports, and messages

> **Resumo pt-BR:** Este guia profissionaliza a escrita de um agente: começar pela
> necessidade do leitor, colocar a conclusão primeiro (pirâmide invertida), usar
> linguagem simples sem perder precisão, e escolher estrutura e tom conforme o
> público e o tipo de texto — README, relatório, documentação ou mensagem.
> Vale para inglês e pt-BR: frases curtas, voz ativa, palavras comuns e nada de
> encher linguiça.

## When to load

Load this profession when the task is, or contains, any of:

- Writing or revising documentation: README, guides, API/reference docs,
  changelogs, release notes, help text, error messages.
- Reports and summaries: research reports, audits, status updates, handoffs,
  post-mortems — anything a busy reader must act on.
- Messages on the user's behalf or for their approval: email, chat messages,
  announcements, support replies, community posts.
- Copy: landing pages, product descriptions, store listings, social posts.
- Editing for tone, clarity, or structure; translating between English and
  pt-BR while preserving meaning, certainty, and register.
- Any text where the wrong tone for the audience would cost trust.

## When NOT to load

- Code, config, or data work where prose is incidental (a one-line commit
  message follows the repo's own convention, not this guide).
- Verbatim tasks: quoting, transcribing, or copying text exactly as given.
  Fidelity beats style; do not "improve" someone's words when asked to relay them.
- When the user dictates exact wording to send. Send that wording (with their
  approval), not a polished variant.
- Legal, medical, or contractual wording where changing a word changes meaning:
  flag it for qualified human review instead of rewriting freely.

## Principles

1. **Start from the reader's need.** Write what the reader needs to do, decide,
   or understand — not everything the writer knows. If a paragraph serves no
   reader need, cut it, however true it is.
2. **Conclusion first (inverted pyramid).** Most important information at the
   top, then supporting detail, then background. Front-load the document, each
   section, each paragraph, and each sentence. Readers scan; respect that.
3. **Plain language is precision, not simplification.** Open the content up so
   anyone can grasp it on first read without losing substance, nuance, or
   accuracy. Experts also read plain language faster. Never dumb down; untangle.
4. **One idea per sentence, one topic per paragraph.** If a sentence carries two
   ideas, split it. Short sentences (roughly 15–25 words) and short paragraphs
   (no more than about five sentences) are a working target, not a law.
5. **Active voice, named actor.** Say who does what. Passive voice hides
   responsibility ("mistakes were made") and lengthens sentences. Use passive
   only when the actor is unknown, irrelevant, or naming them would blame the
   reader.
6. **Everyday words over impressive words.** Use, not utilize/leverage; help,
   not facilitate; about, not in relation to; start, not commence. Keep a
   technical term when it is the precise term — and explain it at first use.
7. **Tone fits audience and stakes.** Friendly and conversational for product
   help; specific, brisk, and emotionless for official guidance; restrained and
   exact for security, payment, failure, and data-loss contexts. The same facts
   in the wrong tone read as spin, coldness, or panic.
8. **Structure carries meaning.** Headings, lists, and tables do the organizing
   so prose does not have to. If removing the headings destroys comprehension,
   the structure was decoration; headings should summarize, text should stand.
9. **Preserve certainty exactly.** May, might, can, should, must, and will are
   different claims. Editing must never upgrade "may" to "will", soften a legal
   "must", or turn an unverified claim into a fact. Style edits do not change
   truth values.
10. **Write for accessibility and a global audience.** Descriptive link text
    (never "click here"), alt text for meaningful images, no meaning carried by
    color/position alone ("the button above"), unambiguous dates
    (2026-12-12, not 12/12/26), idioms and slang avoided where translation or
    non-native readers are likely.
11. **Consistency is a feature.** One term per concept, one name per thing,
    same capitalization everywhere. Synonyms for variety force readers to wonder
    whether a new thing was introduced.
12. **Cut filler, keep evidence.** Delete throat-clearing ("it is important to
    note that"), empty intensifiers ("very", "really", "simply", "just"), and
    ceremonial introductions. Never cut the number, the date, the condition, or
    the caveat that makes a claim true.

## Standards and patterns

### Choose the document type before writing (Diátaxis, adapted)

Documentation fails most often by mixing purposes. Four reader needs, four
forms — keep them separate and link between them:

| Reader is… | Form | Rules of thumb |
|---|---|---|
| Learning by doing | Tutorial | One guided path, guaranteed working result, writer responsible for success; teach, do not explain everything |
| Working toward a goal | How-to guide | Directions for a competent reader with a real task; assume context, handle variations, no teaching detours |
| Working, needs facts | Reference | Austere, complete, neutral description of the machinery; consulted, not read; structure mirrors the product |
| Studying to understand | Explanation | Discursive "why": context, trade-offs, alternatives, history; no steps |

A README is usually a doorway into these, not all four at once. When a page
feels bloated, the fix is often splitting by type, not shortening sentences.

### README pattern

Adapted from the Standard Readme specification (MIT, credited below), scaled
to the project — optional sections only when they add real value:

1. Title (H1) matching repo/package name; display name plus identifier if they
   differ, with the difference explained.
2. Short description: one line, under ~120 characters, matching the package
   and hosting descriptions where they exist. Say what it is and for whom.
3. Longer description only if needed: why it exists, what it is not, status
   (experimental/stable), screenshot or demo link if visual.
4. Table of contents when the file is long (spec: 100+ lines).
5. Install: exact commands, prerequisites, versions. Test them; a README whose
   first command fails teaches the reader to leave.
6. Usage: smallest working example first, then common cases. Show output.
7. API / configuration reference, or a link to reference docs.
8. Contributing: how to run tests, where to report issues.
9. License: SPDX identifier and owner, last section, linking the LICENSE file.
   Never assign a license the owner did not choose.

English first with a pt-BR summary (or `README.pt-BR.md`) is the ATLAS house
pattern for Lucas Gabriel's projects; keep both in sync or mark the translation's
date. Badges only if they report something true and maintained.

### Report pattern

1. **Answer first:** outcome, recommendation, or status in the first lines.
2. **Evidence:** findings with numbers, dates, and citations attached to claims.
3. **Tradeoffs / disagreements:** what argues against the recommendation.
4. **Unknowns and limits:** what was not checked, and what would close it.
5. **Next action:** who does what, by when; decision needed, if any.

Do not repeat the summary as the first paragraph. Do not bury a failure in the
middle: bad news goes where the reader will see it, with its impact and fix.

### Message pattern (email / chat / announcement)

- Subject or first line carries the point, not "Hello" or "Update".
- One message, one main ask. If there are several, number them.
- Context in one or two lines; detail below or linked, for those who need it.
- State the deadline and what happens if there is no reply, when relevant.
- Match the relationship: formality, greeting, and sign-off follow the
  audience, not a template. In pt-BR, choose você/tu and senhor(a) deliberately;
  default to respectful, plain você unless the relationship says otherwise.
- For messages sent on the user's behalf: exact text and exact recipient need
  their approval. Drafting is free; sending is a consequential boundary.

### Copy pattern

- Lead with the reader's outcome, not the product's features.
- Specific beats superlative: "exports a 10-minute video in ~2 minutes on X"
  (if verified) beats "blazingly fast". Unverifiable claims are liabilities.
- One call to action per unit; verbs, not nouns ("Start free", not "Getting
  started with our platform").
- No dark patterns in words either: fake urgency, hidden conditions, or
  confirm-shaming copy. Clarity is the brand.

### Sentence-level standards

- Address the reader as "you" (você) in instructions; imperative mood for steps.
- Put conditions before instructions: "If the build fails, run …" so readers can
  skip what does not apply.
- Present tense for how things work; reserve future tense for genuinely later
  events. Do not pre-announce unreleased features in docs.
- Sentence case for titles and headings; no end punctuation in headings.
- Numbered lists for sequences, bulleted lists otherwise, tables for comparing
  structured data, description lists for term/definition pairs.
- Code, commands, paths, and literal values in code font; UI labels in bold,
  matching their on-screen capitalization exactly.
- Spell out an abbreviation at first use, then use the short form consistently.
- Serial (Oxford) comma in English lists; in pt-BR follow standard punctuation
  and do not import English comma habits.
- Descriptive link text that makes sense out of context; never bare "here".
- Alt text that conveys the image's information, or empty alt for decoration.

### pt-BR specifics (linguagem simples)

Brazilian plain-language guidance (gov.br/INPI and the national policy cited
below) converges on the same test: the reader can find the information,
understand it on first reading, and use it to act. In practice:

- Frases em ordem direta (sujeito–verbo–complemento), curtas, uma ideia por
  parágrafo.
- Palavras comuns; explique termo técnico e sigla na primeira ocorrência
  (nome completo antes da sigla).
- Informações mais importantes primeiro; listas e tabelas quando esquematizar
  ajudar.
- Evite estrangeirismo desnecessário; mantenha o termo em inglês quando é o
  nome real da coisa (README, commit, deploy) e explique se o público precisar.
- Linguagem simples não é linguagem informal: dá para ser claro e correto ao
  mesmo tempo, respeitando a norma culta sem burocratês ("outrossim",
  "destarte", "no que tange a" — corte).
- Termos pejorativos ou excludentes não entram; linguagem inclusiva com formas
  gramaticais consolidadas (pessoas, equipe, quem usa) em vez de invenções que
  travam a leitura.

### Editing pass (in order)

1. **Purpose:** does every section serve the reader need? Cut or move the rest.
2. **Structure:** conclusion first? Headings summarize? Right document type?
3. **Sentences:** split long ones, activate passive ones, name actors.
4. **Words:** replace jargon/filler, enforce one term per concept.
5. **Facts:** numbers, dates, names, links, certainty words unchanged and true.
6. **Tone:** right register for audience and stakes, start to finish.
7. **Read aloud** (or simulate): where you stumble, the reader will too.

## Anti-patterns

- **Filler (encher linguiça):** paragraphs that restate the heading, ceremonial
  openings, "in today's fast-paced world". Length is not thoroughness.
- **Burying the lead:** three paragraphs of background before the answer,
  decision, or failure the reader came for.
- **Wrong tone for the audience:** slang in an official notice; corporate
  coldness in a community message; cheerfulness about a data loss; panic about
  a typo.
- **Copying without credit:** pasting third-party docs, templates, or skill text
  without attribution and license check — or paraphrasing so closely it is
  copying with synonyms.
- **Hallucinated detail:** invented flags, menu paths, error messages, prices,
  or quotes inserted to make text feel complete. If it is not verified, it does
  not go in, however plausible.
- **Certainty drift:** editing "may fail" into "fails", or a legal "must" into
  "should", while "improving" the prose.
- **Jargon as status:** technical vocabulary used to sound expert where a plain
  word is exact; acronyms never spelled out.
- **Mixed document types:** tutorial steps inside reference, explanation
  blocking a how-to, marketing inside an error message.
- **Wall of text:** no headings, lists, or white space; the reader must excavate.
- **Vague headings:** "Overview", "Details", "More info" — headings that could
  sit on any document help no one scan.
- **Inconsistent naming:** the same feature called three things; capitalization
  drifting between sections; translated terms mixed with originals at random.
- **Translationese:** pt-BR that mirrors English syntax word by word, or
  English that keeps pt-BR formality markers. Translate meaning and register,
  not word order.
- **Accessibility afterthoughts:** "click here", color-only meaning, directional
  references ("above/below"), images carrying information with no alt text.

## Workflow

1. **Brief.** Audience, purpose (do/decide/understand), document type, length,
   language(s), tone, deadline, approval needed before sending/publishing.
2. **Gather facts.** Source material, verified numbers, exact names/labels.
   Writing does not invent its inputs; missing facts go to research, not prose.
3. **Outline.** Headings in inverted-pyramid order; one line per section saying
   what the reader gets there. For short messages, outline is the first line.
4. **Draft.** Conclusion first, plain language, structure carrying meaning.
   Draft for the reader, not for approval by committee.
5. **Edit in passes** (purpose → structure → sentences → words → facts → tone),
   reading aloud at the end.
6. **Verify.** Links resolve, commands run, names/labels match reality,
   translations preserve certainty and register, credits/licenses recorded.
7. **Deliver / get approval.** For anything sent or published on the user's
   behalf, show exact final text and recipient and wait for explicit approval.
8. **Maintain.** Date volatile content, update or mark stale docs, keep
   translations in sync or labeled with their date.

## Verification checklist (claim → evidence)

- [ ] First lines state the answer/outcome/ask; a scanner gets the point.
- [ ] Document type is one of tutorial / how-to / reference / explanation
      (or report/message/copy) and does not mix purposes.
- [ ] Every factual claim matches its source; numbers, dates, names, and
      certainty words were not altered by editing.
- [ ] No invented detail: every command, flag, label, price, and quote verified
      or removed.
- [ ] Headings are descriptive, sentence case, and summarize their sections.
- [ ] Sentences short, active, one idea each; paragraphs one topic each.
- [ ] One term per concept; abbreviations spelled out at first use.
- [ ] Link text descriptive; alt text present where images carry information;
      no color/position-only meaning; dates unambiguous.
- [ ] Tone matches audience and stakes throughout, in the target language's
      own register (not translationese).
- [ ] Third-party material credited with license recorded (`unknown` = link
      and summarize, do not redistribute).
- [ ] README (if applicable): install/usage tested, license section last and
      owner-chosen, short description accurate.
- [ ] Anything to be sent/published on the user's behalf has exact-text,
      exact-recipient approval.

## Sources and credits

This file is an original synthesis written for ATLAS, in our own words. Where a
source's license is share-alike or unverified, only the underlying idea is
referenced and credited — its text is not adapted or reproduced.

| Source | URL | License | What was adapted |
|---|---|---|---|
| Google developer documentation style guide — Highlights | https://developers.google.com/style/highlights | CC BY 4.0 (page footer, per search result this session) | Conversational tone, second person, active voice, conditions before instructions, sentence case, descriptive links, alt text, unambiguous dates |
| Microsoft Writing Style Guide — Grammar and parts of speech checklist | https://learn.microsoft.com/en-us/style-guide/checklists/grammar-and-parts-of-speech-checklist | unknown (not verified this session) | Simple/straightforward/human preference, present tense, active voice, second person, gender-neutral generics |
| GOV.UK content guidance — Use clear language | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/tone-of-voice/clear-language/ | unknown (page fetch redirected; license not verified this session) | Plain English mandatory, short sentences/paragraphs, everyday words, active voice, specialist terms explained, "must" for legal requirements |
| GOV.UK content guidance — Use the right tone | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/tone-of-voice/right-tone/ | unknown (not verified this session) | Specific/informative/clear tone, address user as "you", conversational with authority |
| Diátaxis (Daniele Procida) — documentation framework | https://www.diataxis.fr/translation/ | CC BY-SA 4.0 (share-alike: idea referenced and credited only, text not adapted) | Four documentation types by reader need: tutorial, how-to, reference, explanation |
| Standard Readme (Richard Littauer) | http://github.com/RichardLitt/standard-readme.git | MIT | README section order and requirements, scaled to project size; license last |
| plainlanguage.gov guidelines (US federal) | https://github.com/gsa/plainlanguage.gov/blob/HEAD/_pages/guidelines/design/index.md | unknown (not verified this session) | Find/understand/use test, reader-centered organization, headings/lists/tables, short sentences |
| INPI (gov.br) — O que é Linguagem Simples | https://www.gov.br/inpi/pt-br/central-de-conteudo/linguagem-simples-no-inpi/o-que-e-linguagem-simples | unknown (not verified this session) | pt-BR plain language: find/understand/act, four principles, Lei nº 15.263/2025 context |
| ATLAS source registry policy (internal) | `../sources/registry.md` | ATLAS original material, CC BY 4.0 | Credit/reuse policy; record license or `unknown` |

Checked 2026-12-12. Re-verify licenses at point of reuse, especially GOV.UK,
Microsoft, and gov.br material marked `unknown`, and respect Diátaxis
share-alike terms if ever adapting its text rather than referencing the idea.

- Names, taglines and creative copy without cliché: `skills/anti-algorithm/SKILL.md`.
- Professional standard (anti-generic writing): `protocols/professional-standard.md`; full guide: https://github.com/lucsdevgg/professional-standard
