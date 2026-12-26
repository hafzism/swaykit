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

export type FrameShopProps = FolioProps<number> & { imageSrc?: string };
export default function FrameShop(props: FrameShopProps) {
  const { label = "Wood finish", finish = "pine", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 0);
  const n = clampTo(entry, 2, 0);

  return (
    <Folio
      kind="frame-shop"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .gallery {
          position: relative;
          padding-top: 23px;
        }
        & .gallery:before {
          content: "";
          width: 75px;
          height: 70px;
          position: absolute;
          top: 13px;
          left: 50%;
          transform: translateX(-50%) rotate(45deg);
          border: 2px solid #664f3e;
        }
        & .art {
          position: relative;
          margin: auto;
          width: 86%;
          padding: 12px;
          height: 154px;
          box-shadow:
            0 2px 2px #0009,
            4px 10px 9px #220e0340,
            inset 0 0 0 2px #ffecca55;
          background: var(--frame);
          border: 4px ridge #64483788;
        }
        & .paper {
          background: #fff;
          position: relative;
          height: 100%;
          border: 10px solid #fff9ef;
          overflow: hidden;
          box-shadow: 0 0 0 2px #3322;
        }
        & .f-mono {
          text-align: center;
          margin: 4px auto -3px;
        }
      `}
    >
      {field}
      <div className="gallery">
        <div
          className="art"
          style={{
            background: [
              "repeating-linear-gradient(91deg,#b2804f 0 1px,#c08143 2px 4px,#dfab70 6px)",
              "linear-gradient(130deg,#383531,#171617)",
              "linear-gradient(140deg,#b69645,#ffe397,#8a6619,#e4c275)",
            ][n],
          }}
        >
          <div className="paper">
            <SamplePrint src={imageSrc} plate={4} />
          </div>
        </div>
      </div>
      <div className="f-mono f-cut">{label}</div>
      <FolioPick
        items={["Oak", "Black", "Gold"]}
        selected={n}
        choose={update}
      />
    </Folio>
  );
}
