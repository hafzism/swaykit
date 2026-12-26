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

export type MemoPadProps = {
  label?: string;
  name?: string;
  placeholder?: string;
  finish?: "lemon" | "mint" | "linen";
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  defaultValue?: string;
  value?: string;
  onValueChange?: (text: string) => void;
};

export default function MemoPad({
  label = "Field notes",
  name,
  placeholder = "A thought worth keeping…",
  finish = "lemon",
  maxLength = 280,
  disabled = false,
  required = false,
  defaultValue = "",
  value,
  onValueChange,
}: MemoPadProps) {
  const field = React.useRef<HTMLTextAreaElement>(null);
  const [local, setLocal] = React.useState(defaultValue);
  const [restore, setRestore] = React.useState("");
  const text = value ?? local;
  const limit = Number.isFinite(maxLength)
    ? Math.max(1, Math.floor(maxLength))
    : 280;
  const caption = label.trim() || "Notes";
  const undo = !text && !!restore;
  useFieldReset(field, () => {
    setLocal(defaultValue);
    setRestore("");
  });
  function change(next: string) {
    if (disabled) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  return (
    <>
      <style>{`
 [data-sk-memo]{
 --paper:#fff1a4;--edge:#ccaf63;--ring:#957744;--guide:#b83d29;
 position:relative;display:block;box-sizing:border-box;width:274px;max-width:100%;min-width:0;
 margin-top:13px;padding:21px 0 0;color:#322915;font:600 13px/1.3 system-ui,sans-serif;
 background:linear-gradient(90deg,#fff0 0 11%,var(--guide) 11% calc(11% + .6px),#fff0 calc(11% + .7px)),
 linear-gradient(0deg,#d48f1410,#fff3),var(--paper);
 border-radius:3px 3px 6px 4px;border:1px solid #5e412631;isolation:isolate;
 box-shadow:inset 0 1px #fff,0 1px var(--edge),0 3px var(--paper),0 4px var(--edge),0 6px var(--paper),0 7px var(--edge),
 0 9px 6px -2px #35270750,2px 19px 24px -10px #52371d66;container-type:inline-size
 }
 [data-sk-memo=linen]{--paper:#faf6ea;--edge:#bab4ab;--ring:#8a8176;--guide:#bd6868}
 [data-sk-memo=mint]{--paper:#caf0d8;--edge:#7db493;--ring:#6f9280;--guide:#49996d}
 [data-sk-memo][aria-disabled=true]{opacity:.7}
 [data-sk-memo] *{box-sizing:border-box}
 [data-sk-memo] .sk-memo-wire{position:absolute;width:100%;top:8px;display:flex;justify-content:space-evenly;pointer-events:none}
 [data-sk-memo] .sk-memo-wire i{
 position:relative;display:block;width:8px;height:7px;border-radius:50%;box-shadow:inset 0 1px 1px #090607,0 1px 1px white;
 background:linear-gradient(to bottom,var(--ring),#2b1d12)
 }
 [data-sk-memo] .sk-memo-wire i:before{
 content:"";position:absolute;inset:-16px 0 1px 2px;width:5px;border-radius:3px;
 transform:rotate(5deg);background:linear-gradient(#312b28,#fbf4e5 16%,#8d8d8a 30%,#332f29 58%,#dbdbd6 88%,#403935);
 box-shadow:inset 1px 0 1px #fff9,inset -1px 0 #211b1555,1px 0 0 #131311,2px 2px 3px #15130c80
 }
 [data-sk-memo] .sk-memo-label{display:flex;justify-content:space-between;gap:10px;align-items:center;height:26px;margin:0 5% 0 15%}
 [data-sk-memo] .sk-memo-label b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:italic bold 17px/1.2 Georgia,serif;letter-spacing:-.04em}
 [data-sk-memo] .sk-memo-label small{font:600 10px/1 ui-monospace,monospace;opacity:.84;white-space:nowrap}
 [data-sk-memo] label{display:block;cursor:text}
 [data-sk-memo]:has(textarea:focus-visible){outline:3px solid #2262c2;outline-offset:6px}
 [data-sk-memo] .sk-memo-leaf{
 display:block;position:relative;
 background:repeating-linear-gradient(to bottom,#345a922e 0 1px,#fff0 1px 25px);height:151px;padding:0 4% 0 15%;
 }
 [data-sk-memo] textarea{
 display:block;width:100%;height:125px;min-height:0;padding:0;resize:none;position:relative;
 margin:0;background:transparent;color:#2c3d5a;appearance:none;outline:none;border:none;scrollbar-width:thin;
 font:italic 17px/25px Georgia,"Times New Roman",serif;letter-spacing:-.01em;overflow-wrap:anywhere;
 }
 [data-sk-memo] textarea::placeholder{color:#625847;opacity:1}
 [data-sk-memo] button{
 position:absolute;right:-1px;bottom:-1px;width:44px;height:44px;margin:0;cursor:pointer;touch-action:manipulation;
 appearance:none;border:none;background:none;padding:0;text-align:left;color:inherit;overflow:visible;border-radius:0 0 4px 0;isolation:isolate;
 box-shadow:none;-webkit-tap-highlight-color:transparent
 }
 [data-sk-memo] button:before{
 content:"";position:absolute;inset:12px 0 0 12px;
 background:linear-gradient(135deg,#fff0 48%,var(--edge) 55%,var(--paper) 100%);border-radius:0 0 4px;
 }
 [data-sk-memo] button span{
 position:absolute;inset:12px 0 0 12px;transform-origin:bottom right;
 transition:transform .22s cubic-bezier(.16,.91,.3,1.24);
 filter:drop-shadow(-2px -2px 2px #40291840);display:grid;align-items:end;justify-items:end;
 }
 [data-sk-memo] button span:before{
 content:"";position:absolute;inset:0;border-radius:4px 0 0;
 background:linear-gradient(136deg,#ffffffbd,#fff0 42%,#2c200f33 46%),var(--paper);clip-path:polygon(0 0,100% 0,0 100%)
 }
 [data-sk-memo] button svg{margin:0 1px 1px 0;position:relative;opacity:.9}
 [data-sk-memo] button:is(:focus-visible,:hover):enabled span{transform:scale(1.25)}
 [data-sk-memo] button:focus-visible{outline:3px solid #1463e5}
 [data-sk-memo] button:disabled{cursor:default;opacity:.75}
 [data-sk-memo] button:enabled:active span{transform:scale(.88)}
 @media(prefers-reduced-motion:reduce){[data-sk-memo] button span{transition:none}}
 `}</style>
      <div data-sk-memo={finish} aria-disabled={disabled}>
        <span className="sk-memo-wire" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        <label>
          <span className="sk-memo-label">
            <b>{caption}</b>
            <small aria-hidden="true">
              {text.length} / {limit}
            </small>
          </span>
          <span className="sk-memo-leaf">
            <textarea
              ref={field}
              name={name}
              placeholder={placeholder}
              rows={5}
              maxLength={limit}
              required={required}
              disabled={disabled}
              value={text}
              onChange={(e) => {
                setRestore("");
                change(e.currentTarget.value);
              }}
            />
          </span>
        </label>
        <button
          type="button"
          disabled={disabled || (!text && !restore)}
          aria-label={undo ? "Undo clear" : "Clear note"}
          onClick={() => {
            setRestore(text);
            change(undo ? restore.slice(0, limit) : "");
            field.current?.focus({ preventScroll: true });
          }}
        >
          <span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path
                d={
                  undo
                    ? "M2 6h7a4 4 0 0 1 0 8H7M6 2 2 6l4 4"
                    : "M4 4l8 8M12 4l-8 8"
                }
              />
            </svg>
          </span>
        </button>
      </div>
    </>
  );
}
