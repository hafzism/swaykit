"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type TextLayoutProps = DeskInput<{
  textAlign: "left" | "center" | "right" | "justify";
  lineHeight: number;
}> & { sample?: string; leading?: number };
export default function TextLayout(props: TextLayoutProps) {
  const {
    label = "Paragraph",
    finish = "peat",
    disabled = false,
    sample = "From the upper deck the last of the islands looked like scraps of green velvet.",
    leading = 1.4,
  } = props;

  const [value, change, field] = useDesk<{
    textAlign: "left" | "center" | "right" | "justify";
    lineHeight: number;
  }>(props, { textAlign: "left", lineHeight: leading });

  return (
    <DeskFrame
      variant="text-layout"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "linear-gradient(90deg,#eee7d6 0%,#fffcef 7%)",
        borderRadius: "4px 9px 9px 4px",
        boxShadow: "0 2px #ccc7b7,0 4px #fcf9e9,0 5px #bcb49e,0 9px 15px #0004",
        padding: "11px 12px 13px 17px",
      }}
    >
      {field}

      <div
        className="dk-line"
        style={{ paddingBottom: 6, borderBottom: "1px solid #afa388" }}
      >
        <span
          className="dk-cut"
          style={{ font: "italic 18px var(--serif)", color: "var(--tint)" }}
        >
          {label}
        </span>
        <output style={{ font: "bold 12px var(--mono)" }}>
          {value.lineHeight.toFixed(1)}×
        </output>
      </div>
      <div
        style={{
          height: 88,
          marginTop: 7,
          textAlign: value.textAlign,
          font: "16px var(--serif)",
          lineHeight: value.lineHeight,
          overflowY: "auto",
          letterSpacing: "normal",
        }}
      >
        {sample}
      </div>
      <input
        aria-label="Line height"
        type="range"
        min="1"
        max="2"
        step=".1"
        value={value.lineHeight}
        onChange={(e) =>
          change({ ...value, lineHeight: e.target.valueAsNumber })
        }
      />
      <div style={gridDesk(4)}>
        {(["left", "center", "right", "justify"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={value.textAlign === k}
            aria-label={"Align " + k}
            onClick={() => change({ ...value, textAlign: k })}
          >
            <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden>
              {seq(4).map((i) => (
                <rect
                  key={i}
                  x={
                    !(i % 2) || k === "justify"
                      ? 0
                      : k === "left"
                        ? 0
                        : k === "center"
                          ? 4
                          : 8
                  }
                  y={i * 5}
                  width={!(i % 2) || k === "justify" ? 22 : 14}
                  height="2"
                  rx="1"
                  fill="currentColor"
                />
              ))}
            </svg>
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
