"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  recess,
} from "../lib/desk-frame";

export type TrackingProofProps = DeskInput<number> & {
  sample?: string;
  spacing?: number;
};
export default function TrackingProof(props: TrackingProofProps) {
  const {
    label = "Letter spacing",
    finish = "ink",
    disabled = false,
    sample = "WAVE",
    spacing = 2,
  } = props;

  const [value, change, field] = useDesk<number>(props, spacing);

  const v = clampDesk(value, -7, 14);
  const set = (n: number) => change(+clampDesk(n, -7, 14).toFixed(1));

  return (
    <DeskFrame
      variant="tracking-proof"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        color: "white",
        padding: 13,
        borderRadius: "18px 18px 10px 10px",
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <output className="dk-lit">
          {v > 0 ? "+" : ""}
          {v.toFixed(1)}px
        </output>
      </div>
      <div
        style={{
          ...recess,
          marginBlock: 9,
          height: 86,
          display: "grid",
          placeItems: "center",
          position: "relative",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            height: 42,
            top: 18,
            left: 7,
            right: 7,
            borderBlock: "1px dashed #ffffff60",
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            height: 8,
            bottom: 6,
            left: 7,
            right: 7,
            background:
              "repeating-linear-gradient(90deg,#fff5 0 1px,transparent 1px 7px)",
          }}
        />
        <div
          style={{
            position: "relative",
            font: "bold clamp(28px,18cqw,50px) var(--serif)",
            letterSpacing: v,
            color: "#fffef1",
            paddingLeft: Math.max(0, v),
            overflowX: "auto",
            whiteSpace: "nowrap",
            maxWidth: "100%",
            textShadow: "0 3px #000a",
          }}
        >
          {sample}
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          gap: 7,
        }}
      >
        <button
          type="button"
          aria-label="Tighten"
          disabled={v <= -7}
          onClick={() => set(v - 0.1)}
          style={{ fontSize: 18 }}
        >
          −
        </button>
        <input
          aria-label="Tracking"
          type="range"
          min="-7"
          max="14"
          step=".1"
          value={v}
          onChange={(e) => set(e.target.valueAsNumber)}
          style={{ accentColor: "var(--beam)" }}
        />
        <button
          type="button"
          aria-label="Loosen"
          disabled={v >= 14}
          onClick={() => set(v + 0.1)}
          style={{ fontSize: 18 }}
        >
          +
        </button>
      </div>
    </DeskFrame>
  );
}
