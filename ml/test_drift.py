import unittest
from charge import sessions
from drift import scores, study


class Drift(unittest.TestCase):
    def test_only_outcome_changes(self):
        fresh = list(sessions(44, 500))
        previous = {x for x, _ in sessions(42, 800)} | {x for x, _ in sessions(43, 200)}
        for (x, y), (other, early) in zip(fresh, sessions(44, 500, -15), strict=True):
            self.assertNotIn(x, previous)
            self.assertEqual(x, other)
            self.assertGreaterEqual(early, y)

    def test_direction_and_cutoff(self):
        self.assertEqual(scores([5, 15, 17], [10, 10, 10]), (17/3, 7, 1))

    def test_paired_report(self):
        rows = list(study())
        self.assertEqual(len(rows), 6)
        for a, b in zip(rows[:3], rows[3:]):
            self.assertEqual(a[1], b[1])
            self.assertGreater(b[4], a[4])
