"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";

export type ExpenseSplitProps = FolioProps<number> & {
  names?: string;
  total?: number;
};
export default function ExpenseSplit(props: ExpenseSplitProps) {
  const {
    label = "Shared bill",
    finish = "plum",
    disabled,
    names = "Sam,Mia,Ali,Tom",
    total = 91,
  } = props;
  const [entry, update, field] = useFolio(props, 7);
  const n = clampTo(entry, 15, 0);
  const chosen = ticks(4).filter((i) => n & (1 << i)),
    cents = Math.round(total * 100);
  return (
    <Folio
      kind="expense-split"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .split {
          padding: 16px;
          background: #fffcf0;
          box-shadow: var(--lift);
          border-radius: 14px;
        }
        & .members {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-block: 15px;
        }
        & button {
          display: flex;
          justify-content: flex-start;
          gap: 5px;
          border: 1px dashed #908877;
          overflow: hidden;
        }
        & button[aria-pressed="true"] {
          background: var(--paint);
          color: white;
          border-color: transparent;
        }
        & .share {
          font: 600 11px monospace;
        }
        & output {
          display: block;
          border-top: 1px dashed #aaa;
          padding-top: 9px;
          color: var(--fd);
        }
      `}
    >
      {field}
      <div className="split">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <b>${total}</b>
        </div>
        <div className="members">
          {ticks(4).map((i) => {
            const order = chosen.indexOf(i);
            return (
              <button
                type="button"
                key={i}
                aria-pressed={order >= 0}
                onClick={() => update(n ^ (1 << i))}
              >
                <span className="f-cut">{names.split(",")[i] || i + 1}</span>
                <span className="share">
                  {order < 0
                    ? "+"
                    : "$" +
                      (
                        (Math.floor(cents / chosen.length) +
                          (order < cents % chosen.length ? 1 : 0)) /
                        100
                      ).toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
        <output>
          {chosen.length > 0
            ? "Split between " + chosen.length
            : "Select people"}
        </output>
      </div>
    </Folio>
  );
}
