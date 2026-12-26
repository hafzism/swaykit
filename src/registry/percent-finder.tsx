"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { DecimalField, tidy } from "../lib/kit-number";

export type PercentFinderProps = KitProps<{
  base: number;
  percent: number;
  mode: string;
}> & { rate?: number };
export default function PercentFinder(props: PercentFinderProps) {
  const { label = "Percentage", finish = "cherry", rate = 25 } = props;
  const [entry, update, field] = useEntry(props, {
    base: 240,
    percent: rate,
    mode: "of",
  });

  const amount = (entry.percent * entry.base) / 100;
  const result =
    entry.mode === "of"
      ? amount
      : entry.base + (entry.mode === "add" ? amount : -amount);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="percent-finder"
      accent="#ffdf91"
    >
      {field}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
        <label>
          Base
          <DecimalField
            title="Base"
            value={entry.base}
            set={(base) => update({ ...entry, base })}
          />
        </label>
        <label>
          Percent
          <DecimalField
            title="Percent"
            max={1000}
            value={entry.percent}
            set={(percent) => update({ ...entry, percent })}
          />
        </label>
      </div>
      <div className="kt-row" style={{ marginBlock: 8 }}>
        {["of", "add", "subtract"].map((mode, i) => (
          <button
            type="button"
            aria-pressed={entry.mode === mode}
            key={mode}
            onClick={() => update({ ...entry, mode })}
          >
            {["% of", "+ %", "− %"][i]}
          </button>
        ))}
      </div>
      <output className="kt-screen" style={{ fontSize: 21 }}>
        {tidy(result)}
      </output>
    </KitPanel>
  );
}
