"use client";
import * as React from "react";
import { Housing, limitValue, useSetting } from "../lib/pocket-controls";

export type CartReceiptProps = {
  label?: string;
  unitPrice?: number;
  symbol?: string;
  defaultQuantity?: number;
  finish?:
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "olive"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onCheckout?: (quantity: number, total: number) => void;
  action?: string;
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
};
export default function CartReceipt({
  label = "Espresso",
  unitPrice = 4.5,
  symbol = "$",
  defaultQuantity = 2,
  finish = "tangerine",
  onCheckout,
  action = "Checkout",
  quantity,
  onQuantityChange,
}: CartReceiptProps) {
  const [n, change] = useSetting(quantity, defaultQuantity, onQuantityChange);
  const [reviewing, setReviewing] = React.useState(false);
  React.useEffect(() => {
    if (!reviewing) return;
    const timer = setTimeout(() => setReviewing(false), 1600);
    return () => clearTimeout(timer);
  }, [reviewing]);
  const count = Math.round(limitValue(n, 1, 99)),
    total = (Math.round(limitValue(unitPrice, 0, 1e6) * 100) * count) / 100;
  return (
    <Housing
      finish={finish}
      name="cart-receipt"
      css={`
        [data-cart-receipt] .till {
          border-radius: 18px;
          background: linear-gradient(145deg, #46494d, #171718);
          padding: 0 12px 15px;
          box-shadow: var(--edge);
          color: white;
        }
        [data-cart-receipt] .till > .pt-row {
          gap: 4px;
        }
        [data-cart-receipt] .print {
          color: #302c29;
          padding: 17px 10px 12px;
          margin: 0 2% 15px;
          background:
            repeating-linear-gradient(
              0deg,
              #55301508 0 1px,
              transparent 1px 4px
            ),
            linear-gradient(0deg, #bcb7aa, #fffdf6 14px);
          border-radius: 4px 4px 0 0;
          box-shadow: 0 4px 0 3px #000;
          transform: translateY(-9px);
        }
        [data-cart-receipt] .print > div + div {
          margin-top: 13px;
          padding-top: 8px;
          border-top: 1px dashed #998;
        }
        [data-cart-receipt] output {
          font: 700 clamp(15px, 7cqw, 22px) monospace;
          animation: feedNote 0.28s;
        }
        [data-cart-receipt] .till b {
          font: 600 16px monospace;
          min-width: 2ch;
          text-align: center;
        }
        [data-cart-receipt] .pt-key {
          padding-inline: 7px;
          line-height: 1.1;
        }
        @keyframes feedNote {
          from {
            transform: translateY(5px);
            opacity: 0.3;
          }
        }
      `}
    >
      <section className="till">
        <div className="print">
          <div className="pt-row pt-mono">
            <strong className="pt-clip">{label}</strong>
            <span>
              {symbol}
              {unitPrice.toFixed(2)}
            </span>
          </div>
          <div className="pt-row">
            <span>Subtotal</span>
            <output key={count}>
              {symbol}
              {total.toFixed(2)}
            </output>
          </div>
        </div>
        <div className="pt-row">
          <button
            type="button"
            className="pt-key"
            aria-label="Remove one"
            disabled={count <= 1}
            onClick={() => change(count - 1)}
          >
            −
          </button>
          <b>{count}</b>
          <button
            type="button"
            className="pt-key"
            aria-label="Add one"
            disabled={count >= 99}
            onClick={() => change(count + 1)}
          >
            +
          </button>
          <button
            type="button"
            className="pt-key pt-lit"
            aria-live="polite"
            onClick={() =>
              onCheckout ? onCheckout(count, total) : setReviewing(true)
            }
          >
            {reviewing ? "Preview" : action}
          </button>
        </div>
      </section>
    </Housing>
  );
}
