"use client";
import * as React from "react";
import { NavSurface, type NavBase } from "../lib/nav-kit";
export type SplitPaneProps = NavBase & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  left?: React.ReactNode;
  right?: React.ReactNode;
};
export default function SplitPane({
  label = "Panel width",
  left = "Layers",
  right = "Canvas",
  value,
  defaultValue = 38,
  finish = "atlantic",
  disabled = false,
  onValueChange,
}: SplitPaneProps) {
  const [local, set] = React.useState(defaultValue);
  const pct = value ?? local;
  const amount = Number.isFinite(pct)
    ? Math.max(20, Math.min(80, Math.round(pct)))
    : 38;
  const rail = React.useRef<HTMLDivElement>(null);
  function change(p: number) {
    if (disabled) return;
    const x = Math.min(80, Math.max(20, Math.round(p)));
    if (value === undefined) set(x);
    if (x !== amount) onValueChange?.(x);
  }
  function move(e: React.PointerEvent) {
    const r = rail.current!.getBoundingClientRect();
    change(((e.clientX - r.left) * 100) / r.width);
  }
  return (
    <div data-sk-nav="split" data-finish={finish}>
      <NavSurface
        css={`
          [data-sk-nav="split"] {
            padding: 6px;
            border: 1px solid #777;
            border-radius: 16px;
            background: var(--paper);
            box-shadow: var(--cast);
          }
          [data-sk-nav="split"] .sk-n-track {
            height: 154px;
            display: flex;
            border-radius: 10px;
            position: relative;
            overflow: hidden;
          }
          [data-sk-nav="split"] .sk-n-body {
            padding: 12px;
            min-width: 0;
            flex: 1;
            overflow: auto;
            background:
              radial-gradient(#29251c36 0.65px, transparent 0.95px) 0 0/10px
                10px,
              #f2f0e8;
            box-shadow: inset 0 3px 6px #0004;
          }
          [data-sk-nav="split"] .sk-n-body:first-child {
            color: #fff;
            background: linear-gradient(#393f47, #242931);
            padding-right: 16px;
          }
          [data-sk-nav="split"] .sk-n-lines {
            display: grid;
            gap: 7px;
            padding-block: 8px;
          }
          [data-sk-nav="split"] i {
            display: block;
            height: 17px;
            background: #fff1;
            border-radius: 4px;
            box-shadow: inset 0 1px 3px #0003;
          }
          [data-sk-nav="split"] i:nth-child(2) {
            background: var(--accent);
            box-shadow: var(--shine);
          }
          [data-sk-nav="split"] button {
            position: absolute;
            top: 0;
            bottom: 0;
            margin-left: -22px;
            width: 44px;
            touch-action: none;
            cursor: ew-resize;
            transform: none;
          }
          [data-sk-nav="split"] button:active:enabled {
            transform: none;
          }
          [data-sk-nav="split"] button:before {
            content: "";
            position: absolute;
            top: 0;
            bottom: 0;
            width: 7px;
            background: linear-gradient(
              90deg,
              #8e8c86,
              #ddd 23%,
              #fff 54%,
              #666
            );
            box-shadow: 2px 1px 5px #0007;
          }
          [data-sk-nav="split"] button span {
            position: relative;
            display: grid;
            place-items: center;
            width: 32px;
            height: 56px;
            color: white;
            background: linear-gradient(
              90deg,
              var(--accent),
              var(--bright),
              var(--accent)
            );
            border: 1px solid var(--deep);
            border-radius: 9px;
            box-shadow:
              var(--shine),
              0 3px var(--deep),
              0 5px 10px #0006;
          }
          [data-sk-nav="split"] button span:after {
            content: "";
            width: 18px;
            height: 12px;
            background: repeating-linear-gradient(
              #18150f77 0 2px,
              #fff4 2px 4px
            );
          }
        `}
      />
      <div className="sk-n-track" ref={rail}>
        {[left, right].map((part, i) => (
          <div
            className="sk-n-body"
            key={i}
            style={i ? { paddingLeft: 19 } : { flex: "0 0 " + amount + "%" }}
          >
            {typeof part === "string" ? (
              <>
                <div className="sk-n-cut">{part}</div>
                {!i && (
                  <div className="sk-n-lines">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                )}
              </>
            ) : (
              part
            )}
          </div>
        ))}
        <button
          type="button"
          role="slider"
          disabled={disabled}
          aria-label={label || "Divider"}
          aria-valuemin={20}
          aria-valuemax={80}
          aria-valuenow={amount}
          aria-valuetext={amount + "%"}
          style={{ left: amount + "%" }}
          onPointerDown={(e) => {
            if (!disabled && e.isPrimary && e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
          }}
          onKeyDown={(e) => {
            const map: Record<string, number> = {
              Home: 20,
              End: 80,
              ArrowLeft: amount - 1,
              ArrowRight: amount + 1,
              ArrowDown: amount - 1,
              ArrowUp: amount + 1,
            };
            if (Object.prototype.hasOwnProperty.call(map, e.key)) {
              e.preventDefault();
              change(map[e.key]);
            }
          }}
        >
          <span aria-hidden="true">{amount}</span>
        </button>
      </div>
    </div>
  );
}
