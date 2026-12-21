import sqlite3

DB_PATH = "football.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS competitions (
            code TEXT PRIMARY KEY, name TEXT, type TEXT, emblem TEXT
        );
        CREATE TABLE IF NOT EXISTS teams (
            id INTEGER PRIMARY KEY, name TEXT, short TEXT, tla TEXT, crest TEXT
        );
        CREATE TABLE IF NOT EXISTS matches (
            id INTEGER PRIMARY KEY, date TEXT, comp_code TEXT, competition TEXT,
            stage TEXT, matchday INTEGER,
            home_id INTEGER, home_name TEXT, away_id INTEGER, away_name TEXT,
            home_goals INTEGER, away_goals INTEGER, status TEXT
        );
        CREATE TABLE IF NOT EXISTS scorers (
    comp_code TEXT, player_id INTEGER, name TEXT, position TEXT, nationality TEXT,
    team_id INTEGER, goals INTEGER, assists INTEGER, penalties INTEGER, played INTEGER,
    PRIMARY KEY (comp_code, player_id)
);
        """)