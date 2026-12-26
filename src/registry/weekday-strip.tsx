"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";

export type WeekdayStripProps = KitProps<number[]> & { monday?: boolean };
export default function WeekdayStrip(props: WeekdayStripProps) {
  const { label = "Repeat", finish = "porcelain", monday = true } = props;
  const [entry, update, field] = useEntry(props, [1, 3, 5]);

  const week = "Sun Mon Tue Wed Thu Fri Sat".split(" ");
  const selected = week.map((_, i) => i).filter((i) => entry.includes(i));

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="weekday-strip"
      accent="#b9eb91"
    >
      {field}

      <div style={{ display: "flex", gap: 3, marginBottom: 10 }}>
        {week.map((_, i) => {
          const d = (i + Number(monday)) % 7;
          const on = selected.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-label={week[d]}
              aria-pressed={on}
              style={{
                padding: 0,
                height: 67,
                flex: 1,
                font: "bold 14px monospace",
                gap: 4,
              }}
              onClick={() =>
                update(
                  on
                    ? selected.filter((v) => v !== d)
                    : [...selected, d].sort(),
                )
              }
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  background: on ? "#a6f56f" : "#9e9c99",
                  boxShadow: on ? "0 0 12px #70ff25" : "0 1px 2px #444 inset",
                  borderRadius: 9,
                }}
              />
              {week[d][0]}
            </button>
          );
        })}
      </div>
      <div className="kt-row">
        {[
          ["Weekdays", 1, 2, 3, 4, 5],
          ["All", 0, 1, 2, 3, 4, 5, 6],
          ["Clear"],
        ].map(([v, ...days]) => (
          <button
            key={v}
            style={{
              fontSize: "clamp(10px,4.7cqw,12px)",
              padding: "3px 2px",
              flex: v === "Weekdays" ? 1.5 : 1,
            }}
            type="button"
            onClick={() => update(days as number[])}
          >
            {v}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
