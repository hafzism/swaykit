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

export type GaugeInputProps = {
  label?: string;
  name?: string;
  value?: number;
  defaultValue?: number;
  disabled?: boolean;
  onValueChange?: (value: number) => void;
};
export function useGauge(
  props: GaugeInputProps,
  lo: number,
  hi: number,
  initial: number,
  description: string,
) {
  const {
    label,
    name,
    disabled = false,
    value,
    defaultValue = initial,
    onValueChange,
  } = props;
  const [local, setLocal] = React.useState(defaultValue);
  const field = React.useRef<HTMLInputElement>(null);
  const drag = React.useRef<number | null>(null);
  useFieldReset(field, () => setLocal(defaultValue));
  function clamp(n: number) {
    return Number.isFinite(n)
      ? Math.max(lo, Math.min(hi, Math.round(n)))
      : initial;
  }
  const current = clamp(value ?? local);
  function update(n: number) {
    const next = clamp(n);
    if (disabled || next === current) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  function control(unit: string) {
    return (
      <input
        type="range"
        min={lo}
        max={hi}
        step={1}
        name={name}
        ref={field}
        aria-label={label?.trim() || description}
        aria-valuetext={current + unit}
        value={current}
        disabled={disabled}
        onChange={(e) => update(+e.currentTarget.value)}
      />
    );
  }
  function handlers(seek: (x: number, y: number) => number) {
    function move(event: React.PointerEvent) {
      if (event.pointerId === drag.current)
        update(seek(event.clientX, event.clientY));
    }
    return {
      onPointerDown(event: React.PointerEvent) {
        if (!event.isPrimary || event.button !== 0 || disabled) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = event.pointerId;
        field.current?.focus({ preventScroll: true });
        move(event);
      },
      onPointerMove: move,
      onLostPointerCapture(event: React.PointerEvent) {
        if (event.pointerId === drag.current) drag.current = null;
      },
    };
  }
  return { control, current, handlers, update, disabled };
}

export type TrailCompassProps = GaugeInputProps & {
  finish?: "brass" | "steel" | "black";
};

export default function TrailCompass({
  finish = "brass",
  ...props
}: TrailCompassProps) {
  const dial = React.useRef<HTMLDivElement>(null);
  const { current, control, handlers, disabled } = useGauge(
    props,
    0,
    359,
    42,
    "Bearing",
  );
  function heading(x: number, y: number) {
    const box = dial.current!.getBoundingClientRect();
    return (
      (Math.round(
        (Math.atan2(
          x - box.left - box.width / 2,
          box.top + box.height / 2 - y,
        ) *
          180) /
          Math.PI,
      ) +
        360) %
      360
    );
  }
  return (
    <>
      <style>{`
 [data-sk-bearing]{
 --gold:#edc47b;--shine:#ffedbe;--dark:#805124;--paper:#faf2d5;--ink:#37312b;--red:#c12e19;
 box-sizing:border-box;display:block;position:relative;width:216px;max-width:100%;min-width:0;aspect-ratio:1;container-type:inline-size;isolation:isolate;
 user-select:none;-webkit-user-select:none;touch-action:pinch-zoom;cursor:grab;direction:ltr;
 color:var(--ink);font:bold 13px/1 Georgia,serif;border-radius:50%;border:1px solid var(--dark);-webkit-tap-highlight-color:transparent;
 background:repeating-conic-gradient(#0001 0deg .85deg,#fff2 1deg 1.5deg),conic-gradient(from 40deg,var(--gold),var(--dark),var(--gold),var(--shine),var(--dark),var(--gold),var(--shine),var(--gold));
 box-shadow:inset 0 1px 1px white,inset 0 -1px 2px #2115099c,0 4px var(--dark),0 7px 4px #1e120970,0 16px 24px -6px #25160566
 }
 [data-sk-bearing=steel]{--gold:#b0b4ba;--shine:#f8f7f1;--dark:#535762;--paper:#fcfdf8;--ink:#202534;--red:#cf4d17}
 [data-sk-bearing=black]{--gold:#454849;--shine:#b8bfc1;--dark:#151719;--paper:#222b2f;--ink:#f7eee3;--red:#ff7e58}
 [data-sk-bearing][aria-disabled=true]{opacity:.6;cursor:default;touch-action:auto}
 [data-sk-bearing] *{box-sizing:border-box}
 [data-sk-bearing] input{position:absolute;width:100%;height:100%;inset:0;opacity:0;pointer-events:none;margin:0}
 [data-sk-bearing]:focus-within{outline:3px solid #1568fa;outline-offset:6px}
 [data-sk-bearing] .sk-br-glass{
 position:absolute;inset:4.5%;border-radius:50%;border:1px solid var(--dark);overflow:hidden;pointer-events:none;
 background:radial-gradient(var(--paper) 59%,#0000 60%),repeating-conic-gradient(var(--ink) 0deg .7deg,transparent .7deg 5deg),var(--paper);
 box-shadow:inset 1px 2px 7px #2918128c,0 1px 2px var(--shine),0 -1px var(--dark),0 0 0 3px var(--gold),0 0 0 4px var(--dark)
 }
 [data-sk-bearing] .sk-br-glass:after{
 content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(139deg,#fff2,#fff1 28%,#fff0 31% 67%,#ffffff19);
 box-shadow:inset 1px 2px 5px #0006
 }
 [data-sk-bearing] .sk-br-rose{position:absolute;inset:21%;border-radius:50%;border:1px solid color-mix(in srgb,var(--ink) 40%,transparent)}
 [data-sk-bearing] .sk-br-rose:before,[data-sk-bearing] .sk-br-rose:after{
 content:"";position:absolute;inset:0;background:var(--ink);opacity:.26;
 clip-path:polygon(50% 0,55% 44%,100% 50%,55% 56%,50% 100%,45% 56%,0 50%,45% 44%)
 }
 [data-sk-bearing] .sk-br-rose:after{transform:rotate(45deg) scale(.86)}
 [data-sk-bearing] .sk-br-glass b{
 display:block;position:absolute;width:32px;height:16px;top:50%;left:50%;margin:-8px -16px;text-align:center;
 font:700 min(7.5cqw,17px)/16px Georgia,serif;letter-spacing:-.04em
 }
 [data-sk-bearing] .sk-br-glass b:nth-of-type(even){font:700 min(4cqw,9px)/16px system-ui,sans-serif}
 [data-sk-bearing] .sk-br-glass b:first-of-type,[data-sk-bearing] .sk-br-glass b:nth-of-type(odd){font:700 min(7cqw,16px)/16px Georgia,serif}
 [data-sk-bearing] .sk-br-glass b:first-of-type{color:var(--red)}
 [data-sk-bearing] .sk-br-badge{
 position:absolute;bottom:9%;left:50%;transform:translateX(-50%);min-width:25%;border-radius:5px;padding:4px 5px;
 text-align:center;font:700 min(6cqw,14px)/1 ui-monospace,monospace;box-shadow:inset 0 2px 2px #0009,0 1px 1px #fff7;
 background:linear-gradient(#262521,#393632);color:#ffedc2
 }
 [data-sk-bearing] .sk-br-hand{
 display:block;position:absolute;left:43.5%;top:16%;width:13%;height:68%;
 transform:rotate(var(--bearing));filter:drop-shadow(1px 3px 1px #09090466)
 }
 [data-sk-bearing] .sk-br-hand:before,[data-sk-bearing] .sk-br-hand:after{
 content:"";position:absolute;inset:0 0 49%;background:linear-gradient(90deg,var(--red) 50%,color-mix(in srgb,var(--red),black 28%) 50%);clip-path:polygon(50% 0,100% 100%,0 100%)
 }
 [data-sk-bearing] .sk-br-hand:after{inset:49% 0 0;transform:rotate(180deg);background:linear-gradient(90deg,#343532 50%,#676763 50%)}
 [data-sk-bearing] .sk-br-glass i{
 position:absolute;display:block;inset:45%;border-radius:50%;background:radial-gradient(at 37% 31%,white,var(--gold) 31%,var(--dark) 72%);
 border:1px solid var(--dark);box-shadow:0 1px 2px #0009,0 0 0 3px var(--gold),0 0 1px 4px var(--dark)
 }
 @media(prefers-reduced-motion:no-preference){[data-sk-bearing]:active .sk-br-glass i{transform:scale(.91)}
 [data-sk-bearing] .sk-br-glass i{transition:transform .16s}}
 `}</style>
      <div
        data-sk-bearing={finish}
        ref={dial}
        aria-disabled={disabled}
        {...handlers(heading)}
      >
        {control("°")}
        <div className="sk-br-glass" aria-hidden="true">
          <span className="sk-br-rose" />
          {["N", "NE", "E", "SE", "", "SW", "W", "NW"].map((s, i) => (
            <b
              key={s}
              style={{
                transform:
                  "rotate(" +
                  i * 45 +
                  "deg) translateY(-32cqw) rotate(" +
                  -i * 45 +
                  "deg)",
              }}
            >
              {s}
            </b>
          ))}
          <span className="sk-br-badge">
            {String(current).padStart(3, "0")}°
          </span>
          <span
            className="sk-br-hand"
            style={{ "--bearing": current + "deg" } as React.CSSProperties}
          />
          <i />
        </div>
      </div>
    </>
  );
}
