import unittest
from charge import compare, features, minutes, sessions


class Study(unittest.TestCase):
    def test_app_example(self):
        self.assertEqual(features(75, 20, 80, 7.2), [417, 0])

    def test_high_charge_only(self):
        self.assertEqual(features(90, 85, 95, 60), [10, 10])

    def test_invalid_session(self):
        for target, power in [(10, 50), (101, 50), (80, 0)]:
            with self.assertRaises(ValueError):
                minutes(60, 20, target, power)

    def test_repeatable_separate_samples(self):
        data = list(sessions(42, 800))
        self.assertEqual(data, list(sessions(42, 800)))
        self.assertFalse({tuple(x) for x, _ in data} &
                         {tuple(x) for x, _ in sessions(43, 200)})

    def test_same_formula_control(self):
        self.assertEqual(compare()["Formula"], compare(False)["Formula"])
