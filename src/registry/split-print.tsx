"use client";
import * as React from "react";
import { TravelPrint } from "../lib/print-art";

export type SplitPrintProps = {
  images?: readonly string[];
  before?: string;
  after?: string;
  label?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (split: number) => void;
  finish?: "black" | "silver" | "brass";
  vertical?: boolean;
};
export default function SplitPrint({
  images = [],
  before = "Day",
  after = "Dusk",
  label = "Image comparison",
  value,
  defaultValue = 48,
  onValueChange,
  finish = "black",
  vertical = false,
}: SplitPrintProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const n = value ?? local;
  const level = Number.isFinite(n)
    ? Math.min(100, Math.max(0, Math.round(n)))
    : 50;
  const clip = vertical
    ? "inset(" + level + "% 0 0 0)"
    : "inset(0 0 0 " + level + "%)";
  return (
    <div
      data-sk-split={finish}
      data-vertical={vertical}
      style={{ "--cut": level + "%" } as React.CSSProperties}
    >
      <style>{`
 [data-sk-split]{--case:linear-gradient(145deg,#575657,#151616 42%,#393936);box-sizing:border-box;position:relative;direction:ltr;display:block;width:344px;max-width:100%;min-width:0;padding:8px;background:var(--case);border-radius:17px;box-shadow:inset 0 1px 1px #fff9,0 0 0 1px #171915,0 3px #252424,0 7px 8px #16181844,0 23px 21px -14px #16181865}
 [data-sk-split=silver]{--case:linear-gradient(135deg,#fff,#989a9b 40%,#e6e4de 76%,#a4a3a0)}
 [data-sk-split=brass]{--case:linear-gradient(135deg,#f5daad,#a2692c,#eac280)}
 [data-sk-split] .sk-compare{position:relative;aspect-ratio:1.65;min-height:121px;border-radius:10px;box-shadow:0 1px 2px #fff7,0 -2px 2px #0009;overflow:hidden;background:#252828}
 [data-sk-split] .sk-compare>div{position:absolute;inset:0}
 [data-sk-split] small{position:absolute;left:9px;bottom:8px;font:600 10px/1.4 system-ui;color:white;background:#101020aa;border-radius:5px;padding:3px 7px;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 [data-sk-split] .sk-compare>div+div small{left:auto;right:9px}
 [data-sk-split][data-vertical=true] div:first-child>small{top:8px;bottom:auto}
 [data-sk-split] .sk-split-rule{position:absolute;top:0;bottom:0;left:var(--cut);width:2px;display:grid;place-items:center;align-content:center;justify-content:center;transform:translateX(-50%);background:white;box-shadow:0 0 4px #0006}
 [data-sk-split][data-vertical=true] .sk-split-rule{width:100%;height:2px;top:var(--cut);left:0;transform:translateY(-50%)}
 [data-sk-split] .sk-split-rule svg{width:37px;height:37px;border-radius:50%;background:linear-gradient(#fff,#ddd 56%,#a09f9f);box-shadow:0 2px 0 #888,0 3px 5px #0009,inset 0 0 0 2px #fff9}
 [data-sk-split][data-vertical=true] .sk-split-rule svg{transform:rotate(90deg)}
 [data-sk-split] input{position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;touch-action:pan-y;opacity:0}
 [data-sk-split][data-vertical=true] input{writing-mode:vertical-lr;cursor:ns-resize;touch-action:pan-x}
 [data-sk-split]:has(:focus-visible){outline:3px solid #1577ff;outline-offset:6px}
 `}</style>
      <div className="sk-compare">
        <div>
          <TravelPrint src={images[0]} alt={before} />
          <small>{before}</small>
        </div>
        <div style={{ clipPath: clip }}>
          <TravelPrint src={images[1]} index={1} alt={after} />
          <small>{after}</small>
        </div>
        <span className="sk-split-rule">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M16 15l-5 5 5 5m8-10 5 5-5 5"
              stroke="#333"
              strokeWidth="2.4"
              fill="none"
            />
          </svg>
        </span>
        <input
          aria-label={label || "Image comparison"}
          type="range"
          min={0}
          max={100}
          value={level}
          aria-orientation={vertical ? "vertical" : "horizontal"}
          aria-valuetext={level + "% " + before}
          onChange={(e) => {
            const x = Number(e.currentTarget.value);
            if (value === undefined) setLocal(x);
            onValueChange?.(x);
          }}
        />
      </div>
    </div>
  );
}
