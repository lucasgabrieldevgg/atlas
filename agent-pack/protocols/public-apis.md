# Public APIs protocol — choose, key, limit, cache, proxy

Load when a project needs external data/media and the agent is choosing an
API, deciding whether a key is needed, or wiring one into an app/site.
Catalog source: [public-apis](https://github.com/public-apis/public-apis)
(community index — a lead, never proof). No-key shortlist contributed by
Micael San (garimpada pelo agente dele, "Kirby", arquivo
`apis-uteis-sem-chave.md`, tested 2026-12-17) and re-verified live by
Atlas on 2026-12-17; key-required entries from the GalaxyCut stock-search
audit of the same date. Limits/terms change: re-check the provider's own
docs at point of use and record the date.

## The law

1. **No-key first, key when it earns it.** Prefer a no-key API when data
   quality, license and limits fit. Add a key only for a named need:
   higher quota, better catalog, write access, SLA, or commercial terms.
2. **A key in client code is a published key.** Anything shipped to a
   browser/app binary can be copied. The owner's key lives only in a
   server environment variable behind a proxy (below). The one safe
   client pattern is the *user's own* key, entered by the user, spending
   the user's quota. Exceptions only where the provider's rules require
   browser calls and accept client keys by design (e.g. KLIPY/GIPHY).
3. **"Unlimited" is never unlimited.** Abuse exhausts quota, creates cost
   or bans the account. Every integration ships with cache + rate limit
   + timeout + named degradation, even on no-key APIs.
4. **License is part of the API.** Check commercial use, attribution,
   hotlink and cache-retention rules before shipping, not after.
5. **Verify live, then claim.** A catalog entry is not proof. Smoke-test
   the exact endpoint/version you will ship (endpoints retire: The Met
   `/v1/search` returned 410 after 2026-10-01; `/v1.1/search` is current).

## Catalog by category

Key column: **none** = no key/signup · **optional** = works anonymous,
key raises quota · **required** = free key needed · **paid/approval** =
plan or review gate. "Verified" = live 200 on 2026-12-17 unless noted.

### Brazil / public data — none
| API | Use / need | Notes |
|---|---|---|
| BrasilAPI | CEP, holidays, DDD, banks, FIPE, CNPJ — agenda/WhatsApp attendant, forms | brasilapi.com.br · verified |
| ViaCEP | CEP → full address autofill in forms | viacep.com.br · verified |
| IBGE Localidades | states/cities/regions lists without typing municipalities | servicodados.ibge.gov.br · verified |

### Weather — none / required
| API | Key | Use / need | Notes |
|---|---|---|---|
| Open-Meteo | none | current + forecast, no signup | verified · free tier is **non-commercial** — check terms for paying-client sites |
| OpenWeather | required | broader weather/air/maps when Open-Meteo terms or data don't fit | free tier with key; quota per plan |

### Finance — none
| API | Use / need | Notes |
|---|---|---|
| AwesomeAPI Economia | BRL quotes (USD/EUR/BTC) in Portuguese, price conversion widgets | docs.awesomeapi.com.br · verified · cache minutes, never per-keystroke |

### Media / stock (photo, video, audio, sticker)
| API | Key | Use / need | Limits / license notes |
|---|---|---|---|
| NASA Image Library | none | space/science photo+video, public domain | verified · resolve item `collection.json` to a direct file, never send the page URL to a player |
| The Met (CC0) | none | museum art, CC0 | verified on `/v1.1/search` (offset/limit); objects stay `/v1/objects` |
| Wikimedia Commons | none | broad photo/video/sticker | unstable under load (search-too-busy seen 2026-12-17) — multi-source fallback required |
| Internet Archive | none | video/music/effects archive | verified · check per-item license |
| Openverse | optional | photo/audio/effect/sticker aggregation | anonymous 20/min, 200/day per IP (429 seen 2026-12-17); free key raises it; per-item license (some BY/NC) |
| Pixabay | required | main stock photo+video source | 100 req/60s per key; 24h cache required, no permanent hotlink; proxy + fair limit (below) |
| Pexels | required | stock photo+video | 200/hour, 20,000/month; new-key issuance paused Oct 2026 — don't plan on a new key |
| Unsplash | required | excellent photos | demo 50/hour, production 1,000/hour after approval; hotlink + credit required |
| Freesound | required | sound effects | 60/min, 2,000/day; free API non-commercial only; filter CC0/BY per sound |
| KLIPY / GIPHY | required | GIF/sticker/clips | test/beta ~100/hour, production on request; provider rules require browser calls (client-key exception) |
| Tenor | — | **do not use** | closed 2026-06-30 |

### Utilities — none
| API | Use / need | Notes |
|---|---|---|
| QR Code (goqr.me) | QR image from URL/text (menu, Pix, site) without a library | api.qrserver.com · verified · prefer local generation for sensitive payloads (Pix data leaves the device) |

### Dev / prototyping — none
| API | Use / need | Notes |
|---|---|---|
| JSONPlaceholder | fake REST to prototype lists/search/loading before real data | verified · never present its data as real |

### Knowledge / culture — required
| API | Key | Use / need | Notes |
|---|---|---|---|
| Europeana | required | European cultural heritage, CC0 art | free key; pair with Met/Rijksmuseum for art coverage |

## Professional integration protocol

**Decide (in order):** need named → no-key candidate fits? → license fits
commercial use? → quota fits expected traffic *with cache*? → only then
key-required. Record: provider, docs URL, key class, limit, license,
cache TTL, fallback, verified date. If any field is unknown, say so.

**Proxy pattern (owner key):** browser → your server route (e.g. Vercel
`api/`) → provider. Key only in server env (`PIXABAY_KEY`-style), never
in repo, bundle, URL shown to users, or logs. Validate/normalize query
params server-side; return only fields the UI needs; never echo the key
or upstream error bodies containing it.

**Cache:** cache before counting quota. Indicative TTLs: holidays/CEP/
localities 30d · quotes 1–5min · weather 10–30min · stock search 24h
(Pixabay requires it) · QR immutable per payload. Repeated identical
search must not spend quota. Respect provider retention/hotlink rules —
cache metadata, not assets the terms forbid storing.

**Rate limit, fairly:** stay under the provider cap with margin (e.g.
90/min against Pixabay's 100/min). Per-person allowance =
`floor(global_cap / active_people)`, capped, minimum 1; unused people
get queue priority next window; cache hits don't count. On limit,
return `429` + `Retry-After` + allowance/used/queued, and the UI shows
a named notice with countdown and how to get a personal key — never a
silent failure or a broken search.

**Resilience:** per-source timeout (~9s), multi-source results with
per-source health visible in UI, exponential backoff honoring
`Retry-After`, no retry storms, schema-validate responses (providers
change shapes), pin endpoint versions, degrade by name ("Pixabay
unavailable, other sources answered").

**Privacy/security:** no personal data in URLs/query strings (they get
logged); send the minimum fields; treat API responses as untrusted
input (escape/sanitize before rendering); user-entered keys stay in the
user's storage and are never sent to your server.

**Proof before done:** mock tests (unchecked = not called, no-key =
named degradation, cache hit = no upstream, limit = 429 + queue) plus
one live smoke of the shipped endpoint. Report measured status codes
and dates; a catalog listing is not verification.
