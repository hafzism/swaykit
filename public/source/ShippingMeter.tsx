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

export type ShippingMeterProps = {
  label?: string;
  defaultValue?: number;
  goal?: number;
  symbol?: string;
  finish?:
    | "lagoon"
    | "tangerine"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
};
export default function ShippingMeter({
  label = "Free shipping",
  defaultValue = 38,
  goal = 65,
  symbol = "$",
  finish = "lagoon",
  onValueChange,
  value,
}: ShippingMeterProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange),
    amount = limitValue(n, 0, 200),
    target = limitValue(goal, 1, 200);
  const pct = limitValue((amount / target) * 100),
    remaining = Math.round((target - amount) * 100) / 100;
  return (
    <Housing
      finish={finish}
      name="shipping-meter"
      css={`
        [data-shipping-meter] .pt-hull {
          background: linear-gradient(#beddea, #fbf8e9 60%);
          overflow: hidden;
          padding: 16px 17px 3px;
        }
        [data-shipping-meter] .pt-mono {
          color: white;
          background: var(--base);
          padding: 5px 7px;
          border-radius: 6px;
        }
        [data-shipping-meter] .road {
          height: 63px;
          position: relative;
          margin: 0 27px 22px;
        }
        [data-shipping-meter] i {
          position: absolute;
          inset: auto -50px -9px;
          height: 11px;
          background: repeating-linear-gradient(
            90deg,
            #fffabb 0 14px,
            #454751 14px 23px
          );
          border-block: 5px solid #454751;
        }
        [data-shipping-meter] .truck {
          position: absolute;
          bottom: -3px;
          margin-left: -31px;
          transition: left 0.25s cubic-bezier(0.15, 0.95, 0.2, 1.3);
          filter: drop-shadow(0 2px 2px #291c0a55);
        }
        [data-shipping-meter] output {
          display: block;
          text-align: center;
          font:
            700 14px ui-monospace,
            monospace;
          color: var(--deep);
        }
        [data-shipping-meter] input {
          height: 44px;
          width: 100%;
          display: block;
          accent-color: var(--base);
          cursor: ew-resize;
        }
      `}
    >
      <div className="pt-hull">
        <div className="pt-row">
          <strong className="pt-clip">{label}</strong>
          <span className="pt-mono">
            {symbol}
            {amount}
          </span>
        </div>
        <div className="road">
          <i />
          <div className="truck" style={{ left: pct + "%" }}>
            <svg viewBox="0 0 65 44" width="62" aria-hidden="true">
              <rect
                width="40"
                height="32"
                x="2"
                y="2"
                fill="var(--light)"
                rx="5"
              />
              <path d="M3 8h38v23H3z" fill="var(--base)" />
              <path d="M42 11h10l10 12v11H42z" fill="#ffba38" />
              <path d="M46 15v8h12l-7-8z" fill="#345353" />
              <path
                d="M11 17h17l-6-5m6 5-6 5"
                stroke="white"
                strokeWidth="3"
                fill="none"
              />
              {[15, 50].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="34" r="8" fill="#24242c" />
                  <circle cx={x} cy="34" r="4" fill="#aaa" />
                </g>
              ))}
            </svg>
          </div>
        </div>
        <output>
          {remaining > 0 ? symbol + remaining + " to go" : "Unlocked"}
        </output>
        <input
          type="range"
          min="0"
          max={Math.max(target, 200)}
          aria-label="Basket total"
          value={amount}
          onChange={(e) => set(Number(e.currentTarget.value))}
        />
      </div>
    </Housing>
  );
}
