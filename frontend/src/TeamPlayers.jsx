import { useState } from "react";
import Scorers from "./Scorers";

export default function TeamPlayers({ data, comps }) {
  const [mode, setMode] = useState("goals");
  const codes = Object.keys(data || {});

  if (codes.length === 0) {
    return (
      <p className="muted">Aucun joueur dans les classements de buteurs.</p>
    );
  }

  const nameOf = (code) => comps.find((c) => c.code === code)?.name ?? code;

  return (
    <div>
      <div className="tabs">
        <button
          className={mode === "goals" ? "tab on" : "tab"}
          onClick={() => setMode("goals")}
        >
          Buteurs
        </button>
        <button
          className={mode === "assists" ? "tab on" : "tab"}
          onClick={() => setMode("assists")}
        >
          Passeurs
        </button>
      </div>

      {codes.map((code) => (
        <Scorers
          key={code}
          title={nameOf(code)}
          rows={mode === "goals" ? data[code].scorers : data[code].assisters}
          metric={mode}
        />
      ))}
    </div>
  );
}
