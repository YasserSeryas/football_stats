from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from app.db import init_db, get_conn
from app.stats import team_matches, compute_stats

app = FastAPI(title="Football Stats API")
init_db()


class TeamStats(BaseModel):
    played: int
    wins: int = 0
    draws: int = 0
    losses: int = 0
    goals_for: int = 0
    goals_against: int = 0
    avg_goals_for: float = 0.0
    form_last5: str = ""


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/matches")
def matches(limit: int = 20):
    with get_conn() as c:
        rows = c.execute(
            "SELECT * FROM matches ORDER BY date DESC LIMIT ?", (limit,)
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/teams/{team_id}/stats", response_model=TeamStats)
def stats(team_id: int):
    result = compute_stats(team_matches(team_id), team_id)
    if result["played"] == 0:
        raise HTTPException(404, "Aucun match pour cette équipe")
    return result