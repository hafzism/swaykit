"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";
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
