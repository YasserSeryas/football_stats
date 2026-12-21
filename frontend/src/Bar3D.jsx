import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";

export default function Bar3D({
  x,
  height,
  sign = 1,
  color,
  width = 0.45,
  active = false,
  onOver,
  onOut,
  onClick,
}) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    m.scale.y = MathUtils.damp(m.scale.y, height, 5, dt);
    m.position.y = (sign * m.scale.y) / 2;
  });

  return (
    <group position={[x, 0, 0]}>
      <mesh
        ref={ref}
        scale={[1, 0.001, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onOver?.();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onOut?.();
          document.body.style.cursor = "auto";
        }}
        onClick={onClick}
      >
        <boxGeometry args={[width, 1, width]} />
        <meshStandardMaterial
          color={hovered || active ? "#ffffff" : color}
          emissive={hovered || active ? "#ffffff" : "#000000"}
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  );
}
