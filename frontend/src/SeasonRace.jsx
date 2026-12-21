import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { MathUtils } from "three";
import { zoneOf, ZONE_COLOR } from "./zones";

const STEP = 0.7;

function RaceBar({
  rank,
  pts,
  max,
  color,
  tla,
  active,
  onOver,
  onOut,
  onClick,
}) {
  const g = useRef();
  const m = useRef();
  const t = useRef();
  const h = Math.max((pts / max) * 6, 0.1);

  useFrame((_, dt) => {
    if (!g.current || !m.current || !t.current) return;
    g.current.position.x = MathUtils.damp(
      g.current.position.x,
      rank * STEP,
      6,
      dt,
    );
    m.current.scale.y = MathUtils.damp(m.current.scale.y, h, 6, dt);
    m.current.position.y = m.current.scale.y / 2;
    t.current.position.y = m.current.scale.y + 0.28;
  });

  return (
    <group ref={g}>
      <mesh
        ref={m}
        scale={[1, 0.001, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onOver();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onOut();
          document.body.style.cursor = "auto";
        }}
        onClick={onClick}
      >
        <boxGeometry args={[0.5, 1, 0.5]} />
        <meshStandardMaterial
          color={active ? "#ffffff" : color}
          emissive={active ? "#ffffff" : color}
          emissiveIntensity={active ? 0.5 : 0.15}
        />
      </mesh>
      <group ref={t}>
        <Text
          fontSize={0.22}
          color="white"
          outlineWidth={0.015}
          outlineColor="#000"
        >
          {String(pts)}
        </Text>
      </group>
      <Text
        position={[0, -0.3, 0.9]}
        rotation={[-Math.PI / 6, 0, 0]}
        fontSize={0.2}
        color="#cfd8e3"
      >
        {tla}
      </Text>
    </group>
  );
}

export default function SeasonRace({
  snapshot,
  maxPts,
  table,
  code,
  activeId,
  onSelect,
  onHover,
}) {
  const names = Object.fromEntries(table.map((r) => [r.id, r]));
  const n = snapshot.rows.length;
  const width = (n - 1) * STEP;

  return (
    <group position={[-width / 2, -2.5, 0]}>
      <mesh position={[width / 2, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 2, 3]} />
        <meshStandardMaterial color="#10172e" />
      </mesh>

      {snapshot.rows.map(([tid, pts, gd, p], rank) => {
        const tm = names[tid] || {};
        return (
          <RaceBar
            key={tid}
            rank={rank}
            pts={pts}
            max={maxPts}
            color={ZONE_COLOR[zoneOf(rank, n, code)]}
            tla={tm.tla || ""}
            active={tid === activeId}
            onOver={() =>
              onHover({ id: tid, name: tm.name, pts, gd, p, race: true })
            }
            onOut={() => onHover(null)}
            onClick={() => onSelect(tid)}
          />
        );
      })}
    </group>
  );
}
