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

export type ReactionTrayProps = {
  label?: string;
  defaultValue?: number;
  count?: number;
  finish?:
    | "plum"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
};
export default function ReactionTray({
  label = "Reactions",
  defaultValue = 0,
  count = 24,
  finish = "plum",
  onValueChange,
  value,
}: ReactionTrayProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange);
  const i = Math.round(limitValue(n, 0, 4));
  const icons = [
    ["Love", "#eb493b", "M12 21L3 11C-1 4 8 0 12 6C16 0 25 4 21 11Z"],
    [
      "Star",
      "#ec9e18",
      "M12 1l3.6 7 7.4 1.1-5.5 5.4 1.3 7.5-6.8-3.5L5.2 22l1.3-7.5L1 9l7.5-1Z",
    ],
    [
      "Spark",
      "#2472f4",
      "M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z",
    ],
    ["Bolt", "#37a880", "M14 1 3 14h7L8 23l13-14h-8Z"],
  ];
  return (
    <Housing
      finish={finish}
      name="reaction-tray"
      css={`
        [data-reaction-tray] {
          width: 285px;
        }
        [data-reaction-tray] [role="group"] {
          background: var(--shell);
          padding: 12px 13px 18px;
          box-shadow: var(--edge);
          border-radius: 21px;
          color: white;
        }
        [data-reaction-tray] .pt-row {
          padding: 0 3px 12px;
        }
        [data-reaction-tray] output {
          padding: 6px 12px;
          font-size: 14px;
        }
        [data-reaction-tray] .shelf {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 7px;
        }
        [data-reaction-tray] button {
          border-radius: 14px;
          background: var(--paper);
          box-shadow: var(--shade);
          height: clamp(44px, 19cqw, 58px);
        }
        [data-reaction-tray] button[aria-pressed="true"] {
          background: #fff4ca;
          box-shadow: 0 3px 7px #452c1688 inset;
          transform: translateY(3px);
        }
        [data-reaction-tray] button[aria-pressed="true"] svg {
          animation: ptPick 0.5s cubic-bezier(0.23, 0.89, 0.42, 1.4);
        }
        @keyframes ptPick {
          40% {
            transform: translateY(-20px) scale(1.35) rotate(-13deg);
          }
        }
      `}
    >
      <div role="group" aria-label={label}>
        <div className="pt-row">
          <b className="pt-clip">{label}</b>
          <output className="pt-screen">
            {Math.round(limitValue(count, 0, 999999)) + (i ? 1 : 0)}
          </output>
        </div>
        <div className="shelf">
          {icons.map(([title, color, path], k) => (
            <button
              type="button"
              aria-label={title}
              key={title}
              aria-pressed={i === k + 1}
              onClick={() => set(i === k + 1 ? 0 : k + 1)}
            >
              <svg
                aria-hidden="true"
                width="100%"
                height="35"
                viewBox="0 0 30 30"
              >
                <path d={path} transform="translate(3 5)" fill="#34343a99" />
                <path
                  d={path}
                  transform="translate(3 3)"
                  fill={color}
                  stroke="#fff8"
                  strokeWidth="1.4"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </Housing>
  );
}
