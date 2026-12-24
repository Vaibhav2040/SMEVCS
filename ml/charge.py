"""ML-01. Synthetic DC charging study, never a driver-facing prediction."""
from math import ceil
from random import Random

from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error


def minutes(capacity, start, target, kw):
    """Mirror mobile/driver.ts on valid numeric inputs."""
    if not (0 <= start < target <= 100 and capacity > 0 and kw > 0):
        raise ValueError("Invalid charging inputs")
    return ceil(capacity * (target - start) / 100 * 60 / (kw * 0.9))


def features(capacity, start, target, kw):
    total = minutes(capacity, start, target, kw)
    high = minutes(capacity, max(start, 80), target, kw) if target > 80 else 0
    return [total, high]


def sessions(seed, count, threshold_shift=0):
    rng = Random(seed)
    for _ in range(count):
        capacity = rng.uniform(45, 100)
        start = rng.randint(5, 60)
        target = rng.randint(65, 100)
        kw = rng.choice([50, 75, 100, 150])
        row = features(capacity, start, target, kw)
        # A hidden slowdown beyond a varying threshold plus random overhead.
        threshold = rng.uniform(74, 86) + threshold_shift
        extra = capacity * max(0, target - max(start, threshold)) / 100 * 60 / (kw * 0.9)
        yield (capacity, start, target, kw), row[0] + extra * rng.uniform(0.5, 1.7) + rng.uniform(0, 4)


def predictions(include_high=True):
    x, y = zip(*sessions(42, 800))
    test, actual = zip(*sessions(43, 200))
    width = 2 if include_high else 1
    model = LinearRegression().fit([features(*r)[:width] for r in x], y)
    estimates = {
        "Formula": [minutes(*r) for r in test],
        "Regression": model.predict([features(*r)[:width] for r in test]),
    }
    return test, actual, estimates


def compare(include_high=True):
    _, actual, estimates = predictions(include_high)
    return {name: (mean_absolute_error(actual, pred),
                   root_mean_squared_error(actual, pred),
                   r2_score(actual, pred)) for name, pred in estimates.items()}


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--without-taper", action="store_true")
    args = parser.parse_args()
    print("Synthetic only | 800 train / 200 test | MAE min, RMSE min, R²")
    for label, values in compare(not args.without_taper).items():
        print(label, *(f"{value:.3f}" for value in values))
