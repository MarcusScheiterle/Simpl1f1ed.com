import React, { useEffect, useMemo, useRef, useState } from "react";
import { art } from "./Race";
import { num } from "./util";

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

// Places circles from the biggest down, each as near the middle as it fits. Null if one can't fit.
function place(sizes, width, height) {
  const put = [];
  for (const r of sizes) {
    let spot = null;
    for (let k = 0; k < 1500 && !spot; k += 1) {
      const a = k * 0.35;
      const far = k * 0.9;
      const c = { x: width / 2 + Math.cos(a) * far * (width / height), y: height / 2 + Math.sin(a) * far, r };
      const inside = c.x > r && c.x < width - r && c.y > r && c.y < height - r;
      if (inside && put.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > o.r + r + 4)) spot = c;
    }
    if (!spot) return null;
    put.push(spot);
  }
  return put;
}

// Shrinks every circle together until they all fit inside the section.
function pack(sizes, width, height) {
  for (let scale = 1; scale > 0.3; scale *= 0.96) {
    const put = place(sizes.map((r) => r * scale), width, height);
    if (put) return put;
  }
  return [];
}

// Every game a world, as big as the time spent in it.
export default function Worlds({ games: all }) {
  const [ref, width] = useWidth();
  const of = (g) => g.xbox + g.pc;
  const games = all.filter((g) => art(g.game)).slice(0, width > 760 ? 60 : 36);
  const [pick, setPick] = useState(null);
  const chosen = games.find((g) => g.game === pick) || games[0];
  const height = width > 760 ? 720 : 760;
  const hours = games.map(of);
  const key = hours.join();
  const spots = useMemo(() => {
    if (!width) return [];
    const scale = Math.sqrt((width * height * 0.58) / (Math.PI * hours.reduce((a, b) => a + b, 0)));
    return pack(hours.map((h) => Math.sqrt(h) * scale), width, height);
  }, [key, width, height]);
  return (
    <section id="worlds" className="band">
      <h2>Worlds, as big as the time spent in them</h2>
      <p className="said" aria-live="polite"><b>{chosen.game}</b> {num(Math.round(of(chosen)))} hours, or {num(Math.round(of(chosen) / 24))} full days</p>
      <div className="worlds" ref={ref} style={{ height }}>
        {spots.map((c, i) => {
          const g = games[i];
          const { src, at } = art(g.game);
          return (
            <button key={g.game} aria-pressed={g === chosen} aria-label={`${g.game}, ${num(Math.round(of(g)))} hours`} onClick={() => setPick(g.game)} onMouseEnter={() => setPick(g.game)}
              style={{ left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2, "--i": i }}>
              <img src={src} alt="" style={{ objectPosition: at }} />
              {c.r > 46 && <span style={{ fontSize: Math.max(13, Math.min(24, c.r / 5.2)) }}>{g.game}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
