"use client";
import * as React from "react";

export type CellProgressProps = {
  label?: string;
  /** Charge in percent. A controlled value is passive unless interactive is set. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  interactive?: boolean;
  finish?: "lime" | "aqua" | "ember";
  showValue?: boolean;
};

function percent(n: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
}

export default function CellProgress({
  label = "Charge",
  value,
  defaultValue = 68,
  onValueChange,
  interactive = value === undefined,
  finish = "lime",
  showValue = true,
}: CellProgressProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const level = percent(value ?? local);
  const id = React.useId();
  const key = React.useRef<HTMLButtonElement>(null);
  const drag = React.useRef<{
    id: number;
    left: number;
    width: number;
    x: number;
    y: number;
    tracking: boolean;
  } | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const repeated = React.useRef(false);
  const stepping = React.useRef(false);

  function update(target: number) {
    const next = percent(target);
    if (!interactive || next === level) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  const advance = React.useRef<() => void>(() => {});
  React.useEffect(() => {
    advance.current = () => {
      if (level === 100) return;
      update(level + 2);
      if (level < 98) timer.current = setTimeout(advance.current, 58);
    };
  });

  function stop() {
    clearTimeout(timer.current);
    stepping.current = false;
    if (key.current) delete key.current.dataset.held;
  }
  function start() {
    if (stepping.current) return;
    stepping.current = true;
    repeated.current = false;
    if (key.current) key.current.dataset.held = "true";
    if (level === 100) return;
    timer.current = setTimeout(() => {
      repeated.current = true;
      advance.current();
    }, 300);
  }
  React.useEffect(() => {
    if (!interactive) return;
    function cancel() {
      stop();
      repeated.current = false;
      drag.current = null;
    }
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      window.removeEventListener("blur", cancel);
    };
  }, [interactive]);

  function seek(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // A vertical swipe should scroll the page without changing the charge.
    if (!d.tracking && e.type === "pointermove") {
      const dx = Math.abs(e.clientX - d.x);
      const dy = Math.abs(e.clientY - d.y);
      if (Math.max(dx, dy) < 5) return;
      if (dy > dx) {
        drag.current = null;
        return;
      }
      d.tracking = true;
      e.currentTarget.dataset.drag = "";
    }
    update((100 * (e.clientX - d.left)) / d.width);
  }

  return (
    <>
      <style>{`
      [data-sk-cell] {
        --juice:#a8fb18;--dark:#528500;--glow:#e4ff89;--type:#192c0c;
        --metal:linear-gradient(#636561,#edeceb 8%,#bebfbd 16%,#fff 25%,#cdcecc 36%,#8c8e8d 59%,#5f6163 71%,#969897 87%,#e1e1dd 94%,#747574);
        display:flex;align-items:stretch;position:relative;box-sizing:border-box;direction:ltr;
        width:320px;max-width:100%;padding-right:10px;isolation:isolate;container-type:inline-size;
        font:700 25px/1 system-ui,sans-serif;letter-spacing:-.06em;color:#fff;min-width:0;
        user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
      }
      [data-sk-cell=aqua]{--juice:#24e5ff;--dark:#047b9f;--glow:#c4feff;--type:#003747}
      [data-sk-cell=ember]{--juice:#ff8833;--dark:#b33c07;--glow:#ffe680;--type:#461709}
      [data-sk-cell]::before {
        content:"";position:absolute;inset:45% 3% -2px 3%;z-index:-1;background:#1b1d1c99;border-radius:35%;
        filter:blur(6px);box-shadow:1px 9px 16px #1d1b1680
      }
      [data-sk-cell]::after {
        content:"";position:absolute;top:26%;height:47%;width:13px;right:0;z-index:-1;
        background:var(--metal);border-radius:1px 5px 5px 1px;border:1px solid #6b6a67;
        box-shadow:inset 6px 0 4px #0006,inset -2px 0 1px #fff7,0 4px 3px #0003
      }
      [data-sk-cell] .sk-cell-stop {
        position:relative;flex:none;display:grid;place-items:center;box-sizing:border-box;
        border:1px solid #575958;box-shadow:inset 1px 0 1px #fff9,inset -2px 0 2px #27282944,0 2px 2px #151b1a5c;
        width:clamp(48px,20cqw,61px);padding:0;margin:0;background:var(--metal);
        border-radius:14px 3px 3px 14px;touch-action:manipulation;appearance:none;color:white
      }
      [data-sk-cell] button.sk-cell-stop{cursor:pointer;-webkit-touch-callout:none}
      [data-sk-cell] button.sk-cell-stop:focus-visible{outline:3px solid #296cde;outline-offset:4px}
      [data-sk-cell] .sk-cell-end {
        width:clamp(16px,8cqw,24px);border-radius:3px 13px 13px 3px;
        background:linear-gradient(90deg,#fff6,transparent 20% 62%,#1114 68%,#fff7 74%,#2223 84%),var(--metal)
      }
      [data-sk-cell] .sk-cell-end::before,[data-sk-cell] .sk-cell-end::after{
        content:"";position:absolute;left:16%;width:42%;height:2px;background:#363835;box-shadow:0 1px #fff9
      }
      [data-sk-cell] .sk-cell-end::after{transform:rotate(90deg)}
      [data-sk-cell] .sk-cell-key {
        display:grid;place-items:center;width:74%;aspect-ratio:1;box-sizing:border-box;position:relative;
        border-radius:50%;background:conic-gradient(#f6f7f6,#636260,#e5e4de,#797b79,#fff);
        box-shadow:0 0 0 1px #242727,inset 0 0 0 2px #1116,0 1px 1px #fff
      }
      [data-sk-cell] .sk-cell-key span{
        display:grid;place-items:center;border-radius:50%;width:83%;height:83%;transform:translateY(-2px);
        background:linear-gradient(140deg,#4e5051,#1f2123 70%);box-shadow:inset 0 1px 1px #fff6,0 2px 0 1px #171717,0 4px 3px #0009;
        transition:transform .12s,box-shadow .12s
      }
      [data-sk-cell] .sk-cell-key svg {fill:var(--juice);width:65%;filter:drop-shadow(0 0 3px var(--dark))}
      [data-sk-cell] [data-held] .sk-cell-key span,[data-sk-cell] button:active .sk-cell-key span{
        transform:translateY(1px);box-shadow:0 0 0 1px #111,inset 0 2px 4px #0009
      }
      [data-sk-cell] .sk-cell-glass {
        position:relative;flex:1;min-width:0;height:clamp(62px,25cqw,80px);margin:3px 0;overflow:hidden;
        background:linear-gradient(#13151a,#494e52 30%,#2b3032 57%,#141417 85%,#3f4243);box-shadow:0 1px 2px #0006
      }
      [data-sk-cell] .sk-cell-glass[data-seek=true]{touch-action:pan-y pinch-zoom;cursor:ew-resize}
      [data-sk-cell] .sk-cell-glass::after{
        content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#1117,#ffffff5e 8%,#fff2 14%,
        #fffc 18%,#fff5 21%,#fff0 37% 59%,#0003 76%,#0004 85%,#fff5 94%,#fff0);
        box-shadow:inset 0 1px 1px #000c,inset 0 -1px 1px #111,inset 5px 0 7px #0008,inset -4px 0 6px #0009
      }
      [data-sk-cell] .sk-cell-fluid{
        position:absolute;inset:0;transform:translateX(calc(var(--charge) - 100%));
        background:linear-gradient(var(--dark),var(--juice) 18%,var(--glow) 33%,var(--juice) 50% 62%,var(--dark) 85%,var(--juice));
        transition:transform var(--sk-cell-time,.38s) cubic-bezier(.2,.8,.21,1.13);border-radius:0 8px 8px 0;
        box-shadow:inset -3px 0 3px var(--glow),inset -6px 0 2px var(--dark)
      }
      [data-sk-cell] .sk-cell-glass[aria-valuenow="100"] .sk-cell-fluid{border-radius:0}
      [data-sk-cell] .sk-cell-glass[data-drag],[data-sk-cell]:has([data-held]){--sk-cell-time:60ms}
      [data-sk-cell] .sk-cell-fluid i{
        position:absolute;box-sizing:border-box;border-radius:50%;opacity:.68;
        background:radial-gradient(at 35% 18%,#fff 5%,#fff0 36%),linear-gradient(150deg,var(--dark),transparent 57%,#fff);
        box-shadow:inset 1px 1px 2px var(--dark),0 1px 1px var(--glow)
      }
      [data-sk-cell] .sk-cell-marks{
        position:absolute;inset:auto 0 6%;height:13%;
        background:repeating-linear-gradient(90deg,#080c0ba6 0 1px,#fff6 1px 2px,transparent 2px 10%);
        filter:drop-shadow(0 1px #fff4)
      }
      [data-sk-cell] .sk-cell-marks::after{
        content:"";position:absolute;inset:54% 0 0;background:repeating-linear-gradient(90deg,#0007 0 1px,transparent 1px 2%)
      }
      [data-sk-cell] .sk-cell-number {
        position:absolute;inset:0;display:grid;place-items:center;
        font:750 clamp(19px,10cqw,30px)/1 system-ui,sans-serif;letter-spacing:-.07em;
        color:#fcfffe;font-variant-numeric:tabular-nums
      }
      [data-sk-cell] .sk-cell-number::after{
        content:attr(data-level);position:absolute;inset:0;display:grid;place-items:center;color:var(--type);
        clip-path:inset(0 calc(100% - var(--charge)) 0 0);transition:clip-path var(--sk-cell-time,.38s) cubic-bezier(.2,.8,.21,1.13)
      }
      @media(prefers-reduced-motion:reduce){[data-sk-cell] .sk-cell-fluid,[data-sk-cell] .sk-cell-key span,[data-sk-cell] .sk-cell-number::after{transition:none}}
      `}</style>
      <div data-sk-cell={finish}>
        {interactive ? (
          <button
            type="button"
            ref={key}
            className="sk-cell-stop"
            aria-label={level === 100 ? "Reset charge" : "Increase charge"}
            aria-controls={id}
            aria-keyshortcuts="ArrowLeft ArrowRight Home End"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start();
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onBlur={stop}
            onKeyDown={(e) => {
              if (e.metaKey || e.altKey || e.ctrlKey) return;
              if (e.key === " ") {
                if (!e.repeat) start();
                return;
              }
              const target: Record<string, number> = {
                Home: 0,
                End: 100,
                ArrowLeft: level - 1,
                ArrowDown: level - 1,
                ArrowRight: level + 1,
                ArrowUp: level + 1,
              };
              if (Object.prototype.hasOwnProperty.call(target, e.key)) {
                e.preventDefault();
                update(target[e.key]);
              }
            }}
            onKeyUp={(e) => {
              if (e.key === " ") stop();
            }}
            onClick={() => {
              if (!repeated.current) update(level === 100 ? 0 : level + 10);
              repeated.current = false;
            }}
          >
            <Bolt />
          </button>
        ) : (
          <span className="sk-cell-stop" aria-hidden="true">
            <Bolt />
          </span>
        )}
        <div
          id={id}
          className="sk-cell-glass"
          role="progressbar"
          aria-label={label.trim() || "Charge"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={level}
          data-seek={interactive}
          style={{ "--charge": level + "%" } as React.CSSProperties}
          onPointerDown={(e) => {
            if (!interactive || !e.isPrimary || e.button !== 0) return;
            const { left, width } = e.currentTarget.getBoundingClientRect();
            drag.current = {
              id: e.pointerId,
              left,
              width,
              x: e.clientX,
              y: e.clientY,
              tracking: false,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={seek}
          onPointerUp={(e) => {
            if (drag.current?.id !== e.pointerId) return;
            seek(e);
            drag.current = null;
            delete e.currentTarget.dataset.drag;
          }}
          onLostPointerCapture={(e) => {
            if (!e.isPrimary) return;
            drag.current = null;
            delete e.currentTarget.dataset.drag;
          }}
        >
          <span className="sk-cell-fluid" aria-hidden="true">
            {[
              [6, 42, 7],
              [9, 22, 4],
              [16, 58, 5],
              [23, 20, 9],
              [31, 76, 7],
              [38, 42, 3],
              [47, 32, 7],
              [52, 66, 4],
              [59, 40, 9],
              [71, 27, 4],
              [86, 62, 6],
              [91, 42, 3],
            ].map(([right, top, size]) => (
              <i
                key={right}
                style={{
                  right: right + "%",
                  top: top + "%",
                  width: size,
                  height: size,
                }}
              />
            ))}
          </span>
          <span className="sk-cell-marks" />
          {showValue && (
            <span
              className="sk-cell-number"
              aria-hidden="true"
              data-level={level + "%"}
            >
              {level}%
            </span>
          )}
        </div>
        <span className="sk-cell-stop sk-cell-end" aria-hidden="true" />
      </div>
    </>
  );
}

function Bolt() {
  return (
    <span className="sk-cell-key" aria-hidden="true">
      <span>
        <svg viewBox="0 0 24 24">
          <path d="M13 1 4 14h7L9 23l11-14h-7l3-8z" />
        </svg>
      </span>
    </span>
  );
}
