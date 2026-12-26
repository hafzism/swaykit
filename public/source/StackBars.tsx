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

// React manages the displayed value. Follow a native form reset only after it
// has passed through any form-level preventDefault handler.
export function useFieldReset(
  ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  reset: () => void,
) {
  React.useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    function restore(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && ref.current?.form === form) reset();
      });
    }
    form.addEventListener("reset", restore);
    return () => form.removeEventListener("reset", restore);
  });
}

export type KitProps<V> = {
  label?: string;
  name?: string;
  disabled?: boolean;
  finish?: "porcelain" | "graphite" | "ocean" | "fern" | "cherry" | "honey";
  defaultValue?: V;
  value?: V;
  onValueChange?: (value: V) => void;
};
export const bound = (v: number, min: number, max: number) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
export const sequence = (length: number) => Array.from({ length }, (_, i) => i);
export function useEntry<T>(props: KitProps<T>, initial: T) {
  const [local, set] = React.useState(props.defaultValue ?? initial);
  const ref = React.useRef<HTMLInputElement>(null);
  useFieldReset(ref, () => set(props.defaultValue ?? initial));
  const value = props.value ?? local;
  const update = (next: T) => {
    if (props.disabled) return;
    if (props.value === undefined) set(next);
    props.onValueChange?.(next);
  };
  return [
    value,
    update,
    <input
      type="hidden"
      disabled={props.disabled}
      ref={ref}
      name={props.name}
      value={
        typeof value === "string" || typeof value === "number"
          ? value
          : JSON.stringify(value)
      }
    />,
  ] as const;
}

export function KitPanel({
  children,
  title,
  finish = "porcelain",
  disabled,
  accent,
  variant,
}: {
  children: React.ReactNode;
  title: string;
  finish?: KitProps<never>["finish"];
  disabled?: boolean;
  accent: string;
  variant: string;
}) {
  return (
    <fieldset
      data-sk-kit={variant}
      data-tone={finish}
      disabled={disabled}
      aria-label={title}
      style={{ "--kit-light": accent } as React.CSSProperties}
    >
      <style>{`
 [data-sk-kit]{--k-face:#e6e2d9;--k-text:#22252b;--k-soft:#211b172f;--k-dark:#47423b;--k-glow:#fff8;
 font:600 13px/1.28 system-ui,sans-serif;min-inline-size:0;min-width:0;margin:0;width:304px;max-width:100%;
 border:1px solid #27252662;border-radius:18px;padding:12px;
 color:var(--k-text);background:linear-gradient(155deg,#ffffff38,#ffffff02 37%,#08080815),var(--k-face);
 box-shadow:0 2px 1px #fff8 inset,0 -1.5px 1px #0005 inset,0 3px 0 var(--k-dark),0 8px 9px -4px #1d15167a,0 16px 22px -10px #15141954;
 position:relative;isolation:isolate;container-type:inline-size;touch-action:manipulation;color-scheme:light}
 [data-sk-kit][data-tone=graphite]{--k-face:#2b2f37;--k-text:#fcfbef;--k-dark:#11141b;--k-soft:#0006;--k-glow:#fff2}
 [data-sk-kit][data-tone=ocean]{--k-face:#1b489e;--k-text:#fff;--k-dark:#091c4b;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=cherry]{--k-face:#b53e29;--k-text:#fff5ed;--k-dark:#5e1e16;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=fern]{--k-face:#16645c;--k-text:#fbf7e6;--k-dark:#0a322b;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=honey]{--k-face:#f0b638;--k-text:#342317;--k-dark:#744821;--k-soft:#2111013a;--k-glow:#fff6}
 [data-sk-kit],[data-sk-kit] *{box-sizing:border-box}
 [data-sk-kit]:disabled{opacity:.65}
 [data-sk-kit] :is(button,select,input){margin:0;min-width:0;max-width:100%;font:inherit;transition:transform .12s ease-out,box-shadow .12s;letter-spacing:normal}
 [data-sk-kit] :is(input,select){color:#171712;background:#fffcf4;border:0;box-shadow:0 1px 1px #fff8,0 1px 4px #251e1459 inset;border-radius:7px;min-height:44px;padding:4px 8px;font-size:16px;width:100%}
 [data-sk-kit] input[type=range]{padding:0;box-shadow:none;accent-color:var(--kit-light);background:none;cursor:pointer;touch-action:pan-y}
 [data-sk-kit] button{display:grid;place-items:center;min-height:44px;overflow-wrap:anywhere;
 border-radius:8px;border:1px solid #0004;padding:4px 6px;color:#211f1d;background:linear-gradient(#fffe,#fff0 49%,#0001),#eeeae3;
 box-shadow:0 1px #fff inset,0 2px 0 #8c8985,0 4px 3px #1115;
 font-size:12px;cursor:pointer;line-height:1.15;touch-action:manipulation}
 [data-sk-kit] button:is(:enabled:active,[aria-pressed=true]){transform:translateY(2px);box-shadow:inset 0 2px 4px #0007,0 1px 0 var(--k-glow);background:#242427;color:var(--kit-light)}
 [data-sk-kit] button:disabled{opacity:.55;cursor:default}
 [data-sk-kit] :is(.kt-row,.kt-top){display:flex;gap:6px;align-items:center;min-width:0}
 [data-sk-kit] .kt-row>*{flex:1;min-width:0}
 [data-sk-kit] .kt-top{font:700 11px/16px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;margin:0 2px 10px;overflow-wrap:anywhere}
 [data-sk-kit] .kt-top:after{content:"";height:7px;flex:1;min-width:12px;margin-left:5px;border-radius:2px;background:repeating-linear-gradient(90deg,#1613106e 0 2px,#fff2 2px 4px,transparent 4px 6px)}
 [data-sk-kit] .kt-screen{font:600 15px/1.3 ui-monospace,monospace;padding:10px;text-align:center;border-radius:8px;color:var(--kit-light);background:linear-gradient(165deg,#ffffff20,#0000 49%),#16181c;
 box-shadow:0 1px 0 #fff6,inset 0 2px 5px #000c;border:1px solid #0008;display:block;overflow-wrap:anywhere}
 [data-sk-kit] :focus-visible{outline:2px solid #176eeb;outline-offset:2px;box-shadow:0 0 0 5px #fff}
 @media(prefers-reduced-motion:reduce){[data-sk-kit] *{transition:none!important}}
 `}</style>
      <div className="kt-top">{title}</div>
      {children}
    </fieldset>
  );
}

