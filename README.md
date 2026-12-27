# mikelgore.com

Personal site for projects, books, and things being learned. Static site served by a Cloudflare Worker from this repo. Pushing to `main` publishes through Cloudflare Workers Builds, which runs `node scripts/build.mjs` before deploying.

## Library pages

The full pages from the original Google Site live at their original addresses (`/education`, `/rmf`, `/zero-trust` and so on) as plain HTML, one `index.html` per folder, sharing `assets/pages.css`. Pictures are in `images/pages/`. The interactive infographics in `infographics/` load third-party chart scripts, so `_headers` sandboxes them away from this site's origin; keep that rule.

## Editing

Edit visually with [Site Studio](https://site-studio.mikel-goretech.workers.dev). Its code, and the GitHub sign-in Worker `mikelgore-cms-auth`, are in the private `site-studio` repo. Each publish is one commit to `main`, which auto-deploys.

The home page is built from `templates/index.template.html` and the JSON files in `content/`; never edit the generated `index.html`. If you change `scripts/build.mjs`, update the matching adapter in `site-studio`.

## Editing by hand

Edit the content files or the template, run `node scripts/build.mjs`, check `git status`, commit, and push. Never a broad `git add`: this is a public repo that auto-deploys and serves from its root, so check every file before committing. `.gitignore` and `.assetsignore` guardrails are in place; keep them.
