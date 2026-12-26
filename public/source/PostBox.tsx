"use client";
import * as React from "react";

const enamels = {
  tangerine: ["#ff8941", "#d3440a", "#762406", "#ffe6bb"],
  lagoon: ["#17a6a6", "#06626b", "#06393c", "#95f9e3"],
  cherry: ["#ff6050", "#b11625", "#650c17", "#ffe6ac"],
  olive: ["#799560", "#3b593c", "#243522", "#c4fa7a"],
  ink: ["#545a63", "#252834", "#0f1118", "#ffe68b"],
  cobalt: ["#538afd", "#204db6", "#0a226e", "#bae8ff"],
  plum: ["#a872b3", "#613876", "#341937", "#ffe2fc"],
  brass: ["#ba8340", "#825125", "#462a18", "#f8daa2"],
};
export const limitValue = (v: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Number.isFinite(v) ? v : min));
export function listText(s: string) {
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
export function useSetting<T>(
  value: T | undefined,
  initial: T,
  change?: (x: T) => void,
) {
  const [local, set] = React.useState(initial);
  const current = value ?? local;
  const update = (x: T) => {
    if (value === undefined) set(x);
    if (x !== current) change?.(x);
  };
  return [current, update] as const;
}
export function Housing({
  finish,
  name,
  css,
  children,
}: {
  finish: keyof typeof enamels;
  name: string;
  css: string;
  children: React.ReactNode;
}) {
  const [light, base, deep, lamp] = enamels[finish] ?? enamels.ink;
  return (
    <div
      data-pocket-ui=""
      {...{ ["data-" + name]: "" }}
      style={
        {
          "--light": light,
          "--base": base,
          "--deep": deep,
          "--lamp": lamp,
        } as React.CSSProperties
      }
    >
      <style>
        {`
:where([data-pocket-ui]){position:relative;isolation:isolate;display:block;min-width:0;width:315px;max-width:100%;box-sizing:border-box;container-type:inline-size;color:#282932;font:550 14px/1.3 system-ui,sans-serif;letter-spacing:-.02em;direction:ltr;text-align:left;overflow-wrap:anywhere;color-scheme:light;--shade:0 1px 0 #fff9 inset,0 -2px 0 #0003 inset,0 3px 1px #17151f,0 5px 7px #0006;--paper:linear-gradient(165deg,#fefdf9 5%,#e5e1d9 95%);--shell:linear-gradient(165deg,var(--light),var(--base) 50%,var(--deep));--edge:0 0 0 1px #0006,0 2px 1px #fffa inset,0 -2px 1px #0002 inset,0 4px var(--deep),0 6px 5px #0003,0 14px 20px -5px #20191360;--type:600 11px/1.3 ui-monospace,monospace}
:where([data-pocket-ui]) *,:where([data-pocket-ui]) *::before,:where([data-pocket-ui]) *::after{box-sizing:border-box;min-width:0}
:where([data-pocket-ui]) button,:where([data-pocket-ui]) input,:where([data-pocket-ui]) textarea,:where([data-pocket-ui]) select{font:inherit;color:inherit;margin:0;letter-spacing:inherit}
:where([data-pocket-ui]) button{border:0;background:transparent;padding:0;min-height:44px;display:inline-grid;place-items:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .15s,background .2s,box-shadow .15s,filter .2s}
:where([data-pocket-ui]) button:disabled{cursor:default;opacity:.55}
:where([data-pocket-ui]) button:enabled:hover{filter:brightness(1.055)}
:where([data-pocket-ui]) button:enabled:active{transform:translateY(2px) scale(.98)}
:where([data-pocket-ui]) :focus-visible{outline:2px solid white;box-shadow:0 0 0 5px #0b55fb;outline-offset:1px;z-index:2}
:where([data-pocket-ui]) .pt-key{padding:5px 11px;min-width:44px;background:linear-gradient(#fff,#cfccc9);color:#25232b;font-size:13px;font-weight:690;box-shadow:var(--shade);border-radius:10px}
:where([data-pocket-ui]) .pt-lit{color:white;text-shadow:0 1px 2px #0005;background:var(--shell)}
:where([data-pocket-ui]) .pt-hull{padding:14px;border-radius:19px;background:var(--paper);box-shadow:var(--edge)}
:where([data-pocket-ui]) .pt-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
:where([data-pocket-ui]) .pt-mono{font:var(--type);letter-spacing:.06em;text-transform:uppercase}
:where([data-pocket-ui]) .pt-screen{background:linear-gradient(152deg,#414542,#151816 84%);box-shadow:0 2px 4px #000c inset,0 1px 1px #fff9;color:var(--lamp);border:1px solid #161716;border-radius:7px;font:var(--type);text-shadow:0 0 8px currentColor}
:where([data-pocket-ui]) .pt-off{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
:where([data-pocket-ui]) .pt-clip{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
@media(prefers-reduced-motion:reduce){:where([data-pocket-ui]) *,:where([data-pocket-ui]) *::before,:where([data-pocket-ui]) *::after{transition:none!important;animation:none!important}}
` + css}
      </style>
      {children}
    </div>
  );
}
export function Glyph({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export type PostBoxProps = {
  label?: string;
  placeholder?: string;
  limit?: number;
  finish?:
    | "cobalt"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "plum"
    | "brass";
  onSend?: (text: string) => void;
};
export default function PostBox({
  label = "Postcard",
  placeholder = "Write a note…",
  limit = 140,
  finish = "cobalt",
  onSend,
}: PostBoxProps) {
  const [draft, edit] = React.useState(""),
    [sent, mark] = React.useState(false);
  const max = limitValue(limit, 1, 10000);
  function send() {
    if (!draft.trim() || draft.length > max) return;
    onSend?.(draft.trim());
    edit("");
    mark(true);
  }
  return (
    <Housing
      finish={finish}
      name="post-box"
      css={`
        [data-post-box] .pt-hull {
          background:
            var(--paper) padding-box,
            repeating-linear-gradient(
                -45deg,
                #b42923 0 12px,
                #fff 12px 24px,
                #40748e 24px 36px,
                #fff 36px 48px
              )
              border-box;
          border: 5px solid transparent;
          border-radius: 8px;
          padding: 12px 14px 15px;
        }
        [data-post-box] textarea {
          resize: vertical;
          display: block;
          max-height: 96px;
          min-height: 77px;
          background: repeating-linear-gradient(
            transparent 0 23px,
            #5a84a855 23px 24px
          );
          width: 100%;
          line-height: 24px;
          font: italic 17px/24px Georgia;
          padding: 4px 0;
          border: 0;
          margin: 7px 0;
        }
        [data-post-box] button {
          width: 62px;
        }
        [data-post-box] button:disabled {
          opacity: 0.72;
        }
        [data-post-box] output {
          font-size: 11px;
        }
        [data-post-box] .pt-mono {
          color: var(--deep);
        }
      `}
    >
      <div className="pt-hull">
        <div className="pt-row">
          <span className="pt-mono pt-clip">{label}</span>
          <Glyph d="M2 5h20v14H2zM2 5l10 8 10-8" />
        </div>
        <textarea
          rows={3}
          aria-label={label || "Message"}
          placeholder={placeholder}
          value={draft}
          maxLength={max}
          onChange={(e) => {
            mark(false);
            edit(e.target.value);
          }}
          onKeyDown={(e) => {
            if (
              !e.nativeEvent.isComposing &&
              e.key === "Enter" &&
              (e.metaKey || e.ctrlKey)
            ) {
              e.preventDefault();
              send();
            }
          }}
        />
        <div className="pt-row">
          <output className="pt-mono">
            {sent ? "Posted" : draft.length + " / " + max}
          </output>
          <button
            className="pt-key pt-lit"
            type="button"
            aria-label="Post message"
            disabled={!draft.trim() || draft.length > max}
            onClick={send}
          >
            <Glyph
              d={sent ? "M4 13l5 5L20 6" : "M3 3l18 9-18 9 3-9-3-9M6 12h15"}
            />
          </button>
        </div>
      </div>
    </Housing>
  );
}
