import React, { useState } from "react";
import Bg from "./Bg";
import Race from "./Race";
import { num } from "./util";

const VIEWS = { both: "Xbox and PC", xbox: "Xbox", pc: "PC" };

export default function Hours({ games }) {
  const [view, setView] = useState("both");
  const [open, setOpen] = useState(false);
  const of = (g) => (view === "both" ? g.xbox + g.pc : g[view]);
  const list = games.filter((g) => of(g) >= 1).sort((a, b) => of(b) - of(a));
  const max = Math.max(...list.map(of));
  const row = (g) => (
    <li key={g.game}>
      <span>{g.game}</span>
      <div className="bar" aria-hidden="true">
        {view !== "pc" && <i className="x" style={{ width: `${(g.xbox / max) * 100}%` }} />}
        {view !== "xbox" && <i className="p" style={{ width: `${(g.pc / max) * 100}%` }} />}
      </div>
      <b>{num(Math.round(of(g)))} h</b>
    </li>
  );
  return (
    <section id="hours" className="band sand on-bg opens">
      <Bg id="hours-forza" />
      <h2>Where the time went</h2>
      <p>The ten most played games of each moment, from 2014 to now.</p>
      <Race />
      <button className="more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide the full list" : `Show the hours of all ${list.length} games`}</button>
      {open && (
        <>
          <p className="fine">Hours on record, from the Xbox profile, Steam and tracked Valorant matches. <span className="key x">Xbox</span> <span className="key p">PC</span></p>
          <div className="chips" role="group" aria-label="Platform">
            {Object.entries(VIEWS).map(([k, label]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>{label}</button>)}
          </div>
          <ol className="hours">{list.map(row)}</ol>
        </>
      )}
    </section>
  );
}
