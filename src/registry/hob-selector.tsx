"use client";
import * as React from "react";
import { Folio, type FolioProps, useFolio, clampTo } from "../lib/folio";

export type HobSelectorProps = FolioProps<number> & {};
export default function HobSelector(props: HobSelectorProps) {
  const { label = "Burners", finish = "ink", disabled } = props;
  const [entry, update, field] = useFolio(props, 6);
  const n = clampTo(entry, 15, 0);

  return (
    <Folio
      kind="hob-selector"
      disabled={disabled}
      finish={finish}
      title={label}
      css={`
        & .hob {
          border: 5px solid #414247;
          box-shadow: var(--lift);
          border-radius: 12px;
          color: white;
          background: linear-gradient(117deg, #414447, #191c20 38%, #151515);
          max-width: 245px;
          margin: auto;
          padding: 10px;
        }
        & .zones {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          justify-items: center;
          gap: 9px;
          padding: 6px;
        }
        & button {
          border-radius: 50%;
          width: 72px;
          height: 72px;
          box-shadow: 0 0 0 1px #aaa9;
          background: repeating-radial-gradient(#5555 0 2px, #0000 3px 5px);
          transition: box-shadow 0.4s;
        }
        & button[aria-pressed="true"] {
          background: repeating-radial-gradient(
            #ffad6b 0 1px,
            #fa511c 2px 3px,
            #98202a 4px 5px
          );
          box-shadow: 0 0 16px #ff602199;
        }
        & .status {
          color: var(--ft);
          padding: 4px 3px 0;
        }
      `}
    >
      {field}
      <div className="hob">
        <div className="zones">
          {["Back left", "Back right", "Front left", "Front right"].map(
            (s, i) => (
              <button
                key={i}
                type="button"
                aria-label={s}
                aria-pressed={!!(n & (1 << i))}
                onClick={() => update(n ^ (1 << i))}
              />
            ),
          )}
        </div>
        <div className="f-mono f-row status">
          <span className="f-cut">{label}</span>
          <span>{n.toString(2).split("1").length - 1} active</span>
        </div>
      </div>
    </Folio>
  );
}