export type KitGraphProps = ChartSeries & Pick<KitProps<never>, "finish">;
export type PairGraphProps = KitGraphProps & {
  comparison?: string | readonly number[];
  onPairChange?: (
    index: number,
    left: number,
    right: number,
    label: string,
  ) => void;
};
export const samples = (
  values: string | readonly number[],
  max: number,
  min = 1,
) => readings(values, max, min).map((v) => bound(v, -1e9, 1e9));
export function graphNumber(n: number) {
  return Math.abs(n) > 99999 ? n.toExponential(2) : String(+n.toFixed(2));
}
type Cursor = ReturnType<typeof useChartCursor>;
export function GraphDisplay({
  cursor,
  variant,
  title,
  finish,
  light,
  children,
  locate,
  description,
}: {
  cursor: Cursor;
  variant: string;
  title: string;
  finish: KitGraphProps["finish"];
  light: string;
  children: React.ReactNode;
  locate: (x: number, y: number) => number;
  description: string;
}) {
  function move(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = bound(((e.clientX - box.left) * 300) / box.width, 0, 300),
      y = bound(((e.clientY - box.top) * 130) / box.height, 0, 130);
    cursor.inspect(locate(x, y));
  }
  const previous = () => cursor.inspect(cursor.focus - 1);
  const next = () => cursor.inspect(cursor.focus + 1);
  return (
    <KitPanel title={title} variant={variant} finish={finish} accent={light}>
      <div
        className="kt-screen"
        style={{
          padding: 5,
          overflow: "hidden",
          background: "radial-gradient(circle at 45% 5%,#282e37,#12151d)",
        }}
      >
        <svg
          viewBox="0 0 300 130"
          style={{
            display: "block",
            width: "100%",
            cursor: "crosshair",
            touchAction: "none",
            font: "bold 10px ui-monospace,monospace",
            color: light,
          }}
          {...cursor.slider}
          aria-valuetext={description}
          onPointerDown={(e) => {
            if (e.button || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => {
            if (
              e.currentTarget.hasPointerCapture(e.pointerId) ||
              e.pointerType === "mouse"
            )
              move(e);
          }}
        >
          {sequence(6).map((i) => (
            <path
              key={i}
              d={"M0 " + (i * 24 + 5) + "h300"}
              stroke="#fff1"
              strokeDasharray="2 3"
            />
          ))}
          {children}
        </svg>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          gap: 4,
          alignItems: "center",
          marginTop: 8,
        }}
      >
        <button
          type="button"
          aria-label="Previous reading"
          onClick={previous}
          disabled={cursor.focus === 0}
        >
          ◀
        </button>
        <output
          style={{
            font: "bold clamp(10px,4.6cqw,13px)/1.25 ui-monospace,monospace",
            textAlign: "center",
            overflowWrap: "anywhere",
          }}
        >
          {description}
        </output>
        <button
          type="button"
          aria-label="Next reading"
          onClick={next}
          disabled={cursor.focus === cursor.slider["aria-valuemax"] - 1}
        >
          ▶
        </button>
      </div>
    </KitPanel>
  );
}

