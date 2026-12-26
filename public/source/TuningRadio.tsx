"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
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

export type TuningRadioProps = {
  label?: string;
  finish?: "butter" | "seafoam" | "plum";
  name?: string;
  options?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
};

export default function TuningRadio({
  label = "Speed",
  options = "Slow, Normal, Fast",
  defaultValue = "Normal",
  name,
  value,
  finish = "butter",
  disabled = false,
  onValueChange,
}: TuningRadioProps) {
  const names = choiceLabels(options);
  const [local, setLocal] = React.useState(defaultValue);
  const [preview, setPreview] = React.useState<number | null>(null);
  const first = React.useRef<HTMLInputElement>(null);
  const group = React.useId();
  const drag = React.useRef<number | null>(null);
  const row = React.useRef<HTMLDivElement>(null);
  const index = Math.max(0, names.indexOf(value ?? local));
  const active = names[preview ?? index] ?? names[index];
  useFieldReset(first, () => setLocal(defaultValue));
  React.useEffect(() => {
    const rail = row.current;
    const key = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !key) return;
    const x = key.offsetLeft;
    if (x < rail.scrollLeft) rail.scrollLeft = x;
    if (x + key.offsetWidth > rail.scrollLeft + rail.clientWidth)
      rail.scrollLeft = x + key.offsetWidth - rail.clientWidth;
  }, [index, names.length]);
  function select(name: string) {
    if (disabled || !name || name === names[index]) return;
    if (value === undefined) setLocal(name);
    onValueChange?.(name);
  }
  function sample(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(
        names.length - 1,
        Math.floor(((e.clientX - rect.left) / rect.width) * names.length),
      ),
    );
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    if (drag.current !== e.pointerId) return;
    if (e.type === "pointerup") select(names[sample(e)]);
    setPreview(null);
    drag.current = null;
  }
  if (!names.length) return null;
  return (
    <>
      <style>{`
 [data-sk-tuner]{
 --body:#f0d28b;--lip:#ac7936;--key:#fcf2dc;--shade:#baa78b;--print:#412e14;--pointer:#ff6036;
 box-sizing:border-box;max-width:100%;width:316px;container-type:inline-size;min-width:0;position:relative;display:block;color:var(--print);direction:ltr;
 font:700 13px/1.2 system-ui,sans-serif;letter-spacing:-.03em;
 background:linear-gradient(120deg,#fff5,#fff0 46%,#0001),var(--body);border:1px solid var(--lip);border-radius:18px;padding:12px 13px 14px;
 box-shadow:inset 0 2px 2px #fff9,inset 0 -2px 1px #0001,0 5px var(--lip),0 7px 4px #321d0966,0 17px 25px -6px #2d170d63;
 user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-tuner=seafoam]{--body:#a2d1c3;--lip:#57847b;--print:#0c342c;--key:#f5f2e5;--shade:#adb1a9;--pointer:#ff8a5b}
 [data-sk-tuner=plum]{--body:#684956;--lip:#402230;--print:#fff1df;--key:#efe0d7;--shade:#b39a95;--pointer:#f6aa52}
 [data-sk-tuner][aria-disabled=true]{opacity:.62}
 [data-sk-tuner] *{box-sizing:border-box}
 [data-sk-tuner] .sk-tuner-head{
 display:flex;justify-content:space-between;align-items:center;gap:12px;
 padding:1px 3px 9px;position:relative
 }
 [data-sk-tuner] .sk-tuner-head b{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
 font:bold italic 17px/1.2 Georgia,serif;letter-spacing:-.035em;text-shadow:0 1px #fff4}
 [data-sk-tuner] .sk-tuner-head i{
 flex:none;height:18px;width:32%;
 background:repeating-linear-gradient(to bottom,#312416ba 0 2px,#fff0 2px 5px),repeating-linear-gradient(90deg,#392e1d88 0 1px,#fff0 1px 3px);
 filter:drop-shadow(0 1px #fff7);border-radius:4px
 }
 [data-sk-tuner] .sk-tuner-head:after{
 content:"";height:13px;width:13px;flex:none;border-radius:50%;border:1px solid #2b1c18;
 background:radial-gradient(at 34% 22%,#ffe,#ff7041 18%,#a82b05 61%,#3e0b04);
 box-shadow:0 0 0 2px #34262370,0 1px 1px 3px #fff5,0 0 11px var(--pointer)
 }
 [data-sk-tuner] .sk-tuner-window{
 position:relative;box-shadow:inset 0 0 0 2px #181710,inset 0 4px 9px #070904,0 1px 1px #fff;
 color:#ffeda8;background:radial-gradient(ellipse at 50% 35%,#4f502c,#28281c 73%);height:64px;padding:0 7px;cursor:ew-resize;
 border-radius:9px;isolation:isolate;overflow:hidden;touch-action:pan-y pinch-zoom
 }
 [data-sk-tuner][aria-disabled=true] .sk-tuner-window{cursor:default;touch-action:auto}
 [data-sk-tuner] .sk-tuner-window:before{
 content:"";position:absolute;inset:7px 6px auto;height:14px;
 background:repeating-linear-gradient(90deg,#f7e8aa 0 1px,#fff0 1px 10%),repeating-linear-gradient(90deg,#f7e8aaad 0 1px,#fff0 1px 2%) left top/100% 7px no-repeat;
 filter:drop-shadow(0 1px #000)
 }
 [data-sk-tuner] .sk-tuner-window:after{
 content:"";pointer-events:none;position:absolute;inset:0;
 background:linear-gradient(165deg,#fffa 0%,#fff0 6% 12%,#ffffff0f 25% 41%,#fff0 43% 75%,#fff1)
 }
 [data-sk-tuner] .sk-tuner-marker{
 position:absolute;top:3px;width:3px;height:29px;left:var(--position);margin-left:-1.5px;background:var(--pointer);
 box-shadow:0 0 6px var(--pointer),1px 1px #291712;transition:left .26s cubic-bezier(.25,.9,.24,1.14)
 }
 [data-sk-tuner] .sk-tuner-marker:after{
 content:"";position:absolute;left:-4px;bottom:-4px;width:11px;height:8px;background:var(--pointer);clip-path:polygon(0 0,100% 0,50% 100%)
 }
 [data-sk-tuner] .sk-tuner-window:active .sk-tuner-marker{transition-duration:.05s}
 [data-sk-tuner] .sk-tuner-window b{
 display:block;margin-top:38px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fce5a3;
 font:650 13px/1 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.12em;text-shadow:0 0 7px #dd922c66
 }
 [data-sk-tuner] .sk-tuner-row{
 display:flex;gap:4px;position:relative;overflow-x:auto;scrollbar-width:thin;
 margin-top:11px;border-radius:8px;background:linear-gradient(#272320,#191714);box-shadow:inset 0 2px 4px #000,0 1px #fff7;
 padding:3px 4px 9px
 }
 [data-sk-tuner] label{
 display:grid;place-items:center;grid-template-columns:minmax(0,1fr);flex:1;min-width:48px;min-height:44px;position:relative;
 background:linear-gradient(#fff5,#fff0 45%,#87796b1f),var(--key);color:#342c25;
 padding:0 4px;border-radius:5px;box-shadow:0 5px 0 var(--shade),0 6px 2px #050504,inset 0 2px 1px #fff;
 transform:translateY(0);transition:transform .16s,box-shadow .16s;touch-action:manipulation
 }
 [data-sk-tuner] label:has(input:checked),[data-sk-tuner] label:has(input:enabled):active{
 transform:translateY(4px);box-shadow:0 1px 0 var(--shade),inset 0 3px 6px #40280e30
 }
 [data-sk-tuner] label:has(input:checked):before{
 content:"";position:absolute;top:4px;left:calc(50% - 9px);width:18px;height:3px;
 background:#c84216;border-radius:5px;box-shadow:inset 0 1px 2px #2a1b1852,0 1px #fff
 }
 [data-sk-tuner] label span{
 display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;width:100%;text-align:center;font-size:clamp(11px,5cqw,13px)
 }
 [data-sk-tuner] label input{
 opacity:0;margin:0;position:absolute;width:100%;height:100%;inset:0;cursor:pointer
 }
 [data-sk-tuner] label input:disabled{cursor:default}
 [data-sk-tuner] label:focus-within{outline:3px solid #0b64f7;outline-offset:-3px}
 @media(prefers-reduced-motion:reduce){[data-sk-tuner] label,[data-sk-tuner] .sk-tuner-marker{transition:none}}
 `}</style>
      <div
        data-sk-tuner={finish}
        role="radiogroup"
        aria-label={label.trim() || "Choose an option"}
        aria-disabled={disabled}
      >
        <div className="sk-tuner-head" aria-hidden="true">
          <b>{label}</b>
          <i />
        </div>
        <div
          className="sk-tuner-window"
          aria-hidden="true"
          onPointerDown={(e) => {
            if (disabled || !e.isPrimary || e.button !== 0) return;
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            setPreview(sample(e));
          }}
          onPointerMove={(e) => {
            if (drag.current === e.pointerId) setPreview(sample(e));
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
        >
          <i
            className="sk-tuner-marker"
            style={
              {
                "--position":
                  (100 * (names.indexOf(active) + 0.5)) / names.length + "%",
              } as React.CSSProperties
            }
          />
          <b>{active}</b>
        </div>
        <div className="sk-tuner-row" ref={row}>
          {names.map((item, i) => (
            <label key={item}>
              <span>{item}</span>
              <input
                ref={i === 0 ? first : undefined}
                type="radio"
                name={name || group}
                value={item}
                disabled={disabled}
                checked={i === index}
                onChange={(e) => {
                  if (e.currentTarget.checked) select(item);
                }}
              />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
