"use client";
import * as React from "react";

export type NavFinish = "lacquer" | "atlantic" | "moss";
export type NavBase = {
  finish?: NavFinish;
  label?: string;
  disabled?: boolean;
};
export type NavList = NavBase & {
  options?: string | readonly string[];
};
export function NavSurface({ css }: { css: string }) {
  return (
    <style>{`
:where([data-sk-nav]){--accent:#af3015;--bright:#ff7c46;--deep:#73230c;--shine:inset 0 1px 1px #fff9,inset 0 -1px 2px #12080133;--lift:0 1px 0 #fff8 inset,0 3px 0 #847e71,0 6px 8px #2a1e1138;--cast:inset 0 1px 2px #fff9,inset 0 -2px 3px #18120b26,0 1px 0 #7c776f,0 3px 0 #46433e,0 6px 6px #18130a26,0 15px 23px #1d120e26;--paper:linear-gradient(172deg,#fdfdf9,#d9d7cc);display:block;isolation:isolate;position:relative;width:324px;max-width:100%;min-width:0;box-sizing:border-box;color:#29241f;font:600 13px/1.22 system-ui,sans-serif;letter-spacing:-.015em;text-align:left;container-type:inline-size;color-scheme:light;direction:ltr}
[data-sk-nav][data-finish=atlantic]{--accent:#1645b3;--bright:#5986ff;--deep:#0b2161}
[data-sk-nav][data-finish=moss]{--accent:#156655;--bright:#36b397;--deep:#09412d}
:where([data-sk-nav]) *,[data-sk-nav] *::after,[data-sk-nav] *::before{box-sizing:border-box}
:where([data-sk-nav]) :is(button,input){color:inherit;font:inherit;letter-spacing:inherit;text-transform:none;background:none;box-shadow:none;min-width:0;margin:0;border:0;padding:0}
:where([data-sk-nav]) button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .13s,box-shadow .13s}
:where([data-sk-nav]) button:enabled:active{transform:translateY(2px)}
:where([data-sk-nav]) button:disabled{cursor:default;opacity:.54}
:where([data-sk-nav]) :is(button,input):focus-visible{outline:3px solid #1d79ff;outline-offset:-3px;z-index:3}
:where([data-sk-nav]) svg{flex-shrink:0}
:where([data-sk-nav]) .sk-n-cut{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
:where([data-sk-nav]) .sk-n-mono{font:bold 11px/1.3 ui-monospace,monospace;letter-spacing:.055em;text-transform:uppercase}
${css}
@media (prefers-reduced-motion:reduce){[data-sk-nav] *{transition:none!important;animation:none!important}}
`}</style>
  );
}
const navPaths = {
  folder: "M2 6V4h7l2 2h10v4M2 8v11h18l2-9H5L3 19",
  file: "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 16h5",
  home: "M3 11l9-8 9 8M6 9v11h4v-6h4v6h4V9",
  next: "M8 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  up: "M5 15l7-7 7 7",
  right: "M4 12h15m-6-6 6 6-6 6",
  left: "M20 12H5m6-6-6 6 6 6",
  return: "M20 5v10H5m6-6-6 6 6 6",
  close: "M6 6l12 12M6 18 18 6",
  plus: "M4 12h16M12 4v16",
  check: "M3 12l6 6L21 5",
  search: "M16 16l5 5M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
};
export function NavIcon({
  name,
  size = 16,
}: {
  name: keyof typeof navPaths;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={navPaths[name]} />
    </svg>
  );
}