export type StackBarsProps = PairGraphProps;
export default function StackBars({
  label = "Channels",
  finish = "porcelain",
  values = "15,34,22,37,40,24,29",
  comparison = "32,18,14,35,50,28,23",
  labels = "M,T,W,T,F,S,S",
  onPointChange,
  onPairChange,
}: StackBarsProps) {
  const data = samples(values, 12, 2).map((v) => Math.max(0, v));
  const names = axisNames(labels, data.length);
  const secondary = samples(comparison, data.length, data.length).map((v) =>
    Math.max(0, v),
  );
  const cursor = useChartCursor(
    label,
    names,
    data,
    (i, v, name) => {
      onPointChange?.(i, v, name);
      onPairChange?.(i, v, secondary[i], name);
    },
    3,
  );
  const f = cursor.focus;

  const h = (i: number) => Math.max(0, data[i]) + Math.max(0, secondary[i]);
  const max = Math.max(...sequence(data.length).map(h), 1);
  const w = 290 / data.length;

  return (
    <GraphDisplay
      variant="stack-bars"
      light="#5adadc"
      cursor={cursor}
      finish={finish}
      title={label}
      locate={(x, y) => Math.floor((x - 5) / w)}
      description={
        names[f] +
        " · " +
        graphNumber(data[f]) +
        " + " +
        graphNumber(secondary[f]) +
        " = " +
        graphNumber(h(f))
      }
    >
      {data.map((v, i) => {
        const a = (Math.max(0, v) * 94) / max,
          b = (Math.max(0, secondary[i]) * 94) / max;
        return (
          <g
            key={i}
            transform={"translate(" + (5 + w * i) + ",0)"}
            opacity={i === f ? 1 : 0.76}
          >
            <rect
              x={1}
              width={w - 2}
              height={129}
              rx={5}
              fill={i === f ? "#fff2" : "transparent"}
            />
            <rect
              x={3}
              y={106 - a}
              rx={2}
              width={w - 6}
              height={a}
              fill="#43cccb"
            />
            <rect
              x={3}
              y={105 - a - b}
              rx={2}
              width={w - 6}
              height={b}
              fill="#ffb352"
            />
            <path
              d={"M4 " + (105 - a - b) + "h" + (w - 8)}
              stroke="#fff7"
              strokeWidth={1.8}
            />
            <text x={w / 2} y={122} fill="#fff" textAnchor="middle">
              {names[i].slice(0, w > 26 ? 3 : 1)}
            </text>
          </g>
        );
      })}
    </GraphDisplay>
  );
}
