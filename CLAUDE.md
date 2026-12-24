# CLAUDE.md

Owen Jones's portfolio, owenbeckettjones.com: a React + Vite SPA on GitHub Pages, plus one Cloudflare Worker in `workers/`. This file holds what the code can't show. Commands are in `package.json`; `npm test` also covers `src/lib` and `prerender`.

## Content rules

- Copy states only facts the owner supplied: `src/data/profile.ts`, the project repos, and what the owner says. No invented claims, numbers, dates or courses. Check new copy with the Pangram MCP server; the owner dislikes AI-sounding text and stats bolted onto traits.
- The owner's email is `profile.email`. Never write it anywhere else, except `cv/cv.tex`, which can't import it. Never put the owner's personal Gmail or phone number in the repo.
- Course codes use `CMPSC`, not `CS`.
- `youtube-agent` and `marginalia` are private repos: never link to them. Don't show the YouTube agent's marking form, watch history or marks; the `reason` text on each video is fine to show (owner, 2026-12-24).
- `deep-retrieval` is a team paper: show the PDF, the demo, the team line and the demo's own numbers (owner, 2026-12-24), and add no summaries or findings of your own.
- The CMPSC 291K paper is not on the site until its coauthors decide.
- The CV (`cv/cv.tex`) states the same facts as the site. Change one, check the other, run `npm run cv`, commit the PDF.

## Data

The home page reads `public/data/*.json`, written by `scripts/extract-data.py` from the project repos (its docstring has the command). Run it by hand when a project has new results. Every number is recorded, not simulated. The Pokemon tiles (`--steps`) come from replaying seed 0 with the run9 checkpoint. The YouTube section shows the `youtube-feed` worker's list; `youtube.json` is one recorded day, shown only when the feed is unset or fails, and labelled as such.

## Design

One scrolling page: each project gets a section with one animation drawn from its own data, plus About. No project pages. White page (near-black in the system's dark theme), Geist, one red accent that marks only what is live, picked or reached. No text under 13px, targets at least 44px. The Marginalia brain is the brain-map skill's `brain.js`; `src/brain/moves.js` is changed from the skill so it never touches the address or history. Old addresses redirect through `redirects` in `src/data/projects.ts` to the page's sections; the build gives each a noindexed file so it answers with a 200.

## Build and deploy

- The build writes one HTML file per route with its own head (`prerender/`) and fails if a page has no share image: after changing a page's title or description, run `npm run og` and commit `public/og/`.
- Pushing to `main` deploys the site. Workers deploy by hand (`npm run deploy` in the worker's folder), never from CI.
- `VITE_YOUTUBE_FEED_URL` (a GitHub Actions secret) is the `youtube-feed` worker's address. Unset, the YouTube page shows a recorded list instead.
- The root `CNAME` file does nothing; the domain is set in the repo's Pages settings.
