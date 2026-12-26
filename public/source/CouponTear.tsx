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

export type CouponTearProps = {
  label?: string;
  offer?: string;
  code?: string;
  finish?:
    | "cobalt"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "plum"
    | "brass";
  onReveal?: (code: string) => void;
};
export default function CouponTear({
  label = "Studio pass",
  offer = "20% off",
  code = "STUDIO20",
  finish = "cobalt",
  onReveal,
}: CouponTearProps) {
  const [used, tear] = React.useState(false),
    [lift, set] = React.useState(0);
  const dragged = React.useRef(false);
  const start = React.useRef<number | null>(null);
  function reveal() {
    if (!used) onReveal?.(code);
    tear(!used);
    set(0);
  }
  return (
    <Housing
      finish={finish}
      name="coupon-tear"
      css={`
        [data-coupon-tear] .coupon {
          display: grid;
          grid-template-columns: 1fr 23%;
          filter: drop-shadow(0 2px 1px #201e1570)
            drop-shadow(0 10px 8px #15121b40);
          transform: rotate(-3deg);
        }
        [data-coupon-tear] .paper {
          padding: 18px 14px;
          border-radius: 10px;
          background:
            repeating-linear-gradient(
              0deg,
              #88480006 0 1px,
              transparent 1px 3px
            ),
            #fff9e9;
          border-right: 2px dashed #d3cbb3;
        }
        [data-coupon-tear] strong {
          display: block;
          color: var(--base);
          font: 800 clamp(21px, 10cqw, 32px)/1.1 Georgia;
          letter-spacing: -0.04em;
          margin: 10px auto;
        }
        [data-coupon-tear] output {
          display: block;
          font: 700 14px monospace;
          letter-spacing: 0.09em;
          border-top: 1px solid #0002;
          padding-top: 10px;
        }
        [data-coupon-tear] button {
          background: var(--shell);
          border-radius: 10px;
          touch-action: none;
          transform-origin: top left;
          color: white;
        }
        [data-coupon-tear] button[aria-pressed="true"] {
          animation: ptTear 0.5s ease;
        }
        [data-coupon-tear] button span {
          writing-mode: vertical-rl;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font: var(--type);
        }
        @keyframes ptTear {
          45% {
            transform: translate(14%, -20%) rotate(20deg);
            opacity: 0;
          }
          55% {
            opacity: 0;
            transform: translateX(-10%);
          }
        }
      `}
    >
      <section className="coupon">
        <div className="paper">
          <div className="pt-mono pt-clip">{label}</div>
          <strong>{offer}</strong>
          <output aria-live="polite">{used ? code : "•••• ••••"}</output>
        </div>
        <button
          type="button"
          aria-label={used ? "Reset coupon" : "Tear coupon"}
          aria-pressed={used}
          style={{
            transform: used
              ? "rotateY(0deg)"
              : "translateX(" + lift / 3 + "px) rotate(" + lift / 4 + "deg)",
          }}
          onPointerDown={(e) => {
            if (e.button === 0) {
              dragged.current = false;
              start.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (start.current !== null)
              set(limitValue(e.clientY - start.current, -85, 85));
          }}
          onPointerUp={e => {
            if(start.current !== null && Math.abs(e.clientY - start.current) >= 18) {
              dragged.current = true;
              reveal();
            }
          }}
          onLostPointerCapture={() => {
            start.current = null;
            set(0);
          }}
          onClick={e => {if (!dragged.current || e.detail === 0) reveal()}}
        >
          <span>{used ? "Reset" : "Tear here"}</span>
        </button>
      </section>
    </Housing>
  );
}
