import sqlite3

DB_PATH = "football.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS matches (
                id INTEGER PRIMARY KEY,
                date TEXT,
                competition TEXT,
                home_id INTEGER, home_name TEXT,
                away_id INTEGER, away_name TEXT,
                home_goals INTEGER, away_goals INTEGER,
                status TEXT
            )
        """)