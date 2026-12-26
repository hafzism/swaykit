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

export type CommandPaletteProps = NavList & {
  placeholder?: string;
  onAction?: (action: string) => void;
};
export default function CommandPalette({
  label = "Quick actions",
  placeholder = "Find a command",
  options = "New canvas, Duplicate, Export PDF, Close tab",
  disabled = false,
  finish = "atlantic",
  onAction,
}: CommandPaletteProps) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const [query, search] = React.useState("");
  const [index, set] = React.useState(0);
  const [last, done] = React.useState("");
  const [open, display] = React.useState(false);
  const id = React.useId();
  const items = choiceLabels(options).filter((item) =>
    item.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const active = Math.min(index, items.length - 1);
  React.useEffect(() => {
    if (open && !disabled) {
      dialog.current?.showModal();
      input.current?.focus();
    } else dialog.current?.close();
  }, [open, disabled]);
  React.useEffect(() => {
    if (open)
      dialog.current
        ?.querySelector("[aria-selected=true]")
        ?.scrollIntoView({ block: "nearest" });
  }, [active, query, open]);
  function select(value: string) {
    if (disabled || !value) return;
    done(value);
    display(false);
    dialog.current?.close();
    onAction?.(value);
  }
  return (
    <div data-sk-nav="commands" data-finish={finish}>
      <NavSurface
        css={`
          [data-sk-nav="commands"] {
            width: 270px;
            padding: 6px;
            box-shadow: var(--cast);
            border-radius: 17px;
            background: linear-gradient(#3b4046, #111317);
            border: 1px solid #15171e;
          }
          [data-sk-nav="commands"] > button {
            width: 100%;
            height: 66px;
            border-radius: 11px;
            border: 1px solid #111;
            color: white;
            background: linear-gradient(175deg, #515863, #23272e);
            box-shadow:
              inset 0 2px 1px #ffffff4a,
              0 3px 2px #000a;
            gap: 13px;
            padding: 0 12px;
          }
          [data-sk-nav="commands"] > button b {
            height: 40px;
            width: 40px;
            border-radius: 8px;
            display: grid;
            place-items: center;
            flex-shrink: 0;
            font: 600 24px/1 system-ui;
            background: linear-gradient(160deg, var(--bright), var(--accent));
            box-shadow:
              0 4px var(--deep),
              0 5px 5px #0008,
              inset 0 1px 2px #fff8;
          }
          [data-sk-nav="commands"] > button strong {
            font-size: 14px;
            text-align: left;
            flex: 1;
          }
          [data-sk-nav="commands"] > button:active b {
            transform: translateY(2px);
            box-shadow: none;
          }
          [data-sk-nav="commands"] > button span {
            display: block;
            margin-top: 4px;
            font-size: 10px;
            color: #d2d7db;
          }
          [data-sk-nav="commands"] dialog {
            position: fixed;
            inset: 0;
            margin: auto;
            max-width: 94vw;
            width: 394px;
            padding: 8px;
            background: linear-gradient(#2f3339, #191b20);
            border: 1px solid #111;
            border-radius: 15px;
            color: white;
            box-shadow:
              0 18px 60px #0008,
              inset 0 1px 1px #fff5;
            max-height: 94dvh;
            direction: ltr;
            box-sizing: border-box;
          }
          [data-sk-nav="commands"] dialog::backdrop {
            background: #01071168;
            backdrop-filter: blur(4px);
          }
          [data-sk-nav="commands"] dialog > div:first-child {
            display: flex;
            align-items: center;
            gap: 8px;
            padding-left: 11px;
            background: #0f1318;
            box-shadow:
              inset 0 2px 4px #0008,
              0 1px #fff2;
            border-radius: 8px;
          }
          [data-sk-nav="commands"] input {
            flex: 1;
            font-size: 16px;
            height: 44px;
            padding: 4px;
          }
          [data-sk-nav="commands"] input::placeholder {
            color: #b8bfc5;
          }
          [data-sk-nav="commands"] dialog button {
            width: 44px;
          }
          [data-sk-nav="commands"] [role="listbox"] {
            margin: 8px 0 0;
            max-height: min(264px, calc(94dvh - 80px));
            overflow: auto;
            scrollbar-width: thin;
          }
          [data-sk-nav="commands"] [role="option"] {
            display: flex;
            align-items: center;
            justify-content: space-between;
            min-height: 44px;
            padding: 8px 12px;
            cursor: pointer;
            border-radius: 6px;
          }
          [data-sk-nav="commands"] [aria-selected="true"] {
            background: linear-gradient(var(--bright), var(--accent) 55%);
            box-shadow: var(--shine);
          }
          [data-sk-nav="commands"] p {
            margin: 10px;
          }
        `}
      />
      <button
        disabled={disabled}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          search("");
          set(0);
          display(true);
        }}
      >
        <b aria-hidden="true">⌘</b>
        <strong className="sk-n-cut">
          {label || "Commands"}
          <span role="status" className="sk-n-mono sk-n-cut">
            {last || "Select action"}
          </span>
        </strong>
        <NavIcon name="next" />
      </button>
      <dialog
        ref={dialog}
        aria-label={label || "Commands"}
        onClose={() => display(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) display(false);
        }}
      >
        <div>
          <NavIcon name="search" />
          <input
            role="combobox"
            autoComplete="off"
            aria-label={placeholder || "Search"}
            aria-expanded={open}
            aria-controls={id}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? id + active : undefined}
            value={query}
            ref={input}
            placeholder={placeholder}
            onChange={(e) => {
              search(e.target.value);
              set(0);
            }}
            onKeyDown={(e) => {
              if (!items.length || e.nativeEvent.isComposing) return;
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                set(
                  (active + (e.key === "ArrowUp" ? -1 : 1) + items.length) %
                    items.length,
                );
              }
              if (e.key === "Enter") {
                e.preventDefault();
                select(items[active]);
              }
            }}
          />
          <button
            aria-label="Close"
            type="button"
            onClick={() => display(false)}
          >
            <NavIcon name="close" />
          </button>
        </div>
        <div role="listbox" aria-label="Commands" id={id}>
          {items.map((item, i) => (
            <div
              key={item}
              id={id + i}
              aria-selected={i === active}
              role="option"
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") set(i);
              }}
              onClick={() => select(item)}
            >
              <span className="sk-n-cut">{item}</span>
              {active === i && <NavIcon name="return" />}
            </div>
          ))}
        </div>
        {!items.length && <p role="status">No results</p>}
      </dialog>
    </div>
  );
}
