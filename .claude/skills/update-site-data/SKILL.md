---
name: update-site-data
description: Refreshes the recorded data and media the home page shows, from the project repos on this machine. Use when a project has new results, when the user asks to update the site's numbers, data, videos or share images, or when a commit is blocked because a video is too large.
---

# Update the site's data

Needs `ffmpeg` for videos (`brew install ffmpeg`), Google Chrome for share images and footage, and MacTeX with `poppler` for the CV.

## Where the sources are

| Flag | Source on this machine |
| --- | --- |
| `--pokemon` | `/Volumes/External_Hard_Drive/Python_Projects/pokemon-red-ppo` (external drive; ask the user to plug it in if missing). Also redraws `kanto.png`, the hero's map. The ROM in that folder never goes into this repo or any upload |
| `--retrieval` | `/Volumes/External_Hard_Drive/Python_Projects/deep-retrieval-CS291A` (reads `demo/site/showcase.json`; the questions shown are `QUESTIONS` in the script) |
| `--youtube` | `~/Python_Projects/youtube-agent/data/youtube_agent.sqlite` |
| `--marginalia` | the app's own database under `~/Library/Application Support/Marginalia/` |

The language model section's `llm.json` comes from `scripts/attention.py`, which runs both models with the project's own Python (needs the external drive for the first model's weights) and stops if either no longer writes its recorded answer:

```bash
cd ~/Python_Projects/llm-from-scratch-v2 && PYTHONPATH=src .venv/bin/python ~/Website/scripts/attention.py /Volumes/External_Hard_Drive/Python_Projects/llm-training/dpo-checkpoints/step_176.pt
```

Run only the flags whose project changed; each writes one file in `public/data/`. Check that what the copy says still matches the project (the HM01 count and median step, the YouTube agent's limits under `[rank]` in its `config.toml`) and fix `src/pages/Home.tsx` and `cv/cv.tex` if it moved. Then run `check-site`; if a section looks wrong with the new data, fix it before committing.

## Videos and the commit hook

The commit hook blocks any file over 10 MB. Re-encode instead of leaving the video out:

```bash
ffmpeg -i in.mp4 -vn -af volumedetect -f null - 2>&1 | grep mean_volume   # is there real sound?
ffmpeg -y -i in.mp4 -c:v libx264 -preset slow -crf 33 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart out.mp4
```

Keep the audio when the check shows sound (mean above about -60 dB), else add `-an`. Look at a frame (`ffmpeg -ss 60 -i out.mp4 -frames:v 1 f.png`) to confirm text is still readable, and keep the original outside the repo until the user has watched the new one.

The full-size recording of run9's seed 0 is `runs/analysis/run9/video/seed0.mp4` in the Pokemon repo. The hero's clip is its first 480 steps at 12 a second. If it changes, seed 0 must stay the ringed dot (`SHOWN` in `KantoMap.tsx`), because the caption says they are the same game:

```bash
ffmpeg -y -i seed0.mp4 -vf "select='lt(n,480)',setpts=N/12/TB,scale=320:288:flags=neighbor" -r 12 -an -c:v libx264 -crf 24 -preset veryslow -pix_fmt yuv420p -movflags +faststart public/projects/pokemon-red-ppo/start.mp4
ffmpeg -y -ss 5 -i public/projects/pokemon-red-ppo/start.mp4 -frames:v 1 public/projects/pokemon-red-ppo/start-poster.png
```

## Atelier's dinosaur and film

`src/atelier/*.js` are unchanged copies from the installed atelier plugin (`skills/foundations/assets/` and `skills/creatures/`). To update them, copy the same four files again.

The film shows the plugin's own gallery, so record it again when the gallery has visibly changed. Serve it with `node scripts/serve.mjs --no-open` in the plugin's folder, then record with the `objones:film-the-app` skill and [scripts/gallery-shots.mjs](scripts/gallery-shots.mjs) (shot `dashboard`, 1920 by 1200). Pick no green themes. Save it as `public/projects/atelier/dashboard.mp4`, with its first frame as `dashboard.jpg`.

## The dashboard film on the About page

`public/projects/claude-dashboard/` shows the owner's log reader on December 27 and December 30, 2026. Those days are over, so it never needs refreshing. The app's repo is private: never link to it. A new film has to be shot from a copy of the logs and searched for private repo names, email addresses and costs before it goes in. Shoot both themes, wide (1920 by 1080) and phone (1080 by 1800), to the same timing, because `DashboardFilm.tsx` has one cut time for all four.

## After changing titles or the CV

`npm run og` for share images, `npm run cv` for the CV PDF; commit both outputs.
