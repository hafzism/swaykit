"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  clampDesk,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type RuleFilterProps = DeskInput<{
  operator: ">=" | "<=";
  limit: number;
}> & { threshold?: number; values?: string };
export default function RuleFilter(props: RuleFilterProps) {
  const {
    label = "Threshold",
    finish = "vermilion",
    disabled = false,
    threshold = 54,
    values = "24,38,54,71,89,68,55,36,79,94",
  } = props;

  const [value, change, field] = useDesk<{
    operator: ">=" | "<=";
    limit: number;
  }>(props, { operator: ">=", limit: threshold });

  const list = entriesOf(values, 14, "50").map((v) =>
    clampDesk(Number(v), 0, 100),
  );
  const test = (v: number) =>
    value.operator === ">=" ? v >= value.limit : v <= value.limit;

  return (
    <DeskFrame
      variant="rule-filter"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", paddingBottom: 7 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">
          {list.filter(test).length} / {list.length}
        </output>
      </div>
      <div style={{ ...recess, padding: 9, marginBlock: 9 }}>
        <div
          style={{
            ...gridDesk(list.length, 4),
            alignItems: "end",
            height: 74,
            position: "relative",
          }}
        >
          {list.map((n, i) => (
            <span
              key={i}
              style={{
                background: test(n) ? "var(--beam)" : "#4a5058",
                height: n + "%",
                boxShadow: "0 1px 1px #fff5 inset,0 -3px 8px #0003 inset",
                borderRadius: "3px 3px 0 0",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              width: "100%",
              bottom: value.limit + "%",
              borderTop: "1px dashed #fdf9e9",
              filter: "drop-shadow(0 1px #000)",
            }}
          />
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 44px 1fr",
          gap: 7,
          alignItems: "center",
        }}
      >
        {([">=", "<="] as const).map((op) => (
          <button
            key={op}
            type="button"
            aria-label={op === ">=" ? "At least" : "At most"}
            aria-pressed={op === value.operator}
            onClick={() => change({ ...value, operator: op })}
            style={{ fontSize: 20 }}
          >
            {op === ">=" ? "≥" : "≤"}
          </button>
        ))}
        <label
          style={{
            display: "grid",
            textAlign: "right",
            font: "bold 12px var(--mono)",
          }}
        >
          <output>{value.limit}%</output>
          <input
            aria-label="Threshold"
            type="range"
            value={value.limit}
            onChange={(e) =>
              change({ ...value, limit: e.target.valueAsNumber })
            }
          />
        </label>
      </div>
    </DeskFrame>
  );
}
