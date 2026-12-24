# mikelgore.com

Personal site for projects, books, and things being learned. Static site served by a Cloudflare Worker from this repo. Pushing to `main` publishes through Cloudflare Workers Builds, which runs `node scripts/build.mjs` before deploying.

## Editing with Decap CMS

The editor lives at https://mikelgore.com/admin/ . Sign-in is GitHub, through the `mikelgore-cms-auth` Worker (`cms-auth/` in this repo) and the "mikelgore.com CMS" GitHub App, installed only on this repo with contents read/write. Only GitHub accounts with push access can save. Each save commits content files to `main` and auto-deploys.

Editable: title and intro (`content/site.json`), the five Socratic questions (`content/questions.json`), and the book shelf (`content/books.json`). The page template is `templates/index.template.html`.

The OAuth client secret lives only as an encrypted Worker secret on `mikelgore-cms-auth`, never in this repo. Do not add it to `cms-auth/wrangler.jsonc`, whatever the Cloudflare dashboard banner suggests. `keep_vars` is set there so Git deploys keep the dashboard secrets.

## Editing without the CMS

Edit the content files or the template, run `node scripts/build.mjs`, check `git status`, commit, and push. Never a broad `git add`: this is a public repo that auto-deploys and serves from its root, so check every file before committing. `.gitignore` and `.assetsignore` guardrails are in place; keep them.
