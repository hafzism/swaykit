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

export type BoardingPassProps = FolioProps<number> & {
  origin?: string;
  destination?: string;
  gate?: string;
  boarding?: string;
};
export default function BoardingPass(props: BoardingPassProps) {
  const {
    label = "Coastal Air",
    finish = "cobalt",
    disabled,
    origin = "LHR",
    destination = "HND",
    gate = "B8",
    boarding = "18:40",
  } = props;
  const [entry, update, field] = useFolio(props, 0);
  const n = clampTo(entry, 1, 0);

  return (
    <Folio
      kind="boarding-pass"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & {
          perspective: 750px;
        }
        & .ticket {
          padding: 0;
          text-align: left;
          display: block;
          width: 100%;
          background: #fffefa;
          box-shadow: var(--lift);
          border-radius: 15px;
          transition: transform 0.5s;
          transform-style: preserve-3d;
        }
        & .ticket[aria-pressed="true"] {
          transform: rotateY(180deg);
        }
        & .side {
          width: 100%;
          display: block;
          backface-visibility: hidden;
          border-radius: inherit;
          overflow: hidden;
        }
        & .back {
          position: absolute;
          inset: 0;
          background: var(--paint);
          color: white;
          transform: rotateY(180deg);
          padding: 17px;
        }
        & .top {
          background: var(--paint);
          padding: 12px 16px;
          color: white;
        }
        & .route {
          font-size: clamp(22px, 11cqw, 35px);
          padding: 20px 16px;
          letter-spacing: -0.065em;
          font-weight: 750;
        }
        & .route i {
          border-top: 1px dashed;
          flex: 1;
          text-align: center;
          line-height: 0;
          font-style: normal;
          font-size: 23px;
          color: var(--fl);
        }
        & .gate {
          padding: 14px;
          border-top: 1px dashed #999;
          background:
            radial-gradient(circle at left top, #a7a8a3 6px, transparent 7px),
            radial-gradient(circle at right top, #a7a8a3 6px, transparent 7px);
        }
        & .stripes {
          display: block;
          min-height: 32px;
          flex: 1;
          background: repeating-linear-gradient(
            90deg,
            #151522 0 2px,
            transparent 2px 6px,
            #151522 6px 7px,
            transparent 7px 9px,
            #151522 9px 13px,
            transparent 13px 15px
          );
        }
        & .back strong {
          display: block;
          font-size: clamp(24px, 12cqw, 36px);
          margin-block: 19px;
        }
      `}
    >
      {field}
      <button
        type="button"
        className="ticket"
        aria-label={label + " · Flip pass"}
        aria-pressed={!!n}
        onClick={() => update(1 - n)}
      >
        <span aria-hidden={!!n} className="side">
          <span className="top f-row f-mono">
            <span className="f-cut">{label}</span>↻
          </span>
          <span className="route f-row">
            <span className="f-cut">{origin}</span>
            <i>✈</i>
            <span className="f-cut">{destination}</span>
          </span>
          <span className="f-row gate f-mono">
            <span className="stripes" />
            <span className="f-cut">Gate {gate}</span>
          </span>
        </span>
        <span className="side back" aria-hidden={!n}>
          <span className="f-mono">Boarding · {gate}</span>
          <strong className="f-cut">{boarding}</strong>
          <span className="f-mono">
            {origin} → {destination}
          </span>
        </span>
      </button>
    </Folio>
  );
}
