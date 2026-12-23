import React from "react";
import Bg from "./Bg";
import Memorial from "./Memorial";
import Miles from "./Miles";
import { day, num } from "./util";

// The Grand Theft Auto V memorial: the first day to the last, then what is left.
export default function Gta({ data }) {
  return (
    <section id="gta" className="gta">
      <div className="band gta-top on-bg">
        <Bg id="gta-dusk" />
        <p className="for">For Los Santos</p>
        <h2>Grand Theft Auto V</h2>
        <p className="life">{day(data.life[0])} to {day(data.life[1])}</p>
      </div>
      <Memorial journey={data.journey} />
      <div className="band">
        <Miles miles={data.miles} />
      </div>
      <div className="band gta-end on-bg">
        <Bg id="gta-end" />
        <h3>{num(data.online)} hours. These numbers are all that is left.</h3>
        <dl className="record">
          {data.record.map(([value, what]) => <div key={what}><dt>{what}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="footnote">{data.footnote}</p>
      </div>
    </section>
  );
}
