import React, { useState } from "react";
import Properties from "./Properties";
import Santos from "./Santos";
import { num } from "./util";

const TIP_TO_TIP = 6.77; // miles in a straight line between the two furthest points of the main island
const EARTH = 24901; // miles around the equator

// The distance travelled in GTA Online, as trips from one end of the map to the other.
function Distance({ miles }) {
  const trips = Math.round(miles / TIP_TO_TIP / 10) * 10;
  const [count, setCount] = useState(0);
  return (
    <>
      <div className="trip">
        <Santos trips={trips} onCount={setCount} />
        <div className="trip-say">
          <p className="big"><b aria-hidden="true">{num(count)}</b><span className="unseen">About {num(trips)}</span> times across Los Santos</p>
          <p>This character has travelled {num(miles)} miles. The map is about {TIP_TO_TIP.toFixed(1)} miles from tip to tip, from the airport to the cape past Paleto Bay, so that is about {num(trips)} trips. The map has one line for each trip.</p>
        </div>
      </div>
      <p className="earth">On the real Earth, {num(miles)} miles would take you <b>{Math.round((miles / EARTH) * 100)}% of the way around the world</b>, {num(EARTH - miles)} miles short of a full lap.</p>
    </>
  );
}

const VIEWS = ["The distance", "The properties"];

// The map of Los Santos, with the distance travelled and everything owned as two views of it.
export default function Miles({ miles }) {
  const [view, setView] = useState(VIEWS[0]);
  return (
    <div className="miles">
      <h3>{view}</h3>
      <div className="chips" role="group" aria-label="Show on the map">
        {VIEWS.map((name) => <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>)}
      </div>
      {view === VIEWS[0] ? <Distance miles={miles} /> : <Properties />}
    </div>
  );
}
