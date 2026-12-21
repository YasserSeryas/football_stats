import { Text } from "@react-three/drei";
import Bar3D from "./Bar3D";

export default function Timeline({ matches, teamId, onHover }) {
  const played = matches.filter((m) => m.home_goals !== null).slice(-20);
  const step = 0.6;

  return (
    <group position={[-((played.length - 1) * step) / 2, 0, 0]}>
      {played.map((m, i) => {
        const home = m.home_id === teamId;
        const gf = home ? m.home_goals : m.away_goals;
        const ga = home ? m.away_goals : m.home_goals;
        const diff = gf - ga;
        const color = diff > 0 ? "#00a651" : diff < 0 ? "#b3201f" : "#7f8c8d";
        return (
          <group key={m.id}>
            <Bar3D
              x={i * step}
              height={Math.max(Math.abs(diff), 0.3)}
              sign={diff >= 0 ? 1 : -1}
              color={color}
              onOver={() => onHover(m)}
              onOut={() => onHover(null)}
            />
            <Text
              position={[i * step, -2.2, 0]}
              fontSize={0.17}
              color="#cfd8e3"
            >
              {`${gf}-${ga}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
