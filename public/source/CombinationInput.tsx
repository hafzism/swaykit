"use client";
import * as React from "react";

export type CombinationInputProps = {
  digits?: number;
  finish?: "graphite" | "silver";
  label?: string;
  disabled?: boolean;
  onComplete?: (combination: string) => void;
};

function digit(n: number) {
  return ((n % 10) + 10) % 10;
}

export default function CombinationInput({
  digits = 4,
  finish = "graphite",
  label = "Combination",
  disabled = false,
  onComplete,
}: CombinationInputProps) {
  const count = Number.isFinite(digits)
    ? Math.max(3, Math.min(6, Math.round(digits)))
    : 4;
  // Changing wheel count or disabling the input discards the entire entry.
  return (
    <Wheels
      key={count + "-" + disabled}
      count={count}
      label={label || "Combination"}
      finish={finish}
      disabled={disabled}
      onComplete={onComplete}
    />
  );
}

function Wheels({
  count,
  finish,
  label,
  disabled,
  onComplete,
}: Omit<CombinationInputProps, "digits"> & { count: number }) {
  const [positions, setPositions] = React.useState<number[]>(() =>
    Array(count).fill(0),
  );
  const [sent, setSent] = React.useState(false);
  const refs = React.useRef<(HTMLDivElement | null)[]>([]);
  const drag = React.useRef<{
    id: number;
    wheel: number;
    y: number;
    start: number;
    moved: boolean;
  } | null>(null);
  const timeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  React.useEffect(() => () => clearTimeout(timeout.current), []);
  function move(index: number, position: number) {
    if (disabled) return;
    setSent(false);
    setPositions((previous) =>
      previous.map((p, i) => (i === index ? position : p)),
    );
  }
  function focus(index: number) {
    refs.current[index]?.focus({ preventScroll: true });
  }
  function reset(submit = false) {
    if (disabled) return;
    clearTimeout(timeout.current);
    if (submit) {
      onComplete?.(positions.map(digit).join(""));
      timeout.current = setTimeout(() => setSent(false), 1500);
    }
    setPositions(Array(count).fill(0));
    setSent(submit);
    if (!submit) focus(0);
  }
  function stop(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== drag.current?.id) return;
    drag.current = null;
  }
  return (
    <>
      <style>{`
      [data-sk-combo] {
        display:block;box-sizing:border-box;max-width:100%;position:relative;user-select:none;container-type:inline-size;
        border-radius:21px;background:linear-gradient(159deg,#48494b,#1e2021 77%);
        padding:12px 15px 8px;isolation:isolate;
        box-shadow:inset 0 1px 1px #fff7,inset 0 0 0 1px #222325,0 4px 0 #141516,0 6px 4px #0008,0 20px 30px -10px #0006;
        color:#fafaf7;-webkit-tap-highlight-color:transparent
      }
      [data-sk-combo=silver] {
        background:linear-gradient(156deg,#fffcf7,#d5d6d2 85%);color:#252627;
        box-shadow:inset 0 2px 1px #fff,inset 0 0 0 1px #b7b9b5,0 4px #9a9b97,0 6px 4px #0005,0 20px 30px -10px #0005;
      }
      [data-sk-combo][aria-disabled=true] {opacity:.55}
      [data-sk-combo] .sk-combo-bank {
        position:relative;display:grid;grid-auto-columns:1fr;grid-auto-flow:column;gap:3px;
        height:clamp(88px,50cqw,112px);padding:0 3px;box-sizing:border-box;border-radius:11px;
        background:#101112;box-shadow:inset 0 1px 3px #000,0 1px 1px #fff7,0 -1px 0 #111
      }
      [data-sk-combo] .sk-combo-bank::before,[data-sk-combo] .sk-combo-bank::after {
        content:"";position:absolute;left:-10px;top:calc(50% - 6px);
        border:6px solid transparent;border-left-color:#ff6b2a;pointer-events:none;
      }
      [data-sk-combo] .sk-combo-bank::after {left:auto;right:-10px;transform:rotate(180deg)}
      [data-sk-combo] .sk-combo-wheel {
        position:relative;overflow:hidden;min-width:0;border-radius:8px;cursor:ns-resize;
        perspective:440px;touch-action:none;outline:none;
      }
      [data-sk-combo] .sk-combo-wheel::after {
        content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;
        background:linear-gradient(transparent 29%,#fff1 29.5%,transparent 45%,#0001 68%,transparent 69%),
        linear-gradient(#000e,#0007 24%,transparent 35%,transparent 58%,#0005 76%,#000e);
        box-shadow:inset 1px 0 2px #0006,inset -1px 0 2px #0006
      }
      [data-sk-combo] .sk-combo-wheel:focus-visible::after {
        box-shadow:inset 0 0 0 3px #ff732c;
      }
      [data-sk-combo] .sk-combo-wheel:active::after {box-shadow:inset 0 0 0 1px #ff732c}
      [data-sk-combo] .sk-combo-drum {
        position:absolute;inset:0;transform-style:preserve-3d;transition:transform .22s cubic-bezier(.23,1.18,.38,1)
      }
      [data-sk-combo] .sk-combo-wheel:active .sk-combo-drum {transition-duration:.125s}
      [data-sk-combo] .sk-combo-drum i {
        position:absolute;left:0;right:0;height:44px;top:calc(50% - 22px);
        backface-visibility:hidden;box-shadow:inset 1px 1px #fff9,inset -1px -1px #0007;
        background:linear-gradient(90deg,#a9aaa9,#e6e6e3 7%,#f7f6f1 70%,#cdcecc);
        font:600 31px/44px ui-monospace,monospace;text-align:center;color:#161718;
        text-shadow:0 1px #fff;
      }
      [data-sk-combo=silver] .sk-combo-drum i {
        background:linear-gradient(90deg,#303132,#4c4d4e 8%,#323335 84%,#27282a);
        color:#f8f7f3;text-shadow:0 1px #000;box-shadow:inset 1px 1px #fff3,inset -1px -1px #0007;
      }
      [data-sk-combo] .sk-combo-actions {
        display:flex;justify-content:space-between;align-items:center;gap:4px;padding-top:6px;
      }
      [data-sk-combo] .sk-combo-actions button {
        width:50px;flex:none;height:44px;border:0;position:relative;padding:0;display:grid;place-items:center;
        color:inherit;cursor:pointer;background:none;touch-action:manipulation;border-radius:10px
      }
      [data-sk-combo] .sk-combo-actions button:focus-visible {outline:2px solid #ff732c;outline-offset:1px}
      [data-sk-combo] .sk-combo-actions button:last-child {color:#22130b}
      [data-sk-combo] .sk-combo-actions button:last-child::before {
        content:"";position:absolute;inset:4px 0 6px;border-radius:10px;
        background:linear-gradient(#ff975e,#fd6528);box-shadow:inset 0 1px #ffcb9c,0 2px #ae4215,0 3px 3px #0009;
      }
      [data-sk-combo] .sk-combo-actions button:enabled:active {transform:translateY(2px)}
      [data-sk-combo] .sk-combo-actions svg {position:relative}
      [data-sk-combo] .sk-combo-actions [role=status] {font:600 10px/1 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.1em}
      [data-sk-combo][aria-disabled=true] [role=spinbutton],[data-sk-combo] .sk-combo-actions button:disabled{cursor:not-allowed}
      @media(prefers-reduced-motion:reduce){[data-sk-combo] .sk-combo-drum{transition:none}}
    `}</style>
      <div
        role="group"
        aria-label={label}
        aria-disabled={disabled}
        data-sk-combo={finish}
        style={{ width: count * 56 + 36 }}
      >
        <div className="sk-combo-bank">
          {positions.map((pos, i) => (
            <div
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="spinbutton"
              aria-valuemin={0}
              aria-valuemax={9}
              aria-label={"Digit " + (i + 1) + " of " + count}
              aria-valuenow={digit(pos)}
              aria-disabled={disabled}
              tabIndex={disabled ? -1 : 0}
              className="sk-combo-wheel"
              onPointerDown={(e) => {
                if (disabled || !e.isPrimary || e.button !== 0) return;
                drag.current = {
                  id: e.pointerId,
                  wheel: i,
                  start: pos,
                  y: e.clientY,
                  moved: false,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
                focus(i);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.id !== e.pointerId || d.wheel !== i) return;
                const delta = Math.round((e.clientY - d.y) / 32);
                if (delta !== 0) d.moved = true;
                if (d.moved && d.start + delta !== pos)
                  move(i, d.start + delta);
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                if (d?.id !== e.pointerId) return;
                const bounds = e.currentTarget.getBoundingClientRect();
                if (!d.moved)
                  move(
                    i,
                    pos + (e.clientY - bounds.top > bounds.height / 2 ? -1 : 1),
                  );
                stop(e);
              }}
              onPointerCancel={stop}
              onLostPointerCapture={stop}
              onKeyDown={(e) => {
                if (disabled || e.ctrlKey || e.metaKey || e.altKey) return;
                if (/^\d$/.test(e.key)) {
                  move(i, Number(e.key));
                  focus(i + 1);
                } else
                  switch (e.key) {
                    case "ArrowUp":
                      move(i, pos + 1);
                      break;
                    case "ArrowDown":
                      move(i, pos - 1);
                      break;
                    case "ArrowRight":
                      focus(i + 1);
                      break;
                    case "ArrowLeft":
                      focus(i - 1);
                      break;
                    case "Home":
                      move(i, 0);
                      break;
                    case "End":
                      move(i, 9);
                      break;
                    case "Backspace":
                      move(i, 0);
                      focus(i - 1);
                      break;
                    case "Enter":
                      if (!e.repeat) reset(true);
                      break;
                    default:
                      return;
                  }
                e.preventDefault();
              }}
            >
              <span
                aria-hidden="true"
                className="sk-combo-drum"
                style={{
                  transform:
                    "translateZ(-67.7px) rotateX(" + -36 * pos + "deg)",
                }}
              >
                {Array.from({ length: 10 }, (_, j) => (
                  <i
                    key={j}
                    style={{
                      transform:
                        "rotateX(" + 36 * j + "deg) translateZ(67.7px)",
                    }}
                  >
                    {j}
                  </i>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div className="sk-combo-actions">
          <button
            aria-label="Clear combination"
            type="button"
            disabled={disabled}
            onClick={() => reset()}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <path d="M4 4v6h6M4 10a8 8 0 1 1 .8 6" />
            </svg>
          </button>
          <span role="status">{sent ? "Set" : ""}</span>
          <button
            aria-label="Submit combination"
            type="button"
            disabled={disabled}
            onClick={() => reset(true)}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <path d={sent ? "M4 12l5 5L20 6" : "M4 12h16m-7-7 7 7-7 7"} />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
