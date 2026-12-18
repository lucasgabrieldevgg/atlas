# Deploying the ATLAS site

The site is fully static: HTML, CSS and JavaScript in one file, plus the
`agent-pack/` folder and `agent-pack.zip`. Any static host works. There is no
build step for the site itself.

## Current deployments (2026-12-18)

| | |
|---|---|
| Repository | https://github.com/lucsdevgg/atlas |
| Short link | https://atlas-lg.vercel.app |
| Auto-deploy production | https://atlas-zeta-six-81.vercel.app (`atlas` project, team `sanpedromicael-8758s-projects`) |

Pushes to `main` run `.github/workflows/deploy-site.yml`, which builds
`agent-pack.zip` and calls `scripts/deploy_vercel.py` to create a production
deployment in the Vercel project in `VERCEL_PROJECT_ID` (repository secrets:
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).

The short link `atlas-lg.vercel.app` lives in another Vercel account without a
Git integration, so it does **not** receive auto-deploys. Until that project is
re-pointed to this repository (or redeployed there), the auto-deployed build
lives at the production URL above.

### What was verified on the live host

- `/` returns 200 and serves the real page (not a Vercel login screen).
- `/agent-pack.zip` returns `application/zip` and its SHA-256 is identical to
  the local file.
- `/agent-pack/version.json` reports `0.7.7` (auto-deploy production URL).
- `.md` files are served as `text/markdown`, so browsers display them instead
  of downloading.

### Known limitation: `vercel.json` is not applied

Deployments created through the REST API **ignore `vercel.json`**. Redirects
and custom headers from that file had no effect, so they were removed rather
than left in place as a false promise. To get them: import the repo through the
Vercel dashboard (which requires the GitHub integration), or deploy with the
Vercel CLI, which does read the file.

## 1. Before deploying

Run the suite and make sure it is green:

```bash
python3 scripts/build_agent_pack.py
bash scripts/check_all.sh
```

If you changed `agent-pack/catalog/skills.json`, run
`python3 scripts/build_site.py` first. CI enforces it.

## 2. Publish these paths

```
index.html
agent-pack.zip
agent-pack/**            (needed: the site links into it)
```

Do **not** publish `.git/`, `legacy/`, `scripts/`, or `PLANO-DESENVOLVIMENTO.md`.
`legacy/` is the old PT-BR catalog; nothing links to it.

## 3. Origin, canonical and social preview

Already configured for the current deployment:

```html
<link rel="canonical" href="https://atlas-lg.vercel.app/">
<meta property="og:image" content="https://atlas-lg.vercel.app/assets/social-preview.png">
```

`assets/social-preview.png` is 1200×630, the size social crawlers expect.
`scripts/check_site.py` verifies that the image exists **and** is not excluded
by `.vercelignore` — a preview image inside an ignored folder 404s for every
crawler and the repo card stays blank.

Changing the domain means updating three places: `canonical`, `og:url`,
`og:image`/`twitter:image`. The suite fails if `og:image` breaks.

### GitHub repository card

The README starts with `assets/social-preview.png`, so a visitor sees it
immediately. GitHub's *social preview* (the card shown when the repo is shared
on social media) is a separate setting with **no public API**: it must be
uploaded by hand at
`Settings -> General -> Social preview -> Upload an image`.
Use the same `assets/social-preview.png`.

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

## 5. Deploying again

Pushes to `main` deploy automatically through `.github/workflows/deploy-site.yml`
using the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and
`VERCEL_PROJECT_ID`. The workflow rebuilds `agent-pack.zip` and runs
`scripts/deploy_vercel.py`, which uploads every file not excluded by
`.vercelignore` to Vercel production (`POST /v13/deployments`) and waits until
the deployment is `READY`.

Manual deploy from a checkout of `main`:

```bash
python3 scripts/build_agent_pack.py
VERCEL_TOKEN=... VERCEL_ORG_ID=... VERCEL_PROJECT_ID=... \
  python3 scripts/deploy_vercel.py
```

The short link `atlas-lg.vercel.app` is on another Vercel account; redeploying
that one still needs that account's dashboard or CLI.

## 6. Reference configuration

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

## 7. What is still not verified

Deployment has never been performed from this repository. The checks in
`scripts/check_all.sh` are static analysis plus local HTTP serving. Nobody has
confirmed rendering in a real browser, in a screen reader, or on the actual
host. Do that before announcing the site.
