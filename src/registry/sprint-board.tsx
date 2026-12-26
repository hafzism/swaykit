"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  clampDesk,
  gridDesk,
} from "../lib/desk-frame";

export type SprintBoardProps = DeskInput<number[]> & { tasks?: string };
export default function SprintBoard(props: SprintBoardProps) {
  const {
    label = "This sprint",
    finish = "marine",
    disabled = false,
    tasks = "Brief,Mockup",
  } = props;
  const names = entriesOf(tasks, 2, "Task");
  const [value, change, field] = useDesk<number[]>(
    props,
    names.map((_, i) => (i === 1 ? 1 : 0)),
  );

  const [index, pick] = React.useState(0);
  const pieces = React.useRef<(HTMLButtonElement | null)[]>([]);
  const stages = ["To do", "Active", "Done"];
  const selected = Math.min(index, names.length - 1);
  const at = (i: number) => Math.round(clampDesk(value[i] ?? 0, 0, 2));
  function shift(d: number, focus = false) {
    const next = at(selected) + d;
    if (next >= 0 && next <= 2) {
      change(names.map((_, i) => (selected === i ? next : at(i))));
      if (focus) requestAnimationFrame(() => pieces.current[selected]?.focus());
    }
  }

  return (
    <DeskFrame
      variant="sprint-board"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", color: "white", padding: 10 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">
          {names.filter((_, i) => at(i) === 2).length}/{names.length}
        </span>
      </div>
      <div style={{ ...gridDesk(3, 4), marginBlock: 7 }}>
        {stages.map((stage, k) => (
          <div
            key={stage}
            style={{
              background: "#07070745",
              borderRadius: 6,
              boxShadow: "inset 0 1px 3px #0007",
              padding: 3,
              minHeight: 115,
            }}
          >
            <div
              style={{ fontSize: 10, textAlign: "center", lineHeight: "21px" }}
            >
              {stage}
            </div>
            {names.map((name, i) =>
              at(i) === k ? (
                <button
                  key={i}
                  type="button"
                  aria-pressed={selected === i}
                  aria-label={name + ", " + stage}
                  style={{
                    background: ["#ffe58d", "#fad2b1", "#afeecf"][k],
                    color: "#302417",
                    width: "100%",
                    borderRadius: 3,
                    marginBottom: 4,
                    minHeight: 40,
                    boxShadow:
                      selected === i
                        ? "0 0 0 2px white,0 4px 6px #0004"
                        : "0 2px 2px #0007",
                    transform: selected === i ? "rotate(-3deg)" : "none",
                  }}
                  ref={(e) => {
                    pieces.current[i] = e;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                      e.preventDefault();
                      shift(e.key === "ArrowLeft" ? -1 : 1, true);
                    }
                  }}
                  onFocus={() => pick(i)}
                  onClick={() => pick(i)}
                >
                  <span className="dk-cut">{name}</span>
                </button>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <div style={gridDesk(2)}>
        <button
          type="button"
          aria-label="Previous stage"
          disabled={at(selected) === 0}
          onClick={() => shift(-1)}
        >
          ← Back
        </button>
        <button
          type="button"
          disabled={at(selected) === 2}
          onClick={() => shift(1)}
        >
          Advance →
        </button>
      </div>
    </DeskFrame>
  );
}
