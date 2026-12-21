import json
import shutil
from collections import defaultdict
from pathlib import Path
from app.db import get_conn

OUT = Path("frontend/public/data")


def outcome(m, tid):
    home = m["home_id"] == tid
    gf, ga = (m["home_goals"], m["away_goals"]) if home else (m["away_goals"], m["home_goals"])
    return gf, ga, ("W" if gf > ga else "D" if gf == ga else "L")


def team_stats(ms, tid):
    res = [outcome(m, tid) for m in ms if m["home_goals"] is not None]
    if not res:
        return {"played": 0}
    return {
        "played": len(res),
        "wins": sum(r[2] == "W" for r in res),
        "draws": sum(r[2] == "D" for r in res),
        "losses": sum(r[2] == "L" for r in res),
        "goals_for": sum(r[0] for r in res),
        "goals_against": sum(r[1] for r in res),
        "form_last5": "".join(r[2] for r in res[-5:]),
    }


def league_table(ms, teams):
    t = defaultdict(lambda: dict(p=0, w=0, d=0, l=0, gf=0, ga=0, pts=0))
    for m in ms:
        if m["home_goals"] is None:
            continue
        for tid in (m["home_id"], m["away_id"]):
            gf, ga, r = outcome(m, tid)
            row = t[tid]
            row["p"] += 1
            row["gf"] += gf
            row["ga"] += ga
            row[{"W": "w", "D": "d", "L": "l"}[r]] += 1
            row["pts"] += {"W": 3, "D": 1, "L": 0}[r]
    rows = []
    for tid, row in t.items():
        tm = teams[tid]
        rows.append({"id": tid, "name": tm["name"], "tla": tm["tla"], "crest": tm["crest"],
                     "gd": row["gf"] - row["ga"], **row})
    rows.sort(key=lambda r: (-r["pts"], -r["gd"], -r["gf"]))
    return rows
def league_history(ms):
    by_md = defaultdict(list)
    for m in ms:
        if m["home_goals"] is not None and m["matchday"]:
            by_md[m["matchday"]].append(m)

    acc = defaultdict(lambda: [0, 0, 0, 0])  # pts, diff, buts pour, joués
    hist = []
    for md in sorted(by_md):
        for m in by_md[md]:
            for tid in (m["home_id"], m["away_id"]):
                gf, ga, r = outcome(m, tid)
                a = acc[tid]
                a[0] += {"W": 3, "D": 1, "L": 0}[r]
                a[1] += gf - ga
                a[2] += gf
                a[3] += 1
        rows = sorted(acc.items(), key=lambda kv: (-kv[1][0], -kv[1][1], -kv[1][2]))
        hist.append({"md": md, "rows": [[tid, a[0], a[1], a[3]] for tid, a in rows]})
    return hist

def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "teams").mkdir(parents=True)
    (OUT / "competitions").mkdir()

    with get_conn() as c:
        comps = [dict(r) for r in c.execute("SELECT * FROM competitions ORDER BY name")]
        teams = {r["id"]: dict(r) for r in c.execute("SELECT * FROM teams")}
        matches = [dict(r) for r in c.execute("SELECT * FROM matches ORDER BY date")]
        scorers = [dict(r) for r in c.execute("SELECT * FROM scorers")]

    by_team, by_comp, team_comps = defaultdict(list), defaultdict(list), defaultdict(set)
    for m in matches:
        for tid in (m["home_id"], m["away_id"]):
            by_team[tid].append(m)
            team_comps[tid].add(m["comp_code"])
        by_comp[m["comp_code"]].append(m)

    sc_comp, sc_team = defaultdict(list), defaultdict(list)
    for s in scorers:
        tm = teams.get(s["team_id"], {})
        s["team_tla"] = tm.get("tla")
        s["team_name"] = tm.get("name")
        sc_comp[s["comp_code"]].append(s)
        sc_team[s["team_id"]].append(s)

    index = []
    for tid, t in teams.items():
        t["comps"] = sorted(team_comps[tid])
        index.append(t)

        by_c = defaultdict(list)
        for s in sc_team[tid]:
            by_c[s["comp_code"]].append(s)
        scorers_by_comp = {
            code: {
                "scorers": sorted(lst, key=lambda s: (-s["goals"], -s["assists"]))[:10],
                "assisters": sorted(
                    [s for s in lst if s["assists"] > 0],
                    key=lambda s: (-s["assists"], -s["goals"]),
                )[:10],
            }
            for code, lst in by_c.items()
        }
        dump(OUT / "teams" / f"{tid}.json",
             {"team": t, "stats": team_stats(by_team[tid], tid),
              "matches": by_team[tid], "scorers": scorers_by_comp})
    index.sort(key=lambda t: t["name"] or "")
    dump(OUT / "teams.json", index)

    for comp in comps:
        ms = by_comp[comp["code"]]
        table = league_table(ms, teams) if comp["type"] == "LEAGUE" else []
        sc = sc_comp[comp["code"]]
        dump(OUT / "competitions" / f"{comp['code']}.json", {
            "info": comp,
            "table": table,
            "history": league_history(ms) if comp["type"] == "LEAGUE" else [],
            "scorers": sorted(sc, key=lambda s: (-s["goals"], -s["assists"]))[:20],
            "assisters": sorted([s for s in sc if s["assists"] > 0],
                                key=lambda s: (-s["assists"], -s["goals"]))[:20],
        })
        comp["teams"] = len({tid for m in ms for tid in (m["home_id"], m["away_id"])})
    dump(OUT / "competitions.json", comps)
    print(f"{len(comps)} compétitions, {len(index)} équipes, {len(matches)} matchs, {len(scorers)} joueurs")


if __name__ == "__main__":
    main()