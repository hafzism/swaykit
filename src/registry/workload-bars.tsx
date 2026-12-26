"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  clampDesk,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type WorkloadBarsProps = DeskInput<number[]> & {
  capacity?: number;
  projects?: string;
};
export default function WorkloadBars(props: WorkloadBarsProps) {
  const {
    label = "Allocation",
    finish = "ivy",
    disabled = false,
    capacity = 40,
    projects = "UX,Dev,QA",
  } = props;

  const [value, change, field] = useDesk<number[]>(props, [18, 10, 6]);

  const list = entriesOf(projects, 3, "Work");
  const [chosen, pick] = React.useState(0);
  const index = Math.min(chosen, list.length - 1);
  const limit = clampDesk(capacity, 1, 100);
  const vals = list.map((_, i) => clampDesk(value[i] ?? 0, 0, 100));
  const total = vals.reduce((a, b) => a + b, 0);
  const colors = ["#f47b43", "#99dfc8", "#95afe9"];

  return (
    <DeskFrame
      variant="workload-bars"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--paper)",
        borderRadius: "9px",
        paddingBottom: 3,
      }}
    >
      {field}

      <div style={{ ...recess, padding: "11px 11px 14px" }}>
        <div className="dk-line">
          <span className="dk-id dk-cut">{label}</span>
          <output
            style={{ color: total > limit ? "#ff9a6b" : "white", flex: "none" }}
          >
            {total} / {limit}h
          </output>
        </div>
        <div
          style={{
            height: 38,
            display: "flex",
            background: "#33373a",
            marginTop: 9,
            overflow: "hidden",
            borderRadius: 4,
            position: "relative",
          }}
        >
          {vals.map((v, i) => (
            <div
              key={i}
              style={{
                background: colors[i],
                opacity: index === i ? 1 : 0.75,
                width: (v / Math.max(total, limit)) * 100 + "%",
                transition: "width .14s",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "repeating-linear-gradient(90deg,transparent 0 calc(5% - 2px),#171b1f calc(5% - 2px) 5%),linear-gradient(#fff5,transparent 25%,#0001 80%,#0004)",
            }}
          />
        </div>
      </div>
      <div style={{ ...gridDesk(list.length), margin: "10px 0 5px" }}>
        {list.map((t, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={index === i}
            onClick={() => pick(i)}
            style={{ flexDirection: "column", gap: 2 }}
          >
            <span className="dk-cut">{t}</span>
            <span>
              <i
                style={{
                  display: "inline-block",
                  width: 8,
                  height: 8,
                  background: colors[i],
                  marginRight: 3,
                  borderRadius: "50%",
                }}
              />
              {vals[i]}h
            </span>
          </button>
        ))}
      </div>
      <input
        aria-label={list[index] + " hours"}
        type="range"
        min="0"
        max={limit}
        value={Math.min(vals[index], limit)}
        onChange={(e) =>
          change(vals.map((v, i) => (i === index ? e.target.valueAsNumber : v)))
        }
      />
    </DeskFrame>
  );
}
