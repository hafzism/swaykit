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

export type ListTransferProps = NavList & {
  source?: string;
  target?: string;
  defaultValue?: string | readonly string[];
  value?: readonly string[];
  onValueChange?: (selected: string[]) => void;
};
export default function ListTransfer({
  label = "Tracks",
  source = "Library",
  target = "Queue",
  options = "Birds, Tides, Dusk, Bloom",
  defaultValue = "Tides, Bloom",
  value,
  onValueChange,
  disabled = false,
  finish = "lacquer",
}: ListTransferProps) {
  const names = choiceLabels(options);
  const [local, set] = React.useState(() => choiceLabels(defaultValue));
  const selected = names.filter((n) => (value ?? local).includes(n));
  const list = React.useRef<HTMLDivElement>(null);
  function move(n: string) {
    const next = selected.includes(n)
      ? selected.filter((k) => k !== n)
      : [...selected, n];
    if (value === undefined) set(next);
    onValueChange?.(next);
    requestAnimationFrame(() =>
      list.current
        ?.querySelector<HTMLButtonElement>(
          '[data-index="' + names.indexOf(n) + '"]',
        )
        ?.focus({ preventScroll: true }),
    );
  }
  return (
    <div
      ref={list}
      data-sk-nav="transfer"
      data-finish={finish}
      role="group"
      aria-label={label || "Transfer"}
    >
      <NavSurface
        css={`
          [data-sk-nav="transfer"] {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 6px;
            border-radius: 12px;
            padding: 9px;
            background: linear-gradient(166deg, #f2f1e9, #afada2);
            box-shadow: var(--cast);
            border: 1px solid #9a978c;
          }
          [data-sk-nav="transfer"] section {
            border-radius: 7px;
            background: #332f2b;
            box-shadow:
              inset 0 3px 6px #090807,
              0 1px white;
            padding: 5px;
          }
          [data-sk-nav="transfer"] header {
            display: flex;
            justify-content: space-between;
            color: #fff;
            padding: 6px 3px;
            margin-bottom: 5px;
            gap: 4px;
          }
          [data-sk-nav="transfer"] b {
            color: #ffbd69;
          }
          [data-sk-nav="transfer"] section > div {
            max-height: 155px;
            overflow: auto;
            scrollbar-width: thin;
            padding-bottom: 4px;
            min-height: 53px;
          }
          [data-sk-nav="transfer"] button {
            width: 100%;
            padding-inline: 6px;
            background: var(--paper);
            box-shadow: var(--lift);
            margin-bottom: 7px;
            border-radius: 5px;
            color: #30241d;
            gap: 4px;
            justify-content: space-between;
          }
          [data-sk-nav="transfer"] button:last-child {
            margin-bottom: 1px;
          }
          [data-sk-nav="transfer"] section + section button {
            background: linear-gradient(var(--bright), var(--accent));
            box-shadow:
              var(--shine),
              0 3px var(--deep);
            color: white;
          }
          [data-sk-nav="transfer"] button:enabled:hover {
            filter: brightness(1.12);
          }
          @container (width < 245px) {
            [data-sk-nav="transfer"] button {
              font-size: 12px;
            }
          }
        `}
      />
      {[source, target].map((title, i) => {
        const items = i ? selected : names.filter((n) => !selected.includes(n));
        return (
          <section key={i} aria-label={title}>
            <header className="sk-n-mono">
              <span className="sk-n-cut">{title}</span>
              <b aria-live="polite">{items.length}</b>
            </header>
            <div>
              {items.map((n) => (
                <button
                  type="button"
                  key={n}
                  data-index={names.indexOf(n)}
                  disabled={disabled}
                  aria-label={"Move " + n + " to " + (i ? source : target)}
                  onClick={() => move(n)}
                >
                  {!!i && <NavIcon name="left" size={13} />}
                  <span className="sk-n-cut">{n}</span>
                  {!i && <NavIcon name="right" size={13} />}
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
