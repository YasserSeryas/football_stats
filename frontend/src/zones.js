// Nombre de places par zone, modifiable par championnat
export const ZONES = {
  default: { cl: 4, eu: 2, rel: 3 },
  BL1: { cl: 4, eu: 2, rel: 2 },
};

export const ZONE_COLOR = {
  cl: "#2f80ed",
  eu: "#f2994a",
  mid: "#27ae60",
  rel: "#eb5757",
};

export const ZONE_LABEL = {
  cl: "Haut de tableau",
  eu: "Qualifications européennes",
  mid: "Milieu de tableau",
  rel: "Relégation",
};

export function zoneOf(index, total, code) {
  const z = ZONES[code] ?? ZONES.default;
  if (index < z.cl) return "cl";
  if (index < z.cl + z.eu) return "eu";
  if (index >= total - z.rel) return "rel";
  return "mid";
}
