---
name: update-site-data
description: Refreshes the recorded data and media the home page shows, from the project repos on this machine. Use when a project has new results, when the user asks to update the site's numbers, data, videos or share images, or when a commit is blocked because a video is too large.
---

# Update the site's data

## Where the sources are

| Flag | Source on this machine |
| --- | --- |
| `--pokemon` | `/Volumes/External_Hard_Drive/Python_Projects/pokemon-red-ppo` (external drive; ask the user to plug it in if missing) |
| `--steps` | seed 0's per-step replay of the run9 checkpoint, one row per step: map id, x, y, ... Not in any repo. If it is gone, ask the user before regenerating it; the replay needs the ROM, which never goes into this repo or any upload |
| `--llm` | `~/Python_Projects/llm-from-scratch-v2` (reads `.health_report/out` and `artifacts/padding_example.json`) |
| `--retrieval` | `/Volumes/External_Hard_Drive/Python_Projects/deep-retrieval-CS291A` (reads `demo/site/showcase.json`) |
| `--youtube` | `~/Python_Projects/youtube-agent/data/youtube_agent.sqlite` |
| `--marginalia` | the app's own database under `~/Library/Application Support/Marginalia/` |

Run only the flags whose project changed; each writes one file in `public/data/`. Check the numbers the copy quotes still match (for example the HM01 count and median step) and fix the copy in `src/pages/Home.tsx` if they moved.

## Videos and the commit hook

The commit hook blocks any file over 10 MB. Re-encode instead of leaving the video out:

```bash
ffmpeg -i in.mp4 -vn -af volumedetect -f null - 2>&1 | grep mean_volume   # is there real sound?
ffmpeg -y -i in.mp4 -c:v libx264 -preset slow -crf 33 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart out.mp4
```

Keep the audio when the check shows sound (mean above about -60 dB), else add `-an`. Look at a frame (`ffmpeg -ss 60 -i out.mp4 -frames:v 1 f.png`) to confirm text is still readable, and keep the original outside the repo until the user has watched the new one.

## After changing titles or the CV

`npm run og` for share images, `npm run cv` for the CV PDF; commit both outputs.
