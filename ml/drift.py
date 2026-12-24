"""ML-03. Paired synthetic stress test. Positive shortfall means running late."""
from statistics import mean
from sklearn.linear_model import LinearRegression
from charge import features, sessions


def scores(observed, predicted):
    errors = [y - p for y, p in zip(observed, predicted, strict=True)]
    return mean(map(abs, errors)), max(errors), sum(e > 5 for e in errors)


def study():
    train, labels = zip(*sessions(42, 800))
    frozen = LinearRegression().fit([features(*x) for x in train], labels)
    # Same drivers, power and overhead across scenarios. Only taper onset moves.
    inputs, normal = zip(*sessions(44, 500))
    _, early = zip(*sessions(44, 500, threshold_shift=-15))
    x = [features(*row) for row in inputs]
    models = {
        "Formula": [base for base, high in x],
        "Half power above 80%": [base + high for base, high in x],
        "Frozen regression": frozen.predict(x),
    }
    for scenario, observed in [("Normal", normal), ("Earlier", early)]:
        for name, predicted in models.items():
            yield scenario, name, *scores(observed, predicted)


if __name__ == "__main__":
    print("Synthetic only | 500 paired sessions | minutes")
    print("Scenario  Predictor                 MAE   Worst late   >5 min late")
    for scenario, name, mae, worst, late in study():
        print(f"{scenario:10}{name:23}{mae:6.2f}{worst:13.2f}{late:13}")
