"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type OrderBookProps = FolioProps<number> & {
  mid?: number;
  sizes?: string;
};
export default function OrderBook(props: OrderBookProps) {
  const {
    label = "Limit order",
    finish = "pine",
    disabled,
    mid = 124,
    sizes = "76,37,17,28,56,92",
  } = props;
  const [entry, update, field] = useFolio(props, 3);
  const n = clampTo(entry, 5, 0);
  const depth = ticks(6).map((i) => clampTo(Number(sizes.split(",")[i]), 100));
  const price = (i: number) => (mid + (2.5 - i) * 0.1).toFixed(2);
  return (
    <Folio
      kind="order-book"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .book {
          padding: 14px;
          color: #fbf7e9;
          background: linear-gradient(135deg, #30353a, #111316);
          box-shadow: var(--lift);
          border-radius: 11px;
        }
        & .book .f-row {
          margin-bottom: 10px;
          color: var(--ft);
        }
        & .book button {
          width: 100%;
          min-height: 28px;
          margin: 1px 0;
          border-radius: 2px;
          display: flex;
          justify-content: space-between;
          font: 12px monospace;
        }
        & button[aria-pressed="true"] {
          outline: 1px solid white;
        }
      `}
    >
      {field}
      <div className="book">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <output>
            {n < 3 ? "Ask" : "Bid"} {price(n)}
          </output>
        </div>
        {ticks(6).map((i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === n}
            onClick={() => update(i)}
            style={{
              background:
                "linear-gradient(90deg," +
                (i < 3 ? "#773535" : "#136555") +
                " " +
                depth[i] +
                "%,#fff1 0)",
            }}
          >
            <span>{i < 3 ? "ASK" : "BID"}</span>
            <span>{price(i)}</span>
            <span>{depth[i]}</span>
          </button>
        ))}
      </div>
    </Folio>
  );
}
