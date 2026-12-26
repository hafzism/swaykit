"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type RepeatRuleProps = DeskInput<{
  every: number;
  unit: "day" | "week" | "month";
  enabled: boolean;
}> & { interval?: number; period?: "day" | "week" | "month" };
export default function RepeatRule(props: RepeatRuleProps) {
  const {
    label = "Renewal",
    finish = "violet",
    disabled = false,
    interval = 2,
    period = "week",
  } = props;

  const [value, change, field] = useDesk<{
    every: number;
    unit: "day" | "week" | "month";
    enabled: boolean;
  }>(props, { every: interval, unit: period, enabled: true });

  const n = clampDesk(value.every, 1, 99);

  return (
    <DeskFrame
      variant="repeat-rule"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ width: 248, borderRadius: 21, background: "var(--paper)" }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <button
          type="button"
          aria-label="Repeat"
          aria-pressed={value.enabled}
          onClick={() => change({ ...value, enabled: !value.enabled })}
          style={{ width: 64, borderRadius: 33 }}
        >
          {value.enabled ? "↻ On" : "Off"}
        </button>
      </div>
      <div
        className="dk-line"
        style={{
          marginBlock: 10,
          ...recess,
          opacity: value.enabled ? 1 : 0.65,
        }}
      >
        <button
          type="button"
          aria-label="Decrease interval"
          onClick={() => change({ ...value, every: n - 1 })}
          disabled={!value.enabled || n <= 1}
          style={{ width: 44, fontSize: 21 }}
        >
          −
        </button>
        <div style={{ textAlign: "center" }}>
          <div className="dk-id">Every</div>
          <output style={{ font: "bold 34px var(--mono)" }}>
            {String(n).padStart(2, "0")}
          </output>
        </div>
        <button
          type="button"
          aria-label="Increase interval"
          onClick={() => change({ ...value, every: n + 1 })}
          disabled={!value.enabled || n >= 99}
          style={{ width: 44, fontSize: 21 }}
        >
          +
        </button>
      </div>
      <div style={gridDesk(3)}>
        {(["day", "week", "month"] as const).map((unit) => (
          <button
            type="button"
            key={unit}
            style={{ textTransform: "capitalize" }}
            aria-pressed={unit === value.unit}
            disabled={!value.enabled}
            onClick={() => change({ ...value, unit })}
          >
            {unit}
            {n === 1 ? "" : "s"}
          </button>
        ))}
      </div>
    </DeskFrame>
  );
}
