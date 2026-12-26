"use client";
import * as React from "react";
import {
  Housing,
  limitValue,
  useSetting,
  listText,
} from "../lib/pocket-controls";

export type BallotBoxProps = {
  label?: string;
  options?: string;
  votes?: string;
  finish?:
    | "olive"
    | "tangerine"
    | "lagoon"
    | "cherry"
    | "ink"
    | "cobalt"
    | "plum"
    | "brass";
  onVote?: (index: number) => void;
  value?: number;
};
export default function BallotBox({
  label = "Next destination",
  options = "Coast,City,Forest",
  votes = "12,8,17",
  finish = "olive",
  onVote,
  value,
}: BallotBoxProps) {
  const choices = listText(options).slice(0, 3);
  if (!choices.length) choices.push("Yes", "No");
  const [selection, set] = useSetting(value, -1, onVote);
  const tally = listText(votes);
  const rows = choices.map(
    (_, k) =>
      Math.round(limitValue(Number(tally[k]), 0, 1e8)) +
      (k === selection ? 1 : 0),
  );
  const total = rows.reduce((sum, n) => sum + n, 0);
  return (
    <Housing
      finish={finish}
      name="ballot-box"
      css={`
        [data-ballot-box] .pt-hull {
          background: linear-gradient(155deg, #f8f6ed, #d5cfbd);
          padding: 15px 13px 19px;
          border-radius: 12px;
        }
        [data-ballot-box] output {
          white-space: nowrap;
          font-size: 10px;
        }
        [data-ballot-box] button {
          width: 100%;
          position: relative;
          background: var(--paper);
          box-shadow: var(--shade);
          margin-top: 10px;
          border-radius: 7px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          overflow: hidden;
        }
        [data-ballot-box] button i {
          position: absolute;
          inset: 0 auto 0 0;
          background: var(--light);
          opacity: 0.21;
          transition: width 0.45s;
        }
        [data-ballot-box] button b {
          font: 700 14px monospace;
        }
        [data-ballot-box] button > * {
          position: relative;
        }
        [data-ballot-box] button[aria-pressed="true"] {
          color: white;
          background: var(--shell);
        }
        [data-ballot-box] button[aria-pressed="true"] i {
          background: black;
          opacity: 0.18;
        }
      `}
    >
      <div className="pt-hull" role="group" aria-label={label}>
        <div className="pt-row">
          <b className="pt-clip">{label}</b>
          <output className="pt-mono">{total} votes</output>
        </div>
        {choices.map((name, k) => (
          <button
            type="button"
            key={k}
            aria-pressed={selection === k}
            onClick={() => set(selection === k ? -1 : k)}
          >
            <i
              style={{
                width: (selection >= 0 ? (rows[k] / total) * 100 : 0) + "%",
              }}
            />
            <span className="pt-clip">{name}</span>
            <b>
              {selection >= 0 ? Math.round((rows[k] / total) * 100) + "%" : "+"}
            </b>
          </button>
        ))}
      </div>
    </Housing>
  );
}
