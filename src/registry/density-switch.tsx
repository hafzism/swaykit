"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  clampDesk,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type DensitySwitchProps = DeskInput<number> & {
  height?: number;
  rows?: string;
};
export default function DensitySwitch(props: DensitySwitchProps) {
  const {
    label = "Display density",
    finish = "peat",
    disabled = false,
    height = 36,
    rows = "Library,Collections,Favorites,Archive,Inbox,Trash",
  } = props;

  const [value, change, field] = useDesk<number>(props, height);

  const list = entriesOf(rows, 10, "Record");
  const h = clampDesk(value, 24, 56);

  return (
    <DeskFrame
      variant="density-switch"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", padding: 11, borderRadius: 14 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{h}px</output>
      </div>
      <div
        style={{
          height: 112,
          overflowY: "auto",
          background: "#fffef7",
          marginBlock: 8,
          borderRadius: 6,
          boxShadow: "0 2px 6px #0004 inset,0 1px white",
        }}
      >
        {list.map((name, i) => (
          <div
            key={i}
            style={{
              height: h,
              paddingInline: 9,
              display: "grid",
              gridTemplateColumns: "25px minmax(0,1fr) 24px",
              alignItems: "center",
              borderBottom: "1px solid #0002",
              transition: "height .2s",
            }}
          >
            <span
              style={{
                display: "block",
                height: 13,
                width: 13,
                background: i % 2 ? "var(--tint)" : "var(--base)",
                borderRadius: i % 3 ? 3 : "50%",
                boxShadow: "0 1px 2px #0003",
              }}
            />
            <span className="dk-cut">{name}</span>
            <span style={{ font: "12px var(--mono)" }}>
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
      <div style={gridDesk(3)}>
        {[28, 36, 52].map((n, i) => (
          <button
            type="button"
            key={n}
            aria-label={["Compact", "Regular", "Spacious"][i]}
            aria-pressed={n === h}
            onClick={() => change(n)}
          >
            <svg width="25" height="22" aria-hidden>
              {seq(4 - i).map((j) => (
                <rect
                  key={j}
                  x="0"
                  width="25"
                  y={(j * 22) / (4 - i)}
                  height={3 + i * 1.5}
                  fill="currentColor"
                  rx="1"
                />
              ))}
            </svg>
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
