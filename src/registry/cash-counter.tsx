"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";

export type CashCounterProps = FolioProps<number> & {};
export default function CashCounter(props: CashCounterProps) {
  const { label = "Cash drawer", finish = "pine", disabled } = props;
  const [entry, update, field] = useFolio(props, 127);
  const n = clampTo(entry, 500, 0);
  const values = [50, 20, 10, 5, 1];
  let remaining = n;
  const counts = values.map((v) => {
    const k = Math.floor(remaining / v);
    remaining %= v;
    return k;
  });
  return (
    <Folio
      kind="cash-counter"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .notes {
          display: flex;
          gap: 5px;
          margin: 12px 0 15px;
        }
        & .notes button {
          flex: 1;
          height: 86px;
          padding: 0;
          color: #fff;
          background:
            repeating-radial-gradient(circle, #fff2 0 1px, transparent 2px 5px),
            var(--paint);
          border: 3px double #fff9;
          box-shadow:
            0 3px 0 #202925,
            0 5px 4px #1115;
          border-radius: 4px;
        }
        & .notes b {
          background: #fffaeb;
          color: var(--fd);
          padding: 5px;
          border-radius: 50%;
        }
        & .drawer {
          background: linear-gradient(#fefdfa, #d7d6cb);
        }
      `}
    >
      {field}
      <div className="drawer f-paper">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <output className="f-large">${n}</output>
        </div>
        <div className="notes">
          {values.map((v, i) => (
            <button
              key={v}
              type="button"
              disabled={n + v > 500}
              onClick={() => update(n + v)}
              aria-label={"Add " + v + " dollars"}
            >
              <span>${v}</span>
              <b>{counts[i]}</b>
            </button>
          ))}
        </div>
        <FolioRange label={label} value={n} change={update} max={500} />
      </div>
    </Folio>
  );
}
