"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
} from "../lib/desk-frame";

export type RowSelectorProps = DeskInput<number[]> & { rows?: string };
export default function RowSelector(props: RowSelectorProps) {
  const {
    label = "Batch select",
    finish = "ivy",
    disabled = false,
    rows = "Portraits,Landscapes,Abstracts",
  } = props;

  const [value, change, field] = useDesk<number[]>(props, [0]);

  const list = entriesOf(rows, 3, "Item");
  const n = list.filter((_, i) => value.includes(i)).length;
  const all = n === list.length;
  const mixed = n > 0 && !all;

  return (
    <DeskFrame
      variant="row-selector"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--paper)",
        padding: "0 0 7px",
        borderRadius: 10,
      }}
    >
      {field}

      <button
        type="button"
        role="checkbox"
        aria-checked={mixed ? "mixed" : all}
        onClick={() => change(all ? [] : list.map((_, i) => i))}
        style={{
          width: "100%",
          background: "var(--coat)",
          color: "#fff",
          borderRadius: "9px 9px 0 0",
          display: "flex",
          padding: "0 12px",
          justifyContent: "start",
          gap: 8,
        }}
      >
        <span
          aria-hidden
          style={{
            fontSize: 17,
            width: 21,
            height: 21,
            border: "1px solid #fff9",
            borderRadius: 5,
            boxShadow: "0 2px 3px #0004 inset",
          }}
        >
          {mixed ? "−" : all ? "✓" : ""}
        </span>
        <span className="dk-id dk-cut">{label}</span>
        <span style={{ marginLeft: "auto", flex: "none" }} className="dk-lit">
          {n}/{list.length}
        </span>
      </button>
      {list.map((name, i) => {
        const chosen = value.includes(i);
        return (
          <button
            key={i}
            type="button"
            role="checkbox"
            aria-checked={chosen}
            onClick={() =>
              change(chosen ? value.filter((k) => k !== i) : [...value, i])
            }
            style={{
              background: chosen ? "var(--beam)" : "none",
              border: 0,
              borderTop: "1px solid #0002",
              width: "100%",
              padding: "0 12px",
              height: 51,
              boxShadow: "none",
              borderRadius: 0,
              justifyContent: "start",
              gap: 8,
            }}
          >
            <span
              aria-hidden
              style={{
                fontSize: 17,
                width: 21,
                height: 21,
                border: "1px solid #0004",
                borderRadius: 5,
                background: chosen ? "var(--tint)" : "white",
                color: "white",
                boxShadow: "0 2px 2px #0003 inset",
                flex: "none",
              }}
            >
              {chosen ? "✓" : ""}
            </span>
            <span className="dk-cut" style={{ fontSize: 14 }}>
              {name}
            </span>
            <span
              aria-hidden
              style={{
                marginLeft: "auto",
                font: "11px var(--mono)",
                color: "#54515a",
              }}
            >
              0{i + 1}
            </span>
          </button>
        );
      })}
    </DeskFrame>
  );
}
