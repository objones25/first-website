# CLAUDE.md

Owen Jones's portfolio, owenbeckettjones.com: a React + Vite SPA on GitHub Pages, plus one Cloudflare Worker. Commands are in `package.json`.

## Map

| Where | What |
| --- | --- |
| `src/pages/Home.tsx` | the one scrolling page, a `<section id>` per project; `About.tsx` is the other page |
| `src/components/home/` | what each section shows; the pictures on the About page are one level up |
| `src/data/` | facts: `profile.ts`, earlier projects and old addresses (`projects.ts`), page titles |
| `src/brain/`, `src/atelier/` | code copied from the brain-map skill and the atelier plugin |
| `public/data/`, `public/projects/` | recorded data and media, written from the project repos |
| `prerender/`, `scripts/` | a file per route at build time; data, share images and the CV |
| `cv/cv.tex` | the CV, built with `npm run cv` |
| `workers/youtube-feed/` | the live video list |
| `.github/factory/`, `REVIEW.md` | the merge gate on each pull request and the weekly scan; past mistakes the reviewer looks for |

| Job | Skill |
| --- | --- |
| Add or redraw a section on either page, change the site's look, or write copy | `add-project-section`, before Atelier or any other design skill; the owner's verdicts are in its `examples.md` |
| Refresh data, footage or share images | `update-site-data` |
| Check the built page before a pull request | `check-site` |

## How we work

1. **Look first.** Open the live site in Chrome before suggesting a design change.
2. **Mock up one section** with real data. The next one waits until the owner approves this one. A new look for the whole site starts the same way, even when the owner says to do whatever you want.
3. **Build it on a branch, run `check-site`, open a pull request.** Pushing to `main` deploys. The owner merges.
4. **Refine the skill you used.** Each correction from the owner goes into that skill or its `examples.md`, in the same pull request, as the owner's words and what to do instead. Tell the owner which of these files changed. Replace or shorten a line before adding one. A job done by hand twice becomes a skill.

When to decide and when to ask:

- If the owner approves a design and changes only its words, fix the words and build it.
- If the owner comments on only part of a design, the rest is not approved yet: fix that part and ask.
- If the owner names what to show, show that on screen, not behind a link. Say so before drawing something else.
- If the owner says stop, stop building and settle what they raised in the chat first.
- If a fact isn't in a project repo or from the owner, ask or leave it out.
- If something is replaced, remove its component, styles, data, media and copy in the same pull request.

Keep audits, plans, mock-ups and notes out of the repo.

## Content rules

- No invented claims, numbers, dates or courses. Facts come from `src/data/profile.ts`, the project repos and the owner.
- The owner's email is `profile.email`. Never write it anywhere else, except `cv/cv.tex`, which can't import it. Never put the owner's personal Gmail or phone number in the repo.
- Never move sentences here from an application, a transcript or another page of this site, even reworded. Take the fact, write it so it makes sense in this passage, and make the passage tell a story. The About page can name a project but doesn't retell its section on the home page.
- Keep PlungeAI off the About page; it stays on the CV (owner, 2026-12-27).
- Start each project's text with why the owner built it, in their words. Leave out what a project cost.
- Before writing about PlungeAI, read "Rules for using PlungeAI" in the owner's private job search repo (the `add-project-section` skill says where). Never name a client.
- Course codes use `CMPSC`, not `CS`.
- `youtube-agent` and `marginalia` are private repos: never link to them. Don't show the YouTube agent's marking form, watch history or marks; the `reason` text on each video is fine (owner, 2026-12-24).
- `deep-retrieval` is a team paper: show the PDF, the demo, the team line and the demo's own numbers, and add no findings of your own (owner, 2026-12-24). That the model learned to remove words is the owner's line (2026-12-26).
- The CMPSC 291K paper is not on the site until its coauthors decide.
- The CV states the same facts as the site. Change one, check the other.

## Design

- **Show the real thing**: footage of the project running, its own screen, a place drawn from its own files, or the text it produced. If none is worth looking at, use a few words and a link. Widgets are welcome, whether your own, a plugin's or a changed one, if they are well made and make sense for this subject (owner, 2026-12-26). Never add one to fill a section. "Visually interesting" doesn't mean animated: move something only when the movement shows something. A stranger should see what the picture has to do with the project without reading a caption.
- Each section takes its layout from what it shows. If another project's content would fit unchanged, start again.
- White page, near-black in the system's dark theme, Geist. One red accent marks only what is live, picked, reached or corrected. No green. No text under 13px, targets at least 44px.

## Traps

- `public/data/*.json` is recorded, not simulated. `youtube.json` is one recorded day, shown only when the live feed is unset or fails, and labelled as such.
- `useData` adds the build's id to each data address, so a returning visitor never gets new code with old data. Load data only through it.
- An element with `id="atelier"` stops the atelier plugin's scripts from loading, so that section is `#library`.
- `src/brain/moves.js` differs from the skill's copy so that it never touches the address or history.
- Old addresses redirect through `redirects` in `src/data/projects.ts`; the build gives each a noindexed file so it answers with a 200.
- After changing a page's title or description, run `npm run og` and commit `public/og/`, or the build fails.
- Workers deploy by hand (`npm run deploy` in the worker's folder), never from CI. `VITE_YOUTUBE_FEED_URL` (a GitHub Actions secret) is the worker's address.
- The domain is set in the repo's Pages settings, not in a `CNAME` file.
