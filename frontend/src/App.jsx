import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { getJSON } from "./api";
import Timeline from "./Timeline";
import Standings3D from "./Standings3D";
import Standings from "./Standings";
import SeasonRace from "./SeasonRace";
import RaceControls from "./RaceControls";
import Scorers from "./Scorers";
import TeamPlayers from "./TeamPlayers";
import "./App.css";

const norm = (s) =>
  (s || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function useIsNarrow(px = 800) {
  const query = `(max-width: ${px}px)`;
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setNarrow(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return narrow;
}

export default function App() {
  const [comps, setComps] = useState([]);
  const [teams, setTeams] = useState([]);
  const [comp, setComp] = useState(null);
  const [query, setQuery] = useState("");
  const [teamId, setTeamId] = useState(null);
  const [team, setTeam] = useState(null);
  const [compData, setCompData] = useState(null);
  const [hover, setHover] = useState(null);
  const [error, setError] = useState(null);
  const [view, setView] = useState("table");
  const [idx, setIdx] = useState(0);
  const narrow = useIsNarrow();
  const [fx, setFx] = useState(!narrow);

  useEffect(() => {
    Promise.all([getJSON("competitions.json"), getJSON("teams.json")])
      .then(([c, t]) => {
        setComps(c);
        setTeams(t);
      })
      .catch(setError);
  }, []);

  useEffect(() => {
    setView("table");
    setIdx(0);
    if (!comp) {
      setCompData(null);
      return;
    }
    getJSON(`competitions/${comp}.json`).then(setCompData).catch(setError);
  }, [comp]);

  useEffect(() => {
    if (!teamId) {
      setTeam(null);
      return;
    }
    getJSON(`teams/${teamId}.json`).then(setTeam).catch(setError);
  }, [teamId]);

  const results = useMemo(() => {
    const q = norm(query);
    return teams
      .filter((t) => !comp || t.comps.includes(comp))
      .filter(
        (t) =>
          !q ||
          norm(t.name).includes(q) ||
          norm(t.short).includes(q) ||
          norm(t.tla) === q,
      )
      .slice(0, 40);
  }, [teams, comp, query]);

  if (error) {
    return (
      <p className="error">
        Erreur de chargement : {String(error.message || error)}
      </p>
    );
  }

  const pick = (id) => {
    setHover(null);
    setTeamId(id);
  };

  const table = compData?.table ?? [];
  const history = compData?.history ?? [];
  const showTeam = team && teamId;
  const raceOn = view === "race" && !showTeam && history.length > 0;
  const snapshot = history[Math.min(idx, Math.max(history.length - 1, 0))];
  const maxPts = history.length
    ? Math.max(...history[history.length - 1].rows.map((r) => r[1]), 1)
    : 1;
  const activeId = hover && hover.pts !== undefined ? hover.id : null;
  const noPlayed = showTeam && !team.matches.some((m) => m.home_goals !== null);
  const split = !showTeam && table.length > 0 && !raceOn;

  return (
    <div className="layout">
      <header className="top">
        <h1>⚽ Football 3D</h1>
        <input
          className="search"
          placeholder="Rechercher une équipe (ex : Real, PSG, Arsenal)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      <nav className="chips">
        <button
          className={!comp ? "chip on" : "chip"}
          onClick={() => {
            setComp(null);
            pick(null);
          }}
        >
          Tous
        </button>
        {comps.map((c) => (
          <button
            key={c.code}
            className={comp === c.code ? "chip on" : "chip"}
            onClick={() => {
              setComp(c.code);
              pick(null);
            }}
          >
            {c.name}
          </button>
        ))}
      </nav>

      <aside className="list">
        {results.map((t) => (
          <button
            key={t.id}
            className={t.id === teamId ? "row on" : "row"}
            onClick={() => pick(t.id)}
          >
            {t.crest && <img src={t.crest} alt="" width="22" height="22" />}
            <span>{t.name}</span>
          </button>
        ))}
        {results.length === 0 && <p className="muted">Aucune équipe trouvée</p>}
      </aside>

      <main className={`scene ${split ? "split" : ""}`}>
        {split && (
          <Standings
            table={table}
            code={comp}
            activeId={activeId}
            onHover={setHover}
            onSelect={pick}
          />
        )}

        <div className="canvaswrap">
          <Canvas
            key={narrow ? "m" : "d"}
            camera={{ position: [0, 1.5, narrow ? 19 : 12], fov: 50 }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 8, 5]} intensity={1.2} />

            {showTeam ? (
              <Timeline
                key={teamId}
                matches={team.matches}
                teamId={teamId}
                onHover={setHover}
              />
            ) : raceOn ? (
              <SeasonRace
                key={comp}
                snapshot={snapshot}
                maxPts={maxPts}
                table={table}
                code={comp}
                activeId={activeId}
                onSelect={pick}
                onHover={setHover}
              />
            ) : (
              table.length > 0 && (
                <Standings3D
                  key={comp}
                  table={table}
                  code={comp}
                  activeId={activeId}
                  onSelect={pick}
                  onHover={setHover}
                />
              )
            )}

            <OrbitControls
              makeDefault
              enablePan={false}
              maxPolarAngle={Math.PI / 2.1}
            />

            {fx && (
              <EffectComposer>
                <Bloom intensity={0.5} luminanceThreshold={0.55} mipmapBlur />
                <Vignette offset={0.3} darkness={0.7} />
              </EffectComposer>
            )}
          </Canvas>

          <div className="viewbar">
            {!showTeam && history.length > 0 && (
              <>
                <button
                  className={!raceOn ? "tab on" : "tab"}
                  onClick={() => setView("table")}
                >
                  Classement
                </button>
                <button
                  className={raceOn ? "tab on" : "tab"}
                  onClick={() => {
                    setView("race");
                    setIdx(0);
                  }}
                >
                  Course de la saison
                </button>
              </>
            )}
            <button
              className={fx ? "tab on" : "tab"}
              onClick={() => setFx(!fx)}
            >
              ✨ FX
            </button>
          </div>

          {raceOn && (
            <RaceControls
              index={idx}
              total={history.length}
              label={`Journée ${snapshot.md}`}
              onChange={setIdx}
            />
          )}

          {noPlayed && (
            <p className="hint">Aucun match terminé pour cette équipe.</p>
          )}
          {!showTeam && table.length === 0 && (
            <p className="hint">
              {comp
                ? "Pas de classement pour cette compétition (coupe). Choisis une équipe."
                : "Choisis un championnat ou une équipe."}
            </p>
          )}
        </div>
      </main>

      <section className="panel">
        {showTeam ? (
          <>
            <h2>{team.team.name}</h2>
            {team.stats.played > 0 ? (
              <>
                <p>
                  {team.stats.wins}V · {team.stats.draws}N · {team.stats.losses}
                  D
                </p>
                <p>
                  Buts : {team.stats.goals_for} - {team.stats.goals_against}
                </p>
                <div className="form">
                  {[...team.stats.form_last5].map((r, i) => (
                    <span key={i} className={`b ${r}`}>
                      {r}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="muted">Aucun match joué</p>
            )}
          </>
        ) : compData ? (
          <h2>{compData.info.name}</h2>
        ) : (
          <h2>Statistiques</h2>
        )}

        {!showTeam && compData && (
          <>
            <Scorers
              title="Meilleurs buteurs"
              rows={compData.scorers}
              metric="goals"
            />
            <Scorers
              title="Meilleurs passeurs"
              rows={compData.assisters}
              metric="assists"
            />
          </>
        )}

        {showTeam && (
          <TeamPlayers key={teamId} data={team.scorers} comps={comps} />
        )}

        {hover && (
          <div className="tip">
            {hover.home_name ? (
              <>
                <b>
                  {hover.home_name} {hover.home_goals} - {hover.away_goals}{" "}
                  {hover.away_name}
                </b>
                <br />
                {hover.competition} · {hover.date?.slice(0, 10)}
              </>
            ) : hover.race ? (
              <>
                <b>{hover.name}</b>
                <br />
                {hover.pts} pts · {hover.p} matchs · diff {hover.gd}
              </>
            ) : (
              <>
                <b>{hover.name}</b>
                <br />
                {hover.pts} pts · {hover.w}V {hover.d}N {hover.l}D · diff{" "}
                {hover.gd}
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
