"use client";
import * as React from "react";

export type RangeSliderProps = {
  label?: string;
  unit?: string;
  finish?: "silver" | "graphite";
  min?: number;
  max?: number;
  step?: number;
  defaultLow?: number;
  defaultHigh?: number;
  low?: number;
  high?: number;
  onRangeChange?: (low: number, high: number) => void;
  name?: string;
  disabled?: boolean;
};

type Grip = "low" | "high";
type Drag = {
  id: number;
  start: number;
  width: number;
  a: number;
  b: number;
  grip: Grip;
  mode: "band" | "handle" | "track";
  moved: boolean;
  trackStart: number;
};

export default function RangeSlider({
  label = "Price",
  unit = "$",
  finish = "silver",
  min = 0,
  max = 100,
  step = 1,
  defaultLow = 22,
  defaultHigh = 78,
  low,
  high,
  onRangeChange,
  name,
  disabled = false,
}: RangeSliderProps) {
  const [local, setLocal] = React.useState([defaultLow, defaultHigh]);
  const scale = React.useRef<HTMLDivElement>(null);
  const left = React.useRef<HTMLInputElement>(null);
  const right = React.useRef<HTMLInputElement>(null);
  const drag = React.useRef<Drag | null>(null);
  const title = label.trim() || "Price";

  // Work in step indices so moving the whole interval preserves its width.
  const start = Number.isFinite(min) ? min : 0;
  const stride = Number.isFinite(step) && step > 0 ? step : 1;
  const count = Number.isFinite(max)
    ? Math.max(0, Math.floor((max - start) / stride + 1e-9))
    : 0;
  const locked = disabled || !count;
  const index = (v: number) =>
    Number.isFinite(v)
      ? Math.max(0, Math.min(count, Math.round((v - start) / stride)))
      : 0;
  const value = (n: number) => Number((start + n * stride).toPrecision(14));
  const percent = (n: number) => (n * 100) / (count || 1) + "%";
  const format = (n: number) =>
    /^\p{Sc}$/u.test(unit) ? unit + value(n) : value(n) + unit;
  const lower = index(low ?? local[0]);
  const upper = index(high ?? local[1]);
  const a =
    high !== undefined && low === undefined ? Math.min(lower, upper) : lower;
  const b = Math.max(a, upper);

  React.useEffect(() => {
    const form = left.current?.form;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) setLocal([defaultLow, defaultHigh]);
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultLow, defaultHigh]);

  function commit(from: number, to: number) {
    if (locked || (from === a && to === b)) return;
    const lowValue = value(from);
    const highValue = value(to);
    if (low === undefined || high === undefined)
      setLocal([lowValue, highValue]);
    onRangeChange?.(lowValue, highValue);
  }

  function setGrip(grip: Grip, tick: number) {
    if (grip === "low") commit(Math.max(0, Math.min(tick, b)), b);
    else commit(a, Math.min(count, Math.max(tick, a)));
  }

  function begin(event: React.PointerEvent<HTMLDivElement>) {
    if (
      locked ||
      drag.current ||
      !event.isPrimary ||
      event.button !== 0 ||
      left.current?.matches(":disabled")
    )
      return;
    const rect = scale.current!.getBoundingClientRect();
    if (!rect.width) return;
    const x = event.clientX - rect.left;
    const lo = (a * rect.width) / count;
    const hi = (b * rect.width) / count;
    const grip = x <= (lo + hi) / 2 ? "low" : "high";
    const near = grip === "low" ? lo - x : x - hi;
    const size = left.current!.getBoundingClientRect().width;
    const mode = near < -8 ? "band" : near <= size + 3 ? "handle" : "track";
    drag.current = {
      id: event.pointerId,
      start: event.clientX,
      width: rect.width,
      a,
      b,
      grip,
      mode,
      moved: false,
      trackStart: rect.left,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.drag = mode === "band" ? "band" : grip;
    (grip === "low" ? left : right).current?.focus({ preventScroll: true });
  }

  function move(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.start;
    if (!d.moved && Math.abs(dx) < 3) return;
    d.moved = true;
    const ticks = Math.round((dx * count) / d.width);
    if (d.mode === "band") {
      const shift = Math.max(-d.a, Math.min(ticks, count - d.b));
      commit(d.a + shift, d.b + shift);
    } else if (d.mode === "track") {
      setGrip(
        d.grip,
        Math.round(((event.clientX - d.trackStart) * count) / d.width),
      );
    } else setGrip(d.grip, (d.grip === "low" ? d.a : d.b) + ticks);
  }

  function end(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.drag;
    if (event.type === "pointerup" && !d.moved && d.mode !== "handle")
      setGrip(d.grip, Math.round(((d.start - d.trackStart) * count) / d.width));
  }

  return (
    <>
      <style>{`
        [data-sk-interval] {
          --sk-shell:linear-gradient(168deg,#fafbf9,#dedfdf 51%,#cccfd0);
          --sk-edge:#999b9c;--sk-lip:#c2c4c4;--sk-rim:#fffffff5;--sk-mark:#3f4042;
          --sk-flare:#fb5d10;box-sizing:border-box;container-type:inline-size;
          width:min(100%,324px);border:1px solid var(--sk-edge);border-radius:22px;
          padding:14px clamp(10px,5%,16px) 10px;color:#1f2122;
          font:600 14px/1.2 system-ui,sans-serif;letter-spacing:-.025em;direction:ltr;
          background:repeating-linear-gradient(#fff1 0 1px,#00000005 1px 2px),var(--sk-shell);
          box-shadow:inset 0 1px 1px var(--sk-rim),inset 0 -1px 1px #fff4,0 3px var(--sk-lip),
            0 4px var(--sk-edge),0 7px 6px -2px #10131745,0 21px 23px -12px #10131755;
          user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
        }
        [data-sk-interval=graphite] {
          --sk-shell:linear-gradient(155deg,#454749,#222325 80%);--sk-edge:#131416;
          --sk-lip:#28292b;--sk-rim:#ffffff4d;--sk-mark:#c6c8ca;color:#f5f5f5
        }
        [data-sk-interval]:has(input:disabled){opacity:.55}
        [data-sk-interval] .sk-span-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-inline:3px}
        [data-sk-interval] .sk-span-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        [data-sk-interval] .sk-span-values{
          display:flex;gap:8px;align-items:center;justify-content:center;min-width:0;flex:none;
          max-width:80%;padding:7px 12px;border-radius:8px;
          color:#ffd293;text-shadow:0 0 6px #ff6800b3;letter-spacing:0;
          font:500 clamp(12px,5cqw,15px)/1 ui-monospace,monospace;font-variant-numeric:tabular-nums;
          background:linear-gradient(165deg,#ffffff1c 38%,transparent 39%),linear-gradient(#191b1c,#303130);
          box-shadow:0 1px 1px var(--sk-rim),0 -1px 1px #0005,inset 0 0 0 1px #101010,inset 0 3px 5px #000c
        }
        [data-sk-interval] .sk-span-values span {overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        [data-sk-interval] .sk-span-values::before {content:"";width:10px;height:1px;flex:none;background:#ffc483;box-shadow:0 0 5px #ff7200;order:1}
        [data-sk-interval] .sk-span-values span+span {order:2}
        [data-sk-interval] .sk-span-base {
          --sk-jaw:clamp(26px,11cqw,32px);position:relative;margin-top:10px;height:66px;
          cursor:ew-resize;touch-action:pan-y;isolation:isolate
        }
        [data-sk-interval] .sk-span-base::before{
          content:"";position:absolute;inset:15px 0 6px;border-radius:10px;z-index:-2;
          background:linear-gradient(#161719,#313338 54%,#1d1f21);
          box-shadow:0 1px 1px var(--sk-rim),inset 0 1px 2px #000,inset 0 3px 7px #000b
        }
        [data-sk-interval] .sk-span-base::after{
          content:"";position:absolute;inset:32px 10px 24px;border-radius:4px;z-index:-1;
          background:repeating-linear-gradient(90deg,#161718 0 4px,#000 4px 5px);
          box-shadow:inset 0 3px 5px #000,0 1px #fff3
        }
        [data-sk-interval] .sk-span-scale{
          position:absolute;inset:0 calc(var(--sk-jaw) + 6px);display:flex;justify-content:space-between
        }
        [data-sk-interval] .sk-span-scale i{width:1px;height:4px;margin-top:6px;background:var(--sk-mark);opacity:.7}
        [data-sk-interval] .sk-span-scale i:nth-child(5n+1){height:10px;margin-top:0;opacity:1}
        [data-sk-interval] .sk-span-band{
          position:absolute;top:32px;height:10px;background:linear-gradient(#ed5000,#ffab36 30%,#ff6909 70%,#ef4904);
          box-shadow:0 0 14px #f84700c7,0 0 4px var(--sk-flare);cursor:grab
        }
        [data-sk-interval] .sk-span-band::before{
          content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 4px,#56190188 4px 5px)
        }
        [data-sk-interval] .sk-span-grip{
          position:absolute;width:var(--sk-jaw);top:10px;height:49px;cursor:grab;
          perspective:180px
        }
        [data-sk-interval] .sk-span-grip input{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;pointer-events:none}
        [data-sk-interval] .sk-span-grip span{
          position:absolute;inset:0 1px 4px;border-radius:7px;
          background:linear-gradient(100deg,#fff8,transparent 9% 86%,#0002),
            linear-gradient(#fff,#d3d5d7 8%,#b8bcc0 38%,#eceeef 79%,#a9adb0);
          box-shadow:inset 0 1px 1px #fff,inset 0 -1px 1px #fff8,0 1px #777a7b,0 4px #74787a,
            0 5px #202124,0 7px 7px #0009,0 11px 10px -4px #0007;
          transition:box-shadow .13s,transform .13s
        }
        [data-sk-interval] .sk-span-grip span::before{
          content:"";position:absolute;inset:10px 22% 9px;border-radius:2px;
          background:repeating-linear-gradient(90deg,#777c7f 0 1px,#afb4b8 1px 2px,#fff 2px 3px,transparent 3px 4px)
        }
        [data-sk-interval] .sk-span-grip span::after{
          content:"";position:absolute;right:0;top:0;bottom:0;width:3px;border-radius:2px;
          background:linear-gradient(#ffbf68,var(--sk-flare) 18% 83%,#bc4109);box-shadow:0 1px 2px #13171977
        }
        [data-sk-interval] .sk-span-grip[data-side=high] span::after{right:auto;left:0}
        [data-sk-interval] input:focus-visible+span{outline:2px solid #377bff;outline-offset:3px}
        @media(hover:hover){[data-sk-interval] .sk-span-base:not([data-drag]) .sk-span-grip:hover input:enabled+span{transform:translateY(-1px) rotateX(5deg)}}
        [data-sk-interval] [data-drag] *{cursor:grabbing}
        [data-sk-interval] :is([data-drag=low] [data-side=low],[data-drag=high] [data-side=high],[data-drag=band] .sk-span-grip) span {
          transform:translateY(3px) rotateX(-6deg);box-shadow:inset 0 1px 1px #fff,0 2px #626668,0 3px 4px #0009
        }
        [data-sk-interval]:has(input:disabled) .sk-span-base,[data-sk-interval]:has(input:disabled) .sk-span-base *{cursor:not-allowed}
        @media(prefers-reduced-motion:reduce){[data-sk-interval] .sk-span-grip span{transition:none}}
      `}</style>
      <div data-sk-interval={finish} role="group" aria-label={title}>
        <div className="sk-span-head" aria-hidden="true">
          <span className="sk-span-name">{title}</span>
          <span className="sk-span-values">
            <span>{format(a)}</span>
            <span>{format(b)}</span>
          </span>
        </div>
        <div
          className="sk-span-base"
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
        >
          <div className="sk-span-scale" ref={scale}>
            {Array.from({ length: 41 }, (_, i) => (
              <i key={i} aria-hidden="true" />
            ))}
            <span
              className="sk-span-band"
              style={{ left: percent(a), right: percent(count - b) }}
            />
            {(["low", "high"] as const).map((grip) => {
              const lower = grip === "low";
              const tick = lower ? a : b;
              // Opposed inner edges keep both grips operable, even at equal values.
              return (
                <div
                  className="sk-span-grip"
                  data-side={grip}
                  key={grip}
                  style={
                    lower ? { right: percent(count - a) } : { left: percent(b) }
                  }
                >
                  <input
                    type="range"
                    ref={lower ? left : right}
                    aria-label={title + (lower ? " minimum" : " maximum")}
                    aria-valuetext={format(tick)}
                    name={name}
                    min={value(lower ? 0 : a)}
                    max={value(lower ? b : count)}
                    step={stride}
                    value={value(tick)}
                    disabled={locked}
                    onChange={(event) =>
                      setGrip(grip, index(event.target.valueAsNumber))
                    }
                  />
                  <span />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
