import { useEffect, useState } from "react";

const base = import.meta.env.BASE_URL;
console.log("BASE_URL", base);
export function useData() {
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${base}data/matches.json`).then((r) => r.json()),
      fetch(`${base}data/stats.json`).then((r) => r.json()),
    ])
      .then(([m, s]) => {
        setMatches(m);
        setStats(s);
      })
      .catch(setError);
  }, []);

  return { matches, stats, error };
}
