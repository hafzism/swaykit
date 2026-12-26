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

export type ProductSwatchProps = {
  label?: string;
  options?: string;
  defaultValue?: number;
  finish?:
    | "cobalt"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "plum"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
  images?: readonly string[];
};
export default function ProductSwatch({
  label = "Pace 02",
  options = "Blue,Clay,Ink,Moss",
  defaultValue = 1,
  finish = "cobalt",
  onValueChange,
  value,
  images,
}: ProductSwatchProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange);
  const names = listText(options).slice(0, 4);
  if (!names.length) names.push("Original");
  const palette = ["#2854bb", "#da4823", "#38353f", "#78884c"];
  const i = Math.round(limitValue(n, 0, names.length - 1));
  return (
    <Housing
      finish={finish}
      name="product-swatch"
      css={`
        [data-product-swatch] .sample {
          background: radial-gradient(ellipse at 75% 16%, #fff, #e4e0d9 85%);
          padding: 15px 13px 9px;
        }
        [data-product-swatch] .sample strong {
          color: var(--base);
          font: bold italic 19px Georgia;
        }
        [data-product-swatch] .product {
          height: clamp(82px, 32cqw, 105px);
          animation: ptShoe 0.36s ease-out;
        }
        [data-product-swatch] img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        [data-product-swatch] svg {
          overflow: visible;
          transform: rotate(-6deg);
          filter: drop-shadow(0 6px 4px #29171142);
        }
        [data-product-swatch] .swatches {
          display: flex;
          justify-content: center;
          gap: 3px;
          margin-top: 8px;
        }
        [data-product-swatch] button {
          width: 44px;
        }
        [data-product-swatch] button span {
          width: 29px;
          height: 29px;
          border-radius: 50%;
          background-image: linear-gradient(#fff5, transparent 65%, #0003);
          box-shadow: var(--shade);
        }
        [data-product-swatch] button[aria-pressed="true"] span {
          outline: 2px solid #333;
          outline-offset: 4px;
          transform: translateY(-2px);
        }
        @keyframes ptShoe {
          from {
            opacity: 0.3;
            transform: translateX(6%) rotate(3deg);
          }
        }
      `}
    >
      <div className="sample pt-hull">
        <div className="pt-row">
          <strong className="pt-clip">{label}</strong>
          <output className="pt-mono pt-clip">{names[i]}</output>
        </div>
        <div className="product" key={i}>
          {images?.[i] ? (
            <img src={images[i]} alt={names[i]} />
          ) : (
            <svg
              viewBox="0 0 280 122"
              width="100%"
              height="100%"
              color={palette[i]}
              aria-hidden="true"
            >
              <ellipse cx="142" cy="110" rx="111" ry="6" fill="#34200b22" />
              <path
                d="M13 81Q14 70 26 66L68 54Q98 47 132 15Q140 8 154 25L176 41Q197 55 235 17Q248 12 252 28L266 81L245 99H63Z"
                fill="currentColor"
                stroke="#1a193077"
                strokeWidth="2"
              />
              <path
                d="M18 80Q43 76 56 65T82 54L133 23L173 50L234 22L240 46Q218 60 226 87H90Z"
                fill="#fdfbf0"
              />
              <path
                d="M43 79Q72 59 101 69L146 52L188 67Q218 42 252 40L265 71Q230 65 218 93H83Z"
                fill="currentColor"
              />
              <path
                d="M86 67L111 44L134 53L112 67L140 87H117Z"
                fill="#36333e22"
              />
              <path
                d="M118 63Q143 78 164 67L228 47L176 81Q153 93 118 63"
                fill="#ffcb57"
              />
              <path
                d="M97 46L110 53M107 39L120 47M119 32L132 40M131 25L143 34"
                fill="none"
                stroke="#fff9ed"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M13 80Q65 91 151 88L260 70Q272 70 267 94L229 104H67Q7 100 13 80"
                fill="#faf6db"
                stroke="#48302b66"
              />
              <path
                d="M16 89Q63 108 176 97L267 86L264 97Q130 120 39 101Z"
                fill="#342d2d"
              />
              <path
                d="M195 88l53-8"
                stroke="#ab9268"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
        <div className="swatches" role="group" aria-label="Variant">
          {names.map((name, k) => (
            <button
              type="button"
              aria-label={name}
              key={k}
              aria-pressed={i === k}
              onClick={() => set(k)}
            >
              <span style={{ backgroundColor: palette[k] }} />
            </button>
          ))}
        </div>
      </div>
    </Housing>
  );
}
