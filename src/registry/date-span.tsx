"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { isCalendarDate } from "../lib/calendar-date";

export type DateSpanProps = KitProps<{ from: string; to: string }> & {
  start?: string;
  end?: string;
};
export default function DateSpan(props: DateSpanProps) {
  const {
    label = "Trip dates",
    finish = "fern",
    start = "2026-06-08",
    end = "2026-06-12",
  } = props;
  const [entry, update, field] = useEntry(props, { from: start, to: end });

  const from = isCalendarDate(entry.from) ? entry.from : "";
  const to = isCalendarDate(entry.to) ? entry.to : "";
  const days = (Date.parse(to) - Date.parse(from)) / 86400000;

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="date-span"
      accent="#ffd895"
    >
      {field}

      {(["from", "to"] as const).map((key) => (
        <label
          key={key}
          style={{
            display: "grid",
            gridTemplateColumns: "48px minmax(0,1fr)",
            alignItems: "center",
            gap: 5,
            marginBottom: 7,
            font: "bold 13px monospace",
          }}
        >
          {key.toUpperCase()}
          <input
            aria-label={key}
            type="date"
            style={{ paddingInline: 4 }}
            min={key === "to" ? from : undefined}
            value={key === "from" ? from : to}
            onChange={(e) => {
              const v = e.target.value;
              const next = { from, to, [key]: v };
              if (next.to && next.from && next.to < next.from)
                next[key === "from" ? "to" : "from"] = v;
              update(next);
            }}
          />
        </label>
      ))}
      <output className="kt-screen">
        {days >= 0 ? days + " night" + (days === 1 ? "" : "s") : "Choose dates"}
      </output>
    </KitPanel>
  );
}
