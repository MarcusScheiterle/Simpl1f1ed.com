import React, { useEffect, useState } from "react";

const CHAPTERS = [["days", "Days"], ["years", "Years"], ["gta", "GTA V"], ["cost", "Cost"], ["ranks", "Ranks"], ["worlds", "Worlds"]];

// The chapters, always within reach. The bar steps aside while reading down the page and comes back on the way up.
export default function Chapters() {
  const [at, setAt] = useState(null);
  const [shown, setShown] = useState(true);
  const [top, setTop] = useState(true);

  useEffect(() => {
    let frame = 0;
    let before = window.scrollY;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const passed = CHAPTERS.filter(([id]) => document.getElementById(id).getBoundingClientRect().top < window.innerHeight * 0.4);
      setAt(passed.length ? passed.at(-1)[0] : null);
      setTop(y < 40);
      if (y < 40) setShown(true);
      else if (Math.abs(y - before) > 6) setShown(y < before);
      before = y;
    };
    const ask = () => { frame = frame || requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); };
  }, []);

  // Anything else that sticks to the top of the screen makes room for the bar.
  useEffect(() => { document.documentElement.classList.toggle("barred", shown); }, [shown]);

  return (
    <nav className={`chapters${shown ? "" : " away"}${top ? " clear" : ""}`} aria-label="Sections" onFocus={() => setShown(true)}>
      {CHAPTERS.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={at === id ? "true" : undefined}>{name}</a>)}
    </nav>
  );
}
