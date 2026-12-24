import React, { useState } from "react";
import { art } from "./Race";
import { num } from "./util";

const KINDS = [["g", "Games and add-ons"], ["i", "In-game items"], ["s", "Subscriptions"], ["e", "Estimated, no receipt"]];
const SORTS = { value: "Cheapest hours", spent: "Most spent" };
const SHOWN = 12;
const about = (dollars) => num(Math.round(dollars / 10) * 10);
const cents = (dollars, hours) => {
  const c = (dollars / hours) * 100;
  return c < 1 ? "Under 1¢" : `${Math.round(c)}¢`;
};

// What the hours cost: the purchases on record, and an estimate for the rest.
export default function Cost({ data, hours }) {
  const [sort, setSort] = useState("value");
  const [open, setOpen] = useState(false);
  const sum = ([, ...parts]) => parts.reduce((a, b) => a + b, 0);
  const max = Math.max(...data.years.map(sum));
  const [year, setYear] = useState(data.years.find((y) => sum(y) === max)[0]);
  const chosen = data.years.find((y) => y[0] === year);
  const value = sort === "value";
  const all = value ? data.games.filter(([, , time]) => time >= 50).sort((a, b) => a[1] / a[2] - b[1] / b[2]) : [...data.games].sort((a, b) => b[1] - a[1]);
  const games = all.slice(0, open ? undefined : SHOWN);
  const said = KINDS.map(([, label], i) => [label, chosen[i + 1]]).filter(([, v]) => v).map(([label, v]) => `$${num(v)} ${label.startsWith("Est") ? "estimated, with no receipt" : `on ${label.toLowerCase()}`}`);
  return (
    <section id="cost" className="band">
      <h2>What an hour cost</h2>
      <div className="price">
        <strong>{cents(data.kept, hours)}</strong>
        <div>
          <p>That is ${num(data.kept)} over the {num(hours)} hours that Xbox, Steam and Valorant kept.</p>
          <p>Everything together, with phone games, Nintendo and Xbox 360 discs whose hours nobody kept, comes to <b>about ${about(data.total)}</b>. ${num(data.recorded)} of that is on record. The rest is an estimate: Xbox Live before 2020, three months of Humble Monthly, two Shark Cards and some Minecraft server donations from memory, and what each game with no receipt sold for when it was first played.</p>
        </div>
      </div>
      <h3>The price of an hour, game by game</h3>
      <div className="chips" role="group" aria-label="Order">
        {Object.entries(SORTS).map(([k, label]) => <button key={k} aria-pressed={sort === k} onClick={() => setSort(k)}>{label}</button>)}
      </div>
      <ol className="tags">
        {games.map(([game, spent, time, guess]) => {
          const { src, at } = art(game) || {};
          const price = guess ? `About $${Math.round(spent)}` : `$${spent.toFixed(2)}`;
          return (
            <li key={game}>
              {src && <img src={src} alt="" loading="lazy" style={{ objectPosition: at }} />}
              <strong>{value ? cents(spent, time) : `$${num(Math.round(spent))}`}</strong>
              <b>{game}</b>
              <span>{value ? `${price} for ${num(Math.round(time))} hours` : `${guess ? "Partly an estimate. " : ""}${time < 1 ? "No hours kept" : `${num(Math.round(time))} hours`}`}</span>
            </li>
          );
        })}
      </ol>
      <button className="more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Show fewer" : `Show all ${all.length} games`}</button>
      <p className="fine">{value ? "Games with at least 50 hours. " : "Games that cost $40 or more, and the most played ones. "}“About” means part of the price is an estimate. Xbox purchases from before August 2019 are not on record, so some games may have cost more. Free games, Games with Gold and Game Pass games are not charged as purchases.</p>
      <div className="spend">
        <h3>Year by year</h3>
        <p className="said" aria-live="polite"><b>{year}</b> ${num(sum(chosen))}: {said.join(", ")}</p>
        <p className="legend">{KINDS.map(([k, label]) => <span key={k} className={k}><i />{label}</span>)}</p>
        <div className="cols">
          {data.years.map((y) => (
            <button key={y[0]} aria-pressed={y[0] === year} aria-label={`${y[0]}, $${num(sum(y))}`} onClick={() => setYear(y[0])} onMouseEnter={() => setYear(y[0])}>
              {KINDS.map(([k], i) => y[i + 1] > 0 && <i key={k} className={k} style={{ height: `${(y[i + 1] / max) * 82}%` }} />)}
              <span>’{String(y[0]).slice(2)}</span>
            </button>
          ))}
        </div>
        <p className="fine">Another ${num(data.undated)} has no date: six Xbox 360 games, two GTA V Shark Cards and some Minecraft server donations.</p>
      </div>
    </section>
  );
}
