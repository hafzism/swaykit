"use client";
import * as React from "react";

export type RotaryDialProps = {
  label?: string;
  unit?: string;
  finish?: "graphite" | "silver";
  accent?: "amber" | "ice" | "mint";
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number) => void;
  disabled?: boolean;
};

function bounded(n: number) {
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 0;
}

export default function RotaryDial({
  label = "Volume",
  unit = "%",
  finish = "graphite",
  accent = "amber",
  defaultValue = 68,
  value,
  onValueChange,
  disabled = false,
}: RotaryDialProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const level = bounded(value ?? local);
  const drag = React.useRef<{
    id: number;
    start: number;
    y: number;
    rim: boolean;
    box: DOMRect;
  } | null>(null);

  function set(n: number) {
    const next = bounded(n);
    if (disabled || level === next) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function turn(e: React.PointerEvent<HTMLDivElement>, box: DOMRect) {
    const x = e.clientX - box.x - box.width / 2;
    const y = e.clientY - box.y - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.09) return;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI;
    if (Math.abs(angle) > 150) return;
    set(50 + angle / 2.7);
  }
  function end(e: React.PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    delete e.currentTarget.dataset.turning;
  }

  return (
    <>
      <style>{`
      [data-sk-dial] {
        position:relative;width:min(250px,83%);aspect-ratio:1;isolation:isolate;
        display:grid;place-items:center;border-radius:50%;container-type:inline-size;
        cursor:grab;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent;
        --sk-dial-beam:#ff9d31;--sk-dial-glow:#ff5b05;
      }
      [data-sk-dial][data-accent=ice] {--sk-dial-beam:#a7e0ff;--sk-dial-glow:#168fee}
      [data-sk-dial][data-accent=mint] {--sk-dial-beam:#91ffdd;--sk-dial-glow:#09c890}
      [data-sk-dial][aria-disabled=true] {opacity:.55;cursor:not-allowed}
      [data-sk-dial]:focus-visible {outline:2px solid #848784;outline-offset:5px}
      [data-sk-dial][data-turning] {cursor:grabbing}
      [data-sk-dial] .sk-dial-scale {position:absolute;width:100%;height:100%;inset:0;overflow:visible;pointer-events:none}
      [data-sk-dial] .sk-dial-seat {
        position:absolute;inset:12%;border-radius:50%;background:linear-gradient(#878883,#d2d2cf 80%,#fff);
        box-shadow:0 1px 1px #fff,inset 0 1px 2px #0003;
      }
      [data-sk-dial] .sk-dial-seat::before {
        content:"";position:absolute;inset:1.4%;border-radius:inherit;background:#171819;box-shadow:inset 0 2px 4px black
      }
      [data-sk-dial] .sk-dial-barrel {
        position:absolute;inset:15%;border-radius:50%;transform:translateY(-3%);
        background:linear-gradient(118deg,#fff4,#0002 40%,#0009 88%),repeating-conic-gradient(#737374 0 .7deg,#282929 .9deg 2.4deg,#111 2.6deg 3deg);
        box-shadow:0 1cqw 0 #111,0 2.3cqw 3.8cqw #0006,0 5cqw 9cqw -1.5cqw #0005;
      }
      [data-sk-dial] .sk-dial-plate {
        position:absolute;inset:3%;top:-1%;bottom:7%;border-radius:50%;
        background:repeating-radial-gradient(circle,#08090922 0 .4px,#fff1 .6px .8px,transparent 1px 1.5px),
         conic-gradient(from 20deg,#37393b,#171819 18%,#3d4041 29%,#191a1b 49%,#3c3d3e 66%,#202021 80%,#47494a 91%,#37393b);
        box-shadow:inset 0 1px 1px #fffd,inset 0 -1px 3px #000c,0 -1px #121414,0 1px 2px #000;
      }
      [data-sk-dial=silver] .sk-dial-plate {filter:brightness(3.65) sepia(.08)}
      [data-sk-dial=silver] .sk-dial-barrel {background:linear-gradient(118deg,#fff5,transparent 60%,#0007),repeating-conic-gradient(#fff 0 .7deg,#aeada8 .9deg 2.4deg,#696a6a 2.6deg 3deg)}
      [data-sk-dial] .sk-dial-index {position:absolute;inset:17%;margin-top:-4.8%;margin-bottom:4.8%;border-radius:50%;transition:transform .22s cubic-bezier(.2,1,.35,1)}
      [data-sk-dial][data-turning] .sk-dial-index {transition:none}
      [data-sk-dial] .sk-dial-index::before {
        content:"";position:absolute;top:1%;left:48.5%;width:3%;height:13%;border-radius:8px;background:var(--sk-dial-beam);
        box-shadow:0 0 0 1px #141414,0 0 2.6cqw var(--sk-dial-glow),inset 0 0 1px white;
      }
      [data-sk-dial] .sk-dial-display {
        position:absolute;inset:29%;border-radius:50%;transform:translateY(-11%);display:flex;justify-content:center;align-items:baseline;
        background:radial-gradient(ellipse at 35% -15%,#45494a,#17191a 69%);color:#fffcf1;
        font:500 13cqw/42cqw system-ui,sans-serif;letter-spacing:-.055em;
        font-variant-numeric:tabular-nums;box-shadow:0 1px 1px #fff7,inset 0 0 0 1px #050607,inset 0 2px 3px #0008;
      }
      [data-sk-dial] .sk-dial-display small {font-size:5cqw;letter-spacing:0;margin-left:.35cqw;color:var(--sk-dial-beam)}
      [data-sk-dial] .sk-dial-display[data-long=true] {font-size:10cqw}
      [data-sk-dial] .sk-dial-title {
        position:absolute;bottom:0;max-width:53%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        font:600 4.6cqw/1.2 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.1em;
      }
      @media(prefers-reduced-motion:reduce){[data-sk-dial] .sk-dial-index{transition:none}}
    `}</style>
      <div
        data-sk-dial={finish}
        data-accent={accent}
        role="slider"
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        aria-label={label || "Volume"}
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={level + " " + unit}
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          const el = e.currentTarget,
            box = el.getBoundingClientRect();
          const rim =
            Math.hypot(
              e.clientX - box.x - box.width / 2,
              e.clientY - box.y - box.height / 2,
            ) >
            box.width * 0.35;
          drag.current = {
            id: e.pointerId,
            start: level,
            y: e.clientY,
            rim,
            box,
          };
          el.dataset.turning = "true";
          el.setPointerCapture(e.pointerId);
          el.focus({ preventScroll: true });
          if (rim) turn(e, box);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          if (d.rim) turn(e, d.box);
          else set(d.start + ((d.y - e.clientY) * 125) / d.box.height);
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1;
          const actions: Record<string, number> = {
            ArrowUp: level + step,
            ArrowRight: level + step,
            ArrowDown: level - step,
            ArrowLeft: level - step,
            PageUp: level + 10,
            PageDown: level - 10,
            Home: 0,
            End: 100,
          };
          if (!Object.prototype.hasOwnProperty.call(actions, e.key) || disabled)
            return;
          e.preventDefault();
          set(actions[e.key]);
        }}
      >
        <svg viewBox="0 0 200 200" aria-hidden="true" className="sk-dial-scale">
          {Array.from({ length: 51 }, (_, i) => {
            const major = i % 5 === 0;
            return (
              <path
                key={i}
                d={"M100 4V" + (major ? 17 : 11)}
                strokeWidth={major ? 2.4 : 1.15}
                strokeLinecap="round"
                transform={"rotate(" + (-135 + i * 5.4) + " 100 100)"}
                stroke={i * 2 <= level ? "var(--sk-dial-glow)" : "currentColor"}
                opacity={i * 2 <= level ? 1 : 0.5}
              />
            );
          })}
        </svg>
        <div className="sk-dial-seat" />
        <div className="sk-dial-barrel">
          <div className="sk-dial-plate" />
        </div>
        <div
          className="sk-dial-index"
          style={{ transform: "rotate(" + (level * 2.7 - 135) + "deg)" }}
        />
        <div
          aria-hidden="true"
          className="sk-dial-display"
          data-long={unit.length > 1}
        >
          {level}
          <small>{unit.slice(0, 3)}</small>
        </div>
        <div aria-hidden="true" className="sk-dial-title">
          {label || "Volume"}
        </div>
      </div>
    </>
  );
}
