import os, requests

r = requests.get(
    "https://api.football-data.org/v4/teams/86",
    headers={"X-Auth-Token": os.environ["FOOTBALL_DATA_API_KEY"]},
    timeout=10,
)
print(r.status_code)
print(r.json().get("name"), r.json().get("id"))