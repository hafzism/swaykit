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

export type VignetteMaskProps = FolioProps<number> & { imageSrc?: string };
export default function VignetteMask(props: VignetteMaskProps) {
  const { label = "Vignette", finish = "plum", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 68);
  const n = clampTo(entry, 100, 0);

  return (
    <Folio
      kind="vignette-mask"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .lens {
          width: 146px;
          height: 146px;
          margin: 0 auto 12px;
          border-radius: 100%;
          border: 11px solid #262730;
          outline: 2px solid #6a6a6a;
          position: relative;
          overflow: hidden;
          box-shadow: var(--lift);
        }
        & .lens:after {
          content: "";
          position: absolute;
          inset: 0;
          box-shadow: inset 0 1px 4px 4px #0007;
          border-radius: 100%;
          background: radial-gradient(
            ellipse at 25% 10%,
            #fff5,
            transparent 25%
          );
        }
        & .f-row {
          color: #24242a;
        }
        & .shade {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle, transparent 12%, #000 72%);
        }
      `}
    >
      {field}
      <div className="lens">
        <SamplePrint src={imageSrc} plate={0} />
        <span className="shade" style={{ opacity: n / 100 }} />
      </div>
      <div className="f-row">
        <div className="f-mono f-cut">{label}</div>
        <output>{n}%</output>
      </div>
      <FolioRange label={label} value={n} change={update} />
    </Folio>
  );
}
