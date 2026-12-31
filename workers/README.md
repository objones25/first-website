# Workers

One Cloudflare Worker, `youtube-feed`, which stores and serves the YouTube agent's daily list for the home page's YouTube section. It is an npm workspace with shared code in `shared/`, so another worker can be added beside it.

| Worker | Auth | Serves |
| --- | --- | --- |
| `youtube-feed` | reads: none; writes: `PUBLISH_TOKEN` as a bearer token; both rate-limited per IP | `GET /`, `PUT /` |

## Commands

From `workers/`:

```bash
npm install          # once
npm test             # vitest
npm run typecheck
npm run build:check  # wrangler deploy --dry-run
```

From `workers/youtube-feed/`: `npm run dev` (`wrangler dev`) and `npm run deploy` (`wrangler deploy`, never run by CI). The worker refuses a list that `isFeed` in `src/lib/feed.ts` rejects, so deploy it again after changing that check.

## Configuration

- The `[[ratelimits]]` block needs no setup in the Cloudflare dashboard; `namespace_id` is a number chosen here.
- `PUBLISH_TOKEN` is set with `wrangler secret put PUBLISH_TOKEN` from the worker's folder. The youtube-agent server holds the same value as `FEED_TOKEN`. `.dev.vars.example` names what `wrangler dev` needs.
