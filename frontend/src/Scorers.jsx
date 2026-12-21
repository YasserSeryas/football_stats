export default function Scorers({ title, rows, metric = "goals" }) {
  if (!rows || rows.length === 0) return null;
  return (
    <div className="sc">
      <h3>{title}</h3>
      <table>
        <tbody>
          {rows.map((p, i) => (
            <tr key={`${p.comp_code}-${p.player_id}`}>
              <td className="rk">{i + 1}</td>
              <td className="nm">
                {p.name}
                <small>
                  {p.team_tla || ""}
                  {p.comp_code ? ` · ${p.comp_code}` : ""}
                </small>
              </td>
              <td className={metric === "goals" ? "hi" : ""}>{p.goals} B</td>
              <td className={metric === "assists" ? "hi" : ""}>
                {p.assists} PD
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
