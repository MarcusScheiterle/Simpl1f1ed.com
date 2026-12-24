import React, { useState } from "react";
import Santos from "./Santos";
import data from "./data/properties.json";
import { num } from "./util";

const KINDS = data.groups.flatMap(({ color, kinds }) => kinds.map((kind) => ({ ...kind, color })));
const TOTAL = KINDS.reduce((sum, { places }) => sum + places.length, data.sea.length);

// One pin for each spot of each kind. Homes in the same building share it. They light up from the south to the north.
const PINS = KINDS.flatMap(({ name, color, places }) => {
  const spots = new Map(places.map(([, at]) => [String(at), at]));
  return [...spots].map(([spot, at]) => ({ key: `${name} ${spot}`, spot, at, color, kind: name }));
}).sort((a, b) => a.at[1] - b.at[1]);

// Everything owned in GTA Online, on the same map. Pick a kind to see only those, then a name to find it.
export default function Properties() {
  const [kind, setKind] = useState(null);
  const [lit, setLit] = useState(null);
  const shown = KINDS.find(({ name }) => name === kind);
  const pick = (name) => { setKind(name === kind ? null : name); setLit(null); };
  return (
    <div className="trip assets">
      <Santos pins={PINS} kind={kind} lit={lit} sea={data.sea} />
      <div className="trip-say">
        <p className="big"><b>{num(TOTAL)}</b> properties, all owned and fully upgraded</p>
        {data.groups.map(({ name, color, kinds }) => (
          <div className="deeds" key={name} style={{ "--pin": color }}>
            <h4>{name}</h4>
            <ul>
              {kinds.map((k) => (
                <li key={k.name}><button aria-pressed={k.name === kind} onClick={() => pick(k.name)}>{k.name} <b>{k.places.length}</b></button></li>
              ))}
            </ul>
          </div>
        ))}
        {shown && (
          <ul className="names" key={kind} style={{ "--pin": shown.color }} aria-label={shown.name} tabIndex={0}>
            {shown.places.map(([name, at], i) => {
              const show = () => setLit({ name, at, i });
              return <li key={`${name} ${at}`}><button aria-pressed={lit?.i === i} onMouseEnter={show} onFocus={show} onClick={show}>{name}</button></li>;
            })}
          </ul>
        )}
        <dl className="sea">
          {data.sea.map(({ name, where, fit }) => <div key={name}><dt>{name}</dt><dd>{where}. {fit}.</dd></div>)}
        </dl>
      </div>
    </div>
  );
}
