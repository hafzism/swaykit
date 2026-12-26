"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioStep,
} from "../lib/folio";

export type HotelNightsProps = FolioProps<number> & {
  rate?: number;
  symbol?: string;
};
export default function HotelNights(props: HotelNightsProps) {
  const {
    label = "Hotel Marina",
    finish = "pine",
    disabled,
    rate = 139,
    symbol = "$",
  } = props;
  const [entry, update, field] = useFolio(props, 3);
  const n = clampTo(entry, 14, 1);

  return (
    <Folio
      kind="hotel-nights"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .key {
          padding: 15px;
          background:
            repeating-linear-gradient(45deg, #fff1 0 1px, transparent 1px 4px),
            var(--paint);
          box-shadow: var(--lift);
          border-radius: 16px;
          color: #ffedba;
        }
        & .key:before {
          content: "";
          display: block;
          width: 40px;
          border-top: 7px solid #20201d;
          border-radius: 5px;
          margin: auto;
          box-shadow: 0 1px #fff7;
        }
        & h3 {
          font:
            italic 26px Georgia,
            serif;
          margin: 7px 0;
          text-align: center;
        }
        & .f-row {
          border-block: 1px solid #fff5;
          padding-block: 9px;
          margin-bottom: 12px;
        }
      `}
    >
      {field}
      <div className="key">
        <h3 className="f-cut">{label}</h3>
        <FolioStep label="nights" min={1} max={14} value={n} change={update}>
          <b>
            {n} night{n !== 1 ? "s" : ""}
          </b>
        </FolioStep>
        <div className="f-mono f-cut" style={{ textAlign: "center" }}>
          {symbol}
          {rate} / night · {symbol}
          {n * rate} total
        </div>
      </div>
    </Folio>
  );
}
