import React, { useEffect, useMemo, useRef, useState } from "react";
import Bg from "./Bg";
import Tally from "./Tally";
import wall from "./data/wall.json";
import { calm, num, useProgress } from "./util";

const inDays = (h) => Math.round(h / 24);
const rough = (h) => (h >= 100 ? Math.round(h / 10) * 10 : Math.max(5, Math.round(h / 5) * 5));
const say = (g) => (g.exact ? `${num(g.hours)} hours` : `about ${num(rough(g.hours))} hours`);
const span = (p) => (p.from === 2024 ? "2024 to now" : `${p.from} to ${p.to}`);

const during = (p) => (p.from === 2024 ? "since 2024" : `in ${p.from} and ${p.to}`);

// Squarified treemap: every tile's area is its share of the hours.
function tile(items, w, h) {
  const scale = (w * h) / items.reduce((s, g) => s + g.hours, 0);
  const out = [];
  let box = { x: 0, y: 0, w, h };
  let rest = items.map((g) => ({ ...g, area: g.hours * scale }));
  const worst = (row, side) => {
    const sum = row.reduce((s, g) => s + g.area, 0);
    return Math.max(...row.map((g) => Math.max((side * side * g.area) / (sum * sum), (sum * sum) / (side * side * g.area))));
  };
  while (rest.length) {
    const side = Math.min(box.w, box.h);
    let n = 1;
    while (n < rest.length && worst(rest.slice(0, n + 1), side) <= worst(rest.slice(0, n), side)) n++;
    const row = rest.slice(0, n);
    const thick = row.reduce((s, g) => s + g.area, 0) / side;
    let at = 0;
    for (const g of row) {
      const long = g.area / thick;
      out.push(box.w >= box.h ? { ...g, x: box.x, y: box.y + at, w: thick, h: long } : { ...g, x: box.x + at, y: box.y, w: long, h: thick });
      at += long;
    }
    box = box.w >= box.h ? { ...box, x: box.x + thick, w: box.w - thick } : { ...box, y: box.y + thick, h: box.h - thick };
    rest = rest.slice(n);
  }
  return out;
}

// The largest lettering that fits a tile without splitting a word, or none at all.
function caption(g) {
  const wide = g.w - 19;
  const longest = Math.max(...g.game.split(" ").map((x) => x.length));
  const size = Math.min(34, wide / (longest * 0.61), g.w / 6);
  for (let s = size; s >= 13; s -= 1) {
    const lines = Math.ceil((g.game.length * s * 0.64) / wide);
    const name = Math.min(lines + (lines > 1 ? 1 : 0), g.game.split(" ").length) * s * 1.08 + s * 0.6 + 12;
    const line = Math.max(13, s * 0.55) * 1.08 + 5;
    const time = wide > 76 && name + line < g.h;
    if (name < g.h && (time || s < 14 || wide <= 76)) return { size: s, time };
  }
  return null;
}

// The biggest games get a tile each. The rest share one.
function pack(games, total, small, dated) {
  const big = games.filter((g) => g.hours >= small && wall.art[g.game]);
  const left = total - big.reduce((s, g) => s + g.hours, 0);
  const many = games.length - big.length;
  return [
    ...big,
    ...(many > 0 && left > 0 ? [{ game: dated ? `${many} more games` : "Everything else", hours: left, more: true }] : []),
  ];
}

function Block({ dated, games, hours, width, pick, setPick, lit, label }) {
  const phone = width < 560;
  const height = Math.round((hours * (phone ? 68 : 142)) / width * (phone ? 1 : Math.min(1, 700 / width + 0.35)));
  const tiles = useMemo(() => tile(pack(games, hours, phone ? 50 : 30, dated), width, height), [games, hours, width, height, phone, dated]);
  return (
    <div className={`tiles${lit ? " awake" : ""}`} style={{ height }} role="group" aria-label={label}>
      {tiles.map((g) => {
        const box = { left: g.x, top: g.y, width: g.w - 3, height: g.h - 3 };
        const cap = caption(g);
        const text = cap && (
          <span className="cap" style={{ fontSize: cap.size }}>
            <b>{g.game}</b>
            {cap.time && <i>{g.exact ? "" : "about "}{num(g.exact ? g.hours : rough(g.hours))} h</i>}
          </span>
        );
        if (g.more) return <div key={g.game} className="tile more-games" style={box}>{text}</div>;
        const [file, focus] = wall.art[g.game];
        return (
          <button
            key={g.game} type="button" style={box} title={g.game}
            className={`tile${pick && pick !== g.game ? " dim" : ""}${pick === g.game ? " picked" : ""}`}
            aria-pressed={pick === g.game} aria-label={`${g.game}, ${say(g)}`}
            onClick={() => setPick(pick === g.game ? null : g.game)}
          >
            <img src={`${import.meta.env.BASE_URL}wall/${file}.webp`} alt="" loading="lazy" style={{ objectPosition: `${focus}% 50%` }} />
            {text}
          </button>
        );
      })}
    </div>
  );
}