export type SplitPaneProps = NavBase & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  left?: React.ReactNode;
  right?: React.ReactNode;
};
export default function SplitPane({
  label = "Panel width",
  left = "Layers",
  right = "Canvas",
  value,
  defaultValue = 38,
  finish = "atlantic",
  disabled = false,
  onValueChange,
}: SplitPaneProps) {
  const [local, set] = React.useState(defaultValue);
  const pct = value ?? local;
  const amount = Number.isFinite(pct)
    ? Math.max(20, Math.min(80, Math.round(pct)))
    : 38;
  const rail = React.useRef<HTMLDivElement>(null);
  function change(p: number) {
    if (disabled) return;
    const x = Math.min(80, Math.max(20, Math.round(p)));
    if (value === undefined) set(x);
    if (x !== amount) onValueChange?.(x);
  }
  function move(e: React.PointerEvent) {
    const r = rail.current!.getBoundingClientRect();
    change(((e.clientX - r.left) * 100) / r.width);
  }
  return (
    <div data-sk-nav="split" data-finish={finish}>
      <NavSurface
        css={`
          [data-sk-nav="split"] {
            padding: 6px;
            border: 1px solid #777;
            border-radius: 16px;
            background: var(--paper);
            box-shadow: var(--cast);
          }
          [data-sk-nav="split"] .sk-n-track {
            height: 154px;
            display: flex;
            border-radius: 10px;
            position: relative;
            overflow: hidden;
          }
          [data-sk-nav="split"] .sk-n-body {
            padding: 12px;
            min-width: 0;
            flex: 1;
            overflow: auto;
            background:
              radial-gradient(#29251c36 0.65px, transparent 0.95px) 0 0/10px
                10px,
              #f2f0e8;
            box-shadow: inset 0 3px 6px #0004;
          }
          [data-sk-nav="split"] .sk-n-body:first-child {
            color: #fff;
            background: linear-gradient(#393f47, #242931);
            padding-right: 16px;
          }
          [data-sk-nav="split"] .sk-n-lines {
            display: grid;
            gap: 7px;
            padding-block: 8px;
          }
          [data-sk-nav="split"] i {
            display: block;
            height: 17px;
            background: #fff1;
            border-radius: 4px;
            box-shadow: inset 0 1px 3px #0003;
          }
          [data-sk-nav="split"] i:nth-child(2) {
            background: var(--accent);
            box-shadow: var(--shine);
          }
          [data-sk-nav="split"] button {
            position: absolute;
            top: 0;
            bottom: 0;
            margin-left: -22px;
            width: 44px;
            touch-action: none;
            cursor: ew-resize;
            transform: none;
          }
          [data-sk-nav="split"] button:active:enabled {
            transform: none;
          }
          [data-sk-nav="split"] button:before {
            content: "";
            position: absolute;
            top: 0;
            bottom: 0;
            width: 7px;
            background: linear-gradient(
              90deg,
              #8e8c86,
              #ddd 23%,
              #fff 54%,
              #666
            );
            box-shadow: 2px 1px 5px #0007;
          }
          [data-sk-nav="split"] button span {
            position: relative;
            display: grid;
            place-items: center;
            width: 32px;
            height: 56px;
            color: white;
            background: linear-gradient(
              90deg,
              var(--accent),
              var(--bright),
              var(--accent)
            );
            border: 1px solid var(--deep);
            border-radius: 9px;
            box-shadow:
              var(--shine),
              0 3px var(--deep),
              0 5px 10px #0006;
          }
          [data-sk-nav="split"] button span:after {
            content: "";
            width: 18px;
            height: 12px;
            background: repeating-linear-gradient(
              #18150f77 0 2px,
              #fff4 2px 4px
            );
          }
        `}
      />
      <div className="sk-n-track" ref={rail}>
        {[left, right].map((part, i) => (
          <div
            className="sk-n-body"
            key={i}
            style={i ? { paddingLeft: 19 } : { flex: "0 0 " + amount + "%" }}
          >
            {typeof part === "string" ? (
              <>
                <div className="sk-n-cut">{part}</div>
                {!i && (
                  <div className="sk-n-lines">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                )}
              </>
            ) : (
              part
            )}
          </div>
        ))}
        <button
          type="button"
          role="slider"
          disabled={disabled}
          aria-label={label || "Divider"}
          aria-valuemin={20}
          aria-valuemax={80}
          aria-valuenow={amount}
          aria-valuetext={amount + "%"}
          style={{ left: amount + "%" }}
          onPointerDown={(e) => {
            if (!disabled && e.isPrimary && e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
          }}
          onKeyDown={(e) => {
            const map: Record<string, number> = {
              Home: 20,
              End: 80,
              ArrowLeft: amount - 1,
              ArrowRight: amount + 1,
              ArrowDown: amount - 1,
              ArrowUp: amount + 1,
            };
            if (Object.prototype.hasOwnProperty.call(map, e.key)) {
              e.preventDefault();
              change(map[e.key]);
            }
          }}
        >
          <span aria-hidden="true">{amount}</span>
        </button>
      </div>
    </div>
  );
}
