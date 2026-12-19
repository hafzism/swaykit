"use client";
import * as React from "react";

export type SlideSwitchProps = {
  label?: string;
  finish?: "silver" | "graphite";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
};

export default function SlideSwitch({
  label = "Power",
  finish = "silver",
  checked,
  defaultChecked = true,
  onCheckedChange,
  disabled = false,
}: SlideSwitchProps) {
  const [internal, setInternal] = React.useState(defaultChecked);
  const on = checked ?? internal;
  const drag = React.useRef<{
    id: number;
    start: number;
    offset: number;
  } | null>(null);
  const [position, setPosition] = React.useState<number | null>(null);
  const ignoreClick = React.useRef(false);
  function commit(next: boolean) {
    if (disabled || next === on) return;
    setInternal(next);
    onCheckedChange?.(next);
  }
  function stop() {
    drag.current = null;
    setPosition(null);
  }
  return (
    <>
      <style>{`
        [data-sk-slide] {
          display:inline-flex; align-items:center; position:relative; flex:none; box-sizing:border-box;
          width:136px; height:76px; border:1px solid #acada9; padding:6px; border-radius:100px;
          background:linear-gradient(177deg,#fff,#eaeae7 49%,#cdceca 90%,#f2f2f2);
          box-shadow:inset 0 1px 1px #fff,0 2px 0 #a4a5a0,0 4px 4px #1316113b,0 14px 24px -6px #1c1c1733;
          cursor:grab; touch-action:pan-y; -webkit-tap-highlight-color:transparent; user-select:none
        }
        [data-sk-slide]:disabled {opacity:.55;cursor:not-allowed}
        [data-sk-slide]:focus-visible {outline:2px solid #888;outline-offset:5px}
        [data-sk-slide] .sk-well {
          position:relative; width:100%; height:100%; border-radius:40px;
          display:flex; align-items:center; justify-content:space-between;
          background:repeating-linear-gradient(90deg,#fff1 0 1px,transparent 1px 3px), #282a28;
          box-shadow:inset 0 4px 9px #000e,inset 0 0 0 2px #0f100e,0 1px 1px white;
        }
        [data-sk-slide] .sk-well::before,[data-sk-slide] .sk-well::after {
          content:""; margin:0 28px; width:3px; height:16px; border-radius:3px;
          background:white; box-shadow:0 0 7px #fff9,0 0 20px white;
        }
        [data-sk-slide] .sk-well::after {
          margin:0 21px; width:13px; height:13px; border:2px solid #999;
          border-radius:50%; background:none; box-shadow:none;
        }
        [data-sk-slide] .sk-wheel {
          position:absolute; top:2px; left:2px; border-radius:50%; width:56px; height:56px;
          background:conic-gradient(#aaa,#fff,#b2b2ae,#fff,#888,#fff,#aaa);
          box-shadow:0 1px 0 #999,0 3px 5px #000b,0 6px 10px #0005;
          transition:transform .38s cubic-bezier(.2,1.42,.36,1)
        }
        [data-sk-slide] .sk-wheel::before {
          content:""; position:absolute; inset:3px; border-radius:50%;
          background:repeating-radial-gradient(circle,#3331 0 .5px,transparent 1px 1.6px),
          conic-gradient(from 24deg,#c7c7c7,#fafaf7,#bcbdb9,#f9f9f7,#c5c5c3,#fafafa,#c7c7c7);
          box-shadow:0 -1px 1px #fff,0 1px 1px #1116
        }
        [data-sk-slide="graphite"] .sk-wheel {filter:brightness(.32) contrast(1.25)}
        [data-sk-slide]:enabled:active {cursor:grabbing}
        [data-sk-slide]:enabled:active .sk-wheel {box-shadow:0 2px 4px #000a}
        [data-sk-slide][data-dragging=true] .sk-wheel {transition:none}
        @media(prefers-reduced-motion:reduce){[data-sk-slide] .sk-wheel {transition:none}}
      `}</style>
      <button
        type="button"
        role="switch"
        data-sk-slide={finish}
        disabled={disabled}
        aria-label={label || "Power"}
        aria-checked={on}
        data-dragging={position !== null}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          ignoreClick.current = false;
          drag.current = {
            id: event.pointerId,
            start: event.clientX,
            offset: on ? 60 : 0,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const current = drag.current;
          if (current?.id !== event.pointerId) return;
          const dx = event.clientX - current.start;
          if (Math.abs(dx) < 4 && !ignoreClick.current) return;
          ignoreClick.current = true;
          setPosition(Math.min(60, Math.max(0, current.offset + dx)));
        }}
        onPointerUp={(event) => {
          const current = drag.current;
          if (current?.id !== event.pointerId) return;
          if (ignoreClick.current)
            commit(current.offset + event.clientX - current.start >= 30);
          stop();
        }}
        onLostPointerCapture={stop}
        onPointerCancel={stop}
        onClick={(event) => {
          if (!ignoreClick.current || event.detail === 0) commit(!on);
          ignoreClick.current = false;
        }}
      >
        <span className="sk-well" aria-hidden="true">
          <span
            className="sk-wheel"
            style={{
              transform: "translateX(" + (position ?? (on ? 60 : 0)) + "px)",
            }}
          />
        </span>
      </button>
    </>
  );
}
