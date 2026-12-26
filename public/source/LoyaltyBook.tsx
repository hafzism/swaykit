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

export type LoyaltyBookProps = {
  label?: string;
  defaultValue?: number;
  goal?: number;
  finish?:
    | "cherry"
    | "tangerine"
    | "lagoon"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
  onRedeem?: () => void;
};
export default function LoyaltyBook({
  label = "Corner café",
  defaultValue = 6,
  goal = 10,
  finish = "cherry",
  onValueChange,
  value,
  onRedeem,
}: LoyaltyBookProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange);
  const count = Math.round(limitValue(goal, 3, 12)),
    points = Math.round(limitValue(n, 0, count));
  return (
    <Housing
      finish={finish}
      name="loyalty-book"
      css={`
        [data-loyalty-book] .punch {
          border-radius: 10px;
          padding: 14px 14px 0;
          background:
            repeating-linear-gradient(
              45deg,
              #ffffff06 0 1px,
              transparent 1px 3px
            ),
            var(--shell);
          color: #fff;
          box-shadow: var(--edge);
        }
        [data-loyalty-book] strong {
          font: italic 700 21px Georgia;
          letter-spacing: -0.04em;
        }
        [data-loyalty-book] .slots {
          display: grid;
          width: 100%;
          background: #f9f1db;
          gap: 5px;
          padding: 11px 7px;
          border-radius: 5px;
          margin-top: 10px;
          box-shadow: inset 0 1px 5px #321d1077;
        }
        [data-loyalty-book] .slots span {
          display: grid;
          place-items: center;
          width: min(100%, 37px);
          aspect-ratio: 1;
          border: 1px dashed #88644688;
          color: #a58e79;
          font: 12px Georgia;
          border-radius: 50%;
        }
        [data-loyalty-book] .slots b {
          color: var(--base);
          border: 2px solid;
          display: grid;
          place-items: center;
          border-radius: 50%;
          width: 100%;
          height: 100%;
          font: 800 clamp(14px, 8cqw, 23px)/1 system-ui;
          transform: rotate(-18deg);
          animation: pocketStamp 0.28s;
        }
        [data-loyalty-book] .pt-row button {
          font-size: 12px;
          min-width: 44px;
        }
        @keyframes pocketStamp {
          from {
            transform: scale(1.8) rotate(45deg);
            opacity: 0;
          }
        }
      `}
    >
      <div className="punch">
        <div className="pt-row">
          <strong className="pt-clip">{label}</strong>
          <output className="pt-mono">
            {points}/{count}
          </output>
        </div>
        <button
          type="button"
          className="slots"
          style={{
            gridTemplateColumns:
              "repeat(" + (count <= 6 ? count : Math.ceil(count / 2)) + ",1fr)",
          }}
          aria-label={points >= count ? "Redeem reward" : "Add stamp"}
          onClick={() => {
            if (points >= count) onRedeem?.();
            set((points + 1) % (count + 1));
          }}
        >
          {Array.from({ length: count }, (_, i) => (
            <span key={i}>{i < points ? <b>✶</b> : i + 1}</span>
          ))}
        </button>
        <div className="pt-row">
          <span className="pt-mono">
            {points >= count ? "Tap to redeem" : "Tap to stamp"}
          </span>
          <button
            type="button"
            disabled={!points}
            onClick={() => set(points - 1)}
          >
            Undo
          </button>
        </div>
      </div>
    </Housing>
  );
}
