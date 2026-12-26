"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
} from "../lib/desk-frame";

export type TrailGoalProps = DeskInput<number> & {
  steps?: number;
  goal?: number;
};
export default function TrailGoal(props: TrailGoalProps) {
  const {
    label = "Daily steps",
    finish = "ivy",
    disabled = false,
    steps = 6300,
    goal = 10000,
  } = props;

  const [value, change, field] = useDesk<number>(props, steps);

  const n = clampDesk(value, 0, 30000);
  const ratio = clampDesk(n / Math.max(1, goal), 0, 1);
  const a = 1 - ratio,
    b = ratio;
  const x =
    20 * a * a * a + 3 * 222 * a * a * b + 3 * 47 * a * b * b + 236 * b * b * b;
  const y =
    92 * a * a * a + 3 * 102 * a * a * b + 3 * 8 * a * b * b + 17 * b * b * b;
  const path = "M20,92 C222,102 47,8 236,17";

  return (
    <DeskFrame
      variant="trail-goal"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--paper)",
        padding: "10px 12px 12px",
        borderRadius: "14px 14px 7px 7px",
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{n.toLocaleString("en-US")}</output>
      </div>
      <svg
        viewBox="0 0 260 111"
        width="100%"
        height="109"
        preserveAspectRatio="none"
        aria-hidden
        style={{ marginTop: 9, borderRadius: 7, boxShadow: "0 2px 3px #0006" }}
      >
        <rect width="260" height="111" fill="#e8ddbd" />
        <g transform="translate(28 13) rotate(-26)">
          {seq(14).map((i) => (
            <ellipse
              key={i}
              rx={15 + i * 10}
              ry={9 + i * 6}
              stroke="#86704d45"
              fill="none"
              strokeWidth=".85"
            />
          ))}
        </g>
        <g transform="translate(225 107) rotate(-26)">
          {seq(10).map((i) => (
            <ellipse
              key={i}
              rx={28 + i * 10}
              ry={18 + i * 5}
              stroke="#86704d45"
              fill="none"
              strokeWidth=".85"
            />
          ))}
        </g>
        <path
          d="M-12 26 C13 102 110 11 178 75 Q210 117 270 107"
          stroke="#7ab9cb"
          strokeWidth="8"
          fill="none"
        />
        <path d={path} stroke="white" strokeWidth="8" fill="none" />
        <path
          d={path}
          stroke="#0007"
          strokeWidth="2"
          strokeDasharray="4 3"
          fill="none"
        />
        <path
          d={path}
          stroke="var(--tint)"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - ratio * 100}
          fill="none"
        />
        <circle cx="20" cy="92" r="4" fill="#422a17" />
        <path
          d="M236 17V4h10l-3 3 3 4h-10"
          fill="#ed5121"
          stroke="#482815"
          strokeWidth="1"
        />
        <circle
          cx={x}
          cy={y}
          r="7"
          fill="var(--tint)"
          stroke="white"
          strokeWidth="3"
          style={{ filter: "drop-shadow(0 2px 2px #28201288)" }}
        />
      </svg>
      <input
        type="range"
        value={n}
        min="0"
        max={Math.max(goal, n, 15000)}
        step="100"
        aria-label="Steps"
        onChange={(e) => change(e.target.valueAsNumber)}
      />
      <div className="dk-line dk-id">
        <span>Goal {goal}</span>
        <output>{Math.floor((n / Math.max(goal, 1)) * 100)}%</output>
      </div>
    </DeskFrame>
  );
}
