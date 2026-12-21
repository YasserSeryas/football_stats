from app.db import get_conn

c = get_conn()
print(c.execute("SELECT COUNT(*) FROM matches").fetchone()[0])
for r in c.execute(
    "SELECT date, home_name, home_goals, away_goals, away_name "
    "FROM matches ORDER BY date DESC LIMIT 5"
):
    print(tuple(r))