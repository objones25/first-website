---
name: check-site
description: Checks how the built site looks and behaves in every state that has broken before, namely desktop, tall, narrow and phone sizes, light and dark, and reduced motion. Use after any change to a component, the CSS or the copy, before opening a pull request, or when the user asks whether the site looks right.
---

# Check the site

1. `npm run typecheck && npm test && npm run build`, then `npm run preview -- --strictPort` in the background. Check the build, not the dev server: the prerendered pages exist only there.
2. `.claude/skills/check-site/scripts/shots.sh OUT_DIR` writes nine screenshots, with `OUT_DIR` outside the repo. Open each at full size; overlaps don't show in a contact sheet.
3. Phone sizes, in Chrome on the preview address, with this as page script. Take a screenshot, scroll each frame, and take more:

   ```js
   document.body.innerHTML = ['/', '/about'].map(p => `<iframe src="${p}" style="width:390px;height:760px;border:0;margin-right:20px"></iframe>`).join('')
   // later: frame.contentDocument.documentElement.style.colorScheme = 'dark' or 'light'
   ```

   Chrome's own window resize often does nothing, which is why these are frames.
4. Read the console for errors, then stop the preview and close the tab.

## What to look for

- Labels on the map over a town, or over the intro text. The tall and narrow shots caught both.
- Anything that flies in from a corner on load: the first frame must already be in place.
- Red on something that is not live, picked or reached.
- With reduced motion, each animation showing its finished state and the hero clip paused.
