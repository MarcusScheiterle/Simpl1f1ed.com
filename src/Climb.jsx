import React, { useEffect, useRef, useState } from "react";

const year = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return y + (m - 1) / 12 + (day - 1) / 365;
};

export default function Climb({ milestones, profile }) {
  const box = useRef(null);
  const [w, setW] = useState(900);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const points = milestones
    .filter((m) => m.kind === "gs")
    .map((m) => [year(m.date), Number(m.count.replace(",", ""))]);
  points.push([year(profile.readOn), profile.gamerscore]);

  const h = Math.max(260, Math.min(420, w * 0.42));
  const top = 34;
  const bottom = h - 30;
  const X = (v) => ((v - 2010.5) / 16.6) * w;
  const Y = (v) => bottom - (v / 100000) * (bottom - top);
  const line = points.map(([a, b], i) => `${i ? "L" : "M"}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("");
  const last = points[points.length - 1];
  const years = w < 560 ? [2012, 2016, 2020, 2024] : [2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026];

  return (
    <div ref={box} className="climb">
      <svg width={w} height={h} role="img" aria-label="Gamerscore rose from 1,000 in September 2010 to 96,739 in December 2026, fastest between June 2020 and May 2022.">
        <rect x={X(year("2020-06-10"))} y={top} width={X(year("2022-05-22")) - X(year("2020-06-10"))} height={bottom - top} className="surge" />
        {[25000, 50000, 75000].map((v) => (
          <g key={v}>
            <line x1="0" x2={w} y1={Y(v)} y2={Y(v)} className="grid" />
            <text x="0" y={Y(v) - 6}>{v.toLocaleString("en-US")}</text>
          </g>
        ))}
        <path d={`${line}L${X(last[0])} ${bottom}L${X(points[0][0])} ${bottom}Z`} className="area" />
        <path d={line} className="line" pathLength="1" />
        <circle cx={X(last[0])} cy={Y(last[1])} r="5" className="dot" />
        <text x={X(last[0])} y={Y(last[1]) - 12} textAnchor="end" className="now">{profile.gamerscore.toLocaleString("en-US")}</text>
        {years.map((v) => <text key={v} x={X(v)} y={h - 6} textAnchor="middle">{v}</text>)}
      </svg>
    </div>
  );
}
