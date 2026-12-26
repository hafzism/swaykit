"use client";
import * as React from "react";

export type ChartSeries = {
  label?: string;
  values?: string | readonly number[];
  labels?: string | readonly string[];
  /** Zero-based index, numeric reading and axis name. */
  onPointChange?: (index: number, value: number, label: string) => void;
};

export function readings(
  values: string | readonly number[],
  max: number,
  min = 1,
) {
  const list =
    typeof values === "string" ? values.split(",").map(Number) : values;
  const size = Math.max(min, Math.min(max, list.length));
  return Array.from({ length: size }, (_, i) =>
    Number.isFinite(list[i]) ? list[i] : 0,
  );
}

export function axisNames(labels: string | readonly string[], size: number) {
  const list = typeof labels === "string" ? labels.split(",") : labels;
  return Array.from(
    { length: size },
    (_, i) => list[i]?.trim() || String(i + 1),
  );
}

export function useChartCursor(
  title: string,
  names: string[],
  values: number[],
  onPointChange: ChartSeries["onPointChange"],
  initial = 0,
  rowLength = 1,
) {
  const [index, setIndex] = React.useState(initial);
  const end = values.length - 1;
  const focus = Math.max(0, Math.min(index, end));
  function inspect(i: number) {
    const point = Math.max(0, Math.min(Math.round(i), end));
    if (focus !== point && Number.isFinite(point)) {
      setIndex(point);
      onPointChange?.(point, values[point], names[point]);
    }
  }
  const slider = {
    role: "slider",
    tabIndex: 0,
    "aria-label": title.trim() || "Data point",
    "aria-valuemin": 1,
    "aria-valuemax": values.length,
    "aria-valuenow": focus + 1,
    "aria-valuetext": names[focus] + ", " + values[focus],
    onKeyDown(e: React.KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      const targets: Record<string, number> = {
        ArrowRight: focus + 1,
        ArrowLeft: focus - 1,
        ArrowUp: focus + (rowLength === 1 ? 1 : -rowLength),
        ArrowDown: focus + (rowLength === 1 ? -1 : rowLength),
        Home: 0,
        End: end,
      };
      if (!Object.prototype.hasOwnProperty.call(targets, e.key)) return;
      e.preventDefault();
      inspect(targets[e.key]);
    },
  };
  return { focus, inspect, slider };
}

export type PipeChartProps = Omit<ChartSeries, "onPointChange"> & {
  defaultValues?: string | readonly number[];
  finish?: "citrus" | "lagoon" | "plum";
  editable?: boolean;
  onValuesChange?: (values: number[]) => void;
};
function level(n: number) {
  return Math.round(Math.max(0, Math.min(n, 100)));
}

