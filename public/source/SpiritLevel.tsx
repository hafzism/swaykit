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

export type SpiritLevelProps = GaugeInputProps & {
  finish?: "honey" | "steel" | "black";
};
export default function SpiritLevel({
  finish = "honey",
  ...props
}: SpiritLevelProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { current, disabled, control, handlers, update } = useGauge(
    props,
    -15,
    15,
    6,
    "Tilt",
  );
  function measure(x: number) {
    const box = ref.current!.getBoundingClientRect();
    return ((x - box.left - box.width * 0.5) / (box.width * 0.22)) * 15;
  }
  return (
    <>
      <style>{`
 [data-sk-spirit]{
 --frame:#ffb722;--stripe:#ffde60;--edge:#98540a;--ink:#352307;
 display:block;box-sizing:border-box;width:319px;max-width:100%;min-width:0;height:182px;margin:0;
 position:relative;font:600 13px/1 ui-monospace,monospace;direction:ltr;color:var(--ink);container-type:inline-size;
 user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-spirit=steel]{--frame:#c5c7c6;--stripe:#f2f1ee;--edge:#636362;--ink:#252629}
 [data-sk-spirit=black]{--frame:#3e4143;--stripe:#686d72;--edge:#151719;--ink:#fff}
 [data-sk-spirit][aria-disabled=true]{opacity:.62}
 [data-sk-spirit] *{box-sizing:border-box}
 [data-sk-spirit] input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
 [data-sk-spirit] .sk-lvl-track{
 display:block;position:relative;width:100%;height:129px;touch-action:pan-y pinch-zoom;cursor:ew-resize
 }
 [data-sk-spirit] .sk-lvl-track::before{
 content:"";position:absolute;bottom:3px;left:7%;right:7%;height:16px;border-radius:50%;background:#15151960;filter:blur(8px)
 }
 [data-sk-spirit] .sk-lvl-beam{
 position:absolute;display:flex;align-items:center;justify-content:space-between;left:3%;top:34px;width:94%;height:66px;
 transform:rotate(var(--tilt));border-radius:8px;border:1px solid var(--edge);color:var(--ink);
 background:linear-gradient(#fff5,transparent 24%,transparent 68%,#0002),linear-gradient(var(--stripe) 0 9%,var(--frame) 9% 14%,var(--stripe) 14% 16%,var(--frame) 16% 85%,var(--stripe) 85% 90%,var(--frame) 90% 96%,var(--edge) 96%);
 box-shadow:inset 0 1px 1px white,0 3px var(--edge),0 5px 4px #0004;
 pointer-events:none
 }
 [data-sk-spirit] .sk-lvl-grip{
 position:relative;display:block;height:110%;width:11%;border:1px solid #171713;border-radius:6px 3px 3px 6px;
 background:linear-gradient(90deg,transparent 73%,#060707 74%,#444445 81%,#1c1d1e),linear-gradient(180deg,#464849,#1c1c1d);
 box-shadow:inset 0 1px 1px #fffb,0 3px #151415;
 }
 [data-sk-spirit] .sk-lvl-grip:before{
 content:"";position:absolute;inset:16% 41% 16% 21%;border-radius:3px;
 background:repeating-linear-gradient(#151514 0 2px,#59595a 2px 4px);box-shadow:0 1px 1px #ffffff4d
 }
 [data-sk-spirit] .sk-lvl-grip:last-child{transform:scaleX(-1)}
 [data-sk-spirit] .sk-lvl-tube{
 width:64%;height:36px;position:relative;
 border-radius:12px;background:linear-gradient(#49771a,#9ee72e 22%,#d8ff3d 39%,#c0ea19 58%,#74ab10 81%,#d8ff84);
 border:2px solid #30301f;box-shadow:inset 0 2px 3px #10120a99,inset -5px 0 4px #32510b66,inset 4px 0 4px #32510b66,0 1px 1px white,0 0 0 4px #171712,0 1px 1px 5px #fff8
 }
 [data-sk-spirit] .sk-lvl-tube:before{
 content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;
 background:linear-gradient(transparent 7%,#fff8 13%,#fff1 25%,transparent 68%,#0001 86%,#fff6),
 linear-gradient(90deg,transparent 33%,#27301d 33% 34%,transparent 34% 36%,#27301d 36% 37%,transparent 37% 63%,#27301d 63% 64%,transparent 64% 66%,#27301d 66% 67%,transparent 67%)
 }
 [data-sk-spirit] .sk-lvl-tube i{
 position:absolute;width:24%;height:84%;top:6%;left:var(--bubble);
 border-radius:22px;border:1px solid #436712;box-shadow:inset 0 2px 3px #384a1a6e,0 1px 1px #ffffaf;
 background:radial-gradient(ellipse at 27% 22%,#fff 0 6%,transparent 11%),linear-gradient(#c1de62,#f9ffc7 40%,#d6ed72 77%,#91b238)
 }
 [data-sk-spirit] button{
 width:94px;height:44px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;
 border-radius:8px;margin:4px auto 0;appearance:none;touch-action:manipulation;font:700 16px/1 ui-monospace,monospace;
 color:#e9f4bd;background:linear-gradient(#3a3939,#18191a);border:1px solid #0c0c0b;
 box-shadow:inset 0 1px 1px #fff6,0 3px #101010,0 5px 4px #1511114f
 }
 [data-sk-spirit] button:enabled:active{transform:translateY(2px)}
 [data-sk-spirit] button:before{
 content:"";display:block;width:7px;height:7px;border-radius:50%;background:#efa332;box-shadow:0 0 5px #ff8800
 }
 [data-sk-spirit] button[data-level]:before{background:#c7ff63;box-shadow:0 0 5px #9eff55}
 [data-sk-spirit] button:disabled,[data-sk-spirit][aria-disabled=true] .sk-lvl-track{cursor:default;touch-action:auto}
 [data-sk-spirit] button:focus-visible,[data-sk-spirit] .sk-lvl-track:focus-within{outline:3px solid #1c64fb;outline-offset:2px}
 @media(prefers-reduced-motion:no-preference){
 [data-sk-spirit] .sk-lvl-beam{transition:transform .2s ease}
 [data-sk-spirit] .sk-lvl-tube i{transition:left .6s cubic-bezier(.14,1.02,.38,1.1)}
 [data-sk-spirit] .sk-lvl-track:active .sk-lvl-beam{transition-duration:.05s}
 [data-sk-spirit] .sk-lvl-track:active i{transition-duration:.16s}
 }
 `}</style>
      <div data-sk-spirit={finish} aria-disabled={disabled}>
        <div className="sk-lvl-track" ref={ref} {...handlers(measure)}>
          {control("°")}
          <div
            className="sk-lvl-beam"
            aria-hidden="true"
            style={
              {
                "--tilt": -current + "deg",
                "--bubble": 38 + current * 2.3 + "%",
              } as React.CSSProperties
            }
          >
            <span className="sk-lvl-grip" />
            <span className="sk-lvl-tube">
              <i />
            </span>
            <span className="sk-lvl-grip" />
          </div>
        </div>
        <button
          type="button"
          aria-label="Reset tilt"
          data-level={current === 0 || undefined}
          disabled={disabled}
          onClick={() => update(0)}
        >
          {current > 0 ? "+" : ""}
          {current}°
        </button>
      </div>
    </>
  );
}
