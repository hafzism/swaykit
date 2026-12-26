"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
} from "../lib/desk-frame";

export type SortChainProps = DeskInput<
  { field: string; descending: boolean }[]
> & { fields?: string };
export default function SortChain(props: SortChainProps) {
  const {
    label = "Sort order",
    finish = "marine",
    disabled = false,
    fields = "Status,Date,Title",
  } = props;
  const names = Array.from(new Set(entriesOf(fields, 3, "Name,Date")));
  const [value, change, field] = useDesk<
    { field: string; descending: boolean }[]
  >(
    props,
    names.map((field, i) => ({ field, descending: i === 1 })),
  );

  function promote(index: number) {
    const next = value.slice();
    const [item] = next.splice(index, 1);
    next.splice(index - 1, 0, item);
    change(next);
  }

  return (
    <DeskFrame
      variant="sort-chain"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        color: "white",
        borderRadius: 12,
        padding: "13px 10px",
      }}
    >
      {field}

      <div className="dk-line" style={{ margin: "0 3px 10px" }}>
        <span className="dk-id dk-cut">{label}</span>
        <span style={{ flex: "none", font: "bold 12px var(--mono)" }}>
          1 → {value.length}
        </span>
      </div>
      <div style={{ display: "grid", gap: 7 }}>
        {value.map(({ field, descending }, i) => (
          <div
            key={field}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) 45px 45px",
              gap: 4,
              alignItems: "center",
              borderRadius: 6,
              padding: 3,
              background: "var(--paper)",
              boxShadow: "0 2px 1px #0006,0 4px 5px #0003",
              color: "#2d2c28",
            }}
          >
            <span className="dk-cut" style={{ paddingInline: 5 }}>
              <span
                style={{
                  font: "bold 11px var(--mono)",
                  color: "var(--tint)",
                  marginRight: 7,
                }}
              >
                0{i + 1}
              </span>
              {field}
            </span>
            <button
              type="button"
              aria-pressed={descending}
              aria-label={field + " descending"}
              onClick={() =>
                change(
                  value.map((r, j) =>
                    i === j ? { ...r, descending: !descending } : r,
                  ),
                )
              }
              style={{ font: "bold 13px var(--mono)" }}
            >
              {descending ? "Z↓" : "A↑"}
            </button>
            <button
              type="button"
              aria-label={"Move " + field + " up"}
              disabled={!i}
              onClick={() => promote(i)}
              style={{ fontSize: 18 }}
            >
              ↑
            </button>
          </div>
        ))}
      </div>
    </DeskFrame>
  );
}
