"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type RouteInclineProps = DeskInput<{
  distance: number;
  rise: number;
}> & { distance?: number; rise?: number };
export default function RouteIncline(props: RouteInclineProps) {
  const {
    label = "Hill profile",
    finish = "ivy",
    disabled = false,
    distance = 1200,
    rise = 130,
  } = props;

  const [value, change, field] = useDesk<{ distance: number; rise: number }>(
    props,
    { distance, rise },
  );

  const grade = (value.rise / Math.max(1, value.distance)) * 100;
  const top = clampDesk(62 - grade * 1.9, 12, 90);

  return (
    <DeskFrame
      variant="route-incline"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--paper)", paddingBottom: 2, borderRadius: 10 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">
          {grade > 0 ? "+" : ""}
          {grade.toFixed(1)}%
        </output>
      </div>
      <svg
        viewBox="0 0 260 100"
        width="100%"
        height="91"
        preserveAspectRatio="none"
        aria-hidden
        style={{
          marginBlock: 8,
          borderRadius: 6,
          boxShadow: "0 2px 3px #1115",
        }}
      >
        <rect width="260" height="100" fill="#a7d9d9" />
        <circle cx="66" cy="29" r="19" fill="#fff3b1" />
        <path
          fill="#447383"
          d="M0 40 36 17 79 56 114 40 158 9 195 40 240 22 260 37V100H0Z"
        />
        <path fill="#e3f2ed" d="M137 24 158 9 177 25 161 21 157 28 149 19Z" />
        <path
          fill="#2a525b"
          d="M0 65 60 24 102 68 122 46 188 76 245 26 260 42V100H0Z"
        />
        <path
          d={`M0 63 H16 L243 ${top}H260V100H0Z`}
          fill="var(--tint)"
          stroke="var(--beam)"
          strokeWidth="2"
        />
        <path
          d={`M16 63H243V${top}`}
          stroke="#fff"
          fill="none"
          strokeDasharray="3 4"
        />
        <circle
          cx="16"
          cy="63"
          r="4"
          stroke="white"
          strokeWidth="2"
          fill="#111"
        />
        <circle
          cx="243"
          cy={top}
          r="4"
          stroke="white"
          strokeWidth="2"
          fill="#e26338"
        />
        {seq(4).map((i) => (
          <path
            key={i}
            d={`M40 0v125`}
            transform={`translate(${i * 55},0)`}
            stroke="#fff2"
          />
        ))}
      </svg>
      <div style={gridDesk(2, 14)}>
        {(["distance", "rise"] as const).map((k) => (
          <label key={k} style={{ textAlign: "left" }}>
            <span className="dk-id dk-cut">
              {k} {value[k]}m
            </span>
            <input
              type="range"
              aria-label={k}
              min={k === "rise" ? -150 : 500}
              step={k === "rise" ? 5 : 50}
              max={k === "rise" ? 200 : 5000}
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
