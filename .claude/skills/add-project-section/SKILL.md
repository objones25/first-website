---
name: add-project-section
description: Adds a project to the home page, or replaces the picture a section or the hero shows, from recorded data to pull request. Use when the user wants a new project on the site, a section or the hero redesigned, or a different animation for a project.
---

# Add or redraw a project section

1. **Look at the live page first**, in Chrome, before proposing anything. A proposal made from the code alone was turned down as making no sense.
2. **Open the real thing**: run the app, play the footage, read the output. Pick what to show from that, by the "Show the real thing" rule in `CLAUDE.md`. Don't start from the data files and ask what could be drawn from them; that produced every rejected mock-up. The `objones:film-the-app` skill records a running app, and `objones:project-showcase` helps choose.
3. **Mock up one section with the real data and wait for the user's approval.** Look at a screenshot of the mock beside the live hero, and check it against the rejected list in `CLAUDE.md` before showing it. If it matches anything there, don't show it. For the Pokemon hero, the approved version was real gameplay beside a map drawn from the game's own files. Three sections mocked up at once were all rejected.
4. **Extract any data it needs** with a function and a flag in `scripts/extract-data.py`, and list its source in the `update-site-data` skill. Logic that can be wrong gets a test beside it, like `scripts/test_kanto.py`. Compare the output with the approved mock's data.
5. **Build it**: a component in `src/components/home/`, its data's type in `types.ts`, a `<section id>` in `src/pages/Home.tsx`, styles in `src/index.css`. Animate only what moves in the real thing. Start animations with `useSeen` and give `reducedMotion()` the finished state.
6. **Remove what it replaced**: component, styles, data fields, media files, and copy elsewhere that describes the old picture.
7. If the project had its own address, add it to `redirects` in `src/data/projects.ts`. If the CV lists the project, check that the two agree.
8. Check the copy with the Pangram MCP server, then run the `check-site` skill.
