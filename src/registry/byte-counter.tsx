"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { DecimalField } from "../lib/kit-number";

export type ByteCounterProps = KitProps<{
  amount: number;
  unit: number;
  binary: boolean;
}> & { binaryUnits?: boolean };
export default function ByteCounter(props: ByteCounterProps) {
  const {
    label = "Storage units",
    finish = "ocean",
    binaryUnits = true,
  } = props;
  const [entry, update, field] = useEntry(props, {
    amount: 16,
    unit: 2,
    binary: binaryUnits,
  });

  const units = entry.binary
    ? ["B", "KiB", "MiB", "GiB", "TiB"]
    : ["B", "kB", "MB", "GB", "TB"];
  const n = entry.amount * (entry.binary ? 1024 : 1000) ** entry.unit;

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="byte-counter"
      accent="#b3e4ff"
    >
      {field}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 73px", gap: 6 }}>
        <DecimalField
          value={entry.amount}
          title="File size"
          max={8191}
          set={(amount) => update({ ...entry, amount })}
        />
        <select
          aria-label="Unit"
          value={entry.unit}
          onChange={(e) => update({ ...entry, unit: Number(e.target.value) })}
        >
          {units.map((u, i) => (
            <option value={i} key={u}>
              {u}
            </option>
          ))}
        </select>
      </div>
      <output className="kt-screen" style={{ marginBlock: 8 }}>
        {Math.round(n).toLocaleString("en-US")} B
      </output>
      <div className="kt-row">
        {["1000", "1024"].map((v, i) => (
          <button
            type="button"
            key={v}
            aria-pressed={!!i === entry.binary}
            onClick={() => update({ ...entry, binary: !!i })}
          >
            {v}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
