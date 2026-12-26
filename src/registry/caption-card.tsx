"use client";
import * as React from "react";
import { Housing, limitValue } from "../lib/pocket-controls";
import { TravelPrint } from "../lib/print-art";
export type CaptionCardProps = {
  label?: string;
  x?: number;
  y?: number;
  size?: number;
  serif?: boolean;
  finish?:
    | "brass"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum";
  onPositionChange?: (x: number, y: number) => void;
  position?: readonly [number, number];
  imageSrc?: string;
};
export default function CaptionCard({
  label = "Into the blue",
  x = 50,
  y = 69,
  size = 21,
  serif = true,
  finish = "brass",
  onPositionChange,
  position,
  imageSrc,
}: CaptionCardProps) {
  const [[px, py], move] = React.useState([x, y]);
  const left = limitValue(position?.[0] ?? px),
    top = limitValue(position?.[1] ?? py);
  const held = React.useRef<number | null>(null);
  function place(a: number, b: number) {
    const u = Math.round(limitValue(a)),
      v = Math.round(limitValue(b));
    move([u, v]);
    onPositionChange?.(u, v);
  }
  function drag(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerId !== held.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    place(
      ((e.clientX - r.left) / r.width) * 100,
      ((e.clientY - r.top) / r.height) * 100,
    );
  }
  return (
    <Housing
      finish={finish}
      name="caption-card"
      css={`
        [data-caption-card] .pt-hull {
          background: var(--shell);
          padding: 9px;
          box-shadow: var(--edge);
          border-radius: 14px;
        }
        [data-caption-card] button {
          width: 100%;
          height: clamp(138px, 54cqw, 170px);
          position: relative;
          overflow: hidden;
          border-radius: 8px;
          touch-action: none;
          cursor: crosshair;
        }
        [data-caption-card] button span {
          position: absolute;
          color: white;
          max-width: 100%;
          max-height: 100%;
          overflow: hidden;
          font-weight: 700;
          text-align: center;
          user-select: none;
          white-space: nowrap;
          text-overflow: ellipsis;
          padding: 4px 8px;
          background: #12141c99;
          line-height: 1.1;
        }
        [data-caption-card] .pt-row {
          padding: 11px 5px 2px;
          color: white;
        }
      `}
    >
      <div className="pt-hull">
        <button
          type="button"
          aria-label={
            "Position caption, horizontal " + left + "%, vertical " + top + "%"
          }
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            held.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag(e);
          }}
          onPointerMove={drag}
          onLostPointerCapture={() => (held.current = null)}
          onKeyDown={(e) => {
            if (
              !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                e.key,
              )
            )
              return;
            e.preventDefault();
            const step = e.shiftKey ? 10 : 2;
            place(
              left +
                step * Number(e.key === "ArrowRight") -
                step * Number(e.key === "ArrowLeft"),
              top +
                step * Number(e.key === "ArrowDown") -
                step * Number(e.key === "ArrowUp"),
            );
          }}
        >
          <TravelPrint src={imageSrc} index={finish === "cherry" ? 1 : 0} />
          <span
            style={{
              left: left + "%",
              top: top + "%",
              transform: "translate(-" + left + "%,-" + top + "%)",
              fontSize: size,
              fontFamily: serif ? "Georgia,serif" : "system-ui,sans-serif",
            }}
          >
            {label}
          </span>
        </button>
        <div className="pt-row pt-mono">
          <b>Caption</b>
          <output>
            {left}% × {top}%
          </output>
        </div>
      </div>
    </Housing>
  );
}
