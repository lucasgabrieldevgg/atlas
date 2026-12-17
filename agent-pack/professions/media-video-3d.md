---
title: Media, Video & 3D — Professional Formation
category: media-video-3d
version: 0.6.0
updated: 2026-12-12
keywords: [video, shorts, editing, motion graphics, 3d, three.js, blender, gltf, audio, loudness, captions, image, edicao de video, motion, animacao, audio, legenda, imagem, render]
---

# Media, Video & 3D — Professional Formation

> **Resumo pt-BR:** Formação profissional de mídia para agentes: edição de vídeo e
> Shorts (gancho, ritmo, legendas, zonas seguras), motion graphics determinístico,
> áudio com loudness medido (LUFS), imagem otimizada e 3D web performático
> (Blender → glTF → three.js). Tudo com formatos, números e checklist de prova —
> exportar e *conferir o arquivo*, nunca declarar pronto sem assistir/medir.
> Síntese original adaptada das fontes creditadas no fim.

## When to load

**Load when:** editing or planning video/Shorts/Reels, captions/subtitles, motion
graphics or animated explainers, audio cleanup/mixing/loudness, image generation/
editing/optimization for delivery, 3D modeling/export, three.js/WebGL scenes,
thumbnails/covers, transcoding/compression, media pipelines (FFmpeg, Remotion).

## When NOT to load

 static interface design with no media deliverable (load
`design-ux`); pure text writing; live-streaming operations; copyright/legal advice
beyond flagging that rights must be checked. Interface micro-motion inside an app
belongs to `design-ux`; motion that *is* the deliverable (video) belongs here.

**Precedence:** platform specs and the user's brief beat this file; check current
platform limits at publish time — they change. Never publish/upload/send media
without the user's explicit approval of the exact file and destination.

## Principles

1. **The first seconds are the contract.** Short-form viewers decide almost
   immediately. Open on the payoff, the problem, or the strangest true frame — never
   on a logo, a greeting, or throat-clearing. Every second after must re-earn the
   next.
2. **Story/rhythm before effects.** A professional cut serves comprehension and
   momentum: remove dead air, duplicate information and anything that doesn't change
   what the viewer knows or feels. Effects that don't clarify or delight get cut.
3. **Sound is half the picture.** Intelligible voice, controlled loudness, music
   ducked under speech, no clipping. Viewers forgive soft video; they leave over bad
   audio. Measure loudness (LUFS/true peak) — never judge by ear alone.
4. **Captions are part of the edit, not an afterthought.** Most short-form is watched
   muted first. Burned-in or sidecar captions, timed to speech, readable at phone
   size, inside safe zones.
5. **Design for the actual frame.** Aspect ratio, safe zones, UI overlays, thumbnail
   crop and viewing distance decide composition. A masterpiece with its title under
   the platform buttons is a defect.
6. **Deterministic, reproducible pipelines.** Edits as code/project files with named
   versions; renders reproducible from source; masters kept lossless-ish, delivery
   copies derived. "Final_v7_REAL.mp4" with no source is amateur hour.
7. **Budgets before beauty (3D/web).** Triangle, texture, draw-call, file-size and
   frame-time budgets are set before modeling/animating; optimization is a pipeline
   step, not a rescue mission.
8. **Rights and provenance always.** Music, fonts, stock, models, voices, generated
   media: know the license, keep the receipt, credit where required. Unlicensed
   "found" assets are a liability, especially monetized.
9. **Verify the exported artifact.** Watch it start to finish on the target device/
   player, probe the file (codec, resolution, fps, loudness), check captions and
   safe zones in the real UI. The timeline preview is not evidence.
10. **Mechanism over imitation.** Learn *why* a reference edit works (hook structure,
    cut rhythm, sound design) and rebuild it in your own identity. Never copy another
    creator's identity, catchphrases, assets or exact sequence.

## Standards & patterns

### Short-form video (Shorts/Reels/TikTok class)

- **Frame:** 9:16 vertical, export **1080×1920**. YouTube Shorts eligibility (official
  help, checked 2026-12): square or vertical aspect, **up to 3 minutes** for uploads
  on/after 2024-10-15; title ≤ 100 characters. 1080×1920 is the delivery convention
  at 1080p, not a stated YouTube requirement — say so honestly.
- **Hook:** payoff/question/visual anomaly inside the first **1–3 seconds**; on-screen
  text restating the promise; no intro card. Loop-friendly ending (last frame rhymes
  with first) when the format allows.
