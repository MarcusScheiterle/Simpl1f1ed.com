import React from "react";

// A game picture behind a section. It holds still while the section scrolls over it.
export default function Bg({ id }) {
  return (
    <div className="bg" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}bg/${id}.webp`} alt="" loading={id === "hero" ? "eager" : "lazy"} />
    </div>
  );
}
