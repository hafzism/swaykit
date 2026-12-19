"use client";
import * as React from "react";

export type RailSliderProps = {
  label?: string;
  finish?: "silver" | "graphite";
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  step?: number;
  disabled?: boolean;
};

export default function RailSlider({
  label = "Intensity",
  finish = "silver",
  value,
  defaultValue = 64,
  onValueChange,
  step = 1,
  disabled = false,
}: RailSliderProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const level = Math.min(100, Math.max(0, value ?? internal));
  return (
    <>
      <style>{`
        [data-sk-rail] {
          box-sizing:border-box; position:relative; display:block; width:min(100%,302px);
          padding:17px 19px 12px; border-radius:20px; color:#232422; user-select:none;
          background:repeating-linear-gradient(#fff0 0 1px,#fff2 1px 2px),linear-gradient(170deg,#f6f6f5 5%,#d6d7d4 100%);
          border:1px solid #b5b6b3;
          box-shadow:inset 0 1px 2px #fff,0 2px #c5c6c2,0 3px #949591,0 5px 6px #15171229,0 15px 18px -9px #12130e45;
          font:600 14px/1.2 system-ui,sans-serif; letter-spacing:-.03em
        }
        [data-sk-rail="graphite"] {
          color:white; background:linear-gradient(160deg,#424342,#202121);
          border-color:#161615; box-shadow:inset 0 1px #fff4,0 2px #1d1e1b,0 3px #111,0 5px 6px #15171229,0 15px 18px -9px #12130e55
        }
        [data-sk-rail] .sk-reading {display:flex;align-items:center;justify-content:space-between;gap:8px}
        [data-sk-rail] .sk-reading span:first-child {white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        [data-sk-rail] .sk-reading span:last-child {font:500 13px/1.2 monospace; letter-spacing:-.05em}
        [data-sk-rail] .sk-ruler {display:block; position:relative; height:55px; margin:7px 0 0}
        [data-sk-rail] .sk-grades {
          position:absolute; inset:0 19px auto; display:flex; justify-content:space-between;opacity:.52
        }
        [data-sk-rail] .sk-grades i {width:1px;height:4px;background:currentColor}
        [data-sk-rail] .sk-grades i:nth-child(5n+1) {height:8px}
        [data-sk-rail] .sk-groove {
          position:absolute; left:0;right:0;top:29px;height:8px;border-radius:6px;
          background:#292a28; box-shadow:inset 0 3px 4px #000,0 1px #fff9; margin:0 14px
        }
        [data-sk-rail] .sk-knob {
          box-sizing:border-box; position:absolute; width:38px; height:32px; top:16px;
          border-radius:7px; transform:translateX(-50%);
          border:1px solid #222;
          background:linear-gradient(#575958,#252624 80%,#393a39);
          box-shadow:inset 0 1px #fff6,0 3px #141513,0 4px 5px #0008,0 7px 10px #0003
        }
        [data-sk-rail] .sk-knob::before {
          content:"";position:absolute;inset:7px 8px;
          background:repeating-linear-gradient(90deg,#161715 0 1px,#fff4 1px 2px,transparent 2px 4px)
        }
        [data-sk-rail] input[type=range] {
          appearance:none; -webkit-appearance:none; position:absolute; inset:0;
          width:100%; height:100%; margin:0; padding:0; border:0; opacity:0;
          cursor:ew-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent
        }
        [data-sk-rail] input[type=range]::-webkit-slider-thumb {-webkit-appearance:none;width:38px;height:50px}
        [data-sk-rail] input[type=range]::-moz-range-thumb {width:38px;height:50px;border:0}
        [data-sk-rail]:has(:focus-visible) {outline:2px solid #888;outline-offset:5px}
        [data-sk-rail]:has(:disabled) {opacity:.55}
        [data-sk-rail]:active .sk-knob {filter:brightness(1.28); top:17px}
      `}</style>
      <label data-sk-rail={finish}>
        <span className="sk-reading" aria-hidden="true">
          <span>{label || "Intensity"}</span>
          <span>{level}%</span>
        </span>
        <span className="sk-ruler">
          <span className="sk-grades" aria-hidden="true">
            {Array.from({ length: 31 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <span className="sk-groove" />
          <span
            className="sk-knob"
            style={{ left: `calc(${level}% + ${19 - (38 * level) / 100}px)` }}
          />
          <input
            aria-label={label || "Intensity"}
            aria-valuetext={level + "%"}
            disabled={disabled}
            type="range"
            min="0"
            max="100"
            step={step}
            value={level}
            onChange={(event) => {
              const next = event.target.valueAsNumber;
              setInternal(next);
              onValueChange?.(next);
            }}
          />
        </span>
      </label>
    </>
  );
}
