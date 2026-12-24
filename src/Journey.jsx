import React, { useEffect, useRef, useState } from "react";
import Shards from "./Shards";
import { calm, day, num, useCount, useProgress } from "./util";

const KIND = { gs: "gamerscore", ach: "achievements", games: "games played" };
const HALF = 60; // half the width of one triangle in the strip, in its own units
const TALL = 104;

// One triangle for each year, pointing up and down in turn. Each fills with its year's picture when reached.
function Strip({ story, at }) {
  return (
    <svg viewBox={`-4 -4 ${(story.length + 1) * HALF + 8} ${TALL + 8}`} aria-hidden="true">
      {story.map((s, i) => {
        const x = i * HALF;
        const [tip, base] = i % 2 ? [TALL, 0] : [0, TALL];
        const points = `${x + 3} ${base} ${x + HALF * 2 - 3} ${base} ${x + HALF} ${tip}`;
        return (
          <g key={s.year} className={i === at ? "now reached" : i < at ? "reached" : ""}>
            <clipPath id={`y${s.year}`}><polygon points={points} /></clipPath>
            <polygon points={points} className="slot" />
            <g clipPath={`url(#y${s.year})`}>
              <image href={`${import.meta.env.BASE_URL}years/${s.behind ?? s.year}.webp`} x={x} y="0" width={HALF * 2} height={TALL} preserveAspectRatio="xMidYMid slice" />
            </g>
            <polygon points={points} className="rim" />
          </g>
        );
      })}
    </svg>
  );
}

// The first stop stands for all the years before anything was recorded, so it has no score.
const name = (s) => (s.before ? `Before ${s.year}` : String(s.year));

// Every year on one pinned stage. Scrolling, dragging or playing breaks one year into the next.
export default function Journey({ story, milestones }) {
  const [ref, p] = useProgress(0, 1);
  const [playing, setPlaying] = useState(false);
  const last = story.length - 1;
  const at = Math.round(p * last);
  const now = story[at];
  const atRef = useRef(at);
  atRef.current = at;

  const go = (i, smooth) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + (i / last) * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: smooth && !calm() ? "smooth" : "instant" });
  };

  useEffect(() => {
    if (!playing) return undefined;
    const stop = () => setPlaying(false);
    const timer = setInterval(() => {
      if (atRef.current >= last) stop();
      else go(atRef.current + 1, true);
    }, 2600);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      clearInterval(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [playing]);

  const score = useCount(now.score ?? 0);
  return (
    <section id="years" aria-label="Year by year">
      <div ref={ref} className="journey" style={{ height: `${story.length * 55 + 45}vh` }}>
        <div className="stage">
          <Shards years={story.map((s) => s.behind ?? s.year)} focus={story.map((s) => s.focus ?? 0.5)} at={calm() ? at : p * last} />
          <div className="tale" key={now.year}>
            {now.before && <p className="before" aria-hidden="true">Before</p>}
            <h2 aria-label={name(now)}>{[...String(now.year)].map((d, i) => <span key={i} style={{ "--i": i }}>{d}</span>)}</h2>
            {!now.before && <p className="score"><b>{num(score)}</b> gamerscore{at < last ? " reached" : " today"}</p>}
            <h3>{now.head}</h3>
            <p className="line">{now.text}</p>
            {now.games ? (
              <ul className="early-games">
                {now.games.map(([game, file]) => <li key={game}><img src={`${import.meta.env.BASE_URL}early/${file}.webp`} alt={game} title={game} /></li>)}
              </ul>
            ) : (
              <ul className="did">
                {now.did.map(([what, more]) => <li key={what}><b>{what}</b> {more}</li>)}
              </ul>
            )}
          </div>
          <div className="rail">
            <button onClick={() => { if (!playing && at >= last) go(0); setPlaying(!playing); }}>{playing ? "Pause" : "Play the years"}</button>
            <div className="strip">
              <input
                type="range" min="0" max={last} step="1" value={at} aria-label="Year" aria-valuetext={name(now)}
                onChange={(e) => { setPlaying(false); go(Number(e.target.value), true); }}
              />
              <Strip story={story} at={at} />
            </div>
            <span>{name(story[0])}</span><span>{story[last].year}</span>
          </div>
        </div>
      </div>
      <details className="band deep">
        <summary>Every milestone, with the achievement that got there</summary>
        <p>Achievements earned offline carry no date, so the counts for each year leave them out.</p>
        <ol className="years">
          {story.filter((s) => milestones.some((m) => m.date.startsWith(s.year))).map((s) => (
            <li key={s.year}>
              <h3>{s.year}</h3>
              <ul>
                {milestones.filter((m) => m.date.startsWith(s.year)).map((m) => (
                  <li key={m.date + m.kind}>
                    <b>{m.count} {KIND[m.kind]}</b>
                    <span>{m.achievement ? `${m.achievement}, ${m.game}` : m.game}</span>
                    <time dateTime={m.date}>{day(m.date).replace(/ \d{4}$/, "")}</time>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
