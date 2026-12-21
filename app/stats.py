import pandas as pd
from app.db import get_conn


def team_matches(team_id: int) -> pd.DataFrame:
    with get_conn() as c:
        df = pd.read_sql_query(
            "SELECT * FROM matches WHERE (home_id=? OR away_id=?) "
            "AND home_goals IS NOT NULL ORDER BY date",
            c, params=(team_id, team_id),
        )
    return df


def compute_stats(df: pd.DataFrame, team_id: int) -> dict:
    if df.empty:
        return {"played": 0}
    home = df["home_id"] == team_id
    gf = df["home_goals"].where(home, df["away_goals"])
    ga = df["away_goals"].where(home, df["home_goals"])
    result = (gf > ga).map({True: "W"}).fillna((gf == ga).map({True: "D"})).fillna("L")
    return {
        "played": len(df),
        "wins": int((result == "W").sum()),
        "draws": int((result == "D").sum()),
        "losses": int((result == "L").sum()),
        "goals_for": int(gf.sum()),
        "goals_against": int(ga.sum()),
        "avg_goals_for": round(float(gf.mean()), 2),
        "form_last5": "".join(result.tail(5)),
    }