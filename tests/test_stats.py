import pandas as pd
from app.stats import compute_stats


def test_compute_stats():
    df = pd.DataFrame([
        {"home_id": 1, "away_id": 2, "home_goals": 2, "away_goals": 0},
        {"home_id": 3, "away_id": 1, "home_goals": 1, "away_goals": 1},
        {"home_id": 1, "away_id": 4, "home_goals": 0, "away_goals": 1},
    ])
    s = compute_stats(df, 1)
    assert s["played"] == 3
    assert (s["wins"], s["draws"], s["losses"]) == (1, 1, 1)
    assert s["goals_for"] == 3 and s["goals_against"] == 2
    assert s["form_last5"] == "WDL"