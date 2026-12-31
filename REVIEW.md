# Review rules

Mistakes this repository has really had, for the reviewer in `.github/factory/review.md`. The project's rules are in `CLAUDE.md`.

- A canvas or SVG sized from a parent's `clientWidth` when that parent has padding. The width counts the padding, so the picture runs past the text and phones scroll sideways.
- An effect that starts a fetch, a socket or a timer and doesn't stop it, or ignore its result, on cleanup. One page opened a socket after the visitor had left it.
- A load that can fail but only handles success. The page then says "loading" forever instead of saying that it failed.
- `video.play()` whose rejection isn't handled for both `NotAllowedError` (autoplay refused) and `AbortError` (a pause or a page change interrupted it). Either one is normal and must not surface as an error. `playVideo` in `src/lib/` handles both.
- A worker's origin check that is skipped when the `Origin` header is missing, such as `if (origin && !isAllowedOrigin(origin))`. Any script without the header gets through.
- A worker that passes a caller's parameters to a paid or limited API, or uses them as storage keys, without an allowlist and a rate limit. Anyone can then use up the quota.
