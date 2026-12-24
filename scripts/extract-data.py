"""Writes the JSON the home page reads (public/data/) from the projects' own files.

Run by hand when a project has new results, then commit the output. Each flag writes one file:

    python3 scripts/extract-data.py --pokemon DIR --steps FILE --llm DIR --retrieval DIR \
        --youtube FILE.sqlite --marginalia

--steps is one row per emulator step of seed 0's recorded episode: map id, x, y, then other columns
this script ignores. Everything written here is recorded data; nothing is simulated.
"""

import argparse
import json
import sqlite3
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "data"
CURVE_POINTS_MAX = 110
YOUTUBE_LIST_RUN = "20261222-000110-d25b"
# Picked by hand from the 200 fixed prompts, including ones both models get wrong.
ANSWERS = [4, 1, 99, 43, 114, 109, 185]
ANSWER_TOKENS_MAX = 70
PACKING_ROWS = 24
# Towns labelled on the map of Kanto.
TOWNS = ("Pallet Town", "Viridian City", "Viridian Forest", "Pewter City", "Route 3", "Cerulean City", "Route 24",
         "Vermilion City")
# Milestones shown filling up over training, in story order.
STORY = ("viridian_city", "pewter_city", "beat_brock", "mt_moon", "cerulean_city", "beat_misty", "got_ss_ticket",
         "vermilion_city", "ss_anne", "got_hm01", "has_poke_ball", "knows_cut", "beat_lt_surge")


def write(name, data):
    text = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    (OUT / name).write_text(text)
    print(f"{name}: {len(text) / 1024:.0f} KB")


def load(path):
    return json.loads(Path(path).read_text())


def thin(rows):
    stride = max(1, -(-len(rows) // CURVE_POINTS_MAX))
    kept = rows[::stride]
    return kept if kept[-1] is rows[-1] else [*kept, rows[-1]]


def nice(name):
    return name.replace("_", " ").title().replace("Hm01", "HM01").replace("Ss ", "S.S. ").replace("Mt ", "Mt. ")


def pokemon(root, steps_file):
    """The final policy on 64 seeds, every tile they walked, and how run9 learned the story over 400M steps."""
    run9 = root / "runs/analysis/run9"
    by_id = {int(r["id"]): r for r in load(root / "src/pokered/data/map_data.json")["regions"]}
    # map_names.json lists pret's constants in map id order
    by_name = {name: by_id[i] for i, name in enumerate(load(root / "runs/analysis/map_names.json")) if i in by_id}
    seeds, tiles = [], set()
    for path in sorted((run9 / "traces").glob("seed*.json"), key=lambda p: int(p.stem[4:])):
        t = load(path)
        hm01, doors = None, []
        for e in t["events"]:
            if e["kind"] == "flag" and e["flag"] == "EVENT_GOT_HM01" and hm01 is None:
                hm01 = e["step"]
            if e["kind"] == "map" and (r := by_name.get(e["to"])) and r["coordinates"][0] >= 0:
                doors.append([e["step"], r["coordinates"][0] + e["xy"][0], r["coordinates"][1] + e["xy"][1]])
        seeds.append([hm01, doors])
    for map_id, x, y, *_ in load(steps_file):
        r = by_id[map_id]
        tiles.add((r["coordinates"][0] + x, r["coordinates"][1] + y))
    towns = [[nice(r["name"]), r["coordinates"][0] + r["tileSize"][0] / 2, r["coordinates"][1] + r["tileSize"][1] / 2]
             for r in by_id.values() if nice(r["name"]) in TOWNS]
    rows = thin([r for r in sorted(load(run9 / "history.json"), key=lambda r: r["_step"])
                 if r.get("story/viridian_city_rate") is not None])
    label = lambda k: nice(k).replace("Beat ", "Beats ").replace("Got ", "Gets ")
    write("pokemon.json", {
        "tiles": sorted(tiles), "towns": towns, "seeds": seeds,
        "story": {"steps": [round(r["_step"] / 1e6, 1) for r in rows],
                  "rows": [[label(k), [round(r.get(f"story/{k}_rate") or 0, 3) for r in rows]] for k in STORY]},
    })


def llm(root):
    """A real batch from each run, and both chat models answering the same prompts."""
    out = root / ".health_report/out"
    packing = load(root / "artifacts/padding_example.json")
    prompts = {r["i"]: r["prompt"] for r in load(out / "behaviour_prompts.json")["rows"]}
    text = {}
    for r in load(out / "behaviour_tokens.json")["rows"]:
        if r["model"] in ("old", "sft"):
            cut = r["t"][:ANSWER_TOKENS_MAX]
            text[(r["i"], r["model"])] = "".join(cut).strip() + ("…" if len(r["t"]) > len(cut) else "")
    write("llm.json", {
        "packing": {"length": packing["seq_len"], "unpacked": packing["unpacked_rows"][:PACKING_ROWS],
                    "packed": packing["packed_rows"][:PACKING_ROWS]},
        "answers": [{"prompt": prompts[i], "old": text[(i, "old")], "new": text[(i, "sft")]} for i in ANSWERS],
    })


def retrieval(root):
    """The demo's showcase queries: each version of the query and where the relevant passage ranked."""
    write("retrieval.json", [
        {"query": e["query"], "ranks": {k: v.get("rank_normal") for k, v in e["sources"].items()},
         "rewrites": {k: v["rewrite"] for k, v in e["sources"].items()}}
        for e in load(root / "demo/site/showcase.json")["examples"]
    ])


def youtube(db):
    """One recorded day's list, shown when the live feed is not configured."""
    conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
    videos = conn.execute(
        "SELECT v.video_id, v.title, v.channel_title, v.duration_s, p.reason FROM picks p JOIN videos v USING (video_id) "
        "WHERE p.run_id = ? ORDER BY p.rank", (YOUTUBE_LIST_RUN,)).fetchall()
    group = lambda s: "short" if s < 1200 else "sitting" if s < 2700 else "evening"
    write("youtube.json", {"day": "2026-12-22", "videos": [
        {"video_id": i, "title": t, "channel": c, "duration_s": d, "group": group(d), "reason": r, "thumbnail_url": None}
        for i, t, c, d, r in videos]})


def marginalia():
    """The app's insights by area and topic, and the links between them. brain.js lays them out in the browser."""
    db = Path.home() / "Library/Application Support/Marginalia/marginalia.db"
    conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
    ideas = conn.execute(
        "SELECT c.id, c.name, x.topic_id, t.area_id FROM concepts c JOIN topic_ideas x ON x.concept_id = c.id "
        "JOIN topics t ON t.id = x.topic_id WHERE t.area_id IS NOT NULL ORDER BY c.id").fetchall()
    index = {cid: k for k, (cid, *_) in enumerate(ideas)}
    write("marginalia.json", {
        "areas": dict(conn.execute("SELECT id, name FROM areas")),
        "topics": dict(conn.execute("SELECT id, title FROM topics")),
        "ideas": [[a, t, name] for _, name, t, a in ideas],
        "links": [[index[a], index[b]] for a, b in conn.execute("SELECT src, dst FROM edges") if a in index and b in index],
    })


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for flag in ("pokemon", "steps", "llm", "retrieval", "youtube"):
        parser.add_argument(f"--{flag}", type=Path)
    parser.add_argument("--marginalia", action="store_true", help="read the app's library database")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    if args.pokemon and args.steps:
        pokemon(args.pokemon, args.steps)
    if args.llm:
        llm(args.llm)
    if args.retrieval:
        retrieval(args.retrieval)
    if args.youtube:
        youtube(args.youtube)
    if args.marginalia:
        marginalia()
