"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";
import { SamplePrint } from "../lib/folio-print";

export type PrintTurnerProps = FolioProps<number> & { imageSrc?: string };
export default function PrintTurner(props: PrintTurnerProps) {
  const { label = "Orientation", finish = "ink", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 1);
  const n = clampTo(entry, 3, 0);

  return (
    <Folio
      kind="print-turner"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .mat {
          background: linear-gradient(#292932, #121215);
          padding: 12px 20px 6px;
          border: 1px solid #111;
          border-radius: 16px;
          box-shadow: var(--lift);
          color: white;
        }
        & .rotator {
          height: 142px;
          display: grid;
          place-items: center;
        }
        & .photo {
          position: relative;
          width: 136px;
          height: 97px;
          border: 5px solid white;
          box-shadow: 0 3px 8px #0009;
          transition: transform 0.35s;
        }
        & .f-row {
          margin-top: 10px;
          margin-bottom: 5px;
        }
        & .f-key {
          font-size: 23px;
        }
      `}
    >
      {field}
      <div className="mat">
        <div className="rotator">
          <div
            className="photo"
            style={{ transform: "rotate(" + n * 90 + "deg)" }}
          >
            <SamplePrint src={imageSrc} plate={2} />
          </div>
        </div>
        <div className="f-row">
          <button
            className="f-key"
            type="button"
            aria-label="Turn left"
            onClick={() => update((n + 3) % 4)}
          >
            ↶
          </button>
          <div style={{ textAlign: "center" }}>
            <div className="f-mono f-cut">{label}</div>
            <output>{n * 90}°</output>
          </div>
          <button
            className="f-key f-hot"
            type="button"
            aria-label="Turn right"
            onClick={() => update((n + 1) % 4)}
          >
            ↷
          </button>
        </div>
      </div>
    </Folio>
  );
}
