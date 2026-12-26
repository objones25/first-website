---
name: add-project-section
description: Adds a project to the home page, or redraws a section or the hero, from looking at the real project to an open pull request, and writes the section's copy. Use when the user wants a new project on the site, a section or the hero redesigned, a different picture for a project, or section text rewritten.
---

# Add or redraw a project section

Read [examples.md](examples.md) first: what the owner approved, what they rejected, and their words. Nothing on its rejected list comes back in another form.

Copy this checklist and tick it off:

```text
- [ ] 1. Looked at the live page in Chrome
- [ ] 2. Opened the real project: ran it, played it or read its output
- [ ] 3. Mock-up of this one section, real data, checked against examples.md
- [ ] 4. Owner approved it
- [ ] 5. Built, and what it replaced removed
- [ ] 6. check-site passes
- [ ] 7. This skill and examples.md updated with what the owner said
```

**1 and 2. Look.** Choose what to show from the running project, not from its data files. Starting from the data and asking what could be drawn produced every rejected mock-up. The `objones:film-the-app` skill records a running app.

**3. Mock up.** Open. Any layout, as long as it comes from this project. Take a screenshot and compare it with the rejected list and the copy pairs in `examples.md`. If anything matches, go back to step 2 and pick something else to show. Publish the mock-up as a private artifact.

**4. Approval.** A comment on one sentence is not approval of the rest. Fix the sentence and ask about the design.

**5. Build.**
- Data: a function and flag in `scripts/extract-data.py`, its source listed in the `update-site-data` skill, its type in `types.ts`. Compare the output with the approved mock-up's data.
- Component in `src/components/home/`, `<section id>` in `src/pages/Home.tsx`, styles in `src/index.css`. Logic that can be wrong goes in `src/lib/` or `scripts/` with a test written first, like `src/lib/edits.test.ts`.
- Start animations with `useSeen`, and show the finished state when `reducedMotion()` is true. Anything that keeps moving needs a pause button.
- Remove the old component, styles, data fields, media and copy.
- Add the project's old address, if it had one, to `redirects` in `src/data/projects.ts`. Check that the CV agrees.

**6. Check.** Run the copy through the Pangram MCP server. It is a hint, not a gate: the owner's own words score best, so use them. Then run `check-site`. If it finds something, fix it and run it again.
