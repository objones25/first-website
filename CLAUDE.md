# CLAUDE.md

Owen Jones's portfolio, owenbeckettjones.com: a React + Vite SPA on GitHub Pages, plus one Cloudflare Worker in `workers/`. This file holds what the code can't show; commands are in `package.json`.

## Project rules

- **Look before proposing.** Open the live site in Chrome before suggesting a design change.
- **Mock first, one section at a time.** A new picture or layout is a mock-up with real data until the owner approves it. Don't draw the next section until this one is approved.
- **Show what the owner named.** If they ask for a dashboard, the dashboard is on screen, not behind a link. If you think something else is better, say so before drawing it.
- **Work on a branch and open a pull request.** Pushing to `main` deploys the site. The owner merges.
- **Check the built page**, not only the tests: run the `check-site` skill before opening the pull request.
- **Remove what you replace** in the same pull request: components, styles, data, media, and copy that describes the old version.
- **Keep the repo to what the site needs.** Audits, plans, specs, mock-ups and notes stay out of it. Large originals stay in the project they came from.
- **Repeatable work is a skill** in `.claude/skills/`: `add-project-section`, `update-site-data`, `check-site`. If you do something by hand twice, add or fix a skill.

## Content rules

- Copy states only facts the owner supplied: `src/data/profile.ts`, the project repos, and what the owner says. No invented claims, numbers, dates or courses. Check new copy with the Pangram MCP server; the owner dislikes AI-sounding text and stats bolted onto traits.
- The owner's email is `profile.email`. Never write it anywhere else, except `cv/cv.tex`, which can't import it. Never put the owner's personal Gmail or phone number in the repo.
- Course codes use `CMPSC`, not `CS`.
- `youtube-agent` and `marginalia` are private repos: never link to them. Don't show the YouTube agent's marking form, watch history or marks; the `reason` text on each video is fine to show (owner, 2026-12-24).
- `deep-retrieval` is a team paper: show the PDF, the demo, the team line and the demo's own numbers (owner, 2026-12-24), and add no summaries or findings of your own.
- The CMPSC 291K paper is not on the site until its coauthors decide.
- The CV (`cv/cv.tex`) states the same facts as the site. Change one, check the other, run `npm run cv`, commit the PDF.

## Data

- `public/data/*.json` is written by `scripts/extract-data.py` from the project repos; the `update-site-data` skill has the sources and steps. Every number is recorded, not simulated.
- The hero's map is drawn by `scripts/kanto.py` from the game's layout data. No game art is copied into it.
- The YouTube section shows the `youtube-feed` worker's list. `youtube.json` is one recorded day, shown only when the feed is unset or fails, and labelled as such.

## Design

- One scrolling page plus About, no project pages. The hero is the 64 Pokemon games on the map of Kanto.
- **Show the real thing.** A section shows the project itself: footage of it running, its own screen, a place drawn from its own files, or the text it produced. If none of those is worth looking at, use a few words and a link. Never invent a widget, diagram or chart to fill a section.
- **Rejected as slop by the owner:** gray boxes or bars standing in for data, a timetable chart of the games, a made-up search box with results that reorder, a grid of little pages filling with lines, and the same heading, paragraph, links and widget for every project. Don't bring these back in another form.
- Each section takes its layout from what it shows. If another project's content would fit the layout unchanged, start again.
- White page, near-black in the system's dark theme, Geist. One red accent marks only what is live, picked or reached. No text under 13px, targets at least 44px.
- The Marginalia brain is the brain-map skill's `brain.js`. `src/brain/moves.js` is changed from the skill so it never touches the address or history.
- Old addresses redirect to the page's sections through `redirects` in `src/data/projects.ts`; the build gives each a noindexed file so it answers with a 200.

## Build and deploy

- The build writes one HTML file per route with its own head (`prerender/`) and fails if a page has no share image: after changing a page's title or description, run `npm run og` and commit `public/og/`.
- Workers deploy by hand (`npm run deploy` in the worker's folder), never from CI.
- `VITE_YOUTUBE_FEED_URL` (a GitHub Actions secret) is the `youtube-feed` worker's address. Unset, the YouTube section shows the recorded list.
- The domain is set in the repo's Pages settings, not in a `CNAME` file.
