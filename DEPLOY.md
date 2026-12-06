# Deploying the ATLAS site

The site is fully static: HTML, CSS and JavaScript in one file, plus the
`agent-pack/` folder and `agent-pack.zip`. Any static host works. There is no
build step for the site itself.

## 1. Before deploying

Run the suite and make sure it is green:

```bash
python3 scripts/build_agent_pack.py
bash scripts/check_all.sh
```

If you changed `agent-pack/catalog/skills.json`, run
`python3 scripts/sync_site_catalog.py` first. CI enforces both.

## 2. Publish these paths

```
index.html
agent-pack.zip
agent-pack/**            (needed: the site links into it)
```

Do **not** publish `.git/`, `legacy/`, `scripts/`, or `PLANO-DESENVOLVIMENTO.md`.
`legacy/` is the old PT-BR catalog; nothing links to it.

## 3. Set the real origin (required before going live)

`index.html` intentionally ships **without** an absolute `og:image` or
`<link rel="canonical">`, because a placeholder URL would be worse than none.
Once you know the domain, add inside `<head>`:

```html
<link rel="canonical" href="https://YOUR-DOMAIN/">
<meta property="og:url" content="https://YOUR-DOMAIN/">
<meta property="og:image" content="https://YOUR-DOMAIN/atlas-preview.png">
```

Then add `scripts/check_site.py` coverage for the origin, or at minimum
re-run the suite.

## 4. Dot-directories: the one real hosting risk

`agent-pack/.agents/skills/` contains dot-directories. Most static hosts
**skip dotfiles by default**. The site does not link there: it links to
`agent-pack/skills/...`, a generated mirror created by
`scripts/sync_skill_mirror.py`.

Verify after deploying:

```bash
curl -I https://YOUR-DOMAIN/agent-pack/skills/atlas-web-studio/SKILL.md   # expect 200
curl -I https://YOUR-DOMAIN/agent-pack.zip                               # expect 200
```

If `/agent-pack/skills/` 404s, check whether your host ignores a directory
name for another reason and adjust `firebase.json` / `vercel.json` / `_headers`
accordingly.

### Firebase Hosting note

Firebase Hosting ignores files matching `**/.*` unless `ignore` is overridden.
If you deploy to Firebase, the mirror already avoids the issue for linked
files, but the *downloaded zip* still contains `.agents/` — which is correct,
because the pack needs the real paths once extracted.

## 5. Reference configuration

Firebase Hosting (`firebase.json`), kept out of the repo root so the repo stays
host-agnostic:

```json
{
  "hosting": {
    "public": ".",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**", "legacy/**", "scripts/**"],
    "headers": [
      { "source": "/agent-pack.zip", "headers": [{ "key": "Content-Type", "value": "application/zip" }] },
      { "source": "**/*.@(md|json)", "headers": [{ "key": "Content-Type", "value": "text/plain; charset=utf-8" }] }
    ]
  }
}
```

Serving `.md` as `text/plain` matters: browsers otherwise download or mangle
the module pages the site links to.

## 6. What is still not verified

Deployment has never been performed from this repository. The checks in
`scripts/check_all.sh` are static analysis plus local HTTP serving. Nobody has
confirmed rendering in a real browser, in a screen reader, or on the actual
host. Do that before announcing the site.
