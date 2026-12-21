import { Text } from "@react-three/drei";
import Bar3D from "./Bar3D";
import { zoneOf, ZONE_COLOR } from "./zones";

export default function Standings3D({
  table,
  code,
  activeId,
  onSelect,
  onHover,
}) {
  const rows = table.slice(0, 20);
  const max = Math.max(...rows.map((r) => r.pts), 1);
  const step = 0.7;
  const width = (rows.length - 1) * step;

  return (
    <group position={[-width / 2, -2.5, 0]}>
      <mesh position={[width / 2, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 2, 3]} />
        <meshStandardMaterial color="#10172e" />
      </mesh>

      {rows.map((r, i) => {
        const h = Math.max((r.pts / max) * 6, 0.1);
        const color = ZONE_COLOR[zoneOf(i, table.length, code)];
        return (
          <group key={r.id}>
            <Bar3D
              x={i * step}
              height={h}
              width={0.5}
              color={color}
              active={r.id === activeId}
              onOver={() => onHover(r)}
              onOut={() => onHover(null)}
              onClick={() => onSelect(r.id)}
            />
            <Text
              position={[i * step, h + 0.28, 0]}
              fontSize={0.22}
              color="white"
              outlineWidth={0.015}
              outlineColor="#000"
            >
              {String(r.pts)}
            </Text>
            <Text
              position={[i * step, -0.3, 0.9]}
              fontSize={0.2}
              color="#cfd8e3"
              rotation={[-Math.PI / 6, 0, 0]}
            >
              {r.tla || String(i + 1)}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
