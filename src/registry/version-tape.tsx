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

export type VersionTapeProps = DeskInput<number> & { revisions?: string };
export default function VersionTape(props: VersionTapeProps) {
  const {
    label = "Draft history",
    finish = "peat",
    disabled = false,
    revisions = "First pass,Brand review,Print proof,Final",
  } = props;
  const names = entriesOf(revisions, 5, "Original,Current");
  const [value, change, field] = useDesk<number>(props, names.length - 1);

  const [cursor, seek] = React.useState(0);
  const index = clampDesk(cursor, 0, names.length - 1);

  return (
    <DeskFrame
      variant="version-tape"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", color: "white", padding: 11 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">V{value + 1}</span>
      </div>
      <div style={{ ...recess, marginBlock: 9, padding: 8 }}>
        <div style={{ ...gridDesk(names.length, 3), position: "relative" }}>
          {names.map((s, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              aria-label={s}
              onClick={() => seek(i)}
              style={{
                minHeight: 58,
                flexDirection: "column",
                gap: 7,
                background: i === index ? "var(--coat)" : "#393e46",
                color: "white",
                boxShadow: "none",
                font: "12px var(--mono)",
              }}
            >
              <i
                style={{
                  border: "2px solid var(--beam)",
                  borderRadius: 9,
                  width: 10,
                  height: 10,
                  background: i === value ? "var(--beam)" : "transparent",
                  boxShadow: i === value ? "0 0 9px var(--beam)" : "none",
                }}
              />
              0{i + 1}
            </button>
          ))}
        </div>
        <input
          aria-label="Select revision"
          type="range"
          min="0"
          max={names.length - 1}
          value={index}
          onChange={(e) => seek(e.target.valueAsNumber)}
          style={{ accentColor: "var(--beam)" }}
        />
      </div>
      <div className="dk-line">
        <span className="dk-cut">{names[index]}</span>
        <button
          type="button"
          disabled={index === value}
          style={{ paddingInline: 11, flex: "none" }}
          onClick={() => change(index)}
        >
          {index === value ? "Active" : "Restore"}
        </button>
      </div>
    </DeskFrame>
  );
}
