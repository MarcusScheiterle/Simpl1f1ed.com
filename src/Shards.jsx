import React, { useEffect, useRef } from "react";

const clamp = (v) => Math.max(0, Math.min(1, v));
const SPREAD = 0.4; // how much of the change one triangle takes to open

// Triangles covering a w by h stage, each with a turn between 0 and 1 for when it opens.
function mesh(w, h) {
  const side = Math.max(w, h) / 6.5;
  const tall = side * 0.866;
  const list = [];
  for (let row = 0; row * tall < h; row += 1) {
    for (let col = -1; col * (side / 2) < w; col += 1) {
      const x = col * (side / 2);
      const up = (row + col) % 2 === 0;
      const y = row * tall;
      const pts = up ? [x, y + tall, x + side, y + tall, x + side / 2, y] : [x + side, y, x, y, x + side / 2, y + tall]; // same winding as the others, so overlaps stay filled
      const cx = x + side / 2;
      const cy = y + tall * (up ? 2 / 3 : 1 / 3);
      const noise = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
      list.push({ pts, cx, cy, turn: clamp((cx / w) * 0.45 + (cy / h) * 0.3 + noise * 0.25) });
    }
  }
  return list;
}

// `focus` is the part of the width to keep in view when the sides are cut off, from 0 to 1.
function cover(ctx, img, w, h, zoom, focus) {
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const iw = img.naturalWidth * k;
  const ih = img.naturalHeight * k;
  ctx.imageSmoothingEnabled = img.naturalWidth > 600; // the Xbox 360 picture keeps its hard pixels
  ctx.drawImage(img, (w - iw) * focus, (h - ih) / 2, iw, ih);
}

// The picture of the current year, breaking triangle by triangle into the next one.
// `at` is a position along the years: 3.5 is halfway from the fourth to the fifth.
export default function Shards({ years, focus, at }) {
  const canvas = useRef(null);
  const pictures = useRef({});
  const grid = useRef(null);
  const draw = useRef(() => {});

  draw.current = () => {
    const el = canvas.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr) || !grid.current) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      grid.current = mesh(w, h);
    }
    const from = Math.min(Math.floor(at), years.length - 1);
    const t = at - from;
    const get = (i) => {
      if (i < 0 || i >= years.length) return null;
      if (!pictures.current[i]) {
        const img = new Image();
        img.onload = () => canvas.current && draw.current();
        img.src = `${import.meta.env.BASE_URL}bg/${years[i]}.webp`;
        pictures.current[i] = img;
      }
      return pictures.current[i].naturalWidth ? pictures.current[i] : null;
    };
    const ctx = el.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const here = get(from);
    if (here) cover(ctx, here, w, h, 1.03 + t * 0.09, focus[from]);
    const next = get(from + 1);
    get(from + 2);
    get(from - 1);
    const go = clamp((t - 0.18) / 0.64) * (1 + SPREAD);
    if (!next || go <= 0) return;
    if (go >= 1 + SPREAD) { cover(ctx, next, w, h, 1.12 - t * 0.09, focus[from + 1]); return; }

    const moving = [];
    const path = new Path2D();
    grid.current.forEach(({ pts, cx, cy, turn }) => {
      const open = clamp((go - (from % 2 ? 1 - turn : turn)) / SPREAD);
      if (!open) return;
      const s = (1 - (1 - open) ** 3) * 1.02;
      const one = new Path2D();
      for (let i = 0; i < 6; i += 2) one[i ? "lineTo" : "moveTo"](cx + (pts[i] - cx) * s, cy + (pts[i + 1] - cy) * s);
      one.closePath();
      path.addPath(one);
      if (open < 1) moving.push([one, 1 - open]);
    });
    ctx.save();
    ctx.clip(path);
    cover(ctx, next, w, h, 1.12 - t * 0.09, focus[from + 1]);
    ctx.restore();
    ctx.strokeStyle = "#efc59a";
    ctx.lineWidth = 2;
    moving.forEach(([one, a]) => { ctx.globalAlpha = a; ctx.stroke(one); });
    ctx.globalAlpha = 1;
  };

  useEffect(() => { draw.current(); }, [at]);
  useEffect(() => {
    const ro = new ResizeObserver(() => { grid.current = null; draw.current(); });
    ro.observe(canvas.current);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={canvas} className="shards" aria-hidden="true" />;
}
