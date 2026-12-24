import React, { useEffect, useRef } from "react";
import map from "./data/santos.json";
import { calm } from "./util";

// The map in the game's own metres, seen from the south at a slight tilt.
const WEST = -3650;
const NORTH = 7700;
const WIDE = 7780;
const TILT = 0.78;
const TALL = 9070;
const LIFT = 1.25; // hills stand a little taller than they are
const RISE = 1300; // ms for the land to come up
const WEAVE = 4200; // ms to draw every crossing
const [SOUTH_TIP, NORTH_TIP] = map.tips;

const at = ([x, y]) => [x - WEST, (NORTH - y) * TILT];
// A third number is the height above the sea.
const place = (point) => {
  const [x, ground] = at(point);
  const y = ground - (point[2] || 0) * LIFT;
  return { left: `${(x / WIDE) * 100}%`, top: `${(y / TALL) * 100}%` };
};

const PLACES = [
  ["Los Santos", [2450, -900]],
  ["Mount Chiliad", [500, 5050]],
  ["Paleto Bay", [-900, 6500]],
  ["Sandy Shores", [2000, 3500]],
  ["Fort Zancudo", [-2150, 2850]],
];

// Side views, bow to the right.
const SHIPS = {
  yacht: "M2 17H62L54 26H8ZM10 15V11H46L51 15ZM14 9V6H38L42 9ZM20 4V1.5H31L34 4Z",
  sub: "M2 14L7 11.5H57Q62 13 62 17Q62 22 55 23H12L6 20L2 24ZM27 10L29 4H38L39 10ZM32 3V0H34V3Z",
};

const LAND = map.rows.map((runs, r) => runs.map(([start, code]) => {
  const y = (NORTH - (map.north - r * map.dy)) * TILT;
  const heights = code.match(/../g).map((h) => parseInt(h, 16) * map.up * LIFT);
  return { x: map.west + start * map.dx - WEST, y, heights };
}));
const COAST = map.coast.map((flat) => flat.reduce((points, v, i) => (i % 2 ? points : [...points, at([v, flat[i + 1]])]), []));

// The same scatter of routes on every visit.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function routes(count) {
  const roll = random(2013);
  const bell = () => (roll() + roll() + roll() + roll() - 2) * 0.9;
  return Array.from({ length: count }, () => {
    const lean = 500 + bell() * 3300;
    const [a, b] = [lean + bell() * 1500, lean + bell() * 1500];
    const [[x0, y0], [x1, y1]] = [at(SOUTH_TIP), at(NORTH_TIP)];
    return [x0, y0, x0 + (x1 - x0) * 0.25 + a, y0 + (y1 - y0) * 0.28, x0 + (x1 - x0) * 0.75 + b, y0 + (y1 - y0) * 0.72, x1, y1];
  });
}

const along = ([x0, y0, x1, y1, x2, y2, x3, y3], t) => {
  const u = 1 - t;
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
};

function drawLand(ctx, scale, up) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineJoin = "round";
  ctx.beginPath();
  COAST.forEach((shore) => {
    shore.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  });
  ctx.strokeStyle = "rgb(127 180 179 / .16)";
  ctx.lineWidth = 170;
  ctx.stroke();
  // Lakes are holes in the land, so the water goes down first.
  COAST.forEach((shore) => {
    ctx.beginPath();
    shore.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.fillStyle = "#1c5a68";
    ctx.fill();
  });
  ctx.beginPath();
  COAST.forEach((shore) => {
    shore.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  });
  ctx.fillStyle = "#0f2b32";
  ctx.fill("evenodd");
  ctx.strokeStyle = "#7fb4b3";
  ctx.lineWidth = 22;
  ctx.stroke();

  const ink = ctx.createLinearGradient(0, 0, 0, TALL);
  ink.addColorStop(0, "#5f9c9c");
  ink.addColorStop(0.6, "#6fa3a0");
  ink.addColorStop(0.72, "#efc59a");
  ink.addColorStop(1, "#ff8159");
  ctx.lineWidth = Math.max(13, 0.9 / scale);
  LAND.forEach((runs) => runs.forEach(({ x, y, heights }) => {
    const ridge = () => heights.forEach((h, i) => (i ? ctx.lineTo(x + i * map.dx, y - h * up) : ctx.moveTo(x, y - h * up)));
    // Each row hides the ones behind it, so the hills look solid.
    ctx.beginPath();
    ridge();
    ctx.lineTo(x + (heights.length - 1) * map.dx, y + 10);
    ctx.lineTo(x, y + 10);
    ctx.fillStyle = "#0f2b32";
    ctx.fill();
    ctx.beginPath();
    ridge();
    ctx.strokeStyle = ink;
    ctx.stroke();
  }));
}

function drawRoute(ctx, scale, route, i) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.beginPath();
  ctx.moveTo(route[0], route[1]);
  ctx.bezierCurveTo(...route.slice(2));
  ctx.strokeStyle = i % 3 ? "rgb(255 176 112 / .045)" : "rgb(255 129 89 / .06)";
  ctx.lineWidth = 0.8 / scale;
  ctx.stroke();
}

