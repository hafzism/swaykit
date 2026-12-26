"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { DecimalField } from "../lib/kit-number";

export type TipSplitProps = KitProps<{
  amount: number;
  rate: number;
  people: number;
}> & { tip?: number; symbol?: string };
export default function TipSplit(props: TipSplitProps) {
  const {
    label = "Split the bill",
    finish = "fern",
    tip = 15,
    symbol = "$",
  } = props;
  const [entry, update, field] = useEntry(props, {
    amount: 84,
    rate: tip,
    people: 3,
  });

  const total = entry.amount * (1 + entry.rate / 100);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="tip-split"
      accent="#83fcd6"
    >
      {field}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr .8fr .9fr",
          gap: 5,
        }}
      >
        {(["amount", "rate", "people"] as const).map((key, i) => (
          <label key={key} style={{ fontSize: 11 }}>
            {["Bill", "Tip %", "People"][i]}
            <DecimalField
              title={key}
              max={i === 0 ? 999999 : i === 1 ? 100 : 99}
              min={i === 2 ? 1 : 0}
              step={i === 2 ? 1 : "any"}
              value={entry[key]}
              set={(v) => update({ ...entry, [key]: v })}
            />
          </label>
        ))}
      </div>
      <output
        style={{
          display: "block",
          padding: 12,
          background: "#fffbe9",
          color: "#251b14",
          marginTop: 9,
          boxShadow: "0 2px 7px #0005",
          font: "bold 13px monospace",
          borderBottom: "3px dotted #5c6459",
          overflowWrap: "anywhere",
        }}
      >
        Total {symbol}
        {total.toFixed(2)}
        <div
          style={{
            fontSize: 18,
            paddingTop: 6,
            borderTop: "1px dashed",
            marginTop: 5,
          }}
        >
          {symbol}
          {(total / Math.max(1, entry.people)).toFixed(2)} each
        </div>
      </output>
    </KitPanel>
  );
}
