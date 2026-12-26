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

export type RelayCodeProps = {
  label?: string;
  name?: string;
  digits?: number;
  finish?: "copper" | "ice" | "neon";
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  value?: string;
  onValueChange?: (code: string) => void;
  onComplete?: (code: string) => void;
};

export default function RelayCode({
  label = "Test code",
  digits = 5,
  name,
  disabled = false,
  required = false,
  finish = "copper",
  autoComplete = "one-time-code",
  value,
  onValueChange,
  onComplete,
}: RelayCodeProps) {
  const slots = Number.isFinite(digits)
    ? Math.min(8, Math.max(4, Math.round(digits)))
    : 5;
  const [local, setLocal] = React.useState("");
  const [selection, setSelection] = React.useState([0, 0]);
  const field = React.useRef<HTMLInputElement>(null);
  const code = (value ?? local).replace(/[^0-9]/g, "").slice(0, slots);
  useFieldReset(field, () => {
    setLocal("");
    setSelection([0, 0]);
  });
  const active = Math.min(slots - 1, selection[0]);
  function selectRange(start: number, end = start) {
    field.current?.setSelectionRange(start, end);
    setSelection([start, end]);
  }
  function edit(raw: string, at: number) {
    const next = raw.replace(/[^0-9]/g, "").slice(0, slots);
    if (disabled) return;
    if (value === undefined) setLocal(next);
    if (next !== code) {
      onValueChange?.(next);
      if (next.length === slots) onComplete?.(next);
    }
    const cursor = raw.slice(0, at).replace(/[^0-9]/g, "").length;
    queueMicrotask(() => selectRange(Math.min(cursor, next.length)));
  }
  return (
    <>
      <style>{`
 [data-sk-relay]{
 --ray:#ff5a11;--light:#ffe49a;--shade:#cb2e08;--night:#3e2014;
 position:relative;display:block;box-sizing:border-box;max-width:100%;width:314px;min-width:0;
 border:1px solid #191614;border-radius:18px;padding:12px 11px 14px;container-type:inline-size;
 background:linear-gradient(160deg,#585554,#2a292b 53%,#1b1a1d);direction:ltr;user-select:none;-webkit-user-select:none;
 box-shadow:inset 0 1px 1px #ffffffab,inset 0 0 2px 1px #fff2,0 5px #0f0f11,0 7px 4px #19151d66,0 20px 25px -10px #0c0a0e85;
 }
 [data-sk-relay=neon]{--ray:#44ff99;--light:#d2ffe7;--night:#134131;--shade:#00c589}
 [data-sk-relay=ice]{--ray:#43a9ff;--light:#eeffff;--night:#1a365c;--shade:#138eff}
 [data-sk-relay][data-off]{opacity:.65}
 [data-sk-relay] .sk-relay-bank{
 position:relative;display:grid;grid-template-columns:repeat(var(--digits),1fr);gap:2%;padding:10px 3%;
 background:repeating-linear-gradient(90deg,#0f0f0f,#1f1714 5px,#141210 6px);
 box-shadow:inset 0 5px 5px #000,0 1px #fff3,inset 0 -2px 3px #000;border-radius:8px
 }
 [data-sk-relay] .sk-relay-valve{
 position:relative;display:flex;align-items:center;justify-content:center;isolation:isolate;min-width:0;
 border-radius:50% 50% 20% 20%/24% 24% 10% 10%;height:clamp(74px,30cqw,92px);
 background:radial-gradient(ellipse at 50% 58%,var(--night),#0d0908 77%);
 box-shadow:inset 0 1px 1px #fff8,inset 1px 0 1px #fff4,inset -1px 0 1px #ffffff40,1px 3px 2px #000;
 }
 [data-sk-relay] .sk-relay-valve:before{
 content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;
 background:radial-gradient(ellipse at 37% 8%,#fff9,#ffffff00 12%),
 linear-gradient(110deg,#fff2,#fff0 16% 24%,#fff1 26%,#fff0 42%),
 linear-gradient(90deg,#0007,#fff2 6%,#fff0 15% 75%,#fff2 87%,#fff0 96%,#fff2);
 box-shadow:inset 0 -7px 6px -4px #fff2
 }
 [data-sk-relay] .sk-relay-valve:after{
 content:"";position:absolute;inset:87% -1px -3px;border-radius:0 0 4px 4px;
 background:linear-gradient(90deg,#1a1614,#978073 14%,#342926 25%,#56433a 80%,#151311);box-shadow:inset 0 1px 1px #b59078,inset 0 -3px 1px #131315,0 2px #050507
 }
 [data-sk-relay] .sk-relay-wire{
 position:absolute;inset:13% 14% 12%;z-index:-1;opacity:.75;
 background:repeating-linear-gradient(50deg,#fff0 0 4px,#f2dbb526 4px 5px),repeating-linear-gradient(-50deg,#fff0 0 4px,#f2dbb526 4px 5px);
 border-left:1px solid #ffbd825e;border-right:1px solid #ffbd8244
 }
 [data-sk-relay] .sk-relay-valve b{
 font:400 var(--tube-size)/1 ui-monospace,monospace;
 color:var(--light);text-shadow:0 0 2px var(--light),0 0 5px var(--ray),0 0 11px var(--ray),0 0 19px var(--shade);
 transition:transform .13s,opacity .13s
 }
 [data-sk-relay] .sk-relay-valve b[data-empty]{opacity:.42;color:var(--ray);text-shadow:0 0 3px var(--ray)}
 [data-sk-relay] .sk-relay-valve b:not([data-empty]){transform:scaleY(1.15)}
 [data-sk-relay]:focus-within .sk-relay-valve[data-current]{box-shadow:inset 0 0 1px 1px var(--light),0 0 8px var(--ray),inset 0 0 12px var(--shade)}
 [data-sk-relay]:focus-within .sk-relay-valve[data-selected]{background:var(--shade)}
 [data-sk-relay] input{margin:0;opacity:0;position:absolute;inset:0;width:100%;height:100%;font-size:18px;direction:ltr;cursor:text;z-index:5;touch-action:manipulation}
 [data-sk-relay] input:disabled{cursor:default}
 [data-sk-relay]:focus-within{outline:2px solid var(--ray);outline-offset:3px}
 @media(prefers-reduced-motion:reduce){[data-sk-relay] .sk-relay-valve b{transition:none}}
 @media(forced-colors:active){[data-sk-relay] input{opacity:1}}
 `}</style>
      <label
        data-sk-relay={finish}
        data-off={disabled || undefined}
        style={
          {
            "--digits": slots,
            "--tube-size": "min(40px," + 68 / slots + "cqw)",
          } as React.CSSProperties
        }
      >
        <span className="sk-relay-bank" aria-hidden="true">
          {Array.from({ length: slots }, (_, i) => (
            <span
              key={i}
              className="sk-relay-valve"
              data-current={active === i || undefined}
              data-selected={
                (i >= selection[0] && i < selection[1]) || undefined
              }
            >
              <i className="sk-relay-wire" />
              <b data-empty={code[i] === undefined || undefined}>
                {code[i] ?? "8"}
              </b>
            </span>
          ))}
        </span>
        <input
          ref={field}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          aria-label={label.trim() || "Code"}
          pattern={"[0-9]{" + slots + "}"}
          required={required}
          disabled={disabled}
          value={code}
          onChange={(e) =>
            edit(e.currentTarget.value, e.currentTarget.selectionStart ?? 0)
          }
          onSelect={(e) =>
            setSelection([
              e.currentTarget.selectionStart ?? 0,
              e.currentTarget.selectionEnd ?? 0,
            ])
          }
          onPaste={(e) => {
            const raw = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
            if (raw.length >= slots) {
              e.preventDefault();
              edit(raw, slots);
            }
          }}
          onClick={(e) => {
            if (!e.detail) return;
            const box = e.currentTarget.getBoundingClientRect();
            const i = Math.min(
              code.length,
              slots - 1,
              Math.max(
                0,
                Math.floor(((e.clientX - box.left) * slots) / box.width),
              ),
            );
            selectRange(i, Math.min(i + 1, code.length));
          }}
        />
      </label>
    </>
  );
}
