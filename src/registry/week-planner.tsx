"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type WeekPlannerProps = DeskInput<number[]> & {
  first?: string;
  second?: string;
};
export default function WeekPlanner(props: WeekPlannerProps) {
  const {
    label = "Week 26",
    finish = "vermilion",
    disabled = false,
    first = "AM",
    second = "PM",
  } = props;

  const [value, change, field] = useDesk<number[]>(props, [0, 1, 3, 5, 7, 8]);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  return (
    <DeskFrame
      variant="week-planner"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        width: 265,
        padding: 0,
        borderRadius: 9,
        boxShadow:
          "0 3px #d4d1c7,0 4px #afa999,0 6px #faf6ef,0 12px 18px #0004",
      }}
    >
      {field}

      <div
        style={{
          background: "var(--coat)",
          color: "#fff",
          padding: "13px 12px 9px",
          borderRadius: "8px 8px 0 0",
        }}
      >
        <div
          aria-hidden
          style={{
            ...gridDesk(5),
            position: "absolute",
            left: 8,
            right: 8,
            top: -8,
          }}
        >
          {seq(5).map((i) => (
            <i
              key={i}
              style={{
                width: 7,
                height: 15,
                borderRadius: 6,
                margin: "auto",
                background: "linear-gradient(90deg,#222,#f9f9f6 45%,#555)",
                boxShadow: "0 2px 1px 1px #2229",
              }}
            />
          ))}
        </div>
        <div className="dk-line">
          <span
            className="dk-cut"
            style={{ font: "italic bold 18px var(--serif)" }}
          >
            {label}
          </span>
          <output>{value.length} slots</output>
        </div>
      </div>
      <div
        style={{
          ...gridDesk(5, 3),
          padding: "6px 6px 12px",
          background: "linear-gradient(#ccc6b8,#fffef5 10%)",
          borderRadius: "0 0 8px 8px",
          textAlign: "center",
        }}
      >
        {days.map((d) => (
          <span className="dk-id" style={{ lineHeight: "25px" }} key={d}>
            {d[0]}
          </span>
        ))}
        {seq(10).map((i) => (
          <button
            key={i}
            type="button"
            aria-label={days[i % 5] + " " + (i < 5 ? first : second)}
            aria-pressed={value.includes(i)}
            onClick={() =>
              change(
                value.includes(i)
                  ? value.filter((t) => t !== i)
                  : [...value, i].sort((a, b) => a - b),
              )
            }
            style={{
              borderRadius: 5,
              minHeight: 46,
              marginBottom: 3,
              font: "bold 12px var(--mono)",
            }}
          >
            <span className="dk-cut">
              {(i < 5 ? first : second).slice(0, 3)}
            </span>
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
