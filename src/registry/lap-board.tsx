"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
} from "../lib/desk-frame";

export type LapBoardProps = DeskInput<number> & {
  length?: number;
  goal?: number;
};
export default function LapBoard(props: LapBoardProps) {
  const {
    label = "Track distance",
    finish = "vermilion",
    disabled = false,
    length = 400,
    goal = 8,
  } = props;

  const [value, change, field] = useDesk<number>(props, 0);

  const laps = clampDesk(value, 0, 999);
  const fraction = clampDesk(laps / Math.max(goal, 1), 0, 1);
  const finished = laps >= goal;
  const distance = laps * length;

  return (
    <DeskFrame
      variant="lap-board"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--metal)",
        width: 280,
        borderRadius: "14px 14px 20px 20px",
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <output className="dk-lit">
          {distance < 1000
            ? distance + "m"
            : Number((distance / 1000).toFixed(3)) + "km"}
        </output>
      </div>
      <button
        type="button"
        aria-label="Add a lap"
        disabled={laps >= 999}
        onClick={() => change(laps + 1)}
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr)",
          position: "relative",
          width: "100%",
          marginBlock: 6,
          padding: 0,
          borderRadius: 64,
          background: "none",
          boxShadow: "none",
          border: 0,
        }}
      >
        <svg
          width="100%"
          viewBox="0 0 250 112"
          aria-hidden
          style={{ filter: "drop-shadow(0 3px 2px #15161b66)" }}
        >
          <rect
            x="2"
            y="2"
            width="246"
            height="108"
            rx="54"
            fill="var(--tint)"
            stroke="var(--base)"
          />
          {seq(4).map((i) => (
            <rect
              key={i}
              x={5 + 6 * i}
              y={5 + 6 * i}
              width={240 - 12 * i}
              height={102 - 12 * i}
              rx={51 - 6 * i}
              fill="none"
              stroke="#fff8"
            />
          ))}
          <rect
            x="11"
            y="11"
            width="228"
            height="90"
            rx="45"
            fill="none"
            stroke="#ffe695"
            strokeWidth="5"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - 100 * fraction}
            style={{ transition: "stroke-dashoffset .28s" }}
          />
          <path d="M56 2V25" stroke="#fff" strokeWidth="2" />
          <rect
            x="26"
            y="26"
            width="198"
            height="60"
            rx="30"
            fill="#225143"
            stroke="#164131"
          />
          <path
            d="M62 31V81M188 31V81M125 27V86"
            stroke="#ffffff42"
            fill="none"
          />
          <circle cx="125" cy="56" r="22" stroke="#ffffff42" fill="none" />
          <text
            x="125"
            y="65"
            textAnchor="middle"
            fill="white"
            style={{ font: "italic bold 26px var(--mono)" }}
          >
            {laps}/{goal}
          </text>
        </svg>
      </button>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px auto 44px",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <button
          type="button"
          disabled={!laps}
          aria-label="Remove lap"
          onClick={() => change(laps - 1)}
          style={{ fontSize: 20 }}
        >
          −
        </button>
        <span role="status" className="dk-id">
          {finished ? "Goal met" : length + "m / lap"}
        </span>
        <button
          type="button"
          aria-label="Reset laps"
          onClick={() => change(0)}
          style={{ fontSize: 20 }}
        >
          ↺
        </button>
      </div>
    </DeskFrame>
  );
}
