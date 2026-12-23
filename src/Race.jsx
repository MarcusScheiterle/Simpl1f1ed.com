import React, { useEffect, useMemo, useRef, useState } from "react";
import wall from "./data/wall.json";
import { calm, num } from "./util";

export const art = (game) => {
  const [file, focus] = wall.art[game] || [];
  return file && { src: `${import.meta.env.BASE_URL}wall/${file}.webp`, at: `${focus}% 50%` };
};

const START = wall.periods[0].from;
const END = wall.periods[wall.periods.length - 1].to + 1;

// Hours each game had by a moment in time, sharing every period's hours evenly across its years.
function standings(t) {
  const sum = {};
  wall.periods.forEach((p) => {
    const part = Math.max(0, Math.min(1, (t - p.from) / (p.to + 1 - p.from)));
    if (part) p.games.forEach((g) => { sum[g.game] = (sum[g.game] || 0) + g.hours * part; });
  });
  return Object.entries(sum).filter(([g]) => art(g)).sort((a, b) => b[1] - a[1]);
}

// The games racing each other from 2014 to now.
export default function Race() {
  const ref = useRef(null);
  const [t, setT] = useState(END);
  const [playing, setPlaying] = useState(false);
  const all = useMemo(() => standings(END).map(([g]) => g), []);
  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    let before = performance.now();
    const step = (now) => {
      const gone = (now - before) / 1000;
      before = now;
      setT((v) => Math.min(END, v + gone * 1.4));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => { if (t >= END) setPlaying(false); }, [t]);
  // It runs once by itself, the first time it is on screen.
  useEffect(() => {
    if (calm()) return undefined;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      setT(START);
      setPlaying(true);
    }, { threshold: 0.6 });
    eye.observe(ref.current);
    return () => eye.disconnect();
  }, []);
  const now = standings(t);
  const max = Math.max(1, now[0]?.[1] || 1);
  const place = Object.fromEntries(now.map(([g, h], i) => [g, [i, h]]));
  return (
    <div className="race" ref={ref}>
      <div className="clock">
        <b>{Math.min(END - 1, Math.floor(t))}</b>
        <button onClick={() => { if (!playing && t >= END) setT(START); setPlaying(!playing); }}>{playing ? "Stop" : "Run it again"}</button>
        <input type="range" min={START} max={END} step="0.05" value={t} aria-label="Year" aria-valuetext={String(Math.min(END - 1, Math.floor(t)))} onChange={(e) => { setPlaying(false); setT(+e.target.value); }} />
      </div>
      <ol>
        {all.filter((g) => place[g]?.[0] < 13).map((g) => {
          const [i, h] = place[g];
          const { src, at } = art(g);
          return (
            <li key={g} style={{ top: `calc(${i} * var(--lane))`, opacity: i < 10 ? 1 : 0 }} aria-hidden={i >= 10}>
              <span>{g}</span>
              <div><i style={{ width: `${(h / max) * 100}%` }}><img src={src} alt="" style={{ objectPosition: at }} /></i></div>
              <b>{num(Math.round(h))} h</b>
            </li>
          );
        })}
      </ol>
      <p className="fine">How the hours fall between years is partly an estimate. Games without dates are left out.</p>
    </div>
  );
}