export default function Days({ total, hours, games }) {
  const ref = useRef(null);
  const [marks, made] = useProgress(0.95, -0.5);
  const [width, setWidth] = useState(0);
  const [pick, setPick] = useState(null);
  const [seen, setSeen] = useState(calm() ? wall.periods.length + 1 : 0);

  useEffect(() => {
    const ro = new ResizeObserver(() => setWidth(ref.current.querySelector(".fit").clientWidth));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  // Each period lights up, and joins the count, once it is well into view.
  useEffect(() => {
    if (calm()) return undefined;
    const read = () => {
      const rows = [...ref.current.querySelectorAll(".period[data-n]")];
      setSeen(rows.filter((r) => r.getBoundingClientRect().top < window.innerHeight * 0.62).length);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, [width]);

  const rows = [...wall.periods, wall.undated];
  const count = seen >= rows.length ? total : inDays(rows.slice(0, seen).reduce((s, p) => s + p.hours, 0));
  const g = pick && games.find((x) => x.game === pick);
  const when = pick && wall.periods.filter((p) => p.games.some((x) => x.game === pick && x.hours >= 5));
  const best = when?.length && when.reduce((a, p) => {
    const of = (q) => q.games.find((x) => x.game === pick).hours;
    return of(p) > of(a) ? p : a;
  });
  const sum = g && Math.round(g.xbox + g.pc);

  return (
    <section id="days" className="band deep on-bg opens">
      <Bg id="days" />
      <div className="weigh">
        <h2><b>{total}</b> days</h2>
        <p>Whole days, 24 hours each: {num(hours.xbox)} hours on Xbox, {num(hours.pc)} on Steam and {num(hours.valorant)} in Valorant. This is where they went. The more time a game took, the more of the wall it fills.</p>
      </div>
      <div ref={marks}><Tally days={total} lit={calm() ? total : made * total} /></div>
      <div className="wall" ref={ref}>
        <div className="count" aria-live="polite">
          {pick ? (
            <>
              <p className="who"><b>{pick}</b> {num(sum)} hours{sum >= 36 ? `, or ${inDays(sum)} days` : ""}. {!best ? "No dates were kept." : when.length > 1 ? `Played most ${during(best)}.` : `All of it ${during(best)}.`}</p>
              <button type="button" onClick={() => setPick(null)}>All games</button>
            </>
          ) : (
            <p><b>{count}</b> of {total} days <span>Pick a game to follow it through the years.</span></p>
          )}
        </div>
        <div className="period early">
          <h3>2010 to 2013</h3>
          <p>The Xbox 360 years. That console never kept hours, so none of them are in the {total}. {wall.before.games.slice(0, -1).join(", ")} and {wall.before.games.at(-1)} all began here.</p>
        </div>
        {rows.map((p, i) => (
          <div className="period" data-n={i} key={i}>
            <div className="when">
              <h3>{p.from ? span(p) : "No dates"}</h3>
              <p>{p.from ? `about ${inDays(p.hours)} days` : `${total - inDays(rows.slice(0, -1).reduce((s, q) => s + q.hours, 0))} days, mostly Xbox games played for under 10 hours each`}</p>
            </div>
            <div className={i ? "" : "fit"}>
              {width > 0 && <Block dated={Boolean(p.from)} games={p.games} hours={p.hours} width={width} pick={pick} setPick={setPick} lit={i < seen} label={p.from ? span(p) : "No dates"} />}
            </div>
          </div>
        ))}
        <p className="how">Xbox and Steam keep one total for each game, not one for each year. From 2022 the Steam hours follow Steam’s own yearly replays. For Xbox, and for the years before that, a game that spans several periods has its hours shared out using dated achievements, item drops, purchases and ranked matches, so those are estimates. The totals are exact.</p>
      </div>
    </section>
  );
}
