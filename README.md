# Pylxyr, open source projects

A static React + Vite site that presents the public repositories of [Pylxyr](https://github.com/Pylxyr). It is deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## How the data flows

```
GitHub API --(scripts/snapshot.mjs, at build time)--> src/data/snapshot.json --> the page
```

- `scripts/snapshot.mjs` reads the public, non-fork repositories of the account: the latest 30 commits, the latest release with its notes, 52 weeks of activity, topics and license. The browser never calls the API.
- If the API cannot be reached (rate limit, offline) the existing `snapshot.json` is kept and the build goes on.
- The workflow runs on every push to `main`, by hand, and every 6 hours.

## What you can edit

| File | Purpose |
| --- | --- |
| `src/data/overrides.js` | `HIDE` (repositories to leave out), `PIN`, `FEATURE` (the rack, in order), `OVERRIDE` (hue and one-line blurb per repository) |
| `src/data/inventory.js` | Feature lists written from each project's code: title, how it works, and the file where it was found |

A repository that is in neither list appears under **More** on its own, with a hue derived from its name.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
npm run snapshot   # refresh src/data/snapshot.json (set GITHUB_TOKEN to avoid the rate limit)
npm run build
```

## Renaming the repository

The Vite `base` path is taken from `GITHUB_REPOSITORY` in Actions, so a rename needs no code change. A repository named `<user>.github.io` is served from `/`.
