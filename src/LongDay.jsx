import React, { useEffect, useRef, useState } from "react";
import { calm, day, num, useCount } from "./util";

const url = (id) => `${import.meta.env.BASE_URL}gta/${id}.webp`;
const time = (date) => Date.parse(date) / 864e5;
const SWITCH = 1050; // ms, as long as the zoom in style.css

// Dates close together still get room of their own, and long breaks still look long.
const EVEN = 0.62;
function spread(stops) {
  const gaps = stops.slice(1).map(([d], i) => Math.sqrt(time(d) - time(stops[i][0])));
  const all = gaps.reduce((a, b) => a + b, 0);
  let x = 0;
  return [0, ...gaps.map((g) => { x += EVEN / gaps.length + ((1 - EVEN) * g) / all; return x; })];
}

// The rest of the city, the same on every visit.
function blocks(seed, low, high) {
  let s = seed;
  const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let path = "M0 100";
  for (let x = 0; x < 1000;) {
    const wide = 9 + roll() * 17;
    path += `V${(100 - low - roll() ** 2 * (high - low)).toFixed(1)}H${(x += wide).toFixed(1)}`;
  }
  return `${path}V100Z`;
}
const FAR = [blocks(2013, 30, 98), blocks(1040, 12, 62)];

// One window for every achievement so far.
const COLUMNS = 4;
function Tower({ count }) {
  const rows = Math.ceil(count / COLUMNS);
  const tall = rows * 8 + 12;
  return (
    <svg viewBox={`0 0 40 ${tall}`}>
      {count > 45 && <path className="wall" d="M19 -16h2V0h-2z" />}
      {count > 20 && <path className="wall" d="M8 -5h24V0H8z" />}
      <rect className="wall" width="40" height={tall} />
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} className="lit" x={5 + (i % COLUMNS) * 8} y={tall - 9 - Math.floor(i / COLUMNS) * 8} width="6" height="5" />
      ))}
    </svg>
  );
}

