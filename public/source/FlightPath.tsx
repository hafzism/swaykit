"use client";
import * as React from "react";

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

const dyes = {
  cobalt: ["#3255d4", "#182d84", "#dee6ff"],
  poppy: ["#e04b25", "#9b2711", "#ffe6d5"],
  pine: ["#087563", "#06483f", "#c7f3db"],
  plum: ["#884376", "#492349", "#ffdbec"],
  ink: ["#32384a", "#141825", "#e7e9fa"],
  marine: ["#077da8", "#004f75", "#ceeffa"],
};
export type FolioProps<T> = {
  label?: string;
  finish?: keyof typeof dyes;
  disabled?: boolean;
  name?: string;
  value?: T;
  defaultValue?: T;
  onValueChange?: (next: T) => void;
};
export const ticks = (count: number) =>
  Array.from({ length: count }, (_, i) => i);
export const clampTo = (n: number, max: number, min = 0) =>
  Math.round(Math.max(min, Math.min(max, Number.isFinite(n) ? n : min)));
export function useFolio<T>(props: FolioProps<T>, initial: T) {
  const {
    defaultValue = initial,
    value,
    name,
    disabled,
    onValueChange,
  } = props;
  const [local, change] = React.useState(defaultValue);
  const ref = React.useRef<HTMLInputElement>(null);
  useFieldReset(ref, () => change(defaultValue));
  const current = value ?? local;
  function update(next: T) {
    if (disabled) return;
    if (value === undefined) change(next);
    if (!Object.is(next, current)) onValueChange?.(next);
  }
  return [
    current,
    update,
    <input
      ref={ref}
      name={name}
      type="hidden"
      disabled={disabled}
      value={
        typeof current === "object" ? JSON.stringify(current) : String(current)
      }
    />,
  ] as const;
}
export function Folio({
  finish = "ink",
  title,
  disabled,
  kind,
  css,
  children,
}: {
  finish?: keyof typeof dyes;
  title: string;
  disabled?: boolean;
  kind: string;
  css: string;
  children: React.ReactNode;
}) {
  const [accent, deep, tint] = dyes[finish] ?? dyes.ink;
  return (
    <fieldset
      aria-label={title}
      data-folio={kind}
      disabled={disabled}
      style={
        { "--fl": accent, "--fd": deep, "--ft": tint } as React.CSSProperties
      }
    >
      <style>
        {`
 :where([data-folio]){display:block;box-sizing:border-box;position:relative;isolation:isolate;min-width:0;max-width:100%;width:300px;padding:0;margin:0;border:0;container-type:inline-size;letter-spacing:-.025em;color:#242329;text-align:left;font:550 14px/1.25 system-ui,sans-serif;direction:ltr;color-scheme:light;--mono-f:650 11px/1.3 ui-monospace,monospace;--lift:0 1px 0 #fff9 inset,0 0 0 1px #17181442,0 3px 0 #494642,0 5px 5px #21191050,0 15px 22px -7px #25191650;--card:linear-gradient(150deg,#fffffe,#e5e2d9);--paint:linear-gradient(155deg,var(--fl),var(--fd))}
 :where([data-folio]) *{box-sizing:border-box;min-width:0}
 :where([data-folio]) :is(button,input,select){margin:0;letter-spacing:inherit;font:inherit;color:inherit;accent-color:var(--fl);cursor:pointer}
 :where([data-folio]) button{position:relative;display:grid;place-items:center;min-height:42px;padding:4px 8px;border:0;background:none;touch-action:manipulation;border-radius:8px;line-height:1.15}
 :where([data-folio]) button:enabled:active{transform:translateY(2px)}
 :where([data-folio]) input[type=range]{display:block;height:40px;width:100%;padding:0}
 :where([data-folio]) :focus-visible{outline:2px solid #2175ff;outline-offset:2px}
 :where([data-folio]):disabled,:where([data-folio]) button:disabled{opacity:.55;cursor:default}
 :where([data-folio]) .f-row{display:flex;align-items:center;justify-content:space-between;gap:7px}
 :where([data-folio]) .f-mono{font:var(--mono-f);text-transform:uppercase;letter-spacing:.045em}
 :where([data-folio]) .f-cut{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 :where([data-folio]) .f-key{background:var(--card);box-shadow:inset 0 1px 0 #fff8,0 0 0 1px #18181d4d,0 3px 0 #353237,0 5px 7px #0004;color:#22232c;font-weight:650;min-width:42px;transition:transform .16s}
 :where([data-folio]) .f-key:is([aria-pressed=true],.f-hot){background:var(--paint);color:white}
 :where([data-folio]) .f-key[aria-pressed=true]{transform:translateY(2px);box-shadow:inset 0 2px 5px #0005,0 1px 1px #fff9}
 :where([data-folio]) .f-paper{padding:14px 16px;border-radius:14px;background:var(--card);box-shadow:var(--lift)}
 :where([data-folio]) .f-matte{padding:14px 16px;border-radius:16px;background:var(--paint);color:white;box-shadow:var(--lift)}
 :where([data-folio]) .f-pick{display:flex;gap:5px;padding-top:10px}
 :where([data-folio]) .f-pick button{flex:1;font-size:clamp(10px,4.4cqw,13px);padding:2px;overflow-wrap:anywhere}
 :where([data-folio]) .f-large{font-size:clamp(20px,10cqw,34px);letter-spacing:-.055em;font-weight:750;font-variant-numeric:tabular-nums}
 ` +
          css.split("&").join('[data-folio="' + kind + '"]') +
          `@media(prefers-reduced-motion:reduce){[data-folio] *,[data-folio] *:before,[data-folio] *:after{transition:none!important;animation:none!important}}`}
      </style>
      {children}
    </fieldset>
  );
}
export function FolioPick({
  items,
  selected,
  choose,
}: {
  items: string[];
  selected: number;
  choose: (index: number) => void;
}) {
  return (
    <div className="f-pick">
      {items.map((label, k) => (
        <button
          type="button"
          className="f-key"
          key={k}
          aria-pressed={selected === k}
          onClick={() => choose(k)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function FolioStep({
  value,
  min = 0,
  max,
  step = 1,
  change,
  children,
  label,
}: {
  value: number;
  min?: number;
  max: number;
  step?: number;
  change: (v: number) => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="f-row">
      <button
        type="button"
        className="f-key"
        aria-label={"Decrease " + label}
        disabled={value <= min}
        onClick={() => change(Math.max(min, value - step))}
      >
        −
      </button>
      <output>{children}</output>
      <button
        type="button"
        className="f-key"
        disabled={value >= max}
        aria-label={"Increase " + label}
        onClick={() => change(Math.min(max, value + step))}
      >
        +
      </button>
    </div>
  );
}
export function FolioRange({
  label,
  value,
  min = 0,
  max = 100,
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  change: (n: number) => void;
}) {
  return (
    <input
      aria-label={label}
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => change(e.currentTarget.valueAsNumber)}
    />
  );
}

export type FlightPathProps = FolioProps<number> & { distance?: number };
export default function FlightPath(props: FlightPathProps) {
  const {
    label = "Atlantic",
    finish = "marine",
    disabled,
    distance = 5600,
  } = props;
  const [entry, update, field] = useFolio(props, 38);
  const n = clampTo(entry, 100, 0);
  const t = n / 100;
  return (
    <Folio
      kind="flight-path"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .globe {
          background:
            radial-gradient(ellipse at 28% 7%, #fff2, transparent 68%),
            var(--paint);
          overflow: hidden;
          padding-bottom: 6px;
        }
        & svg {
          display: block;
          width: 100%;
          height: 111px;
        }
        & input {
          accent-color: #ffbf5a;
        }
      `}
    >
      {field}
      <div className="globe f-matte">
        <div className="f-row f-mono">
          <span className="f-cut">{label}</span>
          <output>{Math.round((n * distance) / 100)} km</output>
        </div>
        <svg viewBox="0 0 250 108" aria-hidden="true">
          <g fill="#aedac9" opacity=".5">
            <path d="M0 5L68 1 86 10 53 34 53 51 25 68 24 89 0 66ZM245 4L214 2 185 31 208 51 183 62 191 81 211 82 221 108H250ZM102 0L138 5 117 29 101 20Z" />
          </g>
          <g stroke="#fff3">
            {ticks(7).map((i) => (
              <path
                key={i}
                fill="none"
                d={"M0 " + i * 18 + "H250 M" + i * 42 + " 0v108"}
              />
            ))}
          </g>
          <path
            d="M23 80 Q125 -30 227 80"
            stroke="white"
            strokeWidth="2"
            strokeDasharray="5 3"
            fill="none"
          />
          <path
            d="M23 80 Q125 -30 227 80"
            stroke="#ffcc54"
            strokeWidth="4"
            fill="none"
            pathLength="100"
            strokeDasharray={n + " 101"}
          />
          <g fill="white">
            <circle cx="23" cy="80" r="5" />
            <circle cx="227" cy="80" r="5" />
            <path
              transform={
                "translate(" +
                (23 + 204 * t) +
                " " +
                (80 - 220 * t * (1 - t)) +
                ") rotate(" +
                (Math.atan((440 * t - 220) / 204) * 180) / Math.PI +
                ")"
              }
              d="M15 0Q12 -3 4 -3L-5 -15H-8L-5 -3H-11L-14 -7H-16L-15 0L-16 7H-14L-11 3H-5L-8 15H-5L4 3Q13 3 15 0"
            />
          </g>
        </svg>
        <div className="f-row">
          <FolioRange label={label} value={n} change={update} />
          <b>{n}%</b>
        </div>
      </div>
    </Folio>
  );
}
