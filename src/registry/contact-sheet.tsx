"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo, ticks } from "../lib/folio";
import { SamplePrint } from "../lib/folio-print";

export type ContactSheetProps = FolioProps<number> & {
  images?: readonly string[];
};
export default function ContactSheet(props: ContactSheetProps) {
  const { label = "Proofs", finish = "ink", disabled, images } = props;
  const [entry, update, field] = useFolio(props, 9);
  const n = clampTo(entry, 15, 0);

  return (
    <Folio
      kind="contact-sheet"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .sheet {
          background: #232323;
          border-radius: 7px;
          padding: 10px;
          box-shadow: var(--lift);
          color: #ffdfa2;
        }
        & .prints {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-block: 10px;
        }
        & button {
          overflow: hidden;
          height: 78px;
          border-radius: 1px;
          box-shadow: inset 0 0 0 2px black;
        }
        & button[aria-pressed="true"]:before {
          content: "";
          position: absolute;
          inset: 3%;
          border: 3px solid #ff4819;
          border-radius: 54%;
          z-index: 1;
          transform: rotate(-8deg);
        }
        & button b {
          position: absolute;
          top: 5px;
          left: 5px;
          padding: 2px 4px;
          background: var(--fd);
          color: white;
        }
      `}
    >
      {field}
      <div className="sheet">
        <div className="f-row f-mono">
          <span className="f-cut">{label}</span>
          <span>{n.toString(2).split("1").length - 1} picks</span>
        </div>
        <div className="prints">
          {ticks(4).map((i) => (
            <button
              type="button"
              key={i}
              aria-label={"Frame " + (i + 1)}
              aria-pressed={!!(n & (1 << i))}
              onClick={() => update(n ^ (1 << i))}
            >
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: i === 3 ? "scale(1.8) translateX(-15%)" : "none",
                }}
              >
                <SamplePrint src={images?.[i]} plate={i} />
              </span>
              <b className="f-mono">0{i + 1}</b>
            </button>
          ))}
        </div>
      </div>
    </Folio>
  );
}
