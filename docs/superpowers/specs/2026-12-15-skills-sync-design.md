# Skills page that follows the skills repository: design

Status: approved by the owner on 2026-12-15.

## Intent

The Skills page was a one-time copy of `objones25/my-skills` and was 64 commits behind. It should list every skill and stay current without anyone rewriting it. A problem in the skills repository must never stop the site from deploying, because that repository changes often.

## Approaches

1. Rebuild the site daily; every deploy reads the latest skills. No tokens needed. **Picked by the owner.**
2. Open a pull request when something changed. Adds a second review of text already reviewed in the skills repository.
3. Have the skills repository trigger a rebuild. Updates in minutes, but needs an access token that can write to this repository. Can be added later.

The first version of approach 1 read the README and stopped the deploy on a format change. The owner rejected that. The script reads each `SKILL.md` instead.

## The script

`npm run skills` clones the public repository (one commit deep) and writes `src/data/skills.json`:

- A skill is a top-level folder with a `SKILL.md`. `archive/` is skipped because its skills sit one level down.
- Summary: the first sentence of the `description` in the frontmatter.
- Files: the folder's file tree, folders first.
- The commit and its date.

## When something is wrong

| Problem | Page | Exit code |
| --- | --- | --- |
| A description cannot be read | the skill shows its name and link | 1 |
| The repository cannot be read, or holds no skills | the committed `skills.json` is used | 1 |

`deploy.yml` lets that step fail, builds and deploys, then fails a last job so the run shows as failed.

## Page

Intro, skill count, date and commit, repository link, install commands, then one alphabetical list. Each skill has a closed "Files" listing, and each folder inside it is closed too. File counts were tried first and dropped at the owner's request. The demos, quotes, audit records and script lists are removed, since each was picked by hand or needed a script to be run.

## Out of scope

The hooks in the skills repository, and edits to its README.

## Known limits

GitHub can delay or drop scheduled runs, and turns them off in a public repository after 60 days without activity. A normal deploy still reads the latest skills.

## Revision of 2026-12-18: plugins

The repository was renamed `objones25/claude-code-toolkit` and became a Claude Code plugin marketplace, with skills under `plugins/<plugin>/skills/`. The script found no top-level skills and the deploy fell back to the committed data. Approved by the owner on 2026-12-18:

- The plugin list is `.claude-plugin/marketplace.json`, in its order, so plugins can be added or removed without a change to the site. A plugin whose source is not a folder in the repository is listed with its install command and reported.
- Each plugin gets a section with its description, its `/plugin install` command, and its skills, hooks and rules. Skills marked `disable-model-invocation` are labelled "Run by hand".
- Hooks come from `hooks/hooks.json`, one row per script, with the first line of the script's docstring as its summary (a wiring prefix such as `Stop hook: ` is dropped). Rules come from `rules/*.md`: the first heading, and the text in a closed block rendered as markdown. The owner asked on 2026-12-18 for what each does, not events, matchers or `paths` patterns, which were in the first version of this revision.
- A `hooks.json` that cannot be read, or a hook script with no docstring, is reported (exit 1) and the rest is listed. A missing or empty marketplace file is an error and the committed data is used.
- Not shown: agents. Hook summaries depend on each script starting with a one-line docstring, a convention for the skills repository that nothing there enforces.
