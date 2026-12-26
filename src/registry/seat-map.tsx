"use client";

import { KitPanel, useEntry, type KitProps, sequence } from "../lib/kit-panel";
import { choiceLabels } from "../lib/choice-labels";

export type SeatMapProps = KitProps<string> & { reserved?: string };
export default function SeatMap(props: SeatMapProps) {
  const {
    label = "Choose a seat",
    finish = "graphite",
    reserved = "A2, B3, C1",
  } = props;
  const [entry, update, field] = useEntry(props, "");

  const unavailable = choiceLabels(reserved);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="seat-map"
      accent="#8af9d2"
    >
      {field}

      <div
        style={{
          borderTop: "3px solid #bbd4ef",
          height: 13,
          borderRadius: "50%",
          filter: "drop-shadow(0px 1px 4px #799efb)",
        }}
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,minmax(0,1fr))",
          gap: "5px 7px",
        }}
      >
        {sequence(12).map((n) => {
          const key = "ABC"[Math.floor(n / 4)] + ((n % 4) + 1);
          const busy = unavailable.includes(key);
          return (
            <button
              type="button"
              key={key}
              style={{
                borderRadius: "12px 12px 5px 5px",
                borderBottom: "5px solid #0003",
                background:
                  entry === key
                    ? "#086253"
                    : busy
                      ? "#8e827b"
                      : "linear-gradient(#fff,#f0e7d3)",
              }}
              disabled={busy}
              aria-label={"Seat " + key + (busy ? ", reserved" : "")}
              aria-pressed={!busy && entry === key}
              onClick={() => update(entry === key ? "" : key)}
            >
              {busy ? "×" : key}
            </button>
          );
        })}
      </div>
    </KitPanel>
  );
}
