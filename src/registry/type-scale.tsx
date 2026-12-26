"use client";
import * as React from "react";
import { type DeskInput, useDesk, DeskFrame } from "../lib/desk-frame";

export type TypeScaleProps = DeskInput<{
  step: number;
  ratio: number;
  size: number;
}> & { sample?: string; baseSize?: number; ratio?: number };
export default function TypeScale(props: TypeScaleProps) {
  const {
    label = "Modular scale",
    finish = "vermilion",
    disabled = false,
    sample = "Letterform",
    baseSize = 16,
    ratio = 1.25,
  } = props;

  const [value, change, field] = useDesk<{
    step: number;
    ratio: number;
    size: number;
  }>(props, { step: 2, ratio, size: Math.round(baseSize * ratio ** 2) });

  const at = (step: number, r = value.ratio) =>
    Math.round(baseSize * r ** step);

  return (
    <DeskFrame
      variant="type-scale"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--paper)",
        padding: 0,
        borderRadius: 10,
        width: 254,
      }}
    >
      {field}

      <div
        className="dk-line"
        style={{
          padding: "8px 11px",
          color: "white",
          background: "var(--coat)",
          borderRadius: "9px 9px 0 0",
        }}
      >
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">×{value.ratio.toFixed(2)}</output>
      </div>
      <div style={{ padding: "3px 11px 0" }}>
        {[2, 1, 0].map((step) => (
          <button
            type="button"
            key={step}
            aria-pressed={step === value.step}
            onClick={() => change({ ...value, step, size: at(step) })}
            style={{
              width: "100%",
              height: 44,
              background: "transparent",
              color: value.step === step ? "var(--tint)" : "#3f3b32",
              boxShadow: "none",
              border: 0,
              borderRadius: 0,
              borderBottom: "1px solid #c8c6bc",
              justifyContent: "space-between",
              paddingInline: 1,
              textAlign: "left",
            }}
          >
            <span
              className="dk-cut"
              style={{
                fontFamily: "var(--serif)",
                fontSize: at(step),
                fontWeight: step ? 700 : 400,
                lineHeight: 1.05,
                letterSpacing: "-.04em",
              }}
            >
              {sample}
            </span>
            <span style={{ font: "bold 11px var(--mono)", flex: "none" }}>
              {value.step === step ? "◆ " : ""}
              {at(step)}px
            </span>
          </button>
        ))}
        <input
          aria-label="Scale ratio"
          type="range"
          min="1.05"
          max="1.4"
          step="0.01"
          value={value.ratio}
          onChange={(e) =>
            change({
              ...value,
              ratio: e.target.valueAsNumber,
              size: at(value.step, e.target.valueAsNumber),
            })
          }
        />
      </div>
    </DeskFrame>
  );
}
