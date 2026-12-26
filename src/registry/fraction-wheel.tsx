"use client";

import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";
import { DecimalField } from "../lib/kit-number";

export type FractionWheelProps = KitProps<{ parts: number; whole: number }> & {
  slices?: number;
};
export default function FractionWheel(props: FractionWheelProps) {
  const { label = "Fractions", finish = "porcelain", slices = 8 } = props;
  const [entry, update, field] = useEntry(props, { parts: 3, whole: slices });

  const whole = bound(Math.round(entry.whole), 2, 12);
  const parts = bound(Math.round(entry.parts), 0, whole);
  function point(i: number) {
    const a = (2 * Math.PI * i) / whole;
    return 80 + 74 * Math.sin(a) + " " + (80 - 74 * Math.cos(a));
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="fraction-wheel"
      accent="#006579"
    >
      {field}

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <svg
          aria-label="Fraction"
          viewBox="0 0 160 160"
          style={{ width: "60%", filter: "drop-shadow(0 4px 1px #0006)" }}
        >
          {sequence(whole).map((i) => (
            <path
              key={i}
              style={{ cursor: "pointer" }}
              d={"M80 80L" + point(i) + "A74 74 0 0 1 " + point(i + 1) + "Z"}
              fill={i < parts ? "#f66b30" : "#fbf6d8"}
              stroke="#412918"
              strokeWidth="1.5"
              onClick={() =>
                update({ whole, parts: i + 1 === parts ? i : i + 1 })
              }
            />
          ))}
        </svg>
        <div style={{ flex: 1, display: "grid", gap: 5 }}>
          <DecimalField
            title="Numerator"
            value={parts}
            max={whole}
            step={1}
            set={(v) => update({ whole, parts: v })}
          />
          <div style={{ height: 2, background: "currentColor" }} />
          <DecimalField
            title="Denominator"
            value={whole}
            min={2}
            max={12}
            step={1}
            set={(v) => update({ whole: v, parts: Math.min(parts, v) })}
          />
          <output style={{ textAlign: "center" }}>
            {((100 * parts) / whole).toFixed(1)}%
          </output>
        </div>
      </div>
    </KitPanel>
  );
}
