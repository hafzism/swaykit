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

export type GiftWrapProps = {
  label?: string;
  message?: string;
  defaultOpen?: boolean;
  finish?:
    | "cherry"
    | "tangerine"
    | "lagoon"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
};
export default function GiftWrap({
  label = "A little something",
  message = "For you",
  defaultOpen = false,
  finish = "cherry",
  onOpenChange,
  open,
}: GiftWrapProps) {
  const [isOpen, set] = useSetting(open, defaultOpen, onOpenChange);
  return (
    <Housing
      finish={finish}
      name="gift-wrap"
      css={`
        [data-gift-wrap] {
          width: 245px;
          padding: 60px 10px 6px;
          perspective: 500px;
        }
        [data-gift-wrap] .gift {
          position: relative;
          width: 100%;
          height: 130px;
          transform-style: preserve-3d;
        }
        [data-gift-wrap] .base,
        [data-gift-wrap] .lid {
          position: absolute;
          inset: auto 6px 0;
          height: 100px;
          border-radius: 4px;
          background:
            linear-gradient(
              90deg,
              transparent 40%,
              #863f11 40%,
              #ffd86b 44%,
              #ffeb99 50%,
              #e69922 57%,
              #ad6015 60%,
              transparent 60%
            ),
            repeating-linear-gradient(45deg, #fff1 0 1px, transparent 1px 7px),
            var(--shell);
          box-shadow: var(--edge);
        }
        [data-gift-wrap] .base {
          display: grid;
          align-items: center;
          box-shadow:
            0 14px 13px #2b121270 inset,
            var(--edge);
        }
        [data-gift-wrap] b {
          display: block;
          justify-self: center;
          margin-top: 14px;
          transform: rotate(-5deg);
          padding: 8px 14px;
          max-width: 87%;
          font: italic 16px Georgia;
          background: #fff9e8;
          box-shadow: 0 2px 5px #0004;
        }
        [data-gift-wrap] .note {
          position: absolute;
          inset: 26px 16px auto;
          display: grid;
          place-items: center;
          height: 84px;
          background: linear-gradient(#fffef9, #faf1da);
          border: 1px solid #a49473;
          box-shadow: 0 4px 8px #24161552;
          border-radius: 3px;
          transition: transform 0.46s cubic-bezier(0.2, 1.35, 0.3, 1);
          padding: 0 12px 12px;
          font: italic 18px Georgia;
          line-height: 1.12;
          overflow: hidden;
        }
        [data-gift-wrap] .lid {
          inset: 7px 0 auto;
          height: 36px;
          transition:
            transform 0.44s,
            opacity 0.25s;
        }
        [data-gift-wrap] .lid i {
          position: absolute;
          bottom: 100%;
          right: 49%;
          height: 34px;
          width: 55px;
          border-radius: 70% 50% 0 70%;
          border: 8px solid #fabe43;
          background: #883e12;
          box-shadow:
            0 2px 4px #39180980,
            0 4px 2px #fae68c inset;
          transform-origin: center;
          transform: rotate(23deg);
        }
        [data-gift-wrap] i + i {
          translate: 86% 0;
          scale: -1 1;
          transform-origin: 50% 50%;
        }
        [data-gift-wrap] [aria-expanded="true"] .note {
          transform: translateY(-74px);
        }
        [data-gift-wrap] [aria-expanded="true"] .lid {
          transform: translate(5%, 55px) rotate(15deg) scale(0.85);
          opacity: 0;
        }
      `}
    >
      <button
        type="button"
        className="gift"
        aria-label={isOpen ? "Wrap gift" : "Unwrap gift"}
        aria-expanded={isOpen}
        onClick={() => set(!isOpen)}
      >
        <span className="note" aria-hidden={!isOpen}>
          {message}
        </span>
        <span className="base">
          <b className="pt-clip">{label}</b>
        </span>
        <span className="lid">
          <i />
          <i />
        </span>
      </button>
    </Housing>
  );
}
