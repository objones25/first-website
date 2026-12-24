# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hiring teams and engineers at AI and robotics companies who open the site from a CV, a message or a search, usually for a few minutes. First audience: forward-deployed engineering roles (client-facing engineers who learn a customer's problem and build the fix). Second: summer 2027 internships in reinforcement learning and robot learning. Owner's preference is the forward-deployed path; both stay open (owner, 2026-12-24).

## Product Purpose

The portfolio of Owen Jones, a CS master's student at UC Santa Barbara. It shows real systems he built and what they recorded, so a reader can judge that he builds working things, measures them honestly and explains them plainly. Success: a reader remembers one project and wants to talk to him.

## Positioning

Every project is shown through its own recorded data: the Pokemon agent's real episodes, the language model's real tokens, the YouTube agent's real daily picks, Marginalia's real library of insights. Nothing is simulated. The owner's strengths, as he states them: choosing what matters to the listener, figuring things out on the fly, and being good with AI-assisted engineering. These are shown through the work, never stated as adjectives with stats attached.

## Operating Context

Read on laptops and phones between other tasks. A command prompt at the bottom of the page is real (`src/lib/shell.ts`). Pushing to `main` deploys to GitHub Pages; one Cloudflare Worker feeds the YouTube list.

## Capabilities and Constraints

- Projects: Pokemon Red PPO, LLM from scratch (second run), Deep Retrieval (CMPSC 291A team project: PDF, demo and team line only, no summaries of findings), YouTube agent, Marginalia, SO-101 robot arm (in progress). Older work: repo link and one line.
- `youtube-agent` and `marginalia` repos are private: never link them. No YouTube watch history, marking form or marks; each video's `reason` text may be shown.
- Marginalia: no cost figures; rough numbers only (about 9k insights, about a thousand documents), since exact counts go stale.
- CMPSC 291K paper is not shown until its coauthors decide.
- Course codes use CMPSC. Copy states only facts from `src/data/profile.ts`, the project repos and the owner.

## Brand Commitments

- Name: Owen Jones. No logo.
- No green palette (owner rejected the earlier pea-green LCD look, 2026-12-24).
- The owner dislikes AI-sounding copy and stats bolted onto traits.

## Evidence on Hand

Recorded data in `public/data/*.json` (written by `scripts/extract-data.py`), the Pokemon replay video and step log, the Marginalia demo video, arm build photos, the Deep Retrieval PDF and live demo. No testimonials, no GPA value supplied: do not invent either.
