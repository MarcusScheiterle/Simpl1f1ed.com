import React, { useMemo, useState } from "react";
import Bg from "./Bg";
import { day, num } from "./util";

const ALIAS = {
  "tom clancy's rainbow six siege": "rainbow six siege", "tom clancy's the division": "the division", "ace combat 6: fires of liberation": "ace combat 6: fires of liberation",
  "tom clancy's splinter cell conviction": "splinter cell conviction",
};
const key = (s) => {
  const k = s.toLowerCase().replace(/’/g, "'");
  return (ALIAS[k] || k).replace(/ \((xbox one|xbox 360|pc|second edition)\)$/, "");
};

export default function Titles({ titles, milestones, ranks, finished, hours }) {
  const [text, setText] = useState("");
  const [pick, setPick] = useState(null);
  const known = useMemo(() => {
    const map = {};
    const add = (game, kind, value) => {
      const k = key(game);
      map[k] = map[k] || { marks: [], ranks: [], time: [], done: null };
      if (kind === "done") map[k].done = value; else map[k][kind].push(value);
    };
    milestones.forEach((m) => add(m.game, "marks", m));
    [...ranks.ranked, ...ranks.levels].forEach((r) => add(r.game, "ranks", `${r.rank}${r.also ? ` in ${r.where}, ${r.also.text}` : ""}.`));
    hours.forEach((h) => h.xbox && add(h.game, "time", `${num(Math.round(h.xbox))} hours on Xbox${h.pc ? `, ${num(Math.round(h.pc))} on PC` : ""}.`));
    finished.forEach((f) => add(f.game, "done", f));
    return map;
  }, [milestones, ranks, finished, hours]);

  const q = key(text.trim());
  const hits = titles.filter((t) => key(t).includes(q));
  const info = pick && known[key(pick)];
  return (
    <section id="games" className="band deep on-bg">
      <Bg id="halo" />
      <h2>{titles.length} titles on Xbox, most recent first</h2>
      <p>Everything on the Xbox profile, back to Beowulf. The bright names have a memory attached. Select one.</p>
      <label className="find">Find a game
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="dossier" aria-live="polite">
        {!info && <p>{q ? `${hits.length} ${hits.length === 1 ? "title" : "titles"} found.` : "Select a bright name to see what is kept from it."}</p>}
        {info && (
          <>
            <h3>{pick}</h3>
            <ul>
              {info.done && <li>Every achievement unlocked, on {day(info.done.to)}.</li>}
              {info.time.map((r) => <li key={r}>{r}</li>)}
              {info.ranks.map((r) => <li key={r}>{r}</li>)}
              {info.marks.map((m) => <li key={m.date + m.kind}>{m.count} {m.kind === "gs" ? "gamerscore" : m.kind === "ach" ? "achievements" : "games played"}, {day(m.date)}{m.achievement ? `: ${m.achievement}` : ""}</li>)}
            </ul>
          </>
        )}
      </div>
      <ul className="titles">
        {titles.map((t) => {
          const off = q && !hits.includes(t);
          return (
            <li key={t} className={off ? "off" : ""}>
              {known[key(t)] ? <button aria-pressed={pick === t} onClick={() => setPick(pick === t ? null : t)}>{t}</button> : t}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
