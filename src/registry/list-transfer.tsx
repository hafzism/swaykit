"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";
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
