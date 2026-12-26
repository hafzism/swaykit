"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { offsetClock } from "../lib/kit-date";

export type TimeOffsetProps = KitProps<{ base: string; offset: number }> & {
  hours?: number;
};
export default function TimeOffset(props: TimeOffsetProps) {
  const {
    label = "Time difference",
    finish = "porcelain",
    hours = 5.5,
  } = props;
  const [entry, update, field] = useEntry(props, {
    base: "18:30",
    offset: hours,
  });

  const result = offsetClock(entry.base, entry.offset);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="time-offset"
      accent="#92e9c4"
    >
      {field}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <input
          style={{ paddingInline: 2 }}
          type="time"
          aria-label="Base time"
          value={entry.base}
          onChange={(e) => {
            if (e.target.value) update({ ...entry, base: e.target.value });
          }}
        />
        <output className="kt-screen" style={{ paddingInline: 0 }}>
          {result.time}
        </output>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          font: "bold 12px monospace",
          marginTop: 12,
        }}
      >
        <span>
          {entry.offset > 0 ? "+" : ""}
          {entry.offset} h
        </span>
        <span>
          {result.day > 0
            ? "Next day"
            : result.day < 0
              ? "Day before"
              : "Same day"}
        </span>
      </div>
      <input
        aria-label="Hour shift"
        type="range"
        min={-12}
        max={14}
        step={0.25}
        value={entry.offset}
        style={{ accentColor: "#1c5d53" }}
        onChange={(e) => update({ ...entry, offset: Number(e.target.value) })}
      />
    </KitPanel>
  );
}
