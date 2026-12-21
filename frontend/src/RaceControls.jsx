import { useEffect, useState } from "react";

export default function RaceControls({ index, total, label, onChange }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () => onChange((i) => Math.min(i + 1, total - 1)),
      800,
    );
    return () => clearInterval(id);
  }, [playing, total, onChange]);

  useEffect(() => {
    if (playing && index >= total - 1) setPlaying(false);
  }, [playing, index, total]);

  const toggle = () => {
    if (!playing && index >= total - 1) onChange(0);
    setPlaying((p) => !p);
  };

  return (
    <div className="race">
      <button className="tab on" onClick={toggle}>
        {playing ? "⏸" : "▶"}
      </button>
      <input
        type="range"
        min={0}
        max={total - 1}
        value={index}
        onChange={(e) => {
          setPlaying(false);
          onChange(Number(e.target.value));
        }}
      />
      <span className="rlabel">{label}</span>
    </div>
  );
}
