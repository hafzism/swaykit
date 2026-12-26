"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
} from "../lib/desk-frame";

export type TaskPadProps = DeskInput<number[]> & { tasks?: string };
export default function TaskPad(props: TaskPadProps) {
  const {
    label = "Studio tasks",
    finish = "vermilion",
    disabled = false,
    tasks = "Shoot cover,Edit photos,Send proofs",
  } = props;

  const [value, change, field] = useDesk<number[]>(props, [0]);

  const names = entriesOf(tasks, 3, "Task");

  return (
    <DeskFrame
      variant="task-pad"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        padding: "13px 10px",
        width: 253,
        borderRadius: 10,
      }}
    >
      {field}

      <button
        type="button"
        aria-label="Clear checked tasks"
        onClick={() => change([])}
        style={{
          background:
            "linear-gradient(#4d4c4d,#d5d5cf 30%,#fcfcf7 38%,#7e807e 59%,#dadbdb)",
          position: "absolute",
          top: -7,
          width: "39%",
          left: "30.5%",
          borderRadius: "9px 9px 3px 3px",
          boxShadow: "0 3px 5px #1009",
          minHeight: 32,
        }}
      >
        <span
          style={{
            height: 7,
            width: 21,
            borderRadius: 20,
            boxShadow: "0 1px 1px white",
            background: "#242322",
          }}
        />
      </button>
      <div
        style={{
          background: "linear-gradient(93deg,#ebe5da,#fffdf1 14%)",
          padding: "21px 10px 6px",
          boxShadow: "0 1px 1px #635740,0 4px #efe8d7,0 5px 5px #0005",
          borderRadius: 1,
        }}
      >
        <div className="dk-line">
          <span className="dk-id dk-cut" style={{ color: "var(--tint)" }}>
            {label}
          </span>
          <output>
            {names.filter((_, i) => value.includes(i)).length}/{names.length}
          </output>
        </div>
        {names.map((t, i) => {
          const done = value.includes(i);
          return (
            <button
              type="button"
              key={i}
              aria-pressed={done}
              onClick={() =>
                change(done ? value.filter((n) => n !== i) : [...value, i])
              }
              style={{
                width: "100%",
                border: 0,
                borderRadius: 0,
                borderBottom: "1px solid #97a6c577",
                background: "none",
                boxShadow: "none",
                justifyContent: "start",
                gap: 10,
                color: done ? "#615d56" : "#222729",
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 21,
                  height: 21,
                  border: "1px solid #666",
                  borderRadius: 3,
                  boxShadow: "inset 1px 1px 2px #1112",
                  flex: "none",
                  fontSize: 23,
                  lineHeight: ".68",
                  color: "var(--tint)",
                }}
              >
                {done ? "✓" : ""}
              </span>
              <span
                className="dk-cut"
                style={{
                  font: "italic 17px var(--serif)",
                  textDecoration: done ? "line-through" : "none",
                }}
              >
                {t}
              </span>
            </button>
          );
        })}
      </div>
    </DeskFrame>
  );
}
