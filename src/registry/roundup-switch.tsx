"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioPick,
} from "../lib/folio";

export type RoundupSwitchProps = FolioProps<number> & { cents?: number };
export default function RoundupSwitch(props: RoundupSwitchProps) {
  const {
    label = "Round up",
    finish = "cobalt",
    disabled,
    cents = 1634,
  } = props;
  const [entry, update, field] = useFolio(props, 1);
  const n = clampTo(entry, 2, 0);
  const interval = [1, 100, 500][n],
    due = Math.ceil(cents / interval) * interval;
  return (
    <Folio
      kind="roundup-switch"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .slip {
          background: #fffcef;
          padding: 16px;
          box-shadow: var(--lift);
          border-radius: 5px;
        }
        & .line {
          padding: 9px 0;
          border-bottom: 1px dashed #a6a391;
          font:
            14px ui-monospace,
            monospace;
        }
        & .change {
          color: var(--fd);
          margin: 6px 0;
        }
      `}
    >
      {field}
      <div className="slip">
        <div className="f-mono f-cut">{label}</div>
        <div className="f-row line">
          <span>Purchase</span>
          <span>${(cents / 100).toFixed(2)}</span>
        </div>
        <div className="f-row change">
          <span>Save</span>
          <output className="f-large">
            +${((due - cents) / 100).toFixed(2)}
          </output>
        </div>
        <div className="f-mono">Total · ${(due / 100).toFixed(2)}</div>
        <FolioPick
          items={["Off", "To $1", "To $5"]}
          selected={n}
          choose={update}
        />
      </div>
    </Folio>
  );
}
