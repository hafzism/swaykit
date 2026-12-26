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

export type StepMotionProps = DeskInput<{
  steps: number;
  position: "start" | "end";
}> & { steps?: number; duration?: number };
export default function StepMotion(props: StepMotionProps) {
  const {
    label = "Steps",
    finish = "ink",
    disabled = false,
    steps = 6,
    duration = 1200,
  } = props;

  const [value, change, field] = useDesk<{
    steps: number;
    position: "start" | "end";
  }>(props, { steps, position: "end" });

  const [end, animate] = React.useState(false);
  const n = Math.round(clampDesk(value.steps, 1, 12));

  return (
    <DeskFrame
      variant="step-motion"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--anvil)", color: "white" }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">
          {n} × {Math.round(duration / n)}ms
        </output>
      </div>
      <div style={{ ...recess, marginTop: 9 }}>
        <div style={{ ...gridDesk(n, 3), height: 54, alignItems: "end" }}>
          {seq(n).map((i) => (
            <i
              key={i}
              style={{
                background: "var(--beam)",
                borderRadius: 2,
                height: ((i + 1) / n) * 100 + "%",
                opacity: (i / n) * 0.56 + 0.45,
              }}
            />
          ))}
        </div>
        <div
          style={{
            marginTop: 6,
            height: 4,
            background: "#ffffff40",
            borderRadius: 3,
          }}
        >
          <div
            style={{
              height: "100%",
              background: "white",
              transition:
                "width " +
                duration +
                "ms steps(" +
                n +
                "," +
                value.position +
                ")",
              width: end ? "100%" : "0%",
            }}
          />
        </div>
      </div>
      <input
        type="range"
        aria-label="Steps"
        min="1"
        max="12"
        value={n}
        onChange={(e) => change({ ...value, steps: e.target.valueAsNumber })}
        style={{ accentColor: "var(--beam)" }}
      />
      <div style={gridDesk(3)}>
        {(["start", "end"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={value.position === k}
            onClick={() => change({ ...value, position: k })}
          >
            {k}
          </button>
        ))}
        <button type="button" onClick={() => animate(!end)}>
          {end ? "Return" : "Play"}
        </button>
      </div>
    </DeskFrame>
  );
}
