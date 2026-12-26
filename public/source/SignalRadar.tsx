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

export type SignalRadarProps = ChartSeries & {
  finish?: "phosphor" | "amber" | "blue";
};
function radarPoint(i: number, count: number, r: number) {
  const angle = (i * 2 * Math.PI) / count;
  return [
    Number((Math.sin(angle) * r).toFixed(4)),
    Number((-Math.cos(angle) * r).toFixed(4)),
  ];
}
export default function SignalRadar({
  label = "Skills",
  labels = "Power, Agility, Guard, Vision, Tempo, Focus",
  values = "85, 66, 81, 47, 72, 54",
  finish = "phosphor",
  onPointChange,
}: SignalRadarProps) {
  const data = readings(values, 12, 3).map((n) =>
    Math.min(100, Math.max(0, n)),
  );
  const names = axisNames(labels, data.length);
  const { slider, focus, inspect } = useChartCursor(
    label,
    names,
    data,
    onPointChange,
  );
  const count = data.length;
  const points = data.map((n, i) => radarPoint(i, count, n));
  const spot = points[focus];
  const drag = React.useRef<number | null>(null);
  function sweep(e: React.PointerEvent) {
    const b = e.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(
      e.clientX - b.x - b.width / 2,
      b.y + b.height / 2 - e.clientY,
    );
    inspect((Math.round((angle * count) / (2 * Math.PI)) + count) % count);
  }
  return (
    <>
      <style>{`
 [data-sk-signal]{
 --neon:#69ff94;--dark:#072919;--line:#3cab69;--light:#d4ffd6;
 width:302px;max-width:100%;min-width:0;box-sizing:border-box;display:flex;align-items:center;gap:10px;
 position:relative;isolation:isolate;container-type:inline-size;direction:ltr;
 color:#eeeeea;font:700 12px/1.2 ui-monospace,monospace;
 user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-signal=amber]{--neon:#ffc03d;--dark:#321e0d;--line:#af7937;--light:#fff4c4}
 [data-sk-signal=blue]{--neon:#6cdeff;--dark:#091836;--line:#419dc7;--light:#d0efff}
 [data-sk-signal] *{box-sizing:border-box}
 [data-sk-signal] .sk-radar-rim{
 flex:none;position:relative;display:block;width:66%;aspect-ratio:1/1;isolation:isolate;border-radius:50%;
 border:1px solid #111316;box-shadow:inset 0 1px 2px white,0 2px #292821,0 4px #090910,0 7px 5px #0006,0 17px 23px -6px #17171761;
 background:repeating-conic-gradient(#0002 0deg .5deg,#fff2 .5deg 1deg),conic-gradient(#f1f0e9,#747577,#f4f2e9,#484b51,#9f9d9f,#e5e1d9,#333840,#f1f0e9);
 touch-action:pinch-zoom;cursor:crosshair
 }
 [data-sk-signal] .sk-radar-rim:focus-visible{outline:3px solid #2579c3;outline-offset:3px}
 [data-sk-signal] .sk-radar-rim:before{
 position:absolute;content:"";inset:3%;border-radius:50%;box-shadow:0 1px 1px #fff6,0 -1px 2px #000;
 background:repeating-conic-gradient(#fff9 0deg .9deg,#0000 .9deg 6deg),radial-gradient(#101213,#191d22 69%,#05070c)
 }
 [data-sk-signal] .sk-radar-screen{
 position:absolute;inset:8%;border-radius:50%;isolation:isolate;overflow:hidden;
 background:repeating-linear-gradient(#0000 0 2px,#0003 2px 3px),radial-gradient(var(--dark),#04080a);
 box-shadow:0 0 0 2px #080910,inset 0 0 5px var(--line),inset 0 0 0 1px var(--neon)
 }
 [data-sk-signal] .sk-radar-screen:after{
 content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(156deg,#fff4,#fff1 34%,#fff0 35% 75%,#fff2);
 box-shadow:inset 0 -1px 1px #fff4,inset 0 2px 3px #0008
 }
 [data-sk-signal] .sk-radar-screen svg{display:block;width:100%;height:100%;color:var(--line)}
 [data-sk-signal] .sk-radar-sweep{
 content:"";position:absolute;inset:0;background:conic-gradient(transparent 0deg 270deg,var(--line) 359deg,var(--neon) 360deg);
 opacity:.46;transform:rotate(var(--bearing));transition:transform .4s ease
 }
 [data-sk-signal] .sk-radar-led{
 position:absolute;display:flex;flex-direction:column;justify-content:center;align-items:stretch;right:0;top:20%;bottom:20%;
 width:46%;padding:4% 4% 4% 16%;text-align:center;z-index:-1;
 background:linear-gradient(140deg,#55575b,#2b2a29);border-radius:0 12px 12px 0;border:1px solid #111;
 box-shadow:inset 0 1px 1px #fff9,0 3px #141416,0 8px 12px #0005
 }
 [data-sk-signal] .sk-radar-led span{
 display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
 font:600 clamp(10px,4cqw,13px)/1.6 system-ui,sans-serif;letter-spacing:-.04em
 }
 [data-sk-signal] .sk-radar-led b{
 display:block;padding:6px 0 5px;background:var(--dark);color:var(--neon);text-shadow:0 0 4px var(--line);
 font:600 min(8cqw,22px)/1 ui-monospace,monospace;box-shadow:inset 0 2px 3px #000,0 1px #fff4;border-radius:4px
 }
 [data-sk-signal] .sk-radar-led i{display:block;height:11px;margin-top:7px;background:repeating-linear-gradient(90deg,#151617 0 2px,#fff0 2px 5px);filter:drop-shadow(1px 0 0 #fff4)}
 @media(prefers-reduced-motion:reduce){[data-sk-signal] .sk-radar-sweep{transition:none}}
 `}</style>
      <div data-sk-signal={finish}>
        <div
          className="sk-radar-rim"
          {...slider}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) {
              drag.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              sweep(e);
            }
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.pointerId === drag.current)
              sweep(e);
          }}
          onLostPointerCapture={(e) => {
            if (drag.current === e.pointerId) drag.current = null;
          }}
        >
          <div className="sk-radar-screen" aria-hidden="true">
            <div
              className="sk-radar-sweep"
              style={
                {
                  "--bearing": (360 * focus) / count + "deg",
                } as React.CSSProperties
              }
            />
            <svg viewBox="-114 -114 228 228" fill="none" stroke="currentColor">
              {[25, 50, 75, 100].map((r) => (
                <circle key={r} r={r} opacity=".68" />
              ))}
              {data.map((_, i) => {
                const [x, y] = radarPoint(i, count, 106);
                return (
                  <path
                    key={i}
                    d={"M0 0L" + x + " " + y}
                    stroke={i === focus ? "var(--neon)" : "currentColor"}
                  />
                );
              })}
              <polygon
                points={points.map((p) => p.join(",")).join(" ")}
                stroke="var(--neon)"
                fill="var(--neon)"
                fillOpacity=".25"
                strokeWidth="2.5"
              />
              {points.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="4.5"
                  fill="var(--neon)"
                  stroke="none"
                />
              ))}
              <circle
                cx={spot[0]}
                cy={spot[1]}
                r="10"
                stroke="var(--light)"
                strokeWidth="3"
              />
            </svg>
          </div>
        </div>
        <div className="sk-radar-led" aria-hidden="true">
          <b>{+data[focus].toFixed(1)}</b>
          <span>{names[focus]}</span>
          <i />
        </div>
      </div>
    </>
  );
}
