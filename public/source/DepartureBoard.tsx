"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type DepartureBoardProps = {
  options?: string | readonly string[];
  label?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: "black" | "cream" | "spruce";
};
export default function DepartureBoard({
  options = "Tokyo, London, Lisbon, Berlin",
  label = "Departures",
  value,
  defaultValue = "Tokyo",
  finish = "black",
  onValueChange,
}: DepartureBoardProps) {
  const names = choiceLabels(options);
  const [local, set] = React.useState(defaultValue);
  const current = Math.max(0, names.indexOf(value ?? local));
  const city = names[current] ?? "";
  const width = Math.max(
    6,
    Math.min(
      10,
      Math.max(...names.map((n) => Array.from(n.toUpperCase()).length)),
    ),
  );
  function cycle(d: number) {
    if (names.length < 2) return;
    const next = names[(current + d + names.length) % names.length];
    if (value === undefined) set(next);
    onValueChange?.(next);
  }
  return (
    <div data-sk-board={finish}>
      <style>{`
 [data-sk-board]{--frame:#2c2c2c;--type:#f6e9c8;--lights:#ffd62f;--cap:#1b1b1a;--paper:#fffbe9;isolation:isolate;width:330px;max-width:100%;min-width:0;container-type:inline-size;display:block;box-sizing:border-box;padding:11px 11px 15px;border-radius:14px;box-shadow:inset 0 2px 2px #fff8,inset 0 -2px 1px #0006,0 4px #111,0 8px 7px #0004,0 22px 19px -12px #231a0e55;background:linear-gradient(135deg,#fff1,#0003),var(--frame);color:var(--type);border:1px solid #0009;direction:ltr}
 [data-sk-board=cream]{--frame:#f5ead5;--lights:#ab3813;--type:#3b2115;--paper:#fff1b7}
 [data-sk-board=spruce]{--frame:#104742;--lights:#5cf9af;--paper:#cef8e4}
 [data-sk-board] .sk-train-title{display:flex;align-items:center;gap:9px;padding:3px 0 9px;text-transform:uppercase;font:600 11px monospace;letter-spacing:.14em;white-space:nowrap;overflow:hidden}
 [data-sk-board] .sk-train-title:before{content:"";width:8px;height:8px;border-radius:50%;flex:none;background:var(--lights);box-shadow:inset 0 -1px 2px #0005,0 0 6px var(--lights)}
 [data-sk-board] button{display:flex;position:relative;width:100%;align-items:stretch;gap:3px;min-height:56px;border-radius:7px;background:#121212;touch-action:manipulation;cursor:pointer;padding:5px;border:0;box-shadow:0 1px 1px #fff7,inset 0 3px 3px #000;color:var(--paper)}
 [data-sk-board] button:focus-visible{outline:3px solid var(--lights);outline-offset:2px}
 [data-sk-board] button:disabled{cursor:default;opacity:1}
 [data-sk-board] .sk-flap{display:grid;place-items:center;flex:1;min-width:0;min-height:19cqw;position:relative;font-weight:750;font-family:system-ui,sans-serif;border-radius:4px;background:linear-gradient(#3d3d3d,#2c2c2c 49%,#1b1b1a 51%,#272727);box-shadow:inset 0 1px 1px #fff3,0 1px 0 #666;overflow:hidden}
 [data-sk-board] .sk-flap:after{content:"";position:absolute;inset:49% 0 auto;height:1.8px;background:#030304;box-shadow:0 1px 1px #fff3}
 [data-sk-board] .sk-flap:before{content:"";position:absolute;inset:42% 0;background:linear-gradient(90deg,#777 0 2px,transparent 2px calc(100% - 2px),#777 calc(100% - 2px))}
 [data-sk-board] .sk-flap span{animation:sk-arrive .32s both cubic-bezier(.18,.68,.28,1.36)}
 @keyframes sk-arrive{from{transform:perspective(100px) rotateX(88deg) translateY(-65%);opacity:.2}}
 @media(prefers-reduced-motion:reduce){[data-sk-board] .sk-flap span{animation:none}}
 `}</style>
      <div className="sk-train-title">{label}</div>
      <button
        type="button"
        aria-label={label + ", " + city + ". Next"}
        title={city}
        disabled={names.length < 2}
        onClick={() => cycle(1)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            cycle(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {Array.from({ length: width }, (_, i) => (
          <span
            aria-hidden="true"
            key={i}
            className="sk-flap"
            style={{ fontSize: 77 / width + "cqw" }}
          >
            <span key={city} style={{ animationDelay: i * 0.036 + "s" }}>
              {Array.from(city.toUpperCase())[i] ?? ""}
            </span>
          </span>
        ))}
      </button>
    </div>
  );
}