// First day to last day told as one day in Los Santos: sunrise on Xbox 360, night on Series S.
export default function LongDay({ stops, consoles }) {
  const [{ at, before, how }, setView] = useState({ at: 0, before: null, how: "" });
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState(null);
  const lot = useRef(null);
  const swipe = useRef(null);
  const drag = useRef(null);
  const moved = useRef(-SWITCH);
  const spots = useRef(null);
  spots.current = spots.current || spread(stops);
  const last = stops.length - 1;
  const [date, title, text, won] = stops[at];
  const gain = at ? won - stops[at - 1][3] : won;
  const shown = useCount(won);
  const consoleAt = (i) => consoles.reduce((a, [, from], n) => (i >= from ? n : a), 0);
  const x = spots.current[at];

  const go = (i) => {
    const next = Math.max(0, Math.min(last, i));
    if (next === at) return;
    // Moving on before the last switch has landed cuts straight to the picture.
    const now = performance.now();
    setView({ at: next, before: at, how: now - moved.current < SWITCH ? "cut" : "switch" });
    moved.current = now;
  };
  const pick = (i) => { setPlaying(false); go(i); };

  useEffect(() => {
    if (!playing) return undefined;
    if (at === last) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => go(at + 1), 4200);
    return () => clearTimeout(timer);
  }, [playing, at]);

  // Fetch the neighbouring pictures early.
  useEffect(() => {
    [at + 1, at - 1].forEach((i) => { if (stops[i]) new Image().src = url(i); });
  }, [at]);

  const nearest = (e) => {
    const r = lot.current.getBoundingClientRect();
    const p = (e.clientX - r.left) / r.width;
    return spots.current.reduce((a, s, i) => (Math.abs(s - p) < Math.abs(spots.current[a] - p) ? i : a), 0);
  };
  const keys = (e) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
  };
  const shot = (i, side) => (
    <div key={`${side}${i}`} className={`shot ${side}${consoleAt(i) === 0 ? " old" : ""}`} style={{ backgroundImage: `url(${url(`t${i}`)})` }}>
      <img src={url(i)} alt="" draggable="false" />
    </div>
  );

  return (
    <div className="longday">
      <div className={`scene ${how}`}
        onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => {
          const far = e.clientX - (swipe.current ?? e.clientX);
          swipe.current = null;
          if (Math.abs(far) > 50) pick(at + (far < 0 ? 1 : -1));
        }}>
        <div key={`above${at}`} className="above" style={{ backgroundImage: `url(${url("above")})`, "--north": `${85 - x * 70}%` }} />
        {before !== null && how === "switch" && !calm() && shot(before, "out")}
        {shot(at, "in")}
        <p className="purse"><b>{shown}</b>{shown === 1 ? "achievement" : "achievements"}{gain > 0 && <i key={at}>+{gain}</i>}</p>
      </div>
      <div className="card" aria-live={playing ? "off" : "polite"}>
        <div key={at} className="told">
          <p><time dateTime={date}>{day(date)}</time><span>Day {num(time(date) - time(stops[0][0]) + 1)}</span><span>{consoles[consoleAt(at)][0]}</span></p>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <div className="moves">
          <button onClick={() => pick(at - 1)} disabled={at === 0}>Back</button>
          <button onClick={() => pick(at + 1)} disabled={at === last}>Next</button>
          <button onClick={() => { if (!playing) go(at === last ? 0 : at + 1); setPlaying(!playing); }}>{playing ? "Stop" : "Play"}</button>
        </div>
      </div>
      <div className="skyline" role="slider" tabIndex={0} aria-label="Dates in Grand Theft Auto V" aria-valuemin={1} aria-valuemax={stops.length} aria-valuenow={at + 1} aria-valuetext={`${day(date)}: ${title}`}
        onKeyDown={keys}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = e.clientX; }}
        onPointerMove={(e) => {
          const i = nearest(e);
          setOver(i);
          // A finger that is only scrolling the page past does not count as a drag.
          if (drag.current !== null && Math.abs(e.clientX - drag.current) > 8) pick(i);
        }}
        onPointerUp={(e) => { if (drag.current !== null) pick(nearest(e)); drag.current = null; }}
        onPointerCancel={() => { drag.current = null; setOver(null); }}
        onPointerLeave={() => setOver(null)}>
        <div className="stars" />
        <div className="lot"><i className={`orb${x > 0.72 ? " moon" : ""}`} style={{ left: `${x * 100}%`, top: `${66 - Math.sin(Math.PI * (0.1 + x * 0.72)) * 50}%` }} /></div>
        <svg className="far" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">{FAR.map((d) => <path key={d} d={d} />)}</svg>
        <div className="road" />
        <div className="lot" ref={lot}>
          {stops.map(([d, , , count], i) => (
            <div key={d} className={`tower${i <= at ? " past" : ""}${i === at ? " here" : ""}${i === over ? " over" : ""}`} style={{ left: `${spots.current[i] * 100}%` }}><Tower count={count} /></div>
          ))}
          <div className="axis">
            {stops.map(([d], i) => (i === 0 || d.slice(0, 4) !== stops[i - 1][0].slice(0, 4)) && (
              <span key={d} className={d.slice(0, 4) === date.slice(0, 4) ? "now" : ""} style={{ left: `${spots.current[i] * 100}%` }}>{d.slice(0, 4)}</span>
            ))}
          </div>
          <div className="eras">{consoles.map(([name, from]) => <span key={name} style={{ left: `${spots.current[from] * 100}%` }}><em>Xbox </em>{name.replace("Xbox ", "")}</span>)}</div>
          {over !== null && over !== at && (
            <div className="peek" style={{ left: `${spots.current[over] * 100}%` }}><img src={url(`t${over}`)} alt="" />{day(stops[over][0])}</div>
          )}
        </div>
      </div>
    </div>
  );
}
