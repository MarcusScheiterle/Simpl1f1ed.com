import { useEffect, useRef, useState } from "react";

const MONTHS = "January February March April May June July August September October November December".split(" ");

export const num = (n) => n.toLocaleString("en-US");
export const day = (d) => {
  const [y, m, n] = d.split("-").map(Number);
  return `${n} ${MONTHS[m - 1]} ${y}`;
};
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// How far the page has scrolled through an element, 0 to 1.
export function useProgress(from = 0, to = 0) {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const r = ref.current.getBoundingClientRect();
      const start = window.innerHeight * from;
      const length = r.height - window.innerHeight * to;
      setP(Math.max(0, Math.min(1, (start - r.top) / Math.max(1, length))));
    };
    const ask = () => { frame = frame || requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [from, to]);
  return [ref, p];
}

// Counts from the last number shown to a new one.
export function useCount(target, ms = 700) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (calm()) { setShown(target); return undefined; }
    const start = performance.now();
    const first = from.current;
    let frame = 0;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      from.current = Math.round(first + (target - first) * (1 - (1 - t) ** 3));
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}
