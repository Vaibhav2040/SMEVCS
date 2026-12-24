"""ML-02. Analyze the existing synthetic holdout in temporary SQLite storage."""
from contextlib import closing
from pathlib import Path
import sqlite3

from charge import predictions


def summarize(rows):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("""CREATE TABLE results (
            target INTEGER NOT NULL CHECK(target BETWEEN 65 AND 100),
            actual REAL NOT NULL, formula REAL NOT NULL, regression REAL NOT NULL
        )""")
        db.executemany("INSERT INTO results VALUES (?, ?, ?, ?)", rows)
        return db.execute(Path(__file__).with_name("errors.sql").read_text()).fetchall()


def report():
    test, actual, estimates = predictions()
    return summarize((inputs[2], observed, baseline, float(prediction))
                     for inputs, observed, baseline, prediction in
                     zip(test, actual, estimates["Formula"], estimates["Regression"], strict=True))


if __name__ == "__main__":
    print("Synthetic holdout only | errors in minutes")
    print("Target    Count   Formula MAE   Model MAE   Worst model miss")
    for band, count, baseline, model, worst in report():
        print(f"{band:<9}{count:5}{baseline:14.3f}{model:12.3f}{worst:19.3f}")
