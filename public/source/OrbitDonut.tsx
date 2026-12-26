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

const finishes = {
  solar: [
    "#ff663e",
    "#ffc944",
    "#66d5b4",
    "#3c82df",
    "#a984f0",
    "#e95085",
    "#8faa4a",
    "#c57b31",
    "#194381",
    "#e2dd87",
    "#52a1b1",
    "#bf668d",
  ],
  ocean: [
    "#1ba0ac",
    "#93e3c4",
    "#2a62b7",
    "#e0e7e7",
    "#69c8ec",
    "#6075ef",
    "#87afad",
    "#477c7f",
    "#293e93",
    "#6a6ab6",
    "#76abae",
    "#dbf4ff",
  ],
  pearl: [
    "#f5f1e5",
    "#c3ced3",
    "#969aa8",
    "#353b4f",
    "#deb684",
    "#913835",
    "#a85522",
    "#deb69a",
    "#979380",
    "#646056",
    "#cdc8be",
    "#f0e9e3",
  ],
};
export type OrbitDonutProps = ChartSeries & { finish?: keyof typeof finishes };

function polar(deg: number, r: number) {
  const radians = (Math.PI * deg) / 180;
  return [
    Number((Math.sin(radians) * r).toFixed(4)),
    Number((-Math.cos(radians) * r).toFixed(4)),
  ];
}
function sector(a: number, b: number, r = 96) {
  const gap = Math.min(0.75, (b - a) / 12);
  const start = a + gap,
    end = b - gap;
  const large = end - start > 180 ? 1 : 0;
  return (
    "M" +
    polar(start, r) +
    " A" +
    r +
    " " +
    r +
    " 0 " +
    large +
    " 1 " +
    polar(end, r) +
    " L" +
    polar(end, 52) +
    " A52 52 0 " +
    large +
    " 0 " +
    polar(start, 52) +
    " Z"
  );
}
export default function OrbitDonut({
  label = "Time",
  labels = "Design, Code, Test, Rest",
  values = "45, 24, 19, 12",
  finish = "solar",
  onPointChange,
}: OrbitDonutProps) {
  const id = React.useId();
  const data = readings(values, 12).map((n) => Math.max(0, n));
  const names = axisNames(labels, data.length);
  const { slider, focus, inspect } = useChartCursor(
    label,
    names,
    data,
    onPointChange,
  );
  const scale = Math.max(...data) || 1;
  const total = data.reduce((sum, n) => sum + n / scale, 0);
  let sum = 0;
  const slices = data.map((n, i) => {
    const pct = total ? n / scale / total : 0;
    const start = sum;
    sum += pct * 360;
    return {
      start,
      end: sum,
      centre: (start + sum) / 2,
      pct,
      color: finishes[finish][i],
    };
  });
  const active = slices[focus];
  const gesture = React.useRef<{
    id: number;
    start: number;
    last: number;
    spin: number;
  } | null>(null);
  const [turn, setTurn] = React.useState(0);
  const [offset, setOffset] = React.useState<number | null>(null);
  const rotation = offset ?? turn - active.centre;
  function choose(i: number, angle = rotation) {
    if (!slices[i]) return;
    setTurn(360 * Math.round((angle + slices[i].centre) / 360));
    inspect(i);
  }
  function bearing(e: React.PointerEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    return (Math.atan2(x, -y) * 180) / Math.PI;
  }
  function unwind(e: React.PointerEvent) {
    const d = gesture.current;
    if (!d || d.id !== e.pointerId) return;
    gesture.current = null;
    setOffset(null);
    if (e.type !== "pointerup") return;
    const angle = d.start + d.spin;
    const ray =
      (((Math.abs(d.spin) > 6 ? -angle : bearing(e) - d.start) % 360) + 360) %
      360;
    choose(
      slices.findIndex((s) => ray >= s.start && ray < s.end),
      angle,
    );
  }
  return (
    <>
      <style>{`
 [data-sk-orbit-donut]{box-sizing:border-box;position:relative;display:block;width:244px;max-width:100%;min-width:0;height:auto;
 aspect-ratio:244/217;isolation:isolate;container-type:inline-size;user-select:none;-webkit-user-select:none;direction:ltr;
 font:600 12px/1.2 system-ui,sans-serif;color:#211d19;-webkit-tap-highlight-color:transparent}
 [data-sk-orbit-donut] .sk-od-wheel{position:absolute;inset:0 0 5%;cursor:grab;touch-action:pinch-zoom;border-radius:50%}
 [data-sk-orbit-donut] .sk-od-wheel:active{cursor:grabbing}
 [data-sk-orbit-donut] .sk-od-wheel:before{
 content:"";position:absolute;inset:19% 11% 0;border-radius:50%;
 background:#2c201775;box-shadow:0 7px 15px #4226184d;filter:blur(5px);z-index:-1
 }
 [data-sk-orbit-donut] .sk-od-wheel svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
 [data-sk-orbit-donut] .sk-od-turn{transform:rotate(var(--spin));transition:transform .58s cubic-bezier(.16,.82,.2,1.09)}
 [data-sk-orbit-donut] [data-held] .sk-od-turn{transition:none}
 [data-sk-orbit-donut] .sk-od-wheel:after{
 content:"";position:absolute;top:2%;left:calc(50% - 6px);border:6px solid transparent;border-top-color:#211d19
 }
 [data-sk-orbit-donut] button{
 position:absolute;display:flex;align-items:center;justify-content:center;flex-direction:column;left:30.3%;top:29%;
 width:39.4%;height:37.5%;box-sizing:border-box;appearance:none;padding:0;margin:0;touch-action:manipulation;cursor:pointer;
 border-radius:50%;border:1px solid #55514e;background:linear-gradient(#fdfcf9,#e5e2db);color:inherit;font:inherit;
 box-shadow:inset 0 1px 1px white,0 4px 0 #9e9c93,0 6px 1px #55534e,0 8px 2px #15110e77;
 transition:transform .16s
 }
 [data-sk-orbit-donut] button:active{transform:translateY(3px)}
 [data-sk-orbit-donut] button:focus-visible,[data-sk-orbit-donut] .sk-od-wheel:focus-visible{outline:3px solid #196ce5;outline-offset:4px}
 [data-sk-orbit-donut] button strong{font:750 clamp(14px,10cqw,25px)/1 system-ui,sans-serif;letter-spacing:-.06em}
 [data-sk-orbit-donut] button span{display:block;max-width:78%;font:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 [data-sk-orbit-donut] button i{width:20%;height:3px;margin-top:5px;box-shadow:inset 0 1px 1px #0004;border-radius:2px}
 @media(prefers-reduced-motion:reduce){[data-sk-orbit-donut] .sk-od-turn,[data-sk-orbit-donut] button{transition:none}}
 `}</style>
      <div data-sk-orbit-donut="">
        <div
          className="sk-od-wheel"
          {...slider}
          data-held={offset !== null || undefined}
          style={{ "--spin": rotation + "deg" } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            gesture.current = {
              id: e.pointerId,
              start: rotation,
              last: bearing(e),
              spin: 0,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
            setOffset(rotation);
          }}
          onPointerMove={(e) => {
            const d = gesture.current;
            if (!d || d.id !== e.pointerId) return;
            const angle = bearing(e);
            d.spin += ((angle - d.last + 540) % 360) - 180;
            d.last = angle;
            setOffset(d.start + d.spin);
          }}
          onPointerUp={unwind}
          onPointerCancel={unwind}
          onLostPointerCapture={unwind}
        >
          <svg
            viewBox="-114 -96 228 192"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <defs>
              <radialGradient
                id={id + "-edge"}
                gradientUnits="userSpaceOnUse"
                cx="0"
                cy="0"
                r="105"
              >
                <stop offset=".45" stopColor="black" stopOpacity=".18" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".65" />
                <stop offset=".55" stopColor="#fff" stopOpacity="0" />
                <stop offset=".88" stopColor="white" stopOpacity=".08" />
                <stop offset=".93" stopColor="white" stopOpacity=".42" />
                <stop offset="1" stopColor="#000" stopOpacity=".08" />
              </radialGradient>
            </defs>
            <ellipse cy="15" rx="98" ry="82" fill="#292723" />
            <ellipse
              cy="9"
              rx="99"
              ry="84"
              fill="#3d3935"
              stroke="#d3cabc"
              strokeWidth="2"
            />
            {Array.from({ length: 10 }, (_, i) => (
              <g
                key={i}
                transform={"translate(0 " + (13 - 2 * i) + ") scale(1 .84)"}
              >
                <g className="sk-od-turn">
                  {slices.map((s, k) =>
                    s.pct > 0 ? (
                      <path
                        key={k}
                        d={sector(s.start, s.end, k === focus ? 104 : 96)}
                        fill={s.color}
                        stroke={i === 9 ? "#fff8" : s.color}
                        strokeWidth={i === 9 ? 1 : 3}
                      />
                    ) : null,
                  )}
                  {i === 0 || i === 8 ? (
                    <circle
                      r="75"
                      fill="none"
                      stroke="#241009"
                      strokeWidth="44"
                      opacity=".16"
                    />
                  ) : null}
                  {i === 9 &&
                    slices.map((s, k) =>
                      s.pct > 0 ? (
                        <path
                          key={k}
                          d={sector(s.start, s.end, k === focus ? 104 : 96)}
                          fill={"url(#" + id + "-edge)"}
                        />
                      ) : null,
                    )}
                </g>
              </g>
            ))}
          </svg>
        </div>
        <button
          type="button"
          aria-label={
            names[focus] +
            ", " +
            Math.round(active.pct * 100) +
            "%. Next segment"
          }
          onClick={() => choose((focus + 1) % data.length)}
        >
          <strong>{Math.round(active.pct * 100)}%</strong>
          <span>{names[focus]}</span>
          <i style={{ background: active.color }} />
        </button>
      </div>
    </>
  );
}
