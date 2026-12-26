---
name: check-site
description: Checks how the built site looks and behaves in every state that has broken before, namely desktop, tall, narrow and phone sizes, light and dark, and reduced motion. Use after any change to a component, the CSS or the copy, before opening a pull request, or when the user asks whether the site looks right.
---

# Check the site

Needs Google Chrome; `CHROME_PATH` points the script at another copy. If any step finds a problem, fix it and start again at step 1, because the later steps look at the build.

1. `npm run typecheck && npm test && npm run build`, then `npm run preview -- --strictPort` in the background. Check the build, not the dev server: the prerendered pages exist only there.
2. `.claude/skills/check-site/scripts/shots.sh OUT_DIR` writes nine screenshots, with `OUT_DIR` outside the repo. Open each at full size; overlaps don't show in a contact sheet.
3. Phone sizes, in Chrome on the preview address, with this as page script. Take a screenshot, scroll each frame, and take more:

   ```js
   document.body.innerHTML = ['/', '/about'].map(p => `<iframe src="${p}" style="width:390px;height:760px;border:0;margin-right:20px"></iframe>`).join('')
   // later: frame.contentDocument.documentElement.style.colorScheme = 'dark' or 'light'
   ```

   Chrome's own window resize often does nothing, which is why these are frames.
   Each frame's `scrollWidth` should equal its width.
4. Open an address with a section in it (`/#retrieval`). The section's top line should sit 24px below the top of the window, and stay there while the data loads.
5. Read the console for errors, then stop the preview and close the tab.
6. If a file in `public/data/` changed shape, check a returning visitor too: serve the live version with caching on, load it, then serve the new build at the same address and load it again. The language model redraw passed every other check and still crashed the live page this way.
7. If something broke that this list would have missed, add it below.

After the owner merges, wait for the deploy (`gh run list --branch main`), then open the live page in their Chrome, which still holds the last version's files. The crash after the language model redraw showed only there.

## What to look for

- Labels on the map over a town, or over the intro text. The tall and narrow shots caught both.
- Anything that flies in from a corner on load: the first frame must already be in place.
- Marks showing before an animation starts, such as red dots where the pen strokes will be. Catch them by jumping to the section and taking a screenshot at once.
- Red on something that is not live, picked or reached.
- Text laid over a picture or above a line (the red corrections, the Atelier text) at 390, 768, 900 and 1100px wide. The dinosaur's tail ran into the text at 900.
- A canvas or SVG sized from its parent's `clientWidth`, which counts padding: the language model's arcs ran 48px past the text and scrolled phones sideways.
- With reduced motion, each animation showing its finished state and the hero clip paused. The wall of rules on the About page is the exception: it stays up until its button is pressed.
