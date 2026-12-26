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

export type TabShelfProps = NavList & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (tab: string) => void;
  onClose?: (tab: string) => void;
  onRestore?: (tab: string) => void;
  panels?: Record<string, React.ReactNode>;
};
export default function TabShelf({
  options = "Sketch, Proof, Print",
  label = "Workspace",
  finish = "moss",
  disabled = false,
  defaultValue,
  value,
  onValueChange,
  onClose,
  onRestore,
  panels,
}: TabShelfProps) {
  const names = choiceLabels(options);
  const [closed, save] = React.useState<string[]>([]);
  const [local, activate] = React.useState(defaultValue);
  const items = names.filter((n) => !closed.includes(n));
  const current = items.find((item) => item === (value ?? local)) ?? items[0];
  const id = React.useId();
  const tabs = React.useRef<HTMLDivElement>(null);
  function select(n: string) {
    if (value === undefined) activate(n);
    onValueChange?.(n);
  }
  function close(n: string) {
    if (disabled || items.length <= 1) return;
    if (current === n)
      select(items[items.indexOf(n) + 1] ?? items[items.indexOf(n) - 1]);
    save([...closed, n]);
    onClose?.(n);
    requestAnimationFrame(() =>
      tabs.current
        ?.querySelector<HTMLButtonElement>("[aria-selected=true]")
        ?.focus(),
    );
  }
  return (
    <div data-sk-nav="tabs" data-finish={finish}>
      <NavSurface
        css={`
          [data-sk-nav="tabs"] {
            border-radius: 15px;
            background: linear-gradient(#343635, #151616);
            padding: 6px;
            box-shadow: var(--cast);
            border: 1px solid #1d1e20;
          }
          [data-sk-nav="tabs"] [role="tablist"] {
            display: flex;
            gap: 3px;
            overflow: auto;
            scrollbar-width: thin;
          }
          [data-sk-nav="tabs"] [role="tablist"] > div {
            display: flex;
            align-items: stretch;
            flex: 1;
            min-width: 91px;
            max-width: 100%;
            background: linear-gradient(#4b4947, #302e2c);
            color: #fff;
            border-radius: 11px 11px 0 0;
            box-shadow: var(--shine);
          }
          [data-sk-nav="tabs"]
            [role="tablist"]
            > div:has([aria-selected="true"]) {
            background: linear-gradient(#fff, #ece9df);
            color: #1e1e20;
          }
          [data-sk-nav="tabs"] [role="tab"] {
            flex: 1;
            padding-left: 7px;
            font-size: 12px;
          }
          [data-sk-nav="tabs"] [role="tab"] + button {
            width: 37px;
            flex-shrink: 0;
          }
          [data-sk-nav="tabs"] button:hover svg {
            background: #8884;
            border-radius: 50%;
          }
          [data-sk-nav="tabs"] [role="tabpanel"] {
            display: flex;
            align-items: center;
            gap: 8px;
            min-height: 81px;
            max-height: 123px;
            overflow: auto;
            padding: 14px;
            background: linear-gradient(#ece9df, #d9d5c7);
            border-radius: 0 0 10px 10px;
          }
          [data-sk-nav="tabs"] [role="tabpanel"] > div {
            min-width: 0;
            flex: 1;
          }
          [data-sk-nav="tabs"] [role="tabpanel"] small {
            display: block;
            color: var(--accent);
            margin-bottom: 5px;
          }
          [data-sk-nav="tabs"] [role="tabpanel"] button {
            width: 46px;
            flex-shrink: 0;
            background: var(--paper);
            border-radius: 50%;
            box-shadow: var(--lift);
          }
        `}
      />
      <div role="tablist" aria-label={label || "Tabs"} ref={tabs}>
        {items.map((n, i) => (
          <div key={n} role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={current === n}
              tabIndex={current === n ? 0 : -1}
              id={id + i}
              aria-controls={id}
              disabled={disabled}
              onClick={() => select(n)}
              onKeyDown={(e) => {
                if (e.key === "Delete") {
                  e.preventDefault();
                  close(n);
                  return;
                }
                const next: Record<string, number> = {
                  ArrowLeft: (i + items.length - 1) % items.length,
                  ArrowRight: (i + 1) % items.length,
                  Home: 0,
                  End: items.length - 1,
                };
                if (Object.prototype.hasOwnProperty.call(next, e.key)) {
                  e.preventDefault();
                  select(items[next[e.key]]);
                  tabs.current
                    ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
                    [next[e.key]].focus();
                }
              }}
            >
              <span className="sk-n-cut">{n}</span>
            </button>
            <button
              type="button"
              aria-label={"Close " + n}
              disabled={disabled || items.length === 1}
              onClick={() => close(n)}
            >
              <NavIcon name="close" size={15} />
            </button>
          </div>
        ))}
      </div>
      {current && (
        <section
          role="tabpanel"
          tabIndex={0}
          id={id}
          aria-labelledby={id + items.indexOf(current)}
        >
          <div>
            {panels && Object.prototype.hasOwnProperty.call(panels, current) ? (
              panels[current]
            ) : (
              <>
                <small className="sk-n-mono sk-n-cut">
                  {label} / {items.length}
                </small>
                <strong className="sk-n-cut">{current}</strong>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Restore last closed tab"
            disabled={disabled || !closed.length}
            onClick={() => {
              const n = closed[closed.length - 1];
              if (n) {
                save(closed.slice(0, -1));
                select(n);
                onRestore?.(n);
              }
            }}
          >
            <NavIcon name="reset" />
          </button>
        </section>
      )}
    </div>
  );
}