export default function PipeChart({
  label = "Weekly",
  labels = "M,T,W,T,F,S,S",
  values,
  defaultValues = "42,68,33,82,51,28,62",
  finish = "citrus",
  editable = true,
  onValuesChange,
}: PipeChartProps) {
  const [local, setLocal] = React.useState(defaultValues);
  const data = readings(values ?? local, 12).map(level);
  const names = axisNames(labels, data.length);
  const [active, setActive] = React.useState(0);
  const index = Math.min(active, data.length - 1);
  const drag = React.useRef<{ id: number; top: number; height: number } | null>(
    null,
  );
  function update(i: number, n: number) {
    if (!editable || data[i] === level(n)) return;
    const next = data.slice();
    next[i] = level(n);
    if (values === undefined) setLocal(next);
    onValuesChange?.(next);
  }
  function adjust(i: number, e: React.PointerEvent) {
    const pos = drag.current;
    if (pos?.id !== e.pointerId) return;
    update(i, 100 - ((e.clientY - pos.top) / pos.height) * 100);
  }
  return (
    <>
      <style>{`
 [data-sk-pipe]{
 --jet:#ff7427;--dark:#ab3114;--cap:#ffd570;--glow:#ffac52;
 position:relative;display:block;box-sizing:border-box;max-width:100%;width:327px;min-width:0;padding:11px 10px 9px;
 border:1px solid #282929;border-radius:16px;user-select:none;-webkit-user-select:none;direction:ltr;
 font:600 12px/1.2 ui-monospace,monospace;color:#f4efe7;background:linear-gradient(133deg,#515457,#272a2b 66%);
 box-shadow:inset 0 1px 1px #fff8,inset 0 0 0 2px #fff1,0 4px #151719,0 7px 4px #1718196e,0 19px 26px -10px #201a1a75;
 -webkit-tap-highlight-color:transparent
 }
 [data-sk-pipe=lagoon]{--jet:#00c8e4;--dark:#11509c;--cap:#a0fffe;--glow:#74f7ff}
 [data-sk-pipe=plum]{--jet:#c367fc;--dark:#752886;--cap:#ffc1eb;--glow:#eb9dfb}
 [data-sk-pipe] *{box-sizing:border-box}
 [data-sk-pipe] .sk-pipe-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px 8px}
 [data-sk-pipe] .sk-pipe-header b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:650 14px/1.3 system-ui,sans-serif;letter-spacing:-.035em}
 [data-sk-pipe] .sk-pipe-header span{
 display:flex;gap:8px;box-sizing:border-box;max-width:57%;font:inherit;align-items:center;justify-content:center;padding:4px 7px 5px;
 height:25px;background:linear-gradient(#131417,#1d1e1e);box-shadow:inset 0 2px 3px #100e09,0 1px #fff4;border-radius:4px
 }
 [data-sk-pipe] .sk-pipe-header i{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:inherit}
 [data-sk-pipe] .sk-pipe-header strong{color:var(--cap);font:inherit}
 [data-sk-pipe] .sk-pipe-row{
 display:flex;align-items:flex-start;justify-content:space-around;overflow-x:auto;scrollbar-width:thin;position:relative;
 background:linear-gradient(#151517,#181b1c 76%,#0d0e0f 80%,#393b3c 81%,#242628);
 border-radius:9px;padding:6px 5px 0;box-shadow:inset 0 2px 4px #000,0 1px 1px #fff3
 }
 [data-sk-pipe] label{
 position:relative;flex:1;min-width:23px;max-width:64px;padding-inline:2px;display:block;cursor:ns-resize;touch-action:pinch-zoom;
 color:#f4efe7;text-align:center;border-radius:4px
 }
 [data-sk-pipe] label[data-read]{touch-action:pan-y pinch-zoom;cursor:pointer}
 [data-sk-pipe] label input{position:absolute;opacity:0;pointer-events:none;inset:0;margin:0;width:100%;height:100%}
 [data-sk-pipe] label:focus-within{outline:2px solid #8ac5ff;outline-offset:-2px}
 [data-sk-pipe] .sk-pipe-shell{
 height:117px;position:relative;display:block;background:linear-gradient(90deg,#151517,#424548,#1b1d1e 67%);
 border-radius:50%/6px;box-shadow:inset 0 0 0 1px #fff1,0 3px 2px #0009;
 margin:0 auto 8px
 }
 [data-sk-pipe] .sk-pipe-shell:before,[data-sk-pipe] .sk-pipe-shell:after{
 content:"";position:absolute;pointer-events:none;inset:0;border-radius:inherit;z-index:1;
 background:linear-gradient(90deg,#fff3,#fff0 7%,#fff5 12% 19%,#fff0 24% 56%,#0002 77%,#fff3 84%,#0005);
 box-shadow:inset 0 1px 0 #fff8,inset 0 -1px #fff3
 }
 [data-sk-pipe] .sk-pipe-shell:after{
 inset:8px 0 9px 76%;border-radius:0;box-shadow:none;
 background:repeating-linear-gradient(#fff6 0 1px,transparent 1px 10%)
 }
 [data-sk-pipe] .sk-pipe-fill{
 position:absolute;bottom:0;min-height:10px;left:0;right:0;display:block;
 height:calc(10px + var(--level) * 107px);background:linear-gradient(90deg,var(--dark),var(--jet) 26%,var(--glow) 55%,var(--dark));
 border-radius:50%/5px;box-shadow:0 2px 0 #0004;transition:height .28s cubic-bezier(.2,.72,.12,1)
 }
 [data-sk-pipe] [data-empty] .sk-pipe-fill{opacity:.25}
 [data-sk-pipe] label:active .sk-pipe-fill{transition:none}
 [data-sk-pipe] .sk-pipe-fill:before{
 content:"";position:absolute;inset:0 0 auto;height:10px;border-radius:50%;
 background:linear-gradient(140deg,var(--cap),var(--glow));box-shadow:inset 0 1px 1px #fff8,0 1px #fff4
 }
 [data-sk-pipe] label[data-active]{color:var(--cap)}
 [data-sk-pipe] label[data-active] .sk-pipe-fill:before{box-shadow:inset 0 1px 1px #fff9,0 0 10px var(--jet),0 0 0 1px var(--cap)}
 [data-sk-pipe] label b{display:block;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;line-height:25px;font-size:11px}
 @media(prefers-reduced-motion:reduce){[data-sk-pipe] .sk-pipe-fill{transition:none}}
 `}</style>
      <div
        data-sk-pipe={finish}
        role="group"
        aria-label={label.trim() || "Chart"}
      >
        <div className="sk-pipe-header" aria-hidden="true">
          <b>{label}</b>
          <span>
            <i>{names[index]}</i>
            <strong>{data[index]}%</strong>
          </span>
        </div>
        <div className="sk-pipe-row">
          {data.map((n, i) => (
            <label
              key={i}
              data-active={i === index || undefined}
              data-read={!editable || undefined}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                setActive(i);
                if (!editable) return;
                const shell =
                  e.currentTarget.firstElementChild!.getBoundingClientRect();
                drag.current = {
                  id: e.pointerId,
                  top: shell.top + 5,
                  height: shell.height - 10,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
                if (e.clientY <= shell.bottom) adjust(i, e);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && !drag.current) setActive(i);
              }}
              onPointerMove={(e) => adjust(i, e)}
              onLostPointerCapture={(e) => {
                if (e.pointerId === drag.current?.id) drag.current = null;
              }}
            >
              <span
                aria-hidden="true"
                className="sk-pipe-shell"
                data-empty={n === 0 || undefined}
              >
                <i
                  className="sk-pipe-fill"
                  style={{ "--level": n / 100 } as React.CSSProperties}
                />
              </span>
              <b aria-hidden="true">{names[i]}</b>
              <input
                type="range"
                min={0}
                max={100}
                value={n}
                aria-label={names[i] + " (" + (i + 1) + ")"}
                aria-valuetext={n + "%"}
                aria-readonly={!editable}
                onFocus={() => setActive(i)}
                onChange={(e) => update(i, +e.currentTarget.value)}
              />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
