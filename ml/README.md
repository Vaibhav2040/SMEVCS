# ML-01 · When does charging slow down?

Can a model estimate DC charge duration from inputs available before plugging in?
The mobile calculator assumes constant power and 90% efficiency. This lab
simulates slower charging above a random 74–86% threshold and 0–4 minutes of
overhead. Linear regression learns from the formula estimate and estimated
minutes above 80%. The actual slowdown and overhead are hidden from the model.

From the project root with Python 3.12, create an isolated environment.

```sh
python3 -m venv /tmp/voltpilot-ml
source /tmp/voltpilot-ml/bin/activate
python -m pip install -r ml/requirements.txt
cd ml
python -B -m unittest
python charge.py
python charge.py --without-taper
```

## First exercise · 15 minutes

Before running the second command for the model, predict whether removing
time above 80% will increase average error. Compare the regression rows.
MAE is the average absolute miss in minutes. RMSE penalizes large misses
more. R² compares squared error with predicting the test mean.

Self-check: subtract the full model MAE from the reduced model MAE. Explain
why the formula result stays fixed. Interview question: why would adding
final measured energy delivered as an input make a pre-charge assessment misleading?

Record your prediction, result and one limitation in your own words.
The simulator deliberately includes taper, so this experiment rewards a
feature that represents taper. Both sets use the same assumptions. It gives
no real-world accuracy guarantee. Keep the calculator unchanged.

## Practice sequence

1. Python and model evaluation — explain the comparison above.
2. SQL — group synthetic errors by target charge and report counts and MAE.
3. Robustness — move the slowdown threshold on unseen sessions, compare
   the formula, a simple taper rule and regression, and inspect worst misses.
4. APIs and testing — validate units and bad input in a local prediction API.
5. Monitoring and system design — detect drift and design a calculator fallback.

Use a new untouched evaluation set after tuning. Future real-world evaluation
requires authorized data, verified licensing, pre-charge inputs and a reliable
charge completion time separate from unplug time.
