"use client";
import * as React from "react";
import {
  Folio,
  type FolioProps,
  useFolio,
  clampTo,
  FolioPick,
} from "../lib/folio";
import { SamplePrint } from "../lib/folio-print";

export type CropGuideProps = FolioProps<number> & { imageSrc?: string };
export default function CropGuide(props: CropGuideProps) {
  const { label = "Frame", finish = "pine", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 1);
  const n = clampTo(entry, 2, 0);

  return (
    <Folio
      kind="crop-guide"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .crop-window {
          position: relative;
          overflow: hidden;
          border-radius: 10px;
          height: 148px;
          background: #111;
          box-shadow: var(--lift);
        }
        & .crop {
          height: 100%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          box-shadow: 0 0 0 190px #050616ad;
          border: 1px solid white;
          background:
            linear-gradient(
              90deg,
              transparent 33%,
              #fff9 33% 34%,
              transparent 34% 66%,
              #fff9 66% 67%,
              transparent 67%
            ),
            linear-gradient(
              transparent 33%,
              #fff9 33% 34%,
              transparent 34% 66%,
              #fff9 66% 67%,
              transparent 67%
            );
          transition:
            width 0.3s,
            height 0.3s;
        }
        & .f-mono {
          position: absolute;
          left: 10px;
          bottom: 6px;
          color: white;
          max-width: 85%;
          text-shadow: 0 1px 2px black;
        }
      `}
    >
      {field}
      <div className="crop-window">
        <SamplePrint src={imageSrc} plate={3} />
        <div
          className="crop"
          style={{
            width: ["min(130px,90cqw)", "min(108px,90cqw)", "min(236px,90cqw)"][
              n
            ],
            height: "auto",
            aspectRatio: ["1", "4/5", "16/9"][n],
          }}
        />
        <div className="f-mono f-cut">{label}</div>
      </div>
      <FolioPick items={["1∶1", "4∶5", "16∶9"]} selected={n} choose={update} />
    </Folio>
  );
}
