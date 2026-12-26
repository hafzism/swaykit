"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  gridDesk,
} from "../lib/desk-frame";

export type BoxModelProps = DeskInput<{
  margin: number;
  border: number;
  padding: number;
}> & { content?: number };
export default function BoxModel(props: BoxModelProps) {
  const {
    label = "Box model",
    finish = "ivy",
    disabled = false,
    content = 200,
  } = props;

  const [value, change, field] = useDesk<{
    margin: number;
    border: number;
    padding: number;
  }>(props, { margin: 12, border: 3, padding: 16 });

  const [active, choose] = React.useState<keyof typeof value>("padding");

  return (
    <DeskFrame
      variant="box-model"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ paddingBottom: 2, background: "var(--paper)", borderRadius: 9 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">{value[active]}px</span>
      </div>
      <div
        style={{
          ...gridDesk(2),
          gridTemplateColumns: "34% minmax(0,1fr)",
          marginTop: 8,
        }}
      >
        <div style={{ display: "grid", gap: 5 }}>
          {(["margin", "border", "padding"] as const).map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={active === k}
              onClick={() => choose(k)}
            >
              <span className="dk-cut">{k}</span>
            </button>
          ))}
        </div>
        <div
          style={{
            background: "#ebaf77",
            border: "1px dashed #362e28",
            padding: clampDesk(value.margin, 0, 32) * 0.36 + 5,
            display: "grid",
          }}
        >
          <div
            style={{
              background: "#edd876",
              padding: clampDesk(value.border, 0, 32) * 0.36 + 5,
              display: "grid",
            }}
          >
            <div
              style={{
                background: "#a3d4a5",
                padding: clampDesk(value.padding, 0, 32) * 0.36 + 5,
                display: "grid",
              }}
            >
              <div
                style={{
                  background: "#7db5f2",
                  display: "grid",
                  placeItems: "center",
                  font: "bold 11px var(--mono)",
                  minWidth: 0,
                }}
              >
                <span className="dk-cut">{content}px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <input
        type="range"
        aria-label={active}
        value={value[active]}
        max="32"
        onChange={(e) => change({ ...value, [active]: e.target.valueAsNumber })}
      />
    </DeskFrame>
  );
}
