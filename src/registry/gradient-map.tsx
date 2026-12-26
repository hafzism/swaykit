"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";
import { SamplePrint } from "../lib/folio-print";

export type GradientMapProps = FolioProps<number> & { imageSrc?: string };
export default function GradientMap(props: GradientMapProps) {
  const { label = "Duotone", finish = "cobalt", disabled, imageSrc } = props;
  const [entry, update, field] = useFolio(props, 2);
  const n = clampTo(entry, 4, 0);
  const palettes = [
    ["#0d295e", "#ff8f81", "Coral"],
    ["#331524", "#ffad48", "Saffron"],
    ["#17105a", "#86dfcb", "Cyan"],
    ["#013638", "#eeff79", "Lime"],
    ["#421467", "#faa3ff", "Lilac"],
  ];
  return (
    <Folio
      kind="gradient-map"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .cover {
          box-shadow: var(--lift);
          background: #fffef8;
          padding: 10px 10px 2px;
          transform: rotate(1deg);
          border-radius: 4px;
        }
        & .image {
          position: relative;
          height: 128px;
          isolation: isolate;
        }
        & .image span {
          position: absolute;
          inset: 0;
          filter: grayscale(1);
          mix-blend-mode: multiply;
        }
        & .ink {
          position: absolute;
          inset: 0;
          mix-blend-mode: screen;
        }
        & .f-row {
          gap: 0;
        }
        & button {
          flex: 1;
          padding: 2px;
        }
        & button span {
          width: 29px;
          height: 29px;
          border-radius: 50%;
          box-shadow: 0 2px 2px #0004;
        }
        & button[aria-pressed="true"] span {
          outline: 2px solid var(--fd);
          outline-offset: 2px;
        }
        & .f-mono {
          margin: 8px 2px 2px;
        }
      `}
    >
      {field}
      <div className="cover">
        <div className="image" style={{ background: palettes[n][1] }}>
          <span>
            <SamplePrint src={imageSrc} plate={1} />
          </span>
          <div className="ink" style={{ background: palettes[n][0] }} />
        </div>
        <div className="f-mono f-cut">{label}</div>
        <div className="f-row">
          {palettes.map(([a, b, name], i) => (
            <button
              type="button"
              key={i}
              onClick={() => update(i)}
              aria-pressed={i === n}
              aria-label={name}
            >
              <span
                style={{
                  background:
                    "linear-gradient(135deg," + a + " 50%," + b + " 51%)",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </Folio>
  );
}
