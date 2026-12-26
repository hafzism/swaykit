"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  recess,
} from "../lib/desk-frame";

export type ReadingMeterProps = DeskInput<{ text: string; wpm: number }> & {
  sample?: string;
  speed?: number;
};
export default function ReadingMeter(props: ReadingMeterProps) {
  const {
    label = "Reading time",
    finish = "ivy",
    disabled = false,
    sample = "The evening train left the platform just as sunlight slipped behind the hills.",
    speed = 180,
  } = props;

  const [value, change, field] = useDesk<{ text: string; wpm: number }>(props, {
    text: sample,
    wpm: speed,
  });

  const count = value.text.trim().split(/\s+/u).filter(Boolean).length;
  const seconds = Math.ceil((60 * count) / clampDesk(value.wpm, 1, 1500));
  const duration =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

  return (
    <DeskFrame
      variant="reading-meter"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", paddingBottom: 5, borderRadius: 15 }}
    >
      {field}

      <div className="dk-line" style={{ ...recess, padding: 10 }}>
        <div style={{ minWidth: 0 }}>
          <span className="dk-id dk-cut">{label}</span>
          <output
            style={{
              font: "bold 28px var(--mono)",
              display: "block",
              color: "white",
            }}
          >
            {duration}
          </output>
        </div>
        <div style={{ textAlign: "end", font: "12px/1.7 var(--mono)" }}>
          {count} words
          <br />
          {Array.from(value.text).length} chars
        </div>
      </div>
      <textarea
        rows={2}
        aria-label="Draft"
        placeholder="Paste a draft…"
        value={value.text}
        onChange={(e) => change({ ...value, text: e.target.value })}
        style={{
          display: "block",
          marginTop: 9,
          font: "16px/1.25 var(--serif)",
          background: "#fffdf4",
          height: 65,
          padding: "10px",
        }}
      />
      <div className="dk-line">
        <input
          type="range"
          min="80"
          max="400"
          step="10"
          aria-label="Words per minute"
          value={value.wpm}
          onChange={(e) => change({ ...value, wpm: e.target.valueAsNumber })}
        />
        <span style={{ flex: "none" }} className="dk-id">
          {value.wpm} wpm
        </span>
      </div>
    </DeskFrame>
  );
}
