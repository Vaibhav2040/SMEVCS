import unittest
from charge import compare
from report import report, summarize


class ErrorReport(unittest.TestCase):
    def test_boundaries_and_absolute_errors(self):
        rows = [(t, 10, 9, 8) for t in (65, 80, 81, 90, 91, 100)]
        rows[1] = (80, 10, 11, 14)
        self.assertEqual(summarize(rows), [
            ("65-80%", 2, 1, 3, 4),
            ("81-90%", 2, 1, 2, 2),
            ("91-100%", 2, 1, 2, 2),
        ])

    def test_weighted_means_match_original(self):
        rows = report()
        self.assertEqual(sum(r[1] for r in rows), 200)
        original = compare()
        for i, name in enumerate(("Formula", "Regression"), 2):
            weighted = sum(r[1] * r[i] for r in rows) / 200
            self.assertAlmostEqual(weighted, original[name][0])
