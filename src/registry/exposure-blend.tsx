"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioRange,
} from "../lib/folio";
import { TravelPrint } from "../lib/print-art";

export type ExposureBlendProps = FolioProps<number> & {
  images?: readonly string[];
};
export default function ExposureBlend(props: ExposureBlendProps) {
  const {
    label = "Double exposure",
    finish = "plum",
    disabled,
    images,
  } = props;
  const [entry, update, field] = useFolio(props, 45);
  const n = clampTo(entry, 100, 0);

  return (
    <Folio
      kind="exposure-blend"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .mix {
          padding: 12px;
          background: #24242a;
          color: #f2e9d9;
          box-shadow: var(--lift);
          border-radius: 13px;
        }
        & .frame {
          border-radius: 6px;
          height: 136px;
          position: relative;
          overflow: hidden;
          margin-bottom: 6px;
        }
        & .frame span {
          position: absolute;
          inset: 0;
          transition: opacity 0.1s;
        }
        & .f-row {
          gap: 12px;
        }
        & input {
          accent-color: var(--ft);
        }
      `}
    >
      {field}
      <div className="mix">
        <div className="frame">
          <TravelPrint src={images?.[0]} />
          <span style={{ opacity: n / 100 }}>
            <TravelPrint index={1} src={images?.[1]} />
          </span>
        </div>
        <div className="f-row f-mono">
          <span className="f-cut">{label}</span>
          <output>
            {100 - n} / {n}
          </output>
        </div>
        <div className="f-row">
          A<FolioRange label={label} value={n} change={update} />B
        </div>
      </div>
    </Folio>
  );
}
