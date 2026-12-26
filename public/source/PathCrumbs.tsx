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

export type PathCrumbsProps = NavList & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (option: string) => void;
};
export default function PathCrumbs({
  options = "Home, Studio, Prints",
  value,
  defaultValue,
  label = "Path",
  finish = "moss",
  disabled = false,
  onValueChange,
}: PathCrumbsProps) {
  const items = choiceLabels(options);
  const [picked, pick] = React.useState(defaultValue);
  const current =
    items.find((o) => o === (value ?? picked)) ?? items[items.length - 1];
  const track = React.useRef<HTMLOListElement>(null);
  React.useEffect(() => {
    const row = track.current;
    const active = row?.querySelector(
      "button[aria-current=page]",
    ) as HTMLButtonElement | null;
    if (row && active)
      row.scrollLeft =
        active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [current, options]);
  return (
    <nav aria-label={label || "Path"} data-sk-nav="crumbs" data-finish={finish}>
      <NavSurface
        css={`
          [data-sk-nav="crumbs"] {
            padding: 8px 6px 5px;
            background: linear-gradient(
              #928d84,
              #efefe8 12%,
              #c8c6bd 80%,
              #99978c
            );
            border: 1px solid #756e66;
            box-shadow: var(--cast);
            border-radius: 15px;
          }
          [data-sk-nav="crumbs"] ol {
            display: flex;
            position: relative;
            overflow-x: auto;
            scroll-snap-type: x proximity;
            scrollbar-width: thin;
            gap: 2px;
            margin: 0;
            padding: 4px;
            list-style: none;
            background: linear-gradient(#151413, #504b44);
            border-radius: 10px;
            border-bottom: 1px solid #fffa;
          }
          [data-sk-nav="crumbs"] li {
            flex: 1 0 auto;
            max-width: 80%;
            scroll-snap-align: center;
            position: relative;
            filter: drop-shadow(0 3px 0 #756f67);
          }
          [data-sk-nav="crumbs"] button {
            font-size: 12px;
            width: 100%;
            max-width: 100%;
            padding: 0 14px 0 23px;
            border-radius: 4px;
            background: var(--paper);
            box-shadow: var(--shine);
            clip-path: polygon(
              0 0,
              calc(100% - 13px) 0,
              100% 50%,
              calc(100% - 13px) 100%,
              0 100%,
              13px 50%
            );
            margin-left: -7px;
          }
          [data-sk-nav="crumbs"] li:first-child button {
            margin-left: 0;
            padding-left: 9px;
            clip-path: polygon(
              0 0,
              calc(100% - 13px) 0,
              100% 50%,
              calc(100% - 13px) 100%,
              0 100%
            );
          }
          [data-sk-nav="crumbs"] button[aria-current="page"] {
            color: white;
            text-shadow: 0 1px var(--deep);
            background: linear-gradient(var(--bright), var(--accent) 48%);
            box-shadow: inset 0 2px 4px #0003;
          }
          [data-sk-nav="crumbs"] button:focus-visible {
            outline: none;
            box-shadow: inset 0 0 0 4px #57afff;
          }
          [data-sk-nav="crumbs"] button:enabled:hover {
            filter: brightness(1.09);
          }
          @container (width < 266px) {
            [data-sk-nav="crumbs"] li:first-child button span {
              display: none;
            }
          }
        `}
      />
      <ol ref={track}>
        {items.map((n, i) => (
          <li key={n}>
            <button
              type="button"
              disabled={disabled}
              aria-current={n === current ? "page" : undefined}
              aria-label={n}
              title={n}
              onClick={() => {
                if (value === undefined) pick(n);
                onValueChange?.(n);
              }}
            >
              {!i && <NavIcon name="home" />}
              <span className="sk-n-cut">{n}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
