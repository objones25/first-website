import unittest

from kanto import outdoor_walk

# A town at (100, 200) with a door at (5, 6) into a house, and a route joined to its north edge.
MAPS = {"TOWN": (100, 200, 20, 18), "ROUTE": (100, 164, 20, 36)}
WARPS = {"TOWN": [(5, 6, "HOUSE", 1), (12, 3, "LAB", 1)], "HOUSE": [(2, 7, "LAST_MAP", 1)], "LAB": [(3, 11, "LAST_MAP", 1), (4, 11, "LAST_MAP", 2)]}
START = (100, 200)


def move(step, a, b, xy):
    return {"step": step, "kind": "map", "from": a, "to": b, "xy": xy}


class OutdoorWalk(unittest.TestCase):
    def walk(self, *events):
        return outdoor_walk(events, MAPS, WARPS.__getitem__, START)

    def test_entering_a_door_is_recorded_in_the_map_being_left(self):
        self.assertEqual(self.walk(move(9, "TOWN", "HOUSE", [5, 6])), [[0, 100, 200], [9, 105, 206]])

    def test_leaving_a_house_lands_on_its_door_outside(self):
        self.assertEqual(self.walk(move(9, "HOUSE", "TOWN", [3, 7])), [[0, 100, 200], [9, 105, 206]])
        self.assertEqual(self.walk(move(9, "LAB", "TOWN", [4, 11])), [[0, 100, 200], [9, 112, 203]])

    def test_the_nearest_of_two_side_by_side_doors_is_used(self):
        self.assertEqual(self.walk(move(9, "LAB", "TOWN", [4, 11]))[-1], [9, 112, 203])

    def test_crossing_a_map_edge_is_recorded_in_the_map_being_entered(self):
        self.assertEqual(self.walk(move(9, "TOWN", "ROUTE", [10, 35])), [[0, 100, 200], [9, 110, 199]])

    def test_a_blackout_is_recorded_where_the_game_wakes_up(self):
        self.assertEqual(self.walk(move(9, "HOUSE", "TOWN", [13, 15])), [[0, 100, 200], [9, 113, 215]])

    def test_moves_between_rooms_do_not_move_the_dot(self):
        self.assertEqual(self.walk(move(9, "HOUSE", "LAB", [1, 1])), [[0, 100, 200]])

    def test_a_position_outside_its_map_is_an_error(self):
        with self.assertRaisesRegex(ValueError, "outside TOWN"):
            self.walk(move(9, "TOWN", "HOUSE", [50, 6]))


if __name__ == "__main__":
    unittest.main()
