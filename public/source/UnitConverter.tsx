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

const measures = {
  length: { units: ["km", "mi"], scale: 1 / 1.609344, offset: 0, start: "12" },
  temperature: { units: ["°C", "°F"], scale: 1.8, offset: 32, start: "24" },
  weight: { units: ["kg", "lb"], scale: 1 / 0.45359237, offset: 0, start: "8" },
};
export type UnitConverterProps = {
  conversion?: keyof typeof measures;
  finish?: "peach" | "ice" | "khaki";
  digits?: number;
  disabled?: boolean;
  name?: string;
  /** Both readings in metric, imperial order. */
  onConvert?: (metric: number, imperial: number) => void;
};
export default function UnitConverter(props: UnitConverterProps) {
  return <Converter key={props.conversion} {...props} />;
}

function Converter({
  conversion = "length",
  digits = 2,
  finish = "peach",
  disabled = false,
  name,
  onConvert,
}: UnitConverterProps) {
  const { scale, offset, units, start } = measures[conversion];
  const [swap, setSwap] = React.useState(false);
  const [source, setSource] = React.useState(0);
  const [draft, setDraft] = React.useState(start);
  const field = React.useRef<HTMLInputElement>(null);
  useFieldReset(field, () => {
    setSwap(false);
    setDraft(start);
    setSource(0);
  });
  const precision = Number.isFinite(digits)
    ? Math.max(0, Math.min(6, Math.floor(digits)))
    : 2;
  function convert(text: string, i: number) {
    if (!text.trim()) return null;
    const n = Number(text);
    const output = i ? (n - offset) / scale : n * scale + offset;
    return Number.isFinite(output) ? output : null;
  }
  const result = convert(draft, source);
  function change(text: string, i: number) {
    if (disabled) return;
    setDraft(text);
    setSource(i);
    const n = convert(text, i);
    if (n === null) return;
    if (i) onConvert?.(n, Number(text));
    else onConvert?.(Number(text), n);
  }
  return (
    <>
      <style>{`
 [data-sk-convert]{
 --base:#f89064;--line:#b3562c;--ink:#401d0e;--glow:#f6edbe;
 display:flex;flex-direction:column;gap:15px;justify-content:center;position:relative;box-sizing:border-box;width:299px;max-width:100%;min-width:0;
 border-radius:20px;padding:13px 13px 16px;container-type:inline-size;direction:ltr;
 background:linear-gradient(145deg,#fff4,#0001),var(--base);border:1px solid var(--line);color:var(--ink);
 font:700 16px/1 system-ui,sans-serif;box-shadow:inset 0 1px 1px white,inset 1px -1px 1px #fff5,0 4px var(--line),0 7px 4px #14131466,1px 18px 28px -7px #4c312558;
 -webkit-tap-highlight-color:transparent
 }
 [data-sk-convert=ice]{--base:#9dc1de;--line:#517c9c;--ink:#112534;--glow:#a9e8ff}
 [data-sk-convert=khaki]{--base:#acae7b;--line:#63694a;--ink:#23271c;--glow:#daf6a9}
 [data-sk-convert][aria-disabled=true]{opacity:.7}
 [data-sk-convert] *{box-sizing:border-box}
 [data-sk-convert] label{
 display:flex;align-items:center;gap:9px;cursor:text;font:inherit
 }
 [data-sk-convert] label span{
 flex:none;display:grid;place-items:center;letter-spacing:-.05em;
 width:34px;height:60px;text-shadow:0 1px #fff6;font:750 17px/1 system-ui,sans-serif
 }
 [data-sk-convert] input{
 width:100%;height:61px;min-width:0;text-align:right;display:block;
 border:1px solid #110e0c;appearance:textfield;-moz-appearance:textfield;padding:0 15px 0 10px;border-radius:10px;margin:0;
 background:repeating-linear-gradient(transparent 0 3px,#fff1 3px 4px),linear-gradient(#22231d,#39382f);
 box-shadow:inset 0 3px 7px #100b0a,0 1px 1px #fff9,0 0 0 3px #2e2422;
 font:500 clamp(18px,10cqw,30px)/1 ui-monospace,monospace;letter-spacing:-.06em;
 color:var(--glow);text-shadow:0 0 5px color-mix(in srgb,var(--glow) 46%,transparent)
 }
 [data-sk-convert] input::-webkit-outer-spin-button,[data-sk-convert] input::-webkit-inner-spin-button{appearance:none;-webkit-appearance:none;margin:0}
 [data-sk-convert] input:focus-visible,[data-sk-convert] button:focus-visible{outline:3px solid #1369ff;outline-offset:3px}
 [data-sk-convert] .sk-convert-mid{
 display:flex;align-items:center;justify-content:center;gap:10px;margin-inline:5px
 }
 [data-sk-convert] .sk-convert-mid:before,[data-sk-convert] .sk-convert-mid:after{
 content:"";display:block;flex:1;height:15px;
 background:repeating-linear-gradient(90deg,var(--line) 0 2px,transparent 2px 5px);filter:drop-shadow(1px 0 #fff6)
 }
 [data-sk-convert] button{
 display:grid;place-items:center;flex:none;
 color:#25241e;appearance:none;border-radius:13px;border:1px solid #463424;margin:0;height:44px;width:72px;cursor:pointer;
 background:linear-gradient(#fffded,#e2dcc6);box-shadow:inset 0 2px white,0 3px #9c8f7e,0 4px #45362d,1px 7px 5px #40241555;touch-action:manipulation
 }
 [data-sk-convert] button:enabled:active{transform:translateY(2px)}
 [data-sk-convert] button:disabled{cursor:default}
 [data-sk-convert] [aria-pressed=true] svg{transform:rotate(180deg)}
 @media(prefers-reduced-motion:no-preference){
 [data-sk-convert] svg{transition:transform .36s cubic-bezier(.21,.81,.15,1.2)}
 [data-sk-convert] button{transition:transform .1s ease}
 }
 `}</style>
      <div
        data-sk-convert={finish}
        role="group"
        aria-label={conversion + " converter"}
        aria-disabled={disabled}
      >
        {(swap ? [1, 0] : [0, 1]).map((i, pos) => (
          <React.Fragment key={units[i]}>
            {pos === 1 && (
              <div className="sk-convert-mid">
                <button
                  disabled={disabled}
                  type="button"
                  aria-label="Swap units"
                  aria-pressed={swap}
                  onClick={() => setSwap((previous) => !previous)}
                >
                  <svg
                    width="24"
                    height="24"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M7 20V4M2 9l5-5 5 5M17 4v16m5-5-5 5-5-5" />
                  </svg>
                </button>
              </div>
            )}
            <label>
              <span>{units[i]}</span>
              <input
                type="number"
                inputMode="decimal"
                name={name ? name + (i ? ".imperial" : ".metric") : undefined}
                ref={i === 0 ? field : undefined}
                disabled={disabled}
                step="any"
                value={
                  i === source
                    ? draft
                    : result === null
                      ? ""
                      : result.toFixed(precision)
                }
                onChange={(e) => change(e.currentTarget.value, i)}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
