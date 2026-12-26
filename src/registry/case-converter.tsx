"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  gridDesk,
} from "../lib/desk-frame";

export type CaseConverterProps = DeskInput<string> & { sample?: string };
export default function CaseConverter(props: CaseConverterProps) {
  const {
    label = "Case press",
    finish = "marine",
    disabled = false,
    sample = "Field notes",
  } = props;

  const [value, change, field] = useDesk<string>(props, sample);

  function convert(i: number) {
    const lower = value.toLowerCase();
    if (i === 0) change(value.toUpperCase());
    if (i === 1) change(lower);
    if (i === 2) change(lower.replace(/(^|\s)(\S)/gu, (c) => c.toUpperCase()));
    if (i === 3) change(lower.trim().replace(/\s+/gu, "-"));
  }

  return (
    <DeskFrame
      variant="case-converter"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "transparent",
        border: 0,
        boxShadow: "none",
        padding: 0,
        width: 258,
      }}
    >
      {field}

      <div
        style={{
          margin: "0 6px -3px",
          padding: "11px 9px 20px",
          background:
            "repeating-linear-gradient(#fffdf2 0 23px,#c8c9b7 23px 24px)",
          borderRadius: "5px 5px 0 0",
          boxShadow: "0 0 0 1px #2225,0 3px 6px #1115",
        }}
      >
        <span className="dk-cut dk-id" style={{ color: "var(--tint)" }}>
          {label}
        </span>
        <textarea
          aria-label="Text"
          spellCheck={false}
          rows={2}
          value={value}
          onChange={(e) => change(e.target.value)}
          style={{
            font: "bold 19px/24px var(--mono)",
            borderRadius: 0,
            background: "transparent",
            color: "#242533",
            boxShadow: "none",
            padding: "10px 0 0",
            height: 68,
            display: "block",
          }}
        />
      </div>
      <div
        style={{
          padding: "16px 10px 14px",
          position: "relative",
          background: "var(--coat)",
          borderRadius: "7px 7px 13px 13px",
          boxShadow: "0 -3px 2px #161820,0 -6px 4px #15151a55, var(--cast)",
        }}
      >
        <div style={gridDesk(4)}>
          {["AB", "ab", "Ab", "a-b"].map((mode, i) => (
            <button
              key={mode}
              aria-label={
                ["Uppercase", "Lowercase", "Title case", "Hyphenate"][i]
              }
              type="button"
              onClick={() => convert(i)}
              style={{
                font: "bold 17px var(--mono)",
                borderRadius: "15px",
                borderBottom: "3px solid #bbb7b1",
                boxShadow: "0 3px 0 #282929,0 5px 6px #10101188",
              }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
    </DeskFrame>
  );
}
