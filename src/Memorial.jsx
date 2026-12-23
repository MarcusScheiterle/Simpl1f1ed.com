import React, { useRef } from "react";
import { day, num, useCount, useProgress } from "./util";

const url = (id) => `${import.meta.env.BASE_URL}gta/${id}.webp`;
const time = (date) => Math.round(Date.parse(date) / 864e5);
const dateOf = (days) => day(new Date(days * 864e5).toISOString().slice(0, 10));

// One game from the first day to the last. Each moment holds the whole screen, and the date runs on to the next.
export default function Memorial({ journey }) {
  const [ref, p] = useProgress(0, 1);
  const last = journey.length - 1;
  const at = Math.round(p * last);
  const now = journey[at];
  const first = time(journey[0].date);
  // A memory without a date leaves the clock where it was.
  const dated = journey.slice(0, at + 1).findLast((j) => j.date);
  const today = useCount(time(dated.date), 1200);

  // Pictures load one step ahead, and stay for the fade once they have been shown.
  const loaded = useRef(new Set());
  [at - 1, at, at + 1].forEach((i) => journey[i] && loaded.current.add(i));

  const go = (i) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / last) * (el.offsetHeight - window.innerHeight), behavior: "instant" });
  };
  const keys = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1 }[e.key];
    if (!journey[to]) return;
    e.preventDefault();
    go(to);
    e.currentTarget.querySelectorAll("button")[to].focus({ preventScroll: true });
  };

  const year = (i) => journey[i]?.date?.slice(0, 4);
  const opens = (i) => year(i) && !journey.slice(0, i).some((j) => j.date?.slice(0, 4) === year(i));
  return (
    <div ref={ref} className="memorial" style={{ height: `${last * 55 + 100}vh` }}>
      <div className="vigil">
        {journey.map((j, i) => loaded.current.has(i) && (
          <div key={j.picture} className={`frame${i === at ? " on" : ""}`} aria-hidden="true">
            <img src={url(j.picture)} alt="" style={{ objectPosition: `${j.focus ?? "50%"} 50%` }} />
          </div>
        ))}
        <div className="told">
          {now.date
            ? <p className="when-was"><time dateTime={now.date} aria-label={day(now.date)}>{dateOf(today)}</time><span>Day {num(today - first + 1)}</span></p>
            : <p className="when-was">No date on record</p>}
          <div key={at}>
            <h3>{now.title}</h3>
            {now.words ? <blockquote>{now.words}</blockquote> : <p className="fact">{now.text}</p>}
          </div>
        </div>
        <ol className="reel" onKeyDown={keys}>
          {journey.map((j, i) => (
            <li key={j.picture} className={i === at ? "here" : i < at ? "gone" : ""}>
              <button aria-current={i === at || undefined} aria-label={`${j.date ? `${day(j.date)}: ` : ""}${j.title}`} onClick={() => go(i)}>
                <img src={url(`t-${j.picture}`)} alt="" loading="lazy" draggable="false" />
                <span>{opens(i) && <><i>20</i>{year(i).slice(2)}</>}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
