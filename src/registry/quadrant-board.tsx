"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  gridDesk,
} from "../lib/desk-frame";

export type QuadrantBoardProps = DeskInput<{
  effort: number;
  impact: number;
}> & { effort?: number; impact?: number };
export default function QuadrantBoard(props: QuadrantBoardProps) {
  const {
    label = "Impact & effort",
    finish = "vermilion",
    disabled = false,
    effort = 38,
    impact = 66,
  } = props;

  const [value, change, field] = useDesk<{ effort: number; impact: number }>(
    props,
    { effort, impact },
  );

  const x = clampDesk(value.effort, 0, 100),
    y = clampDesk(value.impact, 0, 100);
  function place(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || !e.isPrimary) return;
    const r = e.currentTarget.getBoundingClientRect();
    change({
      effort: clampDesk(
        Math.round(((e.clientX - r.left) * 100) / r.width),
        0,
        100,
      ),
      impact: clampDesk(
        Math.round(((r.bottom - e.clientY) * 100) / r.height),
        0,
        100,
      ),
    });
  }

  return (
    <DeskFrame
      variant="quadrant-board"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--paper)", paddingBottom: 2, borderRadius: 8 }}
    >
      {field}

      <div className="dk-cut dk-id">{label}</div>
      <div
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          place(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) place(e);
        }}
        style={{
          ...gridDesk(2, 2),
          position: "relative",
          userSelect: "none",
          cursor: "crosshair",
          touchAction: "none",
          margin: "11px 6px 7px",
          height: 120,
        }}
      >
        {["Quick win", "Big bet", "Later", "Avoid"].map((s, i) => (
          <div
            key={s}
            style={{
              padding: 7,
              fontSize: 12,
              borderRadius: 3,
              boxShadow: "inset 0 1px 3px #2223",
              background: ["#a1dfbb", "#aaccfb", "#f6dfa0", "#f5b49c"][i],
              display: "flex",
              justifyContent: i % 2 ? "end" : "start",
              alignItems: i > 1 ? "end" : "start",
            }}
          >
            {s}
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: x + "%",
            bottom: y + "%",
            width: 20,
            height: 20,
            borderRadius: 20,
            boxShadow: "0 0 0 3px white,0 5px 5px #0008",
            background:
              "radial-gradient(circle at 30% 20%,#fff,var(--tint) 40%,var(--base))",
            transform: "translate(-50%,50%)",
          }}
        />
      </div>
      <div style={gridDesk(2, 14)}>
        {(["effort", "impact"] as const).map((k) => (
          <label key={k} style={{ display: "grid" }}>
            <span className="dk-id">
              {k} {value[k]}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              aria-label={k}
              value={value[k]}
              onChange={(e) =>
                change({ ...value, [k]: e.target.valueAsNumber })
              }
            />
          </label>
        ))}
      </div>
    </DeskFrame>
  );
}