function drawCars(ctx, scale, paths, now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = "round";
  for (let car = 0; car < 5; car += 1) {
    const trip = now / 3600 + car / 5;
    const lap = Math.floor(trip);
    const path = paths[(lap * 5 + car) * 37 % paths.length];
    const t = trip - lap;
    const spot = (s) => along(path, (lap + car) % 2 ? 1 - s : s);
    for (let i = 14; i > 0; i -= 1) {
      const [a, b] = [spot(Math.max(0, t - i * 0.009)), spot(Math.max(0, t - (i - 1) * 0.009))];
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle = `rgb(255 224 168 / ${(1 - i / 15) * 0.9})`;
      ctx.lineWidth = 46 * (1 - i / 18);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(...spot(t), 48, 0, 7);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
  }
}

// Los Santos and Blaine County, with one line from tip to tip for every crossing and a pin on every property owned.
export default function Santos({ trips, onCount, owned, lit }) {
  const box = useRef(null);
  const tell = useRef(onCount);
  tell.current = onCount;

  useEffect(() => {
    const layers = [...box.current.querySelectorAll("canvas")].map((c) => c.getContext("2d"));
    const [land, woven, cars] = layers;
    const paths = routes(trips);
    const still = calm();
    let scale = 1;
    let frame = 0;
    let clock = still ? RISE + WEAVE : 0;
    let last = 0;
    let done = 0;
    let risen = -1;

    const paint = () => {
      const up = 1 - (1 - Math.min(1, clock / RISE)) ** 3;
      if (up !== risen) drawLand(land, scale, up);
      risen = up;
      const part = Math.max(0, Math.min(1, (clock - RISE * 0.6) / WEAVE));
      const goal = Math.round(trips * part ** 2.4);
      woven.globalCompositeOperation = "lighter";
      for (; done < goal; done += 1) drawRoute(woven, scale, paths[done], done);
      tell.current?.(goal);
      if (!still) drawCars(cars, scale, paths, clock);
    };
    const tick = (now) => {
      clock += Math.min(50, now - (last || now));
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const fit = () => {
      const wide = Math.round(box.current.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!wide || wide === land.canvas.width) return;
      layers.forEach(({ canvas }) => { canvas.width = wide; canvas.height = Math.round((wide * TALL) / WIDE); });
      scale = wide / WIDE;
      risen = -1;
      done = 0;
      paint();
    };

    const size = new ResizeObserver(fit);
    size.observe(box.current);
    fit();
    // It only runs while it can be seen.
    const eyes = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) box.current.classList.add("seen"); // the pins come up with the land
      if (e.isIntersecting && !still) frame = requestAnimationFrame(tick);
    }, { threshold: 0.25 });
    eyes.observe(box.current);
    return () => { cancelAnimationFrame(frame); size.disconnect(); eyes.disconnect(); };
  }, [trips]);

  const homes = owned.filter(({ ship }) => !ship);
  const ships = owned.filter(({ ship }) => ship);
  // Homes in the same building share a pin. The pins come up from the south to the north.
  const pins = homes.flatMap(({ kind, color, at: spots }) => [...new Map(spots.map((spot) => [String(spot), spot])).values()]
    .map((spot) => ({ kind, color, spot }))).sort((a, b) => a.spot[1] - b.spot[1]);
  const alone = lit && !lit.ship && lit.at.length === 1;
  const state = (kind) => (lit ? (lit.kind === kind ? "lit" : "off") : "");
  const label = `Map of Los Santos and Blaine County, crossed by ${trips.toLocaleString("en-US")} lines from the airport in the south to the cape north of Paleto Bay, with a light on every property owned, a yacht off the airport and a submarine by Del Perro Pier`;
  return (
    <div className="santos" ref={box} role="img" aria-label={label} style={{ aspectRatio: `${WIDE} / ${TALL}` }}>
      <canvas /><canvas /><canvas />
      {PLACES.map(([name, point]) => <span key={name} style={place(point)}>{name}</span>)}
      {map.tips.map((tip) => <i key={tip} style={place(tip)} />)}
      {pins.map(({ kind, color, spot }, i) => <u key={`${kind} ${spot}`} className={state(kind)} style={{ ...place(spot), "--pin": color, "--i": i }} />)}
      {ships.map(({ kind, ship, at: [spot] }) => (
        <span className={`ship ${state(kind)}`} key={kind} style={place(spot)}>
          <svg viewBox="0 0 64 28" aria-hidden="true"><path d={SHIPS[ship]} /></svg>{kind.split(" ")[0]}
        </span>
      ))}
      {alone && <span className="name" style={{ ...place(lit.at[0]), "--slide": `${-100 * Math.min(1, Math.max(0, at(lit.at[0])[0] / WIDE))}%` }}>{lit.kind}</span>}
    </div>
  );
}
