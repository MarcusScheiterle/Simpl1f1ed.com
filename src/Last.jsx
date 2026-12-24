import React from "react";
import Bg from "./Bg";
import Tally from "./Tally";
import { calm, useProgress } from "./util";

const part = (p, from, to) => Math.max(0, Math.min(1, (p - from) / (to - from)));

// The end. Every day goes dark, the picture with them, and then the words.
export default function Last({ days }) {
  const [ref, scrolled] = useProgress(0, 1);
  const p = calm() ? 1 : scrolled;
  const gone = part(p, 0.04, 0.62);
  const show = (from) => {
    const o = part(p, from, from + 0.12);
    return { opacity: o, translate: `0 ${(1 - o) * 24}px` };
  };
  return (
    <section id="last" ref={ref} aria-labelledby="last-words">
      <div className="still">
        <div className="fading on-bg" style={{ opacity: 1 - gone }}><Bg id="end" /></div>
        <Tally days={days} out={gone * days} />
        <div className="last">
          <h2 id="last-words" style={show(0.6)}>It did not matter.</h2>
          <p style={show(0.7)}>This was my life, {days} days of it. I loved the time, and the memories will always be fond. But it gave me very little, and as an adult I am not happy with it.</p>
          <p style={show(0.8)}>These numbers are all that is left, and they mean nothing. Spend less time on games than I did.</p>
        </div>
      </div>
    </section>
  );
}
