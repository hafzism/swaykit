"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
} from "../lib/desk-frame";

export type FontCabinetProps = DeskInput<string> & {
  sample?: string;
  faces?: string;
};
export default function FontCabinet(props: FontCabinetProps) {
  const {
    label = "Type cabinet",
    finish = "peat",
    disabled = false,
    sample = "Studio 03",
    faces = "Georgia,Arial,Courier New",
  } = props;
  const families = entriesOf(faces, 3, "serif,sans-serif,monospace");
  const [value, change, field] = useDesk<string>(props, families[0]);

  return (
    <DeskFrame
      variant="font-cabinet"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        padding: 0,
        borderRadius: 10,
        width: 265,
      }}
    >
      {field}

      <div
        className="dk-line"
        style={{
          background: "#ffffff15",
          padding: "9px 11px",
          borderRadius: "7px 7px 0 0",
          borderBottom: "2px solid #0009",
        }}
      >
        <span
          className="dk-cut"
          style={{ font: "italic bold 18px var(--serif)", color: "#fff7ec" }}
        >
          {label}
        </span>
        <span
          style={{
            boxShadow: "0 1px 0 #fff6 inset,0 2px 2px #0009",
            borderRadius: 4,
            padding: "3px 7px",
            background: "linear-gradient(#e0b275,#ffebbd 50%,#d69954)",
            font: "bold 11px var(--mono)",
          }}
        >
          Aa
        </span>
      </div>
      <div style={{ padding: "4px 8px 10px", display: "grid", gap: 4 }}>
        {families.map((font, i) => (
          <button
            type="button"
            aria-pressed={font === value}
            key={i}
            onClick={() => change(font)}
            style={{
              justifyContent: "space-between",
              height: 52,
              padding: "0 9px",
              color: font === value ? "var(--tint)" : "#4a4031",
              background:
                "repeating-linear-gradient(0deg,#2b241507 0 1px,transparent 1px 4px),linear-gradient(135deg,#fff2d5,#f8efd9)",
              boxShadow:
                font === value
                  ? "0 1px #fff6 inset,0 4px #aa9368,0 8px 8px #0007"
                  : "0 2px #a59475,0 2px 2px #0006",
              transform:
                font === value ? "translateX(-2%) scale(1.04)" : "scale(.975)",
              zIndex: font === value ? 1 : 0,
              borderRadius: 4,
            }}
            aria-label={font}
          >
            <span
              className="dk-cut"
              style={{
                fontFamily: font,
                fontSize: "clamp(21px,11cqw,29px)",
                fontWeight: 400,
                letterSpacing: "-.05em",
              }}
            >
              {sample}
            </span>
            <span
              style={{
                maxWidth: "36%",
                font: "11px var(--mono)",
                textAlign: "right",
              }}
              className="dk-cut"
            >
              {font.split(",")[0]}
            </span>
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
