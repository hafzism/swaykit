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

export type SortBy = { column: string; direction: "ascending" | "descending" };
export type SortHeaderProps = NavList & {
  value?: SortBy;
  defaultColumn?: string;
  descending?: boolean;
  onSort?: (sort: SortBy) => void;
};
export default function SortHeader({
  label = "Sort by",
  options = "Name,Size,Date",
  value,
  defaultColumn = "Name",
  descending = false,
  disabled = false,
  finish = "atlantic",
  onSort,
}: SortHeaderProps) {
  const names = choiceLabels(options);
  const [local, set] = React.useState<SortBy>({
    column: defaultColumn,
    direction: descending ? "descending" : "ascending",
  });
  const current = value ?? local;
  const key = names.includes(current.column) ? current.column : names[0];
  return (
    <div
      data-sk-nav="sort"
      data-finish={finish}
      role="group"
      aria-label={label || "Sort"}
    >
      <NavSurface
        css={`
          [data-sk-nav="sort"] {
            border-radius: 12px;
            padding: 11px 7px 8px;
            background: linear-gradient(154deg, #f8f7f4, #acaea9);
            box-shadow: var(--cast);
            border: 1px solid #99978c;
          }
          [data-sk-nav="sort"] header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin: 0 5px 10px;
            gap: 8px;
          }
          [data-sk-nav="sort"] header:after {
            content: "";
            width: 27%;
            height: 7px;
            background: repeating-linear-gradient(
              90deg,
              #262524 0 2px,
              #fff9 2px 3px,
              transparent 3px 5px
            );
          }
          [data-sk-nav="sort"] > div {
            display: flex;
            overflow-x: auto;
            scrollbar-width: thin;
            gap: 4px;
            background: #1e1f22;
            padding: 4px 4px 8px;
            border-radius: 8px;
          }
          [data-sk-nav="sort"] button {
            flex: 1;
            min-width: 57px;
            font-size: 12px;
            background: linear-gradient(#55595b, #33373c);
            color: white;
            box-shadow:
              var(--shine),
              0 3px 0 #181a1f,
              0 4px 3px #000c;
            border-radius: 5px;
            padding: 0 3px;
            gap: 1px;
          }
          [data-sk-nav="sort"] button[aria-pressed="true"] {
            background: linear-gradient(var(--bright), var(--accent));
            box-shadow:
              var(--shine),
              0 1px 0 var(--deep);
            translate: 0 2px;
          }
          [data-sk-nav="sort"] button svg {
            transition: transform 0.25s;
          }
          [data-sk-nav="sort"] button[data-desc="true"] svg {
            transform: rotateX(180deg);
          }
        `}
      />
      <header className="sk-n-mono">
        <span className="sk-n-cut">{label}</span>
      </header>
      <div>
        {names.map((n) => (
          <button
            type="button"
            key={n}
            disabled={disabled}
            aria-pressed={key === n}
            data-desc={current.direction === "descending"}
            aria-label={n + (key === n ? ", " + current.direction : "")}
            onClick={() => {
              const next: SortBy = {
                column: n,
                direction:
                  n === key && current.direction === "ascending"
                    ? "descending"
                    : "ascending",
              };
              if (value === undefined) set(next);
              onSort?.(next);
            }}
          >
            <span className="sk-n-cut">{n}</span>
            {key === n && <NavIcon name="up" size={15} />}
          </button>
        ))}
      </div>
    </div>
  );
}
