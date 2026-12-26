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

export type IrisPasswordProps = {
  label?: string;
  name?: string;
  placeholder?: string;
  finish?: "steel" | "bronze" | "carbon";
  value?: string;
  onValueChange?: (secret: string) => void;
  required?: boolean;
  minLength?: number;
  disabled?: boolean;
  autoComplete?: string;
};

export default function IrisPassword({
  label = "Password",
  name,
  placeholder = "Sample only",
  finish = "steel",
  value,
  onValueChange,
  required = false,
  minLength,
  disabled = false,
  autoComplete = "current-password",
}: IrisPasswordProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const [show, setShow] = React.useState(false);
  const visible = show && !disabled;
  useFieldReset(input, () => setShow(false));
  const caption = label.trim() || "Password";
  React.useEffect(() => {
    function hide() {
      setShow(false);
    }
    if (disabled) hide();
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [disabled]);
  return (
    <>
      <style>{`
 [data-sk-iris]{
 --case:linear-gradient(155deg,#efeee8,#b8bbc0 57%,#deddd8);--rim:#737579;--ink:#2d2e30;
 --glow:#12dbc1;--edge:#0e6757;--accent:#b5fff3;
 width:329px;min-width:0;max-width:100%;display:flex;align-items:center;box-sizing:border-box;position:relative;gap:10px;
 container-type:inline-size;isolation:isolate;padding:9px 10px 9px 14px;border:1px solid var(--rim);border-radius:12px 42px 42px 12px;
 color:var(--ink);background:repeating-linear-gradient(#fff2 0 1px,#0000 1px 3px),var(--case);
 box-shadow:inset 0 1px 1px #fff9,inset 2px 0 2px #fff6,inset 0 -1px 1px #0002,0 3px 0 var(--rim),0 5px 2px #252526a3,0 14px 19px -5px #20191263;
 font:700 11px/1.2 ui-monospace,monospace;direction:ltr;-webkit-tap-highlight-color:transparent
 }
 [data-sk-iris=bronze]{--case:linear-gradient(155deg,#ffc48e,#c48a5f 52%,#ebbf95);--ink:#291805;--rim:#916141;--glow:#fbd137;--edge:#ac5424;--accent:#fff1ac}
 [data-sk-iris=carbon]{--case:linear-gradient(155deg,#3f4146,#28292d 52%,#45474c);--ink:#faf8e9;--rim:#20232a;--glow:#ee9744;--edge:#822911;--accent:#ffedba}
 [data-sk-iris][aria-disabled=true]{opacity:.65}
 [data-sk-iris] *{box-sizing:border-box}
 [data-sk-iris] label{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0;position:relative;cursor:text}
 [data-sk-iris] label b{
 font:inherit;display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-transform:uppercase;letter-spacing:.11em;
 text-shadow:0 1px 0 #fff3;padding-left:12px
 }
 [data-sk-iris] label:before{
 content:"";position:absolute;top:3px;left:1px;width:6px;height:6px;border-radius:50%;
 background:#252629;box-shadow:inset 1px 0 1px #000,0 1px 0 #fff9
 }
 [data-sk-iris]:focus-within label:before{background:var(--glow);box-shadow:0 0 4px var(--glow),inset 0 0 1px var(--edge),0 0 0 1px #0007}
 [data-sk-iris] input{
 appearance:none;outline:none;display:block;box-sizing:border-box;width:100%;min-width:0;height:44px;
 border:none;border-radius:6px;background:linear-gradient(#151618 34%,#1f2222);
 color:var(--accent);padding:0 10px;margin:0;box-shadow:inset 0 3px 3px #0009,0 1px 0 #fff9,inset 0 0 0 1px #000;
 font:500 16px/1.1 ui-monospace,monospace;letter-spacing:0
 }
 [data-sk-iris] input[type=password]:not(:placeholder-shown){letter-spacing:.13em;text-shadow:0 0 2px var(--glow)}
 [data-sk-iris] input::placeholder{font-size:clamp(12px,5cqw,16px);color:#b8bdbf;letter-spacing:-.025em;opacity:1}
 [data-sk-iris] input::-ms-reveal{display:none}
 [data-sk-iris] button{
 display:grid;flex:none;appearance:none;place-items:center;position:relative;border:1px solid #161617;border-radius:50%;
 width:62px;height:62px;padding:6px;margin:0;cursor:pointer;touch-action:manipulation;
 color:var(--glow);background:repeating-conic-gradient(#0007 0deg 2deg,#fffa 2.5deg 3deg,#fff0 4deg 6deg),conic-gradient(#eee,#29292b,#777879,#18181c,#eee);
 box-shadow:inset 0 0 2px 1px #fff8,0 2px #181719,0 5px 4px #0007,0 0 0 3px #12131573,0 0 0 4px #fff5;transition:transform .18s
 }
 [data-sk-iris] input:focus-visible,[data-sk-iris] button:focus-visible{outline:3px solid #0a78fb;outline-offset:2px}
 [data-sk-iris] button:disabled{cursor:default}
 [data-sk-iris] button:active{transform:translateY(2px)}
 [data-sk-iris] .sk-iris-glass{
 display:grid;place-items:center;isolation:isolate;position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;
 box-shadow:0 0 0 2px #151515,inset 0 0 6px 2px #0009;
 background:radial-gradient(#161619 0 13%,var(--edge) 16%,var(--glow) 18%,#164248 22%,#09090c 34%,#13211f 45%,#000)
 }
 [data-sk-iris] .sk-iris-glass::before{
 content:"";display:block;position:absolute;inset:-2%;
 background:repeating-conic-gradient(#161516 0 1deg,#656365 2deg,#37383e 43deg,#212128 45deg);
 mask:radial-gradient(#0000 0 13%,black 14%);border-radius:50%;transition:transform .36s cubic-bezier(.21,.8,.35,1.12)
 }
 [data-sk-iris] .sk-iris-glass:after{
 content:"";display:block;position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 1px 1px #fff7,inset 0 0 3px 3px #0009;
 background:radial-gradient(ellipse at 32% 21%,#fff9 0 4%,#fff0 11%),linear-gradient(140deg,#fff5,#fff1 38%,#fff0 39% 70%,#fff2)
 }
 [data-sk-iris] [aria-pressed=true] .sk-iris-glass:before{transform:rotate(81deg) scale(3.85)}
 [data-sk-iris] .sk-iris-symbol{position:relative;width:25px;height:25px;z-index:1;stroke:white;stroke-width:1.8;filter:drop-shadow(0 1px 1px black)}
 [data-sk-iris] [aria-pressed=true] .sk-iris-symbol path{visibility:hidden}
 @media(prefers-reduced-motion:reduce){[data-sk-iris] button,[data-sk-iris] .sk-iris-glass:before{transition:none}}
 `}</style>
      <div
        data-sk-iris={finish}
        aria-disabled={disabled}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setShow(false);
        }}
      >
        <label>
          <b>{caption}</b>
          <input
            ref={input}
            type={visible ? "text" : "password"}
            name={name}
            value={value}
            autoComplete={autoComplete}
            required={required}
            disabled={disabled}
            minLength={minLength}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder={placeholder}
            onChange={(e) => onValueChange?.(e.currentTarget.value)}
          />
        </label>
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={visible}
          disabled={disabled}
          onMouseDown={(e) => {
            if (document.activeElement === input.current) e.preventDefault();
          }}
          onClick={() => setShow((active) => !active)}
        >
          <span className="sk-iris-glass">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              strokeLinecap="round"
              className="sk-iris-symbol"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="12" rx="9.3" ry="6.2" />
              <circle cx="12" cy="12" r="2.6" />
              <path d="M4 4l16 16" />
            </svg>
          </span>
        </button>
      </div>
    </>
  );
}
