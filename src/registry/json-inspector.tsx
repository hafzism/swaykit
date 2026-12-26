"use client";
import * as React from "react";
import { type DeskInput, useDesk, DeskFrame, recess } from "../lib/desk-frame";

export type JsonInspectorProps = DeskInput<string> & { sample?: string };
export default function JsonInspector(props: JsonInspectorProps) {
  const {
    label = "Object inspector",
    finish = "ink",
    disabled = false,
    sample = '{"name":"Orion","config":{"theme":"light","size":42},"tags":["a","b"]}',
  } = props;

  const [value, change, field] = useDesk<string>(props, "");

  const [trail, setTrail] = React.useState<string[]>([]);
  React.useEffect(() => setTrail([]), [sample]);
  let root: unknown;
  let invalid = false;
  try {
    root = JSON.parse(sample);
  } catch {
    invalid = true;
  }
  const isRecord = (x: unknown): x is Record<string, unknown> =>
    !!x && typeof x === "object";
  const path = trail.reduce<unknown>(
    (o, k) => (isRecord(o) ? o[k] : undefined),
    root,
  );
  const pointer = (steps: string[]) =>
    steps
      .map((s) => "/" + s.split("~").join("~0").split("/").join("~1"))
      .join("");
  const rows = isRecord(path) ? Object.entries(path) : [["", path] as const];

  return (
    <DeskFrame
      variant="json-inspector"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--anvil)",
        color: "#f3f3f8",
        padding: "8px 10px 10px",
        borderRadius: 12,
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">{"{ }"}</span>
      </div>
      <div
        style={{
          ...recess,
          margin: "8px 0 4px",
          overflowY: "auto",
          height: 137,
          padding: 6,
        }}
      >
        {invalid ? (
          <div role="status">Check JSON syntax</div>
        ) : !rows.length ? (
          <div>Empty</div>
        ) : (
          rows.map(([k, v], i) => {
            const steps = isRecord(path) ? [...trail, k] : trail;
            const pointerKey = pointer(steps);
            return (
              <button
                type="button"
                key={i}
                aria-pressed={value === pointerKey}
                onClick={() => {
                  if (isRecord(v)) setTrail(steps);
                  change(pointerKey);
                }}
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                  boxShadow: "none",
                  borderRadius: 3,
                  padding: 6,
                  background: pointerKey === value ? "#ffffff18" : "none",
                  color: "#fff",
                  font: "13px var(--mono)",
                }}
              >
                <span className="dk-cut" style={{ color: "var(--beam)" }}>
                  {k || '""'}
                </span>
                <span
                  className="dk-cut"
                  style={{
                    maxWidth: "61%",
                    color: isRecord(v) ? "#a0d9ff" : "#ffcb92",
                  }}
                >
                  {isRecord(v)
                    ? (Array.isArray(v) ? "[ ]" : "{ }") +
                      "  " +
                      Object.keys(v).length +
                      " ›"
                    : JSON.stringify(v)}
                </span>
              </button>
            );
          })
        )}
      </div>
      <div className="dk-line">
        <button
          type="button"
          disabled={!trail.length}
          aria-label="Parent level"
          style={{ width: 44, flex: "none", fontSize: 17 }}
          onClick={() => {
            const prev = trail.slice(0, -1);
            setTrail(prev);
            change(pointer(prev));
          }}
        >
          ↑
        </button>
        <output
          className="dk-cut"
          style={{
            font: "12px var(--mono)",
            direction: "rtl",
            unicodeBidi: "plaintext",
          }}
        >
          {value || "Root"}
        </output>
      </div>
    </DeskFrame>
  );
}
