import React, { useState } from "react";
import Bg from "./Bg";
import Seasons from "./Seasons";

const image = (id) => `${import.meta.env.BASE_URL}ranks/${id}.webp`;
const BEHIND = { "Marvel Rivals": "rivals", Valorant: "valorant", "Rainbow Six Siege": "siege-art" };
export default function Ranks({ ranked, top, levels, peaks }) {
  const [game, setGame] = useState(0);
  return (
    <section id="ranks" className="deep brick">
      <div className="band on-bg opens">
        <Bg id="apex" />
        <h2>Ranks</h2>
        <ul className="ranked">
          {ranked.map((r) => (
            <li key={r.game}>
              <img src={image(r.icon)} alt="" />
              <strong>{r.rank}</strong>
              <span><b>{r.game}</b><br />{r.where}</span>
              {r.also && <span className="also"><img src={image(r.also.icon)} alt="" />{r.also.text}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="band on-bg opens">
        <Bg id="splitgate" />
        <h3>Top percentages</h3>
        <ul className="best">
          {top.map((t) => (
            <li key={t.game}>
              <img src={image(t.icon)} alt="" />
              <div>
                <strong>Top {t.share}%</strong>
                <b>{t.game}</b>
                <span>{t.did}</span>
                {t.more && <span>{t.more}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="band on-bg opens">
        <Bg key={`bg${game}`} id={BEHIND[peaks[game].game]} />
        <h3>Season by season</h3>
        <div className="chips" role="group" aria-label="Ranked game">
          {peaks.map((g, i) => <button key={g.game} aria-pressed={i === game} onClick={() => setGame(i)}>{g.game}</button>)}
        </div>
        <Seasons key={game} data={peaks[game]} />
      </div>
      <div className="band on-bg opens">
        <Bg id="bf4" />
        <h3>Levels and prestiges</h3>
        <ul className="levels">
          {levels.map((l) => (
            <li key={l.game}>
              <div className="badge"><img src={image(l.icon)} alt="" /></div>
              <strong>{l.rank}</strong>
              <span>{l.game}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
