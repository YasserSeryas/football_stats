import os
import time
import requests
from app.db import get_conn, init_db

BASE = "https://api.football-data.org/v4"
COMPS = ["PL", "ELC", "BL1", "SA", "PD", "FL1", "DED", "PPL", "CL", "EC", "WC", "BSA"]


def get(path: str):
    headers = {"X-Auth-Token": os.environ["FOOTBALL_DATA_API_KEY"]}
    for _ in range(3):
        r = requests.get(BASE + path, headers=headers, timeout=30)
        if r.status_code == 429:
            time.sleep(60)
            continue
        return r
    raise RuntimeError("Rate limit persistant")


def main():
    init_db()
    for i, code in enumerate(COMPS):
        r = get(f"/competitions/{code}/matches")
        if r.status_code != 200:
            print(f"{code}: HTTP {r.status_code}, ignoré")
        else:
            data = r.json()
            comp = data["competition"]
            with get_conn() as c:
                c.execute(
                    "INSERT OR REPLACE INTO competitions VALUES (?,?,?,?)",
                    (comp["code"], comp["name"], comp.get("type"), comp.get("emblem")),
                )
                n = 0
                for m in data["matches"]:
                    h, a = m["homeTeam"], m["awayTeam"]
                    if not h.get("id") or not a.get("id"):
                        continue
                    for t in (h, a):
                        c.execute(
                            "INSERT OR REPLACE INTO teams VALUES (?,?,?,?,?)",
                            (t["id"], t.get("name"), t.get("shortName"), t.get("tla"), t.get("crest")),
                        )
                    ft = m["score"]["fullTime"]
                    c.execute(
                        "INSERT OR REPLACE INTO matches VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                        (m["id"], m["utcDate"], code, comp["name"], m.get("stage"), m.get("matchday"),
                         h["id"], h.get("name"), a["id"], a.get("name"),
                         ft["home"], ft["away"], m["status"]),
                    )
                    n += 1
            print(f"{code}: {n} matchs")
        if i < len(COMPS) - 1:
            time.sleep(7)


if __name__ == "__main__":
    main()