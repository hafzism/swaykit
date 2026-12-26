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

const decks = {
  studio: ["#2c478c", "#8498cf", "#f5cd65", "#ef5535", "#881c3e"],
  lagoon: ["#142946", "#036884", "#008b92", "#6cd3bd", "#afcf75"],
  orchard: ["#67305c", "#a34566", "#ef8266", "#ffb838", "#b2c959"],
};
export type PigmentDeckProps = {
  label?: string;
  name?: string;
  palette?: keyof typeof decks;
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  disabled?: boolean;
};

export default function PigmentDeck({
  label = "Ink",
  name,
  palette = "studio",
  value,
  defaultValue = "#ef5535",
  onValueChange,
  disabled = false,
}: PigmentDeckProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const field = React.useRef<HTMLInputElement>(null);
  useFieldReset(field, () => setLocal(defaultValue));
  const hex = value ?? local;
  const colors = decks[palette];
  const selected = /^#[0-9a-f]{6}$/i.test(hex) ? hex.toLowerCase() : colors[0];
  const caption = label.trim() || "Colour";
  function pick(color: string) {
    if (disabled || color === selected) return;
    if (value === undefined) setLocal(color);
    onValueChange?.(color);
  }
  return (
    <>
      <style>{`
 [data-sk-pigment]{display:block;width:306px;max-width:100%;min-width:0;container-type:inline-size;position:relative;isolation:isolate;
 font:600 13px/1.2 system-ui,sans-serif;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;direction:ltr;color:#171715}
 [data-sk-pigment][aria-disabled=true]{opacity:.6}
 [data-sk-pigment] *{box-sizing:border-box}
 [data-sk-pigment] .sk-pigment-fan{position:relative;height:min(54cqw,153px)}
 [data-sk-pigment] .sk-pigment-leaf{
 position:absolute;left:50%;bottom:1px;transform-origin:50% calc(100% - 13px);width:max(44px,20%);height:min(47cqw,136px);pointer-events:none;
 transform:translateX(-50%) rotate(var(--angle));background:linear-gradient(123deg,#fff,#f5f2e9 73%,#e7dfd7);border-radius:6px;
 border:1px solid #22140933;box-shadow:inset 0 0 0 1px #fff8,0 2px #b8b2a6,0 3px 2px #37231155,1px 8px 10px #2a180c33;
 transition:height .28s cubic-bezier(.2,.95,.34,1.25)
 }
 [data-sk-pigment] .sk-pigment-leaf:has(button:is([aria-pressed=true],:focus-visible)){height:min(53cqw,151px)}
 @media(hover:hover){[data-sk-pigment] .sk-pigment-leaf:has(button:enabled:hover){height:min(53cqw,151px)}}
 [data-sk-pigment] .sk-pigment-leaf:before{
 content:"";position:absolute;inset:3px 3px 30%;border-radius:3px;
 background:linear-gradient(120deg,#fff3,#fff0 35%,#0002),repeating-linear-gradient(20deg,#fff1 0 .7px,#fff0 .7px 2px),var(--ink)
 }
 [data-sk-pigment] button{
 display:block;position:absolute;inset:0 0 auto;width:100%;height:44px;padding:0;
 background:none;border:none;outline-offset:3px;cursor:pointer;appearance:none;border-radius:6px;touch-action:manipulation;
 pointer-events:auto
 }
 [data-sk-pigment] button[aria-pressed=true]::before{
 content:"";position:absolute;top:10px;left:50%;transform:translateX(-50%);border:2px solid white;width:7px;height:7px;border-radius:50%;
 box-shadow:0 1px 2px #0005,inset 0 1px 2px #0004
 }
 [data-sk-pigment] button:focus-visible{outline:3px solid #2492fc}
 [data-sk-pigment] button:disabled,[data-sk-pigment] input:disabled{cursor:default}
 [data-sk-pigment] .sk-pigment-leaf:after{content:"";position:absolute;right:6px;top:73%;width:20%;height:12%;background:repeating-linear-gradient(90deg,#695f54 0 1px,transparent 1px 3px)}
 [data-sk-pigment] .sk-pigment-fan:after{
 content:"";position:absolute;bottom:6px;left:50%;margin-left:-8px;width:16px;height:16px;border-radius:50%;border:1px solid #7a6e53;
 background:radial-gradient(#373333 0 16%,#897345 19% 24%,transparent 26%),conic-gradient(#ffe7a3,#876438,#fffbdd,#966033,#ffe7a3);
 box-shadow:inset 0 1px 0 #fff8,0 1px 1px #26180c7a
 }
 [data-sk-pigment] label{display:flex;align-items:center;gap:9px;position:relative;box-sizing:border-box;width:fit-content;max-width:100%;
 min-height:44px;padding:5px 14px 5px 6px;margin:9px auto 0;border-radius:50px;
 background:linear-gradient(#fffdf8,#edeae0);box-shadow:inset 0 1px white,0 0 0 1px #0002,0 2px #bfb9ae,0 7px 12px #29241628}
 [data-sk-pigment] label:focus-within{outline:3px solid #1463e5;outline-offset:3px}
 [data-sk-pigment] input{opacity:0;position:absolute;inset:0;margin:0;width:100%;height:100%;cursor:pointer}
 [data-sk-pigment] label:before{flex:none;content:"";width:32px;height:32px;background:linear-gradient(150deg,#ffffff4d,#fff0 47%,#1111),var(--paint);
 box-shadow:inset 1px 2px 4px #26140855,0 1px 1px #fff,0 -1px #0004;border-radius:50%}
 [data-sk-pigment] label span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 [data-sk-pigment] code{font:700 12px/1 ui-monospace,monospace;color:#514b44;letter-spacing:.01em}
 @media(prefers-reduced-motion:reduce){[data-sk-pigment] .sk-pigment-leaf{transition:none}}
 `}</style>
      <div
        data-sk-pigment=""
        role="group"
        aria-label={caption}
        aria-disabled={disabled}
      >
        <div className="sk-pigment-fan">
          {colors.map((color, i) => (
            <div
              key={color}
              className="sk-pigment-leaf"
              style={
                {
                  "--ink": color,
                  "--angle": (i - 2) * 29 + "deg",
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                aria-label={"Pick " + color}
                aria-pressed={selected === color}
                disabled={disabled}
                onClick={() => pick(color)}
              />
            </div>
          ))}
        </div>
        <label style={{ "--paint": selected } as React.CSSProperties}>
          <span>{caption}</span>
          <code aria-hidden="true">{selected.toUpperCase()}</code>
          <input
            type="color"
            ref={field}
            name={name}
            value={selected}
            aria-label={caption}
            disabled={disabled}
            onChange={(e) => pick(e.currentTarget.value)}
          />
        </label>
      </div>
    </>
  );
}
