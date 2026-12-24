import React, { useEffect, useRef, useState } from "react";

const STEP = 5; // from one mark to the next, in the drawing's own units
const WEEK = 7 * STEP + 5; // seven marks and the gap after them
const ROW = 24;
const MARK = 15;

// One mark for each day of play, in weeks of seven. The first `out` marks have gone dark, and only `lit` have been made.
export default function Tally({ days, lit = days, out = 0 }) {
  const box = useRef(null);
  const [wide, setWide] = useState(1240);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const weeks = Math.ceil(days / 7);
  const across = wide > 1000 ? 20 : wide > 620 ? 16 : 9;
  const marks = (from, to) => {
    let d = "";
    for (let i = from; i < to; i += 1) {
      const week = Math.floor(i / 7);
      d += `M${(week % across) * WEEK + (i % 7) * STEP + 1} ${Math.floor(week / across) * ROW}v${MARK}`;
    }
    return d;
  };
  return (
    <div className="marks" ref={box}>
      <svg viewBox={`0 0 ${across * WEEK - 8} ${Math.ceil(weeks / across) * ROW - (ROW - MARK)}`} preserveAspectRatio="xMinYMin" aria-hidden="true">
        <path className="cut" d={marks(0, days)} />
        <path className="lit" d={marks(Math.round(out), Math.round(lit))} />
      </svg>
    </div>
  );
}
