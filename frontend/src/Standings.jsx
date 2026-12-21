import { zoneOf, ZONE_COLOR, ZONE_LABEL } from "./zones";

export default function Standings({
  table,
  code,
  activeId,
  onHover,
  onSelect,
}) {
  return (
    <div className="tablewrap">
      <table className="st">
        <thead>
          <tr>
            <th>#</th>
            <th className="l">Équipe</th>
            <th>J</th>
            <th>V</th>
            <th>N</th>
            <th>D</th>
            <th>Diff</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {table.map((r, i) => {
            const z = zoneOf(i, table.length, code);
            return (
              <tr
                key={r.id}
                className={r.id === activeId ? "act" : ""}
                style={{ "--z": ZONE_COLOR[z] }}
                onMouseEnter={() => onHover(r)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onSelect(r.id)}
              >
                <td className="rk">{i + 1}</td>
                <td className="l">
                  {r.crest && (
                    <img src={r.crest} alt="" width="20" height="20" />
                  )}
                  <span>{r.name}</span>
                </td>
                <td>{r.p}</td>
                <td>{r.w}</td>
                <td>{r.d}</td>
                <td>{r.l}</td>
                <td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
                <td className="pts">{r.pts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="legend">
        {Object.keys(ZONE_COLOR).map((k) => (
          <span key={k}>
            <i style={{ background: ZONE_COLOR[k] }} /> {ZONE_LABEL[k]}
          </span>
        ))}
      </div>
    </div>
  );
}
