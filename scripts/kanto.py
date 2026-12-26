"""The outdoor map of Kanto, and where each recorded game walked on it.

Reads the pokemon-red-ppo repo: its map_data.json places every map on one grid of steps, and its copy of the pret
disassembly holds each map's layout and doors. The drawing is made here from tile kinds; no game art is copied.
"""

import json
import re
import struct
import zlib

OUTDOOR_MAP_ID_MAX = 36
# The part of the grid the site draws, in steps. src/components/home/KantoMap.tsx holds the same box.
X0, Y0, X1, Y1 = 14, 84, 394, 400
# Never visited, and they would sit under the hero's text.
NOT_DRAWN = {"ROUTE_23", "INDIGO_PLATEAU"}

TILE_PX = 4  # a step is two tiles wide
STEP_PX = 2 * TILE_PX
# Tile ids of the overworld tileset. The walkable ones are pret's Overworld_Coll.
GRASS = 0x52
WALKABLE = {0x00, 0x10, 0x1B, 0x20, 0x21, 0x23, 0x2C, 0x2D, 0x2E, 0x30, 0x31, 0x33, 0x39, 0x3C, 0x3E, GRASS, 0x54, 0x58,
            0x5B}
WATER = {0x14, 0x32, 0x48}
TREE = {0x2A, 0x2B, 0x2F, 0x3A, 0x3B, 0x3D, 0x3F, 0x40, 0x41, 0x50, 0x51}
HOUSE = {*range(0x05, 0x0F), *range(0x15, 0x1E), *range(0x25, 0x2A), 0x42, 0x43, 0x44, 0x45, 0x4B, 0x4C, 0x5C, 0x5D}


def outdoor_walk(events, maps, warps_of, start):
    """[[step, x, y]] on the outdoor grid, one per door or map edge. Indoors, a game stays at the door it used.

    maps: outdoor map name -> (x, y, width, height). warps_of(name) -> [(x, y, destination, warp number there)].
    An event's xy is in the map being left when a door was used, but in the map being entered when a map edge was
    crossed or the game blacked out.
    """
    walk = [[0, *start]]
    for e in events:
        if e["kind"] != "map":
            continue
        left, entered, (x, y) = e["from"], e["to"], e["xy"]
        if entered in maps:
            name = entered
            if left not in maps:
                exits = [w for w in warps_of(left) if w[2] in ("LAST_MAP", entered)]
                door = min(exits, key=lambda w: abs(w[0] - x) + abs(w[1] - y), default=None)
                # Further than a step from every exit means a blackout: xy is where the game woke up.
                if door and abs(door[0] - x) + abs(door[1] - y) <= 1:
                    x, y = warps_of(entered)[door[3] - 1][:2]
        elif left in maps:
            name = left
        else:
            continue
        ox, oy, width, height = maps[name]
        if not (0 <= x < width and 0 <= y < height):
            raise ValueError(f"step {e['step']}: ({x}, {y}) is outside {name}, going from {left} to {entered}")
        if walk[-1][1:] != [ox + x, oy + y]:
            walk.append([e["step"], ox + x, oy + y])
    return walk


class Kanto:
    def __init__(self, root):
        self.pret = root / "runs/analysis/pret"
        names = json.loads((root / "runs/analysis/map_names.json").read_text())
        regions = {int(r["id"]): r for r in json.loads((root / "src/pokered/data/map_data.json").read_text())["regions"]}
        self.maps = {names[i]: (*r["coordinates"], *r["tileSize"]) for i, r in regions.items() if 0 <= i <= OUTDOOR_MAP_ID_MAX}
        headers = (self.pret / "data/maps/headers").glob("*.asm")
        self.files = {m[2]: m[1] for h in headers if (m := re.search(r"map_header (\w+), (\w+),", h.read_text()))}
        self.warps = {}

    def warps_of(self, name):
        if name not in self.warps:
            text = (self.pret / f"data/maps/objects/{self.files[name]}.asm").read_text()
            found = re.findall(r"warp_event\s+(\d+),\s*(\d+), (\w+), (\d+)", text)
            self.warps[name] = [(int(x), int(y), to, int(n)) for x, y, to, n in found]
        return self.warps[name]

    def walk(self, events):
        lab = next(w for w in self.warps_of("PALLET_TOWN") if w[2] == "OAKS_LAB")
        ox, oy, *_ = self.maps["PALLET_TOWN"]
        return outdoor_walk(events, self.maps, self.warps_of, (ox + lab[0], oy + lab[1]))

    def terrain_png(self):
        """White at varying opacity, used as a CSS mask so the page's own colour draws it in both themes."""
        width, height = (X1 - X0) * STEP_PX, (Y1 - Y0) * STEP_PX
        alpha = [bytearray(width) for _ in range(height)]
        blocks = (self.pret / "gfx/blocksets/overworld.bst").read_bytes()
        for name, (ox, oy, w, h) in self.maps.items():
            if name in NOT_DRAWN:
                continue
            layout = (self.pret / f"maps/{self.files[name]}.blk").read_bytes()
            across = w // 2  # a block is 2 by 2 steps, 4 by 4 tiles
            if len(layout) != across * (h // 2):
                raise ValueError(f"{name}: layout has {len(layout)} blocks, expected {across * (h // 2)}")
            for i, block in enumerate(layout):
                for t in range(16):
                    px = (ox - X0) * STEP_PX + (i % across * 4 + t % 4) * TILE_PX
                    py = (oy - Y0) * STEP_PX + (i // across * 4 + t // 4) * TILE_PX
                    draw_tile(alpha, px, py, blocks[block * 16 + t])
        return png(alpha)


def draw_tile(alpha, px, py, tile):
    for y in range(max(0, py), min(len(alpha), py + TILE_PX)):
        for x in range(max(0, px), min(len(alpha[0]), px + TILE_PX)):
            alpha[y][x] = opacity(tile, x, y)


def opacity(tile, x, y):
    if tile == GRASS:
        return 90 if x % TILE_PX == 1 and y % TILE_PX in (1, 2) else 15
    if tile in WALKABLE:
        return 15
    if tile in WATER:
        return 70 if y % 8 == 3 and (x + y // 8 % 2 * 8) % 16 < 10 else 15
    if tile in HOUSE:
        return 135
    if tile in TREE:
        return 100 if (x % STEP_PX - 3.5) ** 2 + (y % STEP_PX - 3.5) ** 2 < 11 else 15
    return 110 if (x + y) % 4 == 0 else 15  # cliffs, ledges and fences


def png(alpha):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    # Grey plus alpha: colour type 4, 8 bits.
    rows = b"".join(b"\0" + b"".join(bytes((255, a)) for a in row) for row in alpha)
    header = struct.pack(">2I5B", len(alpha[0]), len(alpha), 8, 4, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b"")
