"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";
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
