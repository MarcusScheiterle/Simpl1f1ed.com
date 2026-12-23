import React, { useState } from "react";
import Santos from "./Santos";
import { num } from "./util";

const TIP_TO_TIP = 6.77; // miles in a straight line between the two furthest points of the main island
const EARTH = 24901; // miles around the equator

// The distance travelled in GTA Online, as trips from one end of the map to the other.
export default function Miles({ miles }) {
  const trips = Math.round(miles / TIP_TO_TIP / 10) * 10;
  const [count, setCount] = useState(0);
  return (
    <div className="miles">
      <h3>The distance</h3>
      <div className="trip">
        <Santos trips={trips} onCount={setCount} />
        <div className="trip-say">
          <p className="big"><b aria-hidden="true">{num(count)}</b><span className="unseen">About {num(trips)}</span> times across Los Santos</p>
          <p>This character has travelled {num(miles)} miles. The map is about {TIP_TO_TIP.toFixed(1)} miles from tip to tip, from the airport to the cape past Paleto Bay, so that is about {num(trips)} trips. The map has one line for each trip.</p>
        </div>
      </div>
      <p className="earth">On the real Earth, {num(miles)} miles would take you <b>{Math.round((miles / EARTH) * 100)}% of the way around the world</b>, {num(EARTH - miles)} miles short of a full lap.</p>
    </div>
  );
}
