"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";
import { SamplePrint } from "../lib/folio-print";

export type BlindRevealProps = FolioProps<number> & { imageSrc?: string };
export default function BlindReveal(props: BlindRevealProps) {
  const {
    label = "Open shutter",
    finish = "marine",
    disabled,
    imageSrc,
  } = props;
  const [entry, update, field] = useFolio(props, 42);
  const n = clampTo(entry, 100, 0);

  return (
    <Folio
      kind="blind-reveal"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .window {
          position: relative;
          margin: auto;
          height: 161px;
          width: 88%;
          box-shadow: var(--lift);
          border: 8px solid #fffefa;
          overflow: hidden;
          border-radius: 4px;
        }
        & .blind {
          position: absolute;
          inset: 0;
          background:
            repeating-linear-gradient(
              0deg,
              #0005 0 2px,
              transparent 3px 9px,
              #fff7 10px 11px
            ),
            var(--paint);
          box-shadow: 0 7px 7px #0006;
          transition: transform 0.16s;
        }
        & .blind:after {
          content: "";
          position: absolute;
          bottom: -8px;
          left: 40%;
          width: 20%;
          height: 9px;
          background: #f8ead2;
          border-radius: 3px;
          box-shadow: 0 2px 3px #0005;
        }
        & .f-row {
          margin: 10px 0 0;
          color: #222;
        }
      `}
    >
      {field}
      <div className="window">
        <SamplePrint src={imageSrc} plate={2} />
        <div
          className="blind"
          style={{ transform: "translateY(-" + n + "%)" }}
        />
      </div>
      <div className="f-row">
        <button
          type="button"
          className="f-key"
          aria-label={label}
          onClick={() => update(n >= 50 ? 0 : 100)}
        >
          {n >= 50 ? "Close" : "Open"}
        </button>
        <FolioRange label={label} value={n} change={update} />
      </div>
    </Folio>
  );
}
