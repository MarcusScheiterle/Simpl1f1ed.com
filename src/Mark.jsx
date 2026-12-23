import React, { useState } from "react";
import { num } from "./util";

// The 22 triangles of the Simpl1f1ed logo, each one filled with a picture of a most played game.
export const TRIANGLES = [
  "412.01 190.84 360.01 223.42 360.01 158.26", "360.01 158.26 360.01 223.42 308.01 190.84",
  "360.01 158.26 308.01 190.84 308.01 125.68", "308.01 125.68 308.01 190.84 256.02 158.26",
  "308.01 125.68 256.02 158.26 256.02 93.1", "256.02 93.1 256.02 158.26 203.99 125.68",
  "203.99 125.68 203.99 190.84 151.99 158.26", "203.99 190.84 151.99 223.42 151.99 158.26",
  "203.99 190.84 203.99 256 151.99 223.42", "256.02 223.42 203.99 256 203.99 190.84",
  "256.02 223.42 256.02 288.58 203.99 256", "308.01 256 256.02 288.58 256.02 223.42",
  "308.01 256 308.01 321.16 256.02 288.58", "360.01 288.58 308.01 321.16 308.01 256",
  "360.01 288.58 360.01 353.74 308.01 321.16", "360.01 353.74 308.01 386.32 308.01 321.16",
  "308.01 386.32 256.02 418.9 256.02 353.74", "256.02 353.74 256.02 418.9 203.99 386.32",
  "256.02 353.74 203.99 386.32 203.99 321.16", "203.99 321.16 203.99 386.32 151.99 353.74",
  "203.99 321.16 151.99 353.74 151.99 288.58", "151.99 288.58 151.99 353.74 99.99 321.16",
];

// Pieces with a named picture; the rest are named by their place in the logo.
const PICTURES = { "Rainbow Six Siege": "siege-art", Minecraft: "minecraft-art", Roblox: "roblox-art" };

const TINTS = ["#ff8159", "#efc59a", "#7fb4b3", "#d9694a", "#f3dcc0", "#5b9594"];

export default function Mark({ games }) {
  const [at, setAt] = useState(null);
  return (
    <div>
      <svg className="mark" viewBox="96 90 320 332" role="group" aria-label="Simpl1f1ed logo, one piece for each of 22 games played">
        {TRIANGLES.map((points, i) => {
          const n = points.split(" ").map(Number);
          const xs = [n[0], n[2], n[4]];
          const ys = [n[1], n[3], n[5]];
          const x = Math.min(...xs);
          const y = Math.min(...ys);
          return (
            <g
              key={points}
              style={{ "--dx": `${(x - 220) * 1.5}px`, "--dy": `${(y - 220) * 1.1}px`, "--r": `${(i % 2 ? 1 : -1) * (30 + i * 4)}deg`, "--i": i }}
              role="button"
              tabIndex={0}
              aria-label={`${games[i].game}, ${num(games[i].hours)} hours`}
              onClick={() => setAt(i)}
              onMouseEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
            >
              <clipPath id={`t${i}`}><polygon points={points} /></clipPath>
              <polygon points={points} fill={TINTS[(i * 5 + Math.floor(i / 6)) % 6]} />
              <image
                href={`${import.meta.env.BASE_URL}logo/${PICTURES[games[i].game] ?? i}.webp`} x={x} y={y} width={Math.max(...xs) - x} height={Math.max(...ys) - y}
                preserveAspectRatio="xMidYMid slice" clipPath={`url(#t${i})`}
              />
              <polygon className="edge" points={points} fill="none" pointerEvents="all" />
            </g>
          );
        })}
      </svg>
      <p className="piece" aria-live="polite">{at === null ? "Each piece is a game. Touch one." : <><b>{games[at].game}</b> {num(games[at].hours)} hours</>}</p>
    </div>
  );
}
