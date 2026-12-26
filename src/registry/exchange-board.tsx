"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { DecimalField } from "../lib/kit-number";

export type ExchangeBoardProps = KitProps<{
  amount: number;
  rate: number;
  reverse: boolean;
}> & { first?: string; second?: string };
export default function ExchangeBoard(props: ExchangeBoardProps) {
  const {
    label = "Exchange",
    finish = "graphite",
    first = "USD",
    second = "CAD",
  } = props;
  const [entry, update, field] = useEntry(props, {
    amount: 100,
    rate: 1.2,
    reverse: false,
  });

  const units = entry.reverse ? [second, first] : [first, second];
  const ratio = Math.max(0.000001, entry.rate);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="exchange-board"
      accent="#ffca55"
    >
      {field}

      <div className="kt-row">
        <label style={{ overflowWrap: "anywhere" }}>
          {units[0]}
          <DecimalField
            title="Source amount"
            value={entry.amount}
            set={(amount) => update({ ...entry, amount })}
          />
        </label>
        <button
          style={{ flex: "0 0 44px", alignSelf: "end", fontSize: 20 }}
          type="button"
          aria-label="Reverse direction"
          onClick={() => update({ ...entry, reverse: !entry.reverse })}
        >
          ⇄
        </button>
        <output className="kt-screen" style={{ paddingInline: 2 }}>
          {units[1]}
          <br />
          {(entry.amount * (entry.reverse ? 1 / ratio : ratio)).toFixed(2)}
        </output>
      </div>
      <label className="kt-row" style={{ marginTop: 9 }}>
        <span style={{ font: "12px monospace", overflowWrap: "anywhere" }}>
          1 {first} in {second}
        </span>
        <DecimalField
          value={entry.rate}
          title="Manual rate"
          min={0.000001}
          set={(rate) => update({ ...entry, rate })}
        />
      </label>
    </KitPanel>
  );
}
