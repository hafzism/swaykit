import * as React from "react";
import { bound } from "./kit-panel";

export function ArtKnob({
  label,
  value,
  onChange,
  max = 100,
  min = 0,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
  min?: number;
  step?: number;
}) {
  return (
    <input
      style={{ display: "block" }}
      aria-label={label}
      type="range"
      min={min}
      max={max}
      step={step}
      value={bound(value, min, max)}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
export function ArtPlane({
  label,
  x,
  y,
  change,
  children,
  background,
  disabled,
}: {
  label: string;
  x: number;
  y: number;
  change: (x: number, y: number) => void;
  children?: React.ReactNode;
  background: string;
  disabled?: boolean;
}) {
  function at(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    change(
      Math.round(bound(((e.clientX - r.left) * 100) / r.width, 0, 100)),
      Math.round(bound(((e.clientY - r.top) * 100) / r.height, 0, 100)),
    );
  }
  return (
    <div
      role="group"
      aria-label={label + " · arrow keys"}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        const i = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(
          e.key,
        );
        if (i === -1) return;
        e.preventDefault();
        const d = e.shiftKey ? 10 : 1;
        change(
          bound(x + [-d, d, 0, 0][i], 0, 100),
          bound(y + [0, 0, -d, d][i], 0, 100),
        );
      }}
      onPointerDown={(e) => {
        if (disabled || !e.isPrimary || e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        at(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e);
      }}
      style={{
        background,
        position: "relative",
        overflow: "hidden",
        height: 116,
        borderRadius: 8,
        boxShadow: "inset 0 1px 5px #000a,0 1px #fff6",
        cursor: "crosshair",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      {children}
      <span
        style={{
          position: "absolute",
          left: x + "%",
          top: y + "%",
          translate: "-50% -50%",
          width: 23,
          height: 23,
          pointerEvents: "none",
          border: "3px solid white",
          boxShadow: "inset 0 0 2px black,0 0 5px black",
          borderRadius: "50%",
        }}
      />
    </div>
  );
}
