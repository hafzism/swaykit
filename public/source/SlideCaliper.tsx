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

export type SlideCaliperProps = GaugeInputProps & {
  finish?: "steel" | "bronze" | "carbon";
  unit?: string;
};
export default function SlideCaliper({
  unit = "px",
  finish = "steel",
  ...props
}: SlideCaliperProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { control, current, disabled, handlers } = useGauge(
    props,
    0,
    100,
    64,
    "Width",
  );
  function measure(x: number) {
    const rect = ref.current!.getBoundingClientRect();
    return ((x - rect.left) / rect.width) * 100;
  }
  return (
    <>
      <style>{`
 [data-sk-caliper]{
 --metal:linear-gradient(#a9a8a4,#fdfdf5 9%,#b5b6b4 22%,#eeefea 43%,#aaa8a5 86%,#eaeae7);
 --edge:#6b6a69;--ink:#25272b;--base:#eeede9;
 display:block;position:relative;box-sizing:border-box;max-width:100%;width:339px;min-width:0;
 height:182px;direction:ltr;isolation:isolate;container-type:inline-size;cursor:ew-resize;
 font:600 11px/1.1 ui-monospace,monospace;color:var(--ink);
 touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none
 }
 [data-sk-caliper=bronze]{--metal:linear-gradient(#c28f59,#fff6ce 9%,#c59561 18%,#ffe8b1 49%,#b7834e 89%,#f2c17c);--edge:#805d37;--base:#e2ae78}
 [data-sk-caliper=carbon]{--metal:linear-gradient(#222,#87868a 6%,#444448 20%,#3a3d43 45%,#252629 80%,#46464b);--edge:#1a1b1c;--base:#343638;--ink:#fff}
 [data-sk-caliper][aria-disabled=true]{opacity:.65;cursor:default;touch-action:auto}
 [data-sk-caliper] *{box-sizing:border-box;pointer-events:none}
 [data-sk-caliper] input{position:absolute;width:100%;height:100%;inset:0;opacity:0;margin:0}
 [data-sk-caliper]:focus-within{outline:3px solid #1267ec;outline-offset:2px;border-radius:8px}
 [data-sk-caliper] .sk-cal-track{
 position:absolute;top:50px;left:16%;right:18%;height:44px;z-index:1;
 }
 [data-sk-caliper] .sk-cal-track:before{
 content:"";position:absolute;inset:0 -26% 0 -22%;background:var(--metal);box-shadow:0 3px var(--edge),0 6px 2px #0003,0 12px 10px #3d332342;border-radius:4px 8px 8px 3px;
 border:1px solid var(--edge)
 }
 [data-sk-caliper] .sk-cal-track:after{
 content:"";position:absolute;inset:2px -1px auto 0;height:13px;
 background:repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px 10%),repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px 2%) 0 0/100% 6px no-repeat
 }
 [data-sk-caliper] .sk-cal-track b{position:absolute;top:18px;transform:translateX(-50%);font:600 10px/1 ui-monospace,monospace}
 [data-sk-caliper] .sk-cal-jaw{
 position:absolute;height:151px;top:-36px;left:0;width:16%;min-width:24px;filter:drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 6px 3px #26191152)
 }
 [data-sk-caliper] .sk-cal-jaw:before{
 content:"";position:absolute;inset:0;background:linear-gradient(100deg,#fff4,#fff0 28% 72%,#0003),var(--metal);
 clip-path:polygon(0 0,100% 24%,100% 70%,22% 100%,0 100%,0 54%,10% 54%,10% 28%,0 28%);
 box-shadow:inset 1px 0 0 var(--edge)
 }
 [data-sk-caliper] .sk-cal-fixed{left:auto;right:100%;transform:scaleX(-1)}
 [data-sk-caliper] .sk-cal-jaw:after{
 content:"";position:absolute;inset:26% 32% auto 10%;height:15px;width:15px;border-radius:50%;
 background:linear-gradient(125deg,transparent 43%,#232527 44% 54%,#fff9 55%,transparent 62%),linear-gradient(#fff,#787776);
 box-shadow:0 0 0 1px #454441,0 2px 2px #0006
 }
 [data-sk-caliper] .sk-cal-slide{z-index:1;
 display:block;position:absolute;top:-13px;height:71px;width:min(76px,51%);left:var(--reading);
 transform:translateX(-50%);background:var(--metal);border-radius:6px;border:1px solid var(--edge);
 box-shadow:inset 0 1px 1px #fff8,0 2px var(--edge),0 4px 4px #0007
 }
 [data-sk-caliper] .sk-cal-slide:before{
 position:absolute;content:"";top:-10px;left:12%;width:76%;height:11px;border-radius:3px;
 background:repeating-linear-gradient(90deg,#0005 0 1px,#fff4 1px 3px),var(--metal);box-shadow:0 -1px var(--edge)
 }
 [data-sk-caliper] .sk-cal-slide span{
 position:absolute;inset:8px 5px 13px;display:flex;align-items:center;justify-content:center;gap:3px;
 background:linear-gradient(#b0bf9a,#e0e8c7);border:3px solid #303333;box-shadow:inset 0 1px 3px #0005,0 1px #fff;
 color:#1b231a;font:600 min(6.4cqw,20px)/1 ui-monospace,monospace;letter-spacing:-.07em;border-radius:4px
 }
 [data-sk-caliper] .sk-cal-slide small{letter-spacing:0;font:500 10px/1 system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 [data-sk-caliper] .sk-cal-slide:after{
 content:"";position:absolute;bottom:1px;left:50%;margin-left:-4px;border-top:6px solid #e94b27;
 border-right:4px solid transparent;border-left:4px solid transparent
 }
 [data-sk-caliper] .sk-cal-interval{
 position:absolute;top:130px;left:16%;width:calc(.66 * var(--reading));height:9px;border:solid #e24726;border-width:0 2px
 }
 [data-sk-caliper] .sk-cal-interval:before{content:"";position:absolute;inset:4px 0 auto;border-top:1px dashed #e24726}
 @media(prefers-reduced-motion:no-preference){
 [data-sk-caliper]:not(:active) .sk-cal-slide,[data-sk-caliper]:not(:active) .sk-cal-jaw{transition:left .2s ease}
 [data-sk-caliper]:not(:active) .sk-cal-interval{transition:width .2s ease}
 }
 `}</style>
      <div
        data-sk-caliper={finish}
        aria-disabled={disabled}
        style={{ "--reading": current + "%" } as React.CSSProperties}
        {...handlers(measure)}
      >
        {control(" " + unit)}
        <div className="sk-cal-track" ref={ref} aria-hidden="true">
          {[0, 20, 40, 60, 80, 100].map((tick) => (
            <b key={tick} style={{ left: tick + "%" }}>
              {tick}
            </b>
          ))}
          <span className="sk-cal-jaw sk-cal-fixed" />
          <span className="sk-cal-jaw" style={{ left: "var(--reading)" }} />
          <span className="sk-cal-slide">
            <span>
              {current}
              <small>{unit}</small>
            </span>
          </span>
        </div>
        <div className="sk-cal-interval" aria-hidden="true" />
      </div>
    </>
  );
}
