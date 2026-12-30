---
name: add-project-section
description: Adds or redraws a section of the home or About page, or changes the site's look, from looking at the real project to an open pull request, and writes the copy. Use first, before Atelier or another design skill, when the user wants a new project on the site, a section, the hero or the whole site redesigned or made more interesting, a different picture for a project, or text rewritten.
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

**1 and 2. Look.** Choose what to show from the running project, not from its data files. Starting from the data and asking what could be drawn produced most of the rejected mock-ups. Find out why the owner built it and what a stranger should take from it, because the section exists to answer that. Look first in the owner's job search repo (`~/Python_Projects/ai-job-search/.claude/skills/job-application-assistant/`): `01-candidate-profile.md` has their reasons, `03-writing-style.md` the lines they rejected and `08-application-forms.md` their stories. Ask only for what isn't there. That repo is private and this one is public: copy only the reason or story the text needs, never contact details, a client's name or anything marked as not for use. The `objones:film-the-app` skill records a running app.

**3. Mock up.** Open. Any layout, as long as it comes from this project. Draw the thing itself, or an image that comes out of the project's own words and idea, never a metaphor from outside it. When the point is a way of working, ask the owner for the thinking behind it and draw that; its files side by side were rejected. If a stranger would ask what the picture has to do with the project, or needs the caption to read it, pick something else. Start with a still design. A list of facts (courses, plugins) gets its interest from type and layout, not motion. If movement shows something, a drawing animates once and stays; only footage and live pieces like the dinosaur keep moving. You can build your own widgets, or use and change pieces from Atelier and other design plugins, if the result is well made and makes sense for this subject. If two answers or results are shown side by side, check the rest of the results and tell the owner when the pair flatters one of them.

Write the words with the `objones:describe-my-work` skill and show them to the owner in the chat, apart from the design. Check each fact against the project's current code and settings and, if it has one, its live output, not against the old copy.

Take a screenshot and compare it with the rejected list and the copy pairs in `examples.md`. If anything matches, go back to step 2 and pick something else to show. After two rejected ideas, stop drawing and ask what the owner wants people to see. Publish the mock-up as a private artifact.

**4. Approval.** A comment on one sentence is not approval of the rest. Fix the sentence and ask about the design.

**5. Build.**
- Data: a function and flag in `scripts/extract-data.py`, its source listed in the `update-site-data` skill, its type in `types.ts`. Compare the output with the approved mock-up's data.
- Component in `src/components/home/`, `<section id>` in `src/pages/Home.tsx`, styles in `src/index.css`. Logic that can be wrong goes in `src/lib/` or `scripts/` with a test written first, like `src/lib/edits.test.ts`.
- Start animations with `useSeen`, and show the finished state when `reducedMotion()` is true. Anything that keeps moving needs a pause button.
- Remove the old component, styles, data fields, media and copy.
- Add the project's old address, if it had one, to `redirects` in `src/data/projects.ts`. Check that the CV agrees.

**6. Check.** Run the copy through the Pangram MCP server. It is a hint, not a gate: the owner's own words score best, so use them. Then run `check-site`. If it finds something, fix it and run it again.

**7. Record.** Put the owner's verdicts in `examples.md`, and a lesson that applies to every section in this file or `CLAUDE.md`, in the same pull request. Tell the owner which of these files changed and what they now say.
