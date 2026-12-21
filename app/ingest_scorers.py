import time
from app.db import get_conn, init_db
from app.ingest_all import COMPS, get


def main():
    init_db()
    for i, code in enumerate(COMPS):
        r = get(f"/competitions/{code}/scorers?limit=100")
        if r.status_code != 200:
            print(f"{code}: HTTP {r.status_code}, ignoré")
        else:
            rows = r.json().get("scorers", [])
            with get_conn() as c:
                c.execute("DELETE FROM scorers WHERE comp_code=?", (code,))
                for s in rows:
                    p, t = s["player"], s["team"]
                    c.execute(
                        "INSERT OR REPLACE INTO scorers VALUES (?,?,?,?,?,?,?,?,?,?)",
                        (code, p["id"], p["name"], p.get("position"), p.get("nationality"),
                         t["id"], s.get("goals") or 0, s.get("assists") or 0,
                         s.get("penalties") or 0, s.get("playedMatches")),
                    )
            print(f"{code}: {len(rows)} joueurs")
        if i < len(COMPS) - 1:
            time.sleep(7)


if __name__ == "__main__":
    main()