import React, { useEffect, useRef, useState } from "react";
import { calm, day, num } from "./util";

const picture = (id) => `${import.meta.env.BASE_URL}gta/${id}.webp`;
const time = (date) => Date.parse(date) / 864e5;

// Where the sun or moon sits when a share of the whole time has passed.
const W = 1000;
const H = 190;
const arc = (f) => [30 + f * (W - 60), H - 14 - Math.sin(Math.PI * (0.06 + f * 0.88)) * (H - 44)];
const ARC = Array.from({ length: 61 }, (_, i) => arc(i / 60).map((n) => n.toFixed(1)).join(" ")).join("L");

// First day to last day told as one day in Los Santos: sunrise on Xbox 360, midnight on Series S.
export default function LongDay({ stops, consoles }) {
  const [at, setAt] = useState(0);
  const [before, setBefore] = useState(null);
  const [playing, setPlaying] = useState(false);
  const film = useRef(null);
  const swipe = useRef(null);
  const last = stops.length - 1;
  const first = time(stops[0][0]);
  const span = time(stops[last][0]) - first;
  const share = (i) => (time(stops[i][0]) - first) / span;
  const console_ = consoles.reduce((a, [, from], i) => (at >= from ? i : a), 0);
  const [date, title, text] = stops[at];
  const [x, y] = arc(share(at));

  const go = (i) => {
    const next = Math.max(0, Math.min(last, i));
    if (next === at) return;
    setBefore(at);
    setAt(next);
  };
  const pick = (i) => { setPlaying(false); go(i); };

  useEffect(() => {
    if (!playing) return undefined;
    if (at === last) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => go(at + 1), 2600);
    return () => clearTimeout(timer);
  }, [playing, at]);

  // Fetch the neighbouring pictures early, and keep the chosen frame in view.
  useEffect(() => {
    [at + 1, at - 1].forEach((i) => { if (stops[i]) new Image().src = picture(i); });
    const strip = film.current;
    const frame = strip.children[at];
    strip.scrollTo({ left: frame.offsetLeft - (strip.clientWidth - frame.clientWidth) / 2, behavior: calm() ? "auto" : "smooth" });
  }, [at]);

  return (
    <div className="longday">
      <div className="scene"
        onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => {
          const moved = e.clientX - (swipe.current ?? e.clientX);
          swipe.current = null;
          if (Math.abs(moved) > 50) pick(at + (moved < 0 ? 1 : -1));
        }}>
        {before !== null && <img key={`b${before}`} className={`shot out${before < consoles[1][1] ? " old" : ""}`} src={picture(before)} alt="" draggable="false" />}
        <img key={at} className={`shot in${at < consoles[1][1] ? " old" : ""}`} src={picture(at)} alt="" draggable="false" />
        <svg className="sky" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path d={`M${ARC}`} />
          {stops.map(([d], i) => { const [cx, cy] = arc(share(i)); return <circle key={d} cx={cx} cy={cy} r="5" className={i <= at ? "past" : ""} />; })}
          <g className="orb" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <circle r="30" className="halo" />
            <circle r="17" className={share(at) > 0.6 ? "moon" : "sun"} />
          </g>
        </svg>
      </div>
      <div className="card" aria-live={playing ? "off" : "polite"}>
        <div key={at} className="told">
          <p><time dateTime={date}>{day(date)}</time><span>Day {num(time(date) - first + 1)}</span><span>{consoles[console_][0]}</span></p>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <div className="moves">
          <button onClick={() => pick(at - 1)} disabled={at === 0}>Back</button>
          <button onClick={() => pick(at + 1)} disabled={at === last}>Next</button>
          <button onClick={() => { if (!playing && at === last) go(0); setPlaying(!playing); }}>{playing ? "Stop" : "Play"}</button>
        </div>
      </div>
      <ol className="film" ref={film}>
        {stops.map(([d, name], i) => (
          <li key={d}>
            <button aria-current={i === at || undefined} aria-label={`${day(d)}: ${name}`} onClick={() => pick(i)}>
              <img src={picture(`t${i}`)} alt="" className={i < consoles[1][1] ? "old" : ""} draggable="false" />
              <span>{d.slice(0, 4)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
