import React from "react";
import Bg from "./Bg";
import LongDay from "./LongDay";
import Miles from "./Miles";
import { num } from "./util";

const CONSOLES = [["Xbox 360", 0], ["Xbox One", 6], ["Xbox Series S", 11]];

// The Grand Theft Auto V memorial: thirteen years told as one long day.
export default function Gta({ data }) {
  return (
    <section id="gta" className="gta">
      <div className="band gta-top on-bg">
        <Bg id="gta-top" />
        <p className="for">For Los Santos</p>
        <h2>Grand Theft Auto V</h2>
        <div className="gta-say">
          <p><b>{num(data.online)}</b> hours in GTA Online, by Rockstar’s count, with a character made on the day it opened. Xbox counts {data.hours} hours on Xbox One, story included.</p>
        </div>
        {data.words && <blockquote>{data.words}</blockquote>}
      </div>
      <div className="band daily">
        <h3>First day to last, as one day in Los Santos</h3>
        <p>The sun rises on 21 September 2013. The city grows a lit window for every achievement since, and the pictures sharpen with each console.</p>
        <LongDay stops={data.stops} consoles={CONSOLES} />
      </div>
      <div className="band gta-end on-bg">
        <Bg id="gta-end" />
        <Miles miles={data.miles} />
        <dl className="record">
          {data.record.map(([value, what]) => <div key={what}><dt>{what}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="footnote">{data.footnote}</p>
      </div>
    </section>
  );
}
