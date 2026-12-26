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

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type SpeedDialProps = NavList & {
  onAction?: (action: string) => void;
  defaultOpen?: boolean;
};
export default function SpeedDial({
  label = "Create",
  options = "Draft,Folder,Project",
  disabled = false,
  finish = "lacquer",
  defaultOpen = false,
  onAction,
}: SpeedDialProps) {
  const items = choiceLabels(options);
  const [open, toggle] = React.useState(defaultOpen);
  const [last, done] = React.useState("");
  const id = React.useId();
  const ref = React.useRef<HTMLButtonElement>(null);
  const show = open && !disabled;
  function close() {
    ref.current?.focus({ preventScroll: true });
    toggle(false);
  }
  return (
    <div
      data-sk-nav="dial"
      data-finish={finish}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      <NavSurface
        css={`
          [data-sk-nav="dial"] {
            width: 278px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 9px;
          }
          [data-sk-nav="dial"] > button {
            background: linear-gradient(
              156deg,
              var(--bright) 9%,
              var(--accent) 56%
            );
            width: 70px;
            height: 70px;
            border-radius: 50%;
            color: white;
            box-shadow:
              var(--shine),
              0 5px 0 var(--deep),
              0 8px 0 #232327,
              0 14px 18px #0004;
          }
          [data-sk-nav="dial"] > button svg {
            transition: transform 0.24s cubic-bezier(0.2, 1.5, 0.6, 1);
          }
          [data-sk-nav="dial"] > button[aria-expanded="true"] svg {
            transform: rotate(135deg);
          }
          [data-sk-nav="dial"] > button:enabled:active {
            transform: translateY(5px);
          }
          [data-sk-nav="dial"] [role="group"] {
            order: -1;
            width: 100%;
            display: flex;
            justify-content: center;
            padding: 10px 5px 14px;
            gap: 5px;
            flex-wrap: wrap;
            max-height: 122px;
            overflow: auto;
          }
          [data-sk-nav="dial"] [role="group"][hidden] {
            display: none;
          }
          [data-sk-nav="dial"] [role="group"] button {
            background: var(--paper);
            box-shadow: var(--lift);
            border-radius: 11px;
            flex: 1 1 52px;
            max-width: 110px;
            padding: 5px;
            font-size: 12px;
            animation: sk-nav-pop 0.26s cubic-bezier(0.2, 1.42, 0.6, 1) both;
          }
          [data-sk-nav="dial"] [role="group"] button:hover {
            background: #fff;
          }
          [data-sk-nav="dial"] [role="status"] {
            padding-top: 6px;
            max-width: 100%;
          }
          @keyframes sk-nav-pop {
            from {
              opacity: 0;
              translate: 0 13px;
              scale: 0.66;
            }
          }
        `}
      />
      <button
        type="button"
        ref={ref}
        aria-label={label || "Actions"}
        disabled={disabled || !items.length}
        aria-expanded={show}
        aria-controls={id}
        onClick={() => toggle(!open)}
      >
        <NavIcon name="plus" size={34} />
      </button>
      <div id={id} role="group" hidden={!show} aria-label={label || "Actions"}>
        {items.map((name, i) => (
          <button
            key={name}
            type="button"
            style={{ animationDelay: Math.min(i, 6) * 31 + "ms" }}
            onClick={() => {
              close();
              done(name);
              onAction?.(name);
            }}
          >
            <span className="sk-n-cut">{name}</span>
          </button>
        ))}
      </div>
      <span className="sk-n-cut sk-n-mono" role="status">
        {last || label}
      </span>
    </div>
  );
}
