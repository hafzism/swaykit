"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type ViewportRulerProps = DeskInput<number> & {
  width?: number;
  breakpoint?: number;
};
export default function ViewportRuler(props: ViewportRulerProps) {
  const {
    label = "Breakpoint",
    finish = "vermilion",
    disabled = false,
    width = 768,
    breakpoint = 720,
  } = props;

  const [value, change, field] = useDesk<number>(props, width);

  const wide = value >= breakpoint;
  const percent = clampDesk((value / 1440) * 100, 20, 100);

  return (
    <DeskFrame
      variant="viewport-ruler"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ borderRadius: 12, padding: 10 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{value}px</output>
      </div>
      <div
        style={{
          ...recess,
          marginTop: 9,
          padding: "6px 8px",
          background:
            "repeating-linear-gradient(90deg,#323339 0 1px,#202126 1px 6%)",
        }}
      >
        <div
          style={{
            margin: "auto",
            width: percent + "%",
            transition: "width .16s",
            height: 78,
            background: "var(--paper)",
            border: "3px solid #83848c",
            borderRadius: 7,
            padding: 5,
            boxShadow: "0 3px 4px black",
          }}
        >
          <div
            style={{
              height: 5,
              borderRadius: 2,
              width: "60%",
              background: "#747378",
              marginBottom: 5,
            }}
          />
          <div style={{ ...gridDesk(wide ? 3 : 1, 4), height: 45 }}>
            {seq(3).map((i) => (
              <i
                key={i}
                style={{
                  background: "var(--tint)",
                  opacity: 1 - i * 0.27,
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <input
        aria-label="Width in pixels"
        type="range"
        min="320"
        max="1440"
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
      <div style={gridDesk(3)}>
        {[375, 768, 1280].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            onClick={() => change(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
