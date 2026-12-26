"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";

export type ToastDialProps = FolioProps<number> & {};
export default function ToastDial(props: ToastDialProps) {
  const { label = "Browning", finish = "poppy", disabled } = props;
  const [entry, update, field] = useFolio(props, 4);
  const n = clampTo(entry, 8, 0);

  return (
    <Folio
      kind="toast-dial"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .bread-slice {
          margin: auto;
          width: 114px;
          height: 90px;
          box-shadow:
            0 6px 0 #6e3215,
            0 12px 10px #44241555,
            inset 0 0 18px #9c5116;
          border: 6px solid #cd8b37;
          border-radius: 32px 32px 12px 12px;
          background:
            radial-gradient(#75340f40 0 1px, transparent 2px) 0 0/11px 9px,
            #ffe2a2;
          transition: filter 0.28s;
        }
        & .face {
          font: 800 28px monospace;
          margin-top: 24px;
          text-align: center;
          color: #5b351c;
        }
        & .toaster {
          margin: -16px auto 0;
          background: var(--paint);
          position: relative;
          border-radius: 22px 22px 8px 8px;
          padding: 14px 22px 5px;
          border-top: 8px solid #3d3733;
          box-shadow: var(--lift);
          color: white;
        }
        & .toaster input {
          accent-color: #fcce8b;
        }
      `}
    >
      {field}
      <div
        className="bread-slice"
        aria-hidden="true"
        style={{
          filter:
            "brightness(" +
            (1.25 - n * 0.117) +
            ") saturate(" +
            (1 + n * 0.12) +
            ")",
        }}
      >
        <div className="face">•‿•</div>
      </div>
      <div className="toaster">
        <div className="f-row">
          <div className="f-mono f-cut">{label}</div>
          <output className="f-large">{n}</output>
        </div>
        <FolioRange label={label} value={n} change={update} max={8} />
      </div>
    </Folio>
  );
}
