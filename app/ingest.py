import os
import time
import requests
from app.db import get_conn, init_db

BASE = "https://api.football-data.org/v4"


def fetch_team_matches(team_id: int, status: str = "FINISHED"):
    key = os.environ["FOOTBALL_DATA_API_KEY"]
    r = requests.get(
        f"{BASE}/teams/{team_id}/matches",
        headers={"X-Auth-Token": key},
        params={"status": status},
        timeout=10,
    )
    if r.status_code == 429:
        time.sleep(60)
        return fetch_team_matches(team_id, status)
    r.raise_for_status()
    return r.json()["matches"]


def save_matches(matches: list[dict]) -> int:
    init_db()
    with get_conn() as c:
        for m in matches:
            ft = m["score"]["fullTime"]
            c.execute(
                "INSERT OR REPLACE INTO matches VALUES (?,?,?,?,?,?,?,?,?,?)",
                (
                    m["id"], m["utcDate"], m["competition"]["name"],
                    m["homeTeam"]["id"], m["homeTeam"]["name"],
                    m["awayTeam"]["id"], m["awayTeam"]["name"],
                    ft["home"], ft["away"], m["status"],
                ),
            )
    return len(matches)


if __name__ == "__main__":
    # 86 = Real Madrid, 524 = PSG (IDs football-data.org)
    for tid in (86, 524):
        n = save_matches(fetch_team_matches(tid))
        print(f"Team {tid}: {n} matchs enregistrés")
        time.sleep(7)  # respect du rate limit (10 req/min)