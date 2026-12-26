"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type ColumnPickerProps = DeskInput<string[]> & { columns?: string };
export default function ColumnPicker(props: ColumnPickerProps) {
  const {
    label = "Visible columns",
    finish = "ink",
    disabled = false,
    columns = "SKU,Item,Pack,Stock",
  } = props;
  const names = Array.from(new Set(entriesOf(columns, 4, "Name,Code")));
  const [value, change, field] = useDesk<string[]>(
    props,
    names.filter((_, i) => i !== 2),
  );

  const visible = names.filter((n) => value.includes(n));

  return (
    <DeskFrame
      variant="column-picker"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--anvil)",
        color: "white",
        borderRadius: 11,
        padding: 10,
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <output className="dk-lit">
          {visible.length} / {names.length}
        </output>
      </div>
      <div
        style={{
          ...gridDesk(visible.length || 1, 3),
          margin: "9px 0",
          padding: 5,
          background: "#0b0e17",
          boxShadow: "0 1px #fff4,0 2px 4px #000 inset",
          borderRadius: 6,
          minHeight: 71,
        }}
      >
        {visible.map((n, i) => (
          <div
            key={n}
            style={{
              minWidth: 0,
              background: "#343744",
              borderRadius: 2,
              display: "grid",
              gap: 4,
              padding: "3px 4px 6px",
            }}
          >
            <div
              className="dk-cut"
              style={{ font: "bold 11px var(--mono)", color: "var(--beam)" }}
            >
              {n}
            </div>
            {seq(3).map((k) => (
              <div
                key={k}
                style={{
                  height: 4,
                  width: 45 + (((k + i * 2) * 11) % 55) + "%",
                  background: "#858a9a",
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div style={gridDesk(2)}>
        {names.map((n, i) => (
          <button
            type="button"
            key={n}
            aria-pressed={value.includes(n)}
            disabled={visible.length === 1 && n === visible[0]}
            onClick={() =>
              change(
                names.filter((k) =>
                  n === k ? !value.includes(k) : value.includes(k),
                ),
              )
            }
            style={{ justifyContent: "start", paddingInline: 8 }}
          >
            <span
              style={{
                font: "12px var(--mono)",
                padding: 3,
                border: "1px solid currentColor",
                borderRadius: 4,
              }}
            >
              {String.fromCharCode(i + 65)}
            </span>
            <span className="dk-cut">{n}</span>
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
