import React, { useState } from "react";
import Santos from "./Santos";
import owned from "./data/properties.json";
import { num } from "./util";

const TIP_TO_TIP = 6.77; // miles in a straight line between the two furthest points of the main island
const EARTH = 24901; // miles around the equator
const TOTAL = owned.reduce((sum, { at }) => sum + at.length, 0);

// The distance travelled in GTA Online, as trips from one end of the map to the other, and what was owned along the way.
// The game sets how many of each kind one player can own, so the list has the most expensive ones up to that number.
export default function Miles({ miles }) {
  const trips = Math.round(miles / TIP_TO_TIP / 10) * 10;
  const [count, setCount] = useState(0);
  const [lit, setLit] = useState(null);
  return (
    <div className="miles">
      <h3>The distance and the properties</h3>
      <div className="trip">
        <Santos trips={trips} onCount={setCount} owned={owned} lit={lit} />
        <div className="trip-say">
          <p className="big"><b aria-hidden="true">{num(count)}</b><span className="unseen">About {num(trips)}</span> times across Los Santos</p>
          <p>This character has travelled {num(miles)} miles. The map is about {TIP_TO_TIP.toFixed(1)} miles from tip to tip, from the airport to the cape past Paleto Bay, so that is about {num(trips)} trips. The map has one line for each trip.</p>
        </div>
        <div className="owned">
          <h4>{TOTAL} properties: the most expensive of each kind, fully upgraded</h4>
          <ul onPointerLeave={(e) => e.pointerType === "mouse" && setLit(null)}>
            {owned.map((item) => (
              <li key={item.kind} className={item.at.length > 1 ? "many" : undefined} style={{ "--pin": item.color }}>
                <button aria-pressed={lit === item} onPointerEnter={(e) => e.pointerType === "mouse" && setLit(item)} onFocus={() => setLit(item)} onClick={() => setLit(item)}>
                  <b>{item.at.length > 1 && `${item.at.length} `}{item.at.length > 1 ? item.kind.toLowerCase() : item.kind}</b> {item.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="earth">On the real Earth, {num(miles)} miles would take you <b>{Math.round((miles / EARTH) * 100)}% of the way around the world</b>, {num(EARTH - miles)} miles short of a full lap.</p>
    </div>
  );
}
