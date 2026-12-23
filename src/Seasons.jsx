import React, { useEffect, useState } from "react";
import { num } from "./util";

const image = (id) => `${import.meta.env.BASE_URL}ranks/${id}.webp`;
const PREFIX = { "Marvel Rivals": "mr", Valorant: "va", "Rainbow Six Siege": "r6" };
const ROMAN = { II: 2, III: 3, IV: 4, V: 5 };

// The icon file for a season's rank, such as "Platinum III" in Siege.
function iconOf(game, rank) {
  const [tier, step] = rank.split(" ");
  const base = `${PREFIX[game]}-${tier.toLowerCase()}`;
  return image(game === "Marvel Rivals" ? base : `${base}-${ROMAN[step] || step}`);
}

// One game's seasons as a climb: every rung is a division, and the icon rides the line.
export default function Seasons({ data }) {
  const { seasons, ladder, game } = data;
  const rung = (s) => ladder.indexOf(s[2]);
  const best = seasons.reduce((b, s, i) => (rung(s) > rung(seasons[b]) ? i : b), 0);
  const [at, setAt] = useState(best);
  const [playing, setPlaying] = useState(false);
  const last = seasons.length - 1;
  const [name, year, rank, score, matches] = seasons[at];
  const x = (i) => ((i + 0.5) / seasons.length) * 100;
  const y = (s) => 100 - ((rung(s) + 0.5) / (ladder.length + 1.6)) * 100;
  const tiers = [...new Set(ladder.map((r) => r.split(" ")[0]))];
  const base = (tier) => 100 - (ladder.findIndex((r) => r.startsWith(tier)) / (ladder.length + 1.6)) * 100;

  useEffect(() => {
    if (!playing) return undefined;
    if (at === last) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setAt(at + 1), 950);
    return () => clearTimeout(timer);
  }, [playing, at, last]);

  const line = seasons.slice(1).map((s, i) => (
    <line key={s[0]} x1={x(i)} y1={y(seasons[i])} x2={x(i + 1)} y2={y(s)} className={data.gaps.includes(i + 1) ? "gap" : ""} />
  ));
  return (
    <>
      <p className="intro">{data.intro}</p>
      <div className="now">
        <p aria-live={playing ? "off" : "polite"}>
          <strong>{rank}</strong>
          <span>{name}{year && `, ${year}`}</span>
          {matches && <span>{data.unit && `${num(score)} ${data.unit} over `}{matches} ranked matches</span>}
        </p>
        <button onClick={() => { if (!playing) setAt(0); setPlaying(!playing); }}>{playing ? "Stop" : "Play the climb"}</button>
      </div>
      <div className="ladder">
        {tiers.map((t) => <div key={t} className="tier" style={{ top: `${base(t)}%` }}><b>{t}</b></div>)}
        <div className="field">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{line}</svg>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="walked" style={{ clipPath: `inset(-20px ${100 - x(at)}% -20px 0)` }}>{line}</svg>
          {seasons.map((s, i) => (
            <img key={s[0]} className={`stop${i > at ? " ahead" : ""}${i === at ? " here" : ""}`} src={iconOf(game, s[2])} alt="" style={{ left: `${x(i)}%`, top: `${y(s)}%` }} />
          ))}
          <img className="rider" src={iconOf(game, rank)} alt="" style={{ left: `${x(at)}%`, top: `${y(seasons[at])}%` }} />
          <input type="range" min="0" max={last} value={at} aria-label={`${game} season`} aria-valuetext={`${name}${year && ` ${year}`}: ${rank}`}
            onChange={(e) => { setPlaying(false); setAt(+e.target.value); }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse" || playing) return;
              const r = e.currentTarget.getBoundingClientRect();
              setAt(Math.max(0, Math.min(last, Math.floor(((e.clientX - r.left) / r.width) * seasons.length))));
            }} />
        </div>
        <div className="dates">
          {seasons.map((s, i) => {
            const label = data.marks[i];
            return label ? <span key={s[0]} style={{ left: `${(i / seasons.length) * 100}%` }}>{label}</span> : null;
          })}
        </div>
      </div>
      <p>{data.total} Dashed lines pass over seasons that aren’t on record.</p>
    </>
  );
}
