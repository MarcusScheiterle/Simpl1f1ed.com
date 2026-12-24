import React from "react";
import games from "./data/games.json";

const ROWS = 6;
const size = Math.ceil(games.length / ROWS);
const rows = Array.from({ length: ROWS }, (_, i) => games.slice(i * size, (i + 1) * size));

// Every game on record, drifting past like credits. Nothing here can be selected.
// Each row is there twice, so that it can loop without a gap.
export default function Everything() {
  return (
    <section id="everything">
      <h2>Every game played</h2>
      {rows.map((row) => (
        <div className="drift" key={row[0]}>
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined}>{row.map((g) => <li key={g}>{g}</li>)}</ul>
          ))}
        </div>
      ))}
    </section>
  );
}
