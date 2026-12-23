import React from "react";
import pictures from "./data/pictures.json";

// Credits for the open-use pictures, as their licenses ask: title, author, source, license and what changed.
export default function Pictures() {
  return (
    <p>
      Openly licensed pictures, cropped and resized for this site:{" "}
      {pictures.map((p, i) => (
        <React.Fragment key={p.source}>
          {i > 0 && "; "}
          {p.games.join(" and ")}, “<a href={p.source}>{p.title}</a>” by {p.by}, <a href={p.licenseUrl}>{p.license}</a>
        </React.Fragment>
      ))}.
    </p>
  );
}
