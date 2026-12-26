"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";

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
