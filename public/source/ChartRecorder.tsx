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

export type ChartRecorderProps = ChartSeries & {
  finish?: "vermilion" | "indigo" | "forest";
};
export default function ChartRecorder({
  label = "Pressure",
  labels = "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec",
  values = "18, 35, 23, 48, 61, 43, 55, 87, 59, 68, 42, 55",
  finish = "vermilion",
  onPointChange,
}: ChartRecorderProps) {
  const data = readings(values, 32);
  const names = axisNames(labels, data.length);
  const { focus, inspect, slider } = useChartCursor(
    label,
    names,
    data,
    onPointChange,
    data.length - 1,
  );
  const [play, setPlay] = React.useState(false);
  const id = React.useId();
  const drag = React.useRef<number | null>(null);
  const callback = React.useRef(inspect);
  React.useEffect(() => {
    callback.current = inspect;
  });
  React.useEffect(() => {
    if (!play) return;
    if (focus >= data.length - 1) {
      setPlay(false);
      return;
    }
    const timer = setTimeout(
      () => callback.current(focus + 1),
      Math.max(120, Math.min(380, 2400 / data.length)),
    );
    return () => clearTimeout(timer);
  }, [play, focus, data.length]);
  const high = Math.max(...data),
    low = Math.min(...data);
  const scale = Math.max(Math.abs(high), Math.abs(low)) || 1;
  const marks = data.map((n, i) => ({
    x: data.length === 1 ? 50 : 6 + (i / (data.length - 1)) * 88,
    y:
      high === low
        ? 50
        : 84 - ((n / scale - low / scale) / (high / scale - low / scale)) * 64,
  }));
  const marker = marks[focus];
  const trace = marks.map((q) => q.x + "," + q.y).join(" ");
  function scrub(e: React.PointerEvent) {
    if (e.pointerId !== drag.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    inspect(
      (((e.clientX - bounds.left) / bounds.width - 0.06) / 0.88) *
        (data.length - 1),
    );
  }
  return (
    <>
      <style>{`
 [data-sk-recorder]{
 --pen:#db371b;
 display:block;box-sizing:border-box;max-width:100%;width:323px;min-width:0;position:relative;container-type:inline-size;
 padding:8px 10px 9px;border-radius:12px;border:1px solid #665648;
 background:linear-gradient(#ded6be,#a69989 63%,#827871 67%,#4b4745 69%,#3a3531);
 color:#fbf4db;box-shadow:inset 0 1px white,inset 0 0 2px #fff7,0 4px #282320,0 6px 4px #160e0a70,0 15px 24px -8px #2217136e;
 font:600 13px/1.25 system-ui,sans-serif;direction:ltr;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-recorder=indigo]{--pen:#2853a3}
 [data-sk-recorder=forest]{--pen:#197e54}
 [data-sk-recorder] *{box-sizing:border-box}
 [data-sk-recorder] .sk-plot{
 display:block;position:relative;border-radius:5px;isolation:isolate;overflow:hidden;height:137px;
 background:linear-gradient(90deg,#3528166b,#fff0 10% 90%,#48321c55),#fff9e6;
 border:2px solid #433c31;box-shadow:inset 0 5px 9px #48380d54,0 1px 1px #fff8;
 cursor:ew-resize;touch-action:pan-y pinch-zoom
 }
 [data-sk-recorder] .sk-plot::before{
 content:"";position:absolute;inset:0;z-index:-1;
 background:linear-gradient(90deg,#748aa01e 1px,#fff0 1px) 0 0/7px 7px,linear-gradient(#748aa01e 1px,#fff0 1px) 0 0/7px 7px,
 linear-gradient(90deg,#7c90a739 1px,#fff0 1px) 0 0/35px 35px,linear-gradient(#7c90a739 1px,#fff0 1px) 0 0/35px 35px
 }
 [data-sk-recorder] .sk-plot::after{
 content:"";position:absolute;inset:2px 0 auto;height:9px;
 background:linear-gradient(#a19d97,#fff 13%,#7f7d7b 63%,#413f3e 82%,#e4e2da);
 box-shadow:0 2px 4px #0004;z-index:1
 }
 [data-sk-recorder] .sk-plot svg{position:absolute;inset:0;width:100%;height:100%}
 [data-sk-recorder] .sk-pen{
 position:absolute;top:0;left:var(--x);margin-left:-5px;width:10px;height:var(--y);
 background:linear-gradient(90deg,#5b524e,#fff 29%,#96918a 68%,#3c3631);
 border-radius:0 0 4px 4px;box-shadow:3px 2px 4px #37251270
 }
 [data-sk-recorder] .sk-pen:before{content:"";position:absolute;bottom:0;left:-2px;width:14px;height:18px;
 background:linear-gradient(90deg,#443934 0,#d8d1c1 27%,#3b3634 76%,#bdb7ab);border-top:4px solid var(--pen);
 clip-path:polygon(0 0,100% 0,100% 50%,60% 100%,40% 100%,0 50%)}
 [data-sk-recorder] .sk-pen:after{
 content:"";position:absolute;bottom:-3px;left:2px;width:6px;height:6px;border-radius:50%;background:var(--pen);box-shadow:0 0 1px 1px #fff
 }
 [data-sk-recorder] .sk-plot-panel{
 display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;padding-inline:4px
 }
 [data-sk-recorder] .sk-plot-panel div{display:grid;min-width:0;gap:3px}
 [data-sk-recorder] .sk-plot-panel b,[data-sk-recorder] .sk-plot-panel span{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
 [data-sk-recorder] .sk-plot-panel b{font:600 11px/1 ui-monospace,monospace;color:#e6d7c0;letter-spacing:.07em;text-transform:uppercase}
 [data-sk-recorder] .sk-plot-panel span{font:650 16px/1.25 system-ui,sans-serif}
 [data-sk-recorder] button{
 flex:none;display:grid;place-items:center;appearance:none;position:relative;margin:0;padding:0;width:55px;height:44px;border:1px solid #1d1812;
 box-shadow:inset 0 2px 1px #fff8,0 2px #a69a83,0 4px 2px #0009;cursor:pointer;touch-action:manipulation;color:#30291e;
 background:linear-gradient(#fff7e0,#c9bba9);border-radius:6px
 }
 [data-sk-recorder] button:active{transform:translateY(2px);box-shadow:0 2px #171311}
 [data-sk-recorder] button:focus-visible,[data-sk-recorder] .sk-plot:focus-visible{outline:3px solid #3999f4;outline-offset:3px}
 @media(prefers-reduced-motion:no-preference){
 [data-sk-recorder] [data-play] .sk-pen{transition:height .12s linear,left .12s linear}
 [data-sk-recorder] button{transition:transform .12s}
 }
 `}</style>
      <div data-sk-recorder={finish}>
        <div
          className="sk-plot"
          {...slider}
          data-play={play || undefined}
          onKeyDown={(e) => {
            slider.onKeyDown(e);
            if (e.defaultPrevented) setPlay(false);
          }}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) {
              setPlay(false);
              drag.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              scrub(e);
            }
          }}
          onPointerMove={scrub}
          onLostPointerCapture={(e) => {
            if (drag.current === e.pointerId) drag.current = null;
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <clipPath id={id}>
              <rect width={marker.x} height="100" />
            </clipPath>
            <polyline
              points={trace}
              fill="none"
              stroke="#42331460"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={trace}
              fill="none"
              stroke="var(--pen)"
              clipPath={"url(#" + id + ")"}
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className="sk-pen"
            style={
              {
                "--x": marker.x + "%",
                "--y": marker.y + "%",
              } as React.CSSProperties
            }
          />
        </div>
        <div className="sk-plot-panel">
          <div>
            <b>{label}</b>
            <span>
              {names[focus]} · {data[focus]}
            </span>
          </div>
          <button
            type="button"
            aria-label={play ? "Stop playback" : "Replay readings"}
            onClick={() => {
              if (!play) inspect(0);
              setPlay(!play);
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="currentColor"
            >
              <path
                d={play ? "M5 5h14v14H5z" : "M11.5 5v14L2 12z M22 5v14l-9-7z"}
              />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
