# mikelgore.com

Personal site for projects, books, and things being learned. Static site served by a Cloudflare Worker from this repo.

## Decap CMS prototype (feature/decap-admin branch)

This branch prototypes a Decap CMS editor at `/admin/` on the preview deployment only. It is not merged to `main`, and the live site is unchanged.

Editable in the prototype: title and intro (`content/site.json`), the five Socratic questions (`content/questions.json`), and the 64-book shelf (`content/books.json`). The page template is `templates/index.template.html`. Run `node scripts/build.mjs` (or `npm run build`) to regenerate `index.html` and `admin/seed.js` from the template and content files. The committed `index.html` on this branch is already generated, so the preview deployment renders correctly even though the Workers Builds build command is blank.

Backend: `test-repo`, in-memory only, preloaded with the real content files by `admin/seed.js`. Edits in the prototype editor do not save to GitHub and disappear on reload. No secret is in this repo.

## Before merging anything like this to main

1. Set the Cloudflare Workers Builds build command to `node scripts/build.mjs`. That setting is shared with `main`, so change it only as part of the merge decision. Without it, Decap saves to content files would not change the served page.
2. Switch `admin/config.yml` from `test-repo` to the GitHub backend (repo `Mikelgore/mikelgore.com`, branch `main`, `base_url` pointing at an OAuth proxy) and remove the seed script tag from `admin/index.html`.
3. Real GitHub saving needs a GitHub OAuth App plus a small OAuth proxy Worker holding the client secret as a Worker secret, never in this repo. The OAuth App callback URL points at the proxy, and the proxy returns the token to Decap. Only GitHub accounts with push access to this repo can then save.

## Editing without the CMS

Edit the content files or the template, run the build script, check `git status`, commit, and push. Pushing to `main` publishes through Cloudflare Workers Builds.

Preview branch: Decap admin prototype. Saves are in-memory only until GitHub OAuth is configured.
Preview command fixed to wrangler versions upload on Dec 23, 2026.
CMS auth Worker source added Dec 23, 2026.