- **Pacing:** cut on action/information change; remove silences > ~0.3–0.5s in
  talking content unless the pause is the joke; pattern interrupt (zoom, angle, B-roll,
  graphic) every few seconds in retention-critical edits — motivated, not random.
- **Safe zones:** keep faces, captions and key text out of the bottom strip (title/
  channel/subscribe overlay) and the right rail (like/comment/share buttons), and
  away from the very top. Platforms don't publish exact pixel margins — verify in
  the real app UI with a test upload/draft before a series.
- **Captions:** ≤ 2 lines, short chunks (roughly 3–7 words per card for fast edits),
  high contrast with outline/shadow or backing, large enough at arm's length on a
  phone, synced within ~100ms of speech, speaker changes and meaningful sounds noted
  in accessible versions. Provide SRT/VTT sidecar when the platform supports it.
- **Audio:** voice front and center; music typically **12–20 LU below** voice in the
  mix (duck or sidechain); sound effects support cuts, never mask words.

### Long-form video & general editing

- Structure: promise → escalation → payoff → next step. Chapters/markers for anything
  long; B-roll covers cuts and proves claims (show, don't just tell).
- Continuity: screen direction, eyelines, audio room tone under cuts, color/exposure
  matched across shots before creative grading. Fix in this order: story → audio →
  color → effects.
- Frame rate: edit and export at the source rate (24/25/30/60); never "convert" 30→24
  by dropping frames silently. Shutter/motion blur consistent within a scene.

### Encoding & delivery (FFmpeg-class pipelines)

- **Universal delivery:** MP4, H.264 High profile, `yuv420p`, AAC-LC stereo 48kHz,
  `+faststart` (moov atom first) for web playback.
- **Quality knob:** CRF for quality-driven encodes — x264 CRF **18** near-visually-
  lossless master-ish, **20–23** delivery sweet spot, 28 visibly lossy. Don't combine
  CRF with a fixed video bitrate; use constrained CRF (`-maxrate/-bufsize`) only when
  a ceiling is required. Preset slower = better quality per byte, longer encode.
- **Platform upload:** give the platform a high-quality master (it re-encodes);
  YouTube's recommended 1080p SDR upload bitrate is ~8 Mbps standard fps / ~12 Mbps
  high fps — uploading a starved file guarantees mush after re-encode.
- **Web embeds:** consider AV1/VP9 WebM + H.264 MP4 fallback; poster frame always;
  muted-autoplay only with captions and pause control; respect data-saver/reduced
  motion. Reserve aspect-ratio space (CLS ≤ 0.1 is a design constraint too).
- Probe every export (`ffprobe`): codec, profile, resolution, fps, duration, audio
  streams, loudness. A file you didn't probe is a rumor.

### Audio & loudness

- **Measure integrated loudness (LUFS) + true peak (dBTP)**, per EBU R128 /
  ITU-R BS.1770 method. Broadcast target: **−23 LUFS, true peak ≤ −1 dBTP**.
  Streaming/social delivery commonly targets roughly **−14 to −16 LUFS** integrated
  with true peak ≤ −1 to −1.5 dBTP — platform normalization will turn down louder
  masters, so louder-than-target buys distortion, not volume. State which target you
  used; don't present a platform convention as a standard.
- Two-pass `loudnorm` (measure, then apply with measured values, linear mode when
  possible) beats one-pass guessing. High-pass voice ~70–90Hz to remove rumble;
  de-noise before compression; limiter is a ceiling, not a loudness strategy.
- Sample rates: 48kHz for video pipelines; deliverables AAC 128–192kbps stereo is
  transparent enough for speech/music mixes; keep a WAV/FLAC master.

### Motion graphics (code-driven: Remotion/GSAP/CSS class)

- **Frame-deterministic:** in Remotion, every visual state is a pure function of the
  frame (`useCurrentFrame`, `interpolate` with clamped extrapolation, `spring`).
  GSAP timelines inside Remotion must be paused and seeked by frame — never run on
  their own clock, or renders tear/skip. No ScrollTrigger in a render (no scroll).
- **Timing:** entrances ease-out, exits ease-in, moves ease-in-out, mechanical motion
  linear; stagger 30–80ms; most UI-style moves 150–500ms, hero moves up to ~800ms.
  Overshoot/spring only when the brand is playful.
- **Typography in motion:** kinetic type stays readable — hold each text state long
  enough to read it twice; animate words/phrases, not letter soup, unless it's a
  logo sting.
- **Licensing reality:** Remotion is source-available, not OSI open source — free for
  individuals and small orgs under its current terms, paid company license above
  that; check before promising commercial deliverables. GSAP became fully free after
  the Webflow acquisition (per 2026 sources) — verify current terms at use.

### Image

- Deliver in the size/format of use: AVIF/WebP for web photos, PNG for transparency/
  line art, JPEG fallback; responsive variants (`srcset`) instead of one giant file;
  strip metadata unless needed; color space sRGB for screen delivery.
- Thumbnails/covers: one focal subject, ≤ 3–4 words of large text, readable at
  ~120px wide, contrast against both light/dark platform themes, no clickbait the
  video doesn't pay off.
- Generated/edited images: check hands/text/edges at 100%, keep prompt/source and
  license record, label AI-generated media where platform/policy requires.

### 3D & real-time (Blender → glTF → three.js class)

- **Format:** glTF 2.0 binary **.glb** for delivery (single file), .gltf separate for
  debugging. glTF is Y-up, meters as units — model at real scale, apply transforms,
  let the exporter convert axes; never hand-rotate to compensate.
- **Materials:** Principled BSDF / metallic-roughness PBR with image textures is what
  exporters carry reliably; exotic node graphs get dropped silently. Bake lighting
  when the target is weak hardware or static scenes.
- **Budgets (starting points, tune per project):** mobile web hero model ≤ ~2MB,
  desktop ≤ ~5MB; textures ≤ 1024px mobile / 2048px desktop (4K only for hero
  surfaces); watch draw calls and triangle count, not just file size.
- **Optimization pipeline:** inspect first (`gltf-transform inspect` — know whether
  weight is geometry or textures), then dedup/flatten/join/weld/simplify, then
  compress last: Draco *or* Meshopt for geometry (never both; Meshopt also compresses
  animation and decodes fast, Draco often smaller), KTX2/Basis for GPU-resident
  textures (ETC1S color, UASTC normal/quality-critical) or WebP when download size
  matters more than VRAM. Wire matching decoders in the loader
  (`setDRACOLoader`/`setMeshoptDecoder`/`setKTX2Loader`) — compressed file + missing
  decoder = black screen.
- **Runtime:** cap pixel ratio (≤ 2, lower on weak devices), instancing for repeats,
  LOD/frustum culling for scenes, pause rendering when off-screen/hidden, loading
  progress + graceful fallback (poster image) when WebGL fails, reduced-motion and
  no-auto-rotate options, keyboard/touch alternatives for drag-only interactions.
- Keep the unoptimized source in version control; optimization is lossy and one-way.

### Accessibility for media

Captions for speech, transcripts for audio-only, audio description or described
version where feasible, no flashing > 3 times/second (seizure risk), pause/stop
controls for autoplaying motion, alt text/poster for video embeds, volume never
starts at full blast. WCAG 2.2 media criteria are the reference floor.

## Anti-patterns

**Lucas's anti-slop list, applied to media:**

- No generic **purple/blue gradient** backgrounds/titles as the default look; no
  indigo-violet identity with no subject reason.
- No **default characterless font** for captions/titles with default styling — caption
  typography is identity; pick and tune it.
- No **generic centered hero** title card opening every video; open on content.
- No **emoji as icons** in graphics/thumbnails/UI overlays; use real SVG icons.
- No **rows of identical cards** as the default explainer layout; vary composition,
  scale and rhythm with the information.

**General professional anti-patterns:**

- Logo intro / "hey guys" cold open on short-form; burying the payoff past the
  scroll-away point; promising in the thumbnail what the video doesn't deliver.
- Captions auto-generated and never proofread (names, numbers, negation errors),
  captions under platform UI, white text on bright footage with no backing.
- Music louder than voice; clipped/distorted peaks; loudness by ear; exporting mono
  by accident; 44.1kHz drift against 48kHz video timelines.
- Re-encoding an already-compressed file repeatedly (generation loss); uploading a
  starved bitrate and blaming the platform; wrong aspect with baked-in black bars
  that shrink the actual content.
- Random zooms/shakes/transitions on every cut; effects louder than the information;
  stock B-roll that contradicts the narration.
- 3D: shipping the raw 80MB .glb; 4K textures on a phone prop; Draco file with no
  decoder wired; no fallback when WebGL/model load fails; auto-rotating forever with
  no pause; modeling in centimeters and "fixing" scale in code.
- Using unlicensed music/fonts/models/voices; removing watermarks; presenting
  AI-generated people/voices as real without disclosure where required.
- Declaring "rendered/ready" from the timeline preview without watching the export
  and probing the file.

## Workflow

1. **Brief & delivery spec first.** Platform, aspect, duration target, audience,
   promise/hook, captions language, loudness target, file spec, deadline. For 3D:
   target devices and budgets. Write it down; specs discovered after export are
   rework.
2. **Script/beat sheet before timeline.** Hook line, beats with time estimates,
   payoff, CTA/loop point. For explainers: storyboard or frame list. Cutting without
   a beat sheet is wandering.
3. **Gather & verify assets.** Rights/license check per asset, organize
   `source/ project/ exports/` with dated versions, back up masters. Proxy media for
   weak hardware instead of suffering 4K timelines.
4. **Rough cut / blockout.** Story and rhythm only: selects, order, dead-air removal,
   placeholder graphics. Watch it muted (does it read?) and listen eyes-closed (does
   it make sense?).
5. **Fine cut + sound.** Precise cuts, B-roll/graphics, voice cleanup → music ducking
   → effects → loudness measure/normalize (two-pass) → true-peak check.
6. **Captions & graphics pass.** Transcribe, proofread names/numbers, time cards,
   style from the identity (font, backing, position in safe zone), export sidecar
   SRT/VTT alongside any burn-in.
7. **Color/finish.** Exposure/white-balance match first, creative grade second,
   check on a phone screen at normal brightness — that's the real cinema.
   For 3D: optimize pipeline (inspect → simplify → compress), wire decoders,
   loading/fallback states.
8. **Export from spec, then verify the artifact.** Probe the file; watch start to
   finish on target device/player; check safe zones in the real platform UI (draft/
   unlisted test); measure loudness of the *exported* file; captions sync spot-check
   at start/middle/end.
9. **Deliver with receipts.** Final file + source/project + caption sidecar + asset/
   license list + spec sheet (codec, resolution, fps, LUFS, duration). Publish only
   with explicit approval of exact file and destination.

Weak-model shortcut: hook in 2s, cut dead air, captions proofread inside safe zones,
voice louder than music, export 1080×1920 H.264 CRF 20 + AAC 48kHz, loudness measured
≈ −14…−16 LUFS / ≤ −1 dBTP, watch the export on a phone. That chain alone beats most
amateur uploads.

## Verification checklist

| Claim | Evidence required |
|---|---|
| "Hook works" | First 3s shown/described: payoff or question visible, no intro card |
| "Captions are correct" | Proofread transcript; sync checked at start/middle/end; safe-zone screenshot in platform UI |
| "Audio is professional" | Measured integrated LUFS + true peak of the exported file vs stated target |
| "Export meets spec" | `ffprobe` output: codec/profile, resolution, fps, duration, audio format |
| "Looks good on phone" | Watched on real device/player at normal brightness, start to finish |
| "Shorts-eligible" | Aspect square/vertical + duration ≤ 3min checked against current official help |
| "3D is performant" | File size, triangles, draw calls, texture sizes + FPS/frame-time on target-class device; decoders wired |
| "Assets are legal" | License list per music/font/model/stock asset, kept with the project |
| "Reproducible" | Project/source + settings saved; re-render path named |
| "Not generic / anti-slop" | Explicit check: no purple-blue gradient default, no emoji icons, no identical-card explainer, caption/title type has identity |

Never report "edited/rendered/ready to post" without watching the export and
measuring what the claim depends on. Name what you did not check (e.g., platform UI
not tested, loudness estimated not measured).

## Sources & credits

Original synthesis in ATLAS's own words. Sources informed specs, numbers and
pipelines; no source text is reproduced beyond short standard terms. Platform specs
and licenses change — verify at point of use.

| Source | URL | License | What was adapted |
|---|---|---|---|
| YouTube Help — Upload YouTube Shorts | https://support.google.com/youtube/answer/12779649?hl=en-eu | unknown (proprietary help, reference only) | Square/vertical + up-to-3-minutes eligibility, title limit |
| YouTube Help — Understand three-minute Shorts | https://support.google.com/youtube/answer/15424877?hl=en-GB | unknown (proprietary help, reference only) | 2024-10-15 eligibility date, copyright-claim caveat for >1min Shorts |
| FFmpeg documentation & filters | https://ffmpeg.org/documentation.html | unknown here — FFmpeg is LGPL/GPL depending on build; verify your build | Encoding, loudnorm two-pass, faststart/yuv420p delivery pattern |
| EBU R128 (loudness recommendation) | https://tech.ebu.ch/docs/r/r128v4_0.pdf | unknown (EBU publication, reference only) | −23 LUFS broadcast target, −1 dBTP true-peak ceiling, BS.1770 measurement |
| Khronos — glTF 2.0 specification | https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units | Royalty-free open standard (Khronos) | Y-up/meters units, .glb delivery format, PBR metallic-roughness |
| Blender Manual — glTF 2.0 add-on | https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html | unknown (verify; manual is CC-BY-SA per Blender project — confirm before reuse) | Exporter settings, Principled BSDF pattern, +Y Up conversion |
| three.js — GLTFLoader docs | https://threejs.org/docs/pages/GLTFLoader.html | unknown here (verify in repo; three.js is MIT) | Decoder wiring for Draco/Meshopt/KTX2 extensions |
| glTF Transform (CLI) | https://gltf-transform.dev/cli | unknown here (verify in repo) | Inspect → optimize pipeline, compress/texture-compress options |
| Remotion docs | https://www.remotion.dev/docs/ | Source-available, not OSI; free tier for individuals/small orgs, paid company license (verify current terms) | Frame-deterministic motion, interpolate/spring, render pipeline |
| GSAP (via 2026 integration research) | https://github.com/notedit/happy-skills/blob/HEAD/docs/gsap-video-pipeline-research.md | unknown here (reported fully free post-Webflow acquisition; verify) | Paused-timeline seeked by Remotion frame; easing vocabulary |
| W3C — WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | W3C Document License (reference) | Captions, flashing, pause/stop media criteria |
| web.dev — Web Vitals | https://web.dev/articles/vitals | unknown (reference) | CLS ≤ 0.1 constraint for embeds/posters |
| Lucas Gabriel — motion skill | https://github.com/lucsdevgg/motion | unknown — NOT VERIFIED in catalog; do not assume redistribution rights | Code-driven motion with accessibility gates (concept only) |
| Local skill — scroll-experience (`~/workspace/skills-externas/scroll-experience/SKILL.md`) | local file; metadata says vibeship-spawner-skills | Apache-2.0 (per file metadata; upstream URL not recorded) | Cinematic scroll narrative, parallax/sticky patterns |
| Local skill — premium-web-design (`~/workspace/skills-externas/premium-web-design/SKILL.md`) | local file, upstream not recorded | unknown | Anti-slop blacklist applied to titles/graphics/thumbnails |
| ATLAS web-studio modules | `knowledge/web-studio/` (02 visual, 05 performance) | CC BY 4.0 (ATLAS original) | Image treatment, performance budgets for media on pages |

Honest limits: YouTube does not publish exact safe-zone pixel margins or a required
Shorts resolution — 1080×1920 and safe-zone guidance here are delivery conventions to
verify in the live app. Streaming loudness figures (−14…−16 LUFS) are common
platform-normalization conventions, not an EBU/ITU standard; the standardized numbers
are EBU R128's −23 LUFS / −1 dBTP. Several tool licenses (FFmpeg build variant,
three.js, glTF Transform, GSAP, Blender Manual) are marked unknown where this session
did not open the license file itself — verify before redistribution.

## December 2026 additions (lote D)

- **Edit as text:** transcript (word timestamps) + EDL JSON with picks and
  rationale + cue sheet timed to spoken words; ffmpeg/Remotion execute the
  files. Every decision diffable and re-renderable; verify frames/contact
  sheet from the exported file, not the plan (synthesis, S52 + Quillwright
  pattern reviewed 2026-12-17).
- **3D done-gate:** build exits 0 AND manifest/validator says passed AND a
  human/agent actually looked at the preview render AND the GLB loads in the
  target engine. A log reading is not an asset proof (S50/S51 synthesis).
- **Motion budget first:** decide tooling cost (KB gz), animated properties
  (transform/opacity), and reduced-motion behavior before writing animation
  code; review when NOT to animate is part of the craft (S53).
- **Realism audit:** grade every visible layer real / styled / fake-real
  after building; fake-real (dead buttons, invented data) is a defect (S50).
