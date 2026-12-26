"use client";
import * as React from "react";
import { Housing, limitValue, useSetting } from "../lib/pocket-controls";

export type ShippingMeterProps = {
  label?: string;
  defaultValue?: number;
  goal?: number;
  symbol?: string;
  finish?:
    | "lagoon"
    | "tangerine"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onValueChange?: (value: number) => void;
  value?: number;
};
export default function ShippingMeter({
  label = "Free shipping",
  defaultValue = 38,
  goal = 65,
  symbol = "$",
  finish = "lagoon",
  onValueChange,
  value,
}: ShippingMeterProps) {
  const [n, set] = useSetting(value, defaultValue, onValueChange),
    amount = limitValue(n, 0, 200),
    target = limitValue(goal, 1, 200);
  const pct = limitValue((amount / target) * 100),
    remaining = Math.round((target - amount) * 100) / 100;
  return (
    <Housing
      finish={finish}
      name="shipping-meter"
      css={`
        [data-shipping-meter] .pt-hull {
          background: linear-gradient(#beddea, #fbf8e9 60%);
          overflow: hidden;
          padding: 16px 17px 3px;
        }
        [data-shipping-meter] .pt-mono {
          color: white;
          background: var(--base);
          padding: 5px 7px;
          border-radius: 6px;
        }
        [data-shipping-meter] .road {
          height: 63px;
          position: relative;
          margin: 0 27px 22px;
        }
        [data-shipping-meter] i {
          position: absolute;
          inset: auto -50px -9px;
          height: 11px;
          background: repeating-linear-gradient(
            90deg,
            #fffabb 0 14px,
            #454751 14px 23px
          );
          border-block: 5px solid #454751;
        }
        [data-shipping-meter] .truck {
          position: absolute;
          bottom: -3px;
          margin-left: -31px;
          transition: left 0.25s cubic-bezier(0.15, 0.95, 0.2, 1.3);
          filter: drop-shadow(0 2px 2px #291c0a55);
        }
        [data-shipping-meter] output {
          display: block;
          text-align: center;
          font:
            700 14px ui-monospace,
            monospace;
          color: var(--deep);
        }
        [data-shipping-meter] input {
          height: 44px;
          width: 100%;
          display: block;
          accent-color: var(--base);
          cursor: ew-resize;
        }
      `}
    >
      <div className="pt-hull">
        <div className="pt-row">
          <strong className="pt-clip">{label}</strong>
          <span className="pt-mono">
            {symbol}
            {amount}
          </span>
        </div>
        <div className="road">
          <i />
          <div className="truck" style={{ left: pct + "%" }}>
            <svg viewBox="0 0 65 44" width="62" aria-hidden="true">
              <rect
                width="40"
                height="32"
                x="2"
                y="2"
                fill="var(--light)"
                rx="5"
              />
              <path d="M3 8h38v23H3z" fill="var(--base)" />
              <path d="M42 11h10l10 12v11H42z" fill="#ffba38" />
              <path d="M46 15v8h12l-7-8z" fill="#345353" />
              <path
                d="M11 17h17l-6-5m6 5-6 5"
                stroke="white"
                strokeWidth="3"
                fill="none"
              />
              {[15, 50].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="34" r="8" fill="#24242c" />
                  <circle cx={x} cy="34" r="4" fill="#aaa" />
                </g>
              ))}
            </svg>
          </div>
        </div>
        <output>
          {remaining > 0 ? symbol + remaining + " to go" : "Unlocked"}
        </output>
        <input
          type="range"
          min="0"
          max={Math.max(target, 200)}
          aria-label="Basket total"
          value={amount}
          onChange={(e) => set(Number(e.currentTarget.value))}
        />
      </div>
    </Housing>
  );
}
