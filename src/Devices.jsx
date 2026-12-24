import React from "react";

// Simple outlines on a 48 by 32 grid.
const DEVICES = [
  { name: "Game Boy", shape: <><path d="M14 2h20v24q0 4-4 4H14z" /><path d="M18 6h12v9H18zM18 21h6M21 18v6" /><circle cx="30" cy="19.5" r="1.3" /><circle cx="27.5" cy="23" r="1.3" /></> },
  { name: "Nintendo DS", shape: <><rect x="10" y="2" width="28" height="13" rx="2" /><rect x="10" y="17" width="28" height="13" rx="2" /><path d="M18 5h12v7H18zM18 20h12v7H18zM14 15v2M34 15v2M12.5 23h3M14 21.5v3" /><circle cx="34" cy="23" r="1.3" /></> },
  { name: "PlayStation 2", shape: <><path d="M18 3h12v26H18zM22 3v26" /><path d="M25 8h2M25 12h2" /></> },
  { name: "Xbox", shape: <><rect x="5" y="9" width="38" height="16" rx="2" /><path d="M5 14h11l5 5h6l5-5h11M9 25v3M39 25v3" /></> },
  { name: "Xbox 360", shape: <><path d="M17 3q3 13 0 26h14q-3-13 0-26z" /><path d="M22.5 8v11" /><circle cx="26" cy="24" r="1.5" /></> },
  { name: "Xbox One", shape: <><rect x="4" y="10" width="40" height="13" rx="1" /><path d="M24 10v13M8 16h11M8 23v3M40 23v3" /></> },
  { name: "Xbox Series S", shape: <><rect x="16" y="2" width="16" height="28" rx="1.5" /><circle cx="24" cy="12" r="5.5" /><circle cx="24" cy="12" r="1.5" /><path d="M20 25h4" /></> },
  { name: "Nintendo Switch 2", shape: <><rect x="2" y="7" width="44" height="18" rx="4" /><path d="M11 7v18M37 7v18M41.5 17v4M39.5 19h4" /><circle cx="6.5" cy="13" r="1.8" /></> },
  { name: "PC", shape: <><rect x="3" y="5" width="26" height="17" rx="1.5" /><path d="M16 22v5M10 27h12M34 4h11v24H34zM37 9h5M37 13h5" /></> },
  { name: "Steam Deck", shape: <><rect x="2" y="7" width="44" height="18" rx="6" /><rect x="13" y="10" width="22" height="12" /><circle cx="7.5" cy="13" r="1.8" /><circle cx="40.5" cy="13" r="1.8" /><path d="M6 19h3M39 19h3" /></> },
  { name: "Mobile", shape: <><rect x="16" y="2" width="16" height="28" rx="3" /><path d="M22 26h4" /></> },
  { name: "VR", shape: <><path d="M10 10h28a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8l-3-4h-6l-3 4h-8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" /><path d="M11 10q13-10 26 0" /></> },
];

export default function Devices() {
  return (
    <section id="devices" className="band">
      <h2>Devices played on</h2>
      <ul>
        {DEVICES.map(({ name, shape }) => (
          <li key={name}>
            <svg viewBox="0 0 48 32" aria-hidden="true">{shape}</svg>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
