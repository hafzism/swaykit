"use client";
import * as React from "react";
import { keySounds } from "../lib/key-sound";

export type RockerSwitchProps = {
  label?: string;
  finish?: "ruby" | "amber" | "emerald";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  sound?: boolean;
};

export default function RockerSwitch({
  label = "Power",
  finish = "ruby",
  defaultChecked = true,
  checked,
  onCheckedChange,
  disabled = false,
  sound = true,
}: RockerSwitchProps) {
  const [local, setLocal] = React.useState(defaultChecked);
  const on = checked ?? local;
  const drag = React.useRef<{ id: number; y: number; move: number } | null>(
    null,
  );
  const suppress = React.useRef(false);
  const audio = React.useRef<ReturnType<typeof keySounds> | null>(null);
  React.useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    [],
  );

  function set(next: boolean) {
    if (disabled || next === on) return;
    if (sound)
      (audio.current ??= keySounds()).play(
        "clicky",
        67,
        next ? 1 : 2,
        0,
        false,
      );
    if (checked === undefined) setLocal(next);
    onCheckedChange?.(next);
  }
  function stop(e: React.PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.style.removeProperty("--sk-angle");
    delete e.currentTarget.dataset.drag;
  }

  return (
    <>
      <style>{`
      [data-sk-rock] {
        --sk-hue:5;--sk-tilt:-23deg;
        position:relative;display:inline-block;box-sizing:border-box;flex:none;
        width:min(130px,49%);aspect-ratio:13/19;border:1px solid #262729;border-radius:17px;
        background:linear-gradient(145deg,#666768,#2b2c2e 60%,#1b1c1d);
        box-shadow:inset 0 2px 2px #fff5,inset 0 -2px 2px #0008,0 4px 0 #111,0 8px 7px -2px #0007,0 24px 31px -12px #0006;
        padding:0;cursor:pointer;touch-action:none;user-select:none;
        -webkit-tap-highlight-color:transparent;perspective:400px
      }
      [data-sk-rock=amber]{--sk-hue:32}
      [data-sk-rock=emerald]{--sk-hue:156}
      [data-sk-rock]:disabled {opacity:.55;cursor:not-allowed}
      [data-sk-rock]:focus-visible {outline:2px solid #858685;outline-offset:7px}
      [data-sk-rock][aria-checked=true] {--sk-tilt:23deg}
      [data-sk-rock] .sk-rock-frame {
        position:absolute;inset:5px;border-radius:12px;
        background:linear-gradient(#353637,#262729);box-shadow:0 1px 2px #fff3,0 -1px 1px #0009;
      }
      [data-sk-rock] .sk-rock-well {
        position:absolute;inset:9% 12.5%;border-radius:8px;
        background:#07080a;box-shadow:0 -1px 1px #000,0 2px 1px #fff4,inset 0 0 0 3px #151618;
      }
      [data-sk-rock] .sk-rock-paddle {
        position:absolute;inset:11.7% 17%;display:flex;flex-direction:column;align-items:center;
        justify-content:space-around;border-radius:7px;
        color:#fff;background:linear-gradient(to bottom,#fff4,transparent 12%,#0002 52%,#0006),hsl(var(--sk-hue) 83% 31%);
        box-shadow:inset 0 1px 2px #fff9,inset 0 0 0 2px #fff2,inset 0 -2px 2px #0005,0 -6px hsl(var(--sk-hue) 83% 17%),0 -9px 6px #0009;
        transform:rotateX(var(--sk-angle,var(--sk-tilt)));
        transition:transform .22s cubic-bezier(.34,1.58,.42,1),box-shadow .18s;
      }
      [data-sk-rock][data-drag] .sk-rock-paddle {transition:none}
      [data-sk-rock][aria-checked=true] .sk-rock-paddle {
        box-shadow:inset 0 1px 2px #fff8,inset 0 0 0 2px #fff3,inset 0 -2px 2px #fff3,0 6px hsl(var(--sk-hue) 90% 24%),0 12px 6px #0009,0 0 28px hsl(var(--sk-hue) 100% 50% / .44);
      }
      [data-sk-rock] .sk-rock-paddle::before,[data-sk-rock] .sk-rock-paddle::after {
        content:"";position:absolute;inset:2px;border-radius:6px;
        background:radial-gradient(ellipse 78% 60% at 52% 73%,hsl(calc(var(--sk-hue) + 15) 100% 76%),hsl(var(--sk-hue) 100% 54%) 54%,hsl(var(--sk-hue) 89% 34%));
        opacity:0;transition:opacity .15s
      }
      [data-sk-rock][aria-checked=true] .sk-rock-paddle::before {opacity:1}
      [data-sk-rock] .sk-rock-paddle::after {
        opacity:.8;background:
          linear-gradient(160deg,#fffb 0%,#fff1 22%,transparent 23% 75%,#fff2),
          repeating-linear-gradient(90deg,#0002 0 .5px,#fff1 1px 2px,transparent 2px 3px),
          repeating-linear-gradient(#fff1 0 1px,transparent 1px 3px);
        box-shadow:inset 3px 0 3px #fff4,inset -3px 0 2px #0002;
      }
      [data-sk-rock] .sk-rock-paddle i {
        z-index:1;display:block;width:5px;height:24px;border-radius:2px;background:#fff8ee;
        filter:drop-shadow(0 1px 1px #0004);
      }
      [data-sk-rock] .sk-rock-paddle i+i {
        width:23px;height:23px;box-sizing:border-box;border:4px solid #fff8ee;background:none;border-radius:50%
      }
      @media(prefers-reduced-motion:reduce){[data-sk-rock] .sk-rock-paddle,[data-sk-rock] .sk-rock-paddle::before{transition:none}}
    `}</style>
      <button
        type="button"
        role="switch"
        aria-label={label || "Power"}
        aria-checked={on}
        disabled={disabled}
        data-sk-rock={finish}
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          drag.current = { id: e.pointerId, y: e.clientY, move: 0 };
          suppress.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d?.id !== e.pointerId) return;
          d.move = d.y - e.clientY;
          if (Math.abs(d.move) < 5 && !suppress.current) return;
          suppress.current = true;
          e.currentTarget.dataset.drag = "true";
          e.currentTarget.style.setProperty(
            "--sk-angle",
            Math.max(-23, Math.min(23, (on ? 23 : -23) + d.move * 1.4)) + "deg",
          );
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d?.id !== e.pointerId) return;
          if (Math.abs(d.move) > 16) set(d.move > 0);
          stop(e);
        }}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onClick={(e) => {
          if (!suppress.current || e.detail === 0) set(!on);
          suppress.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            set(e.key === "ArrowUp");
          }
        }}
      >
        <span aria-hidden="true" className="sk-rock-frame" />
        <span aria-hidden="true" className="sk-rock-well" />
        <span aria-hidden="true" className="sk-rock-paddle">
          <i />
          <i />
        </span>
      </button>
    </>
  );
}
