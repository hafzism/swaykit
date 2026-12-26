"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";

export type InkMixerProps = KitProps<number[]> & { cyan?: number };
export default function InkMixer(props: InkMixerProps) {
  const { label = "Process ink", finish = "graphite", cyan = 80 } = props;
  const [entry, update, field] = useEntry(props, [cyan, 15, 0, 10]);

  const names = ["Cyan", "Magenta", "Yellow", "Black"];
  const channels = names.map((_, i) => bound(entry[i], 0, 100));
  const hex =
    "#" +
    channels
      .slice(0, 3)
      .map((c) =>
        Math.round(255 * (1 - c / 100) * (1 - channels[3] / 100))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="ink-mixer"
      accent="#ffe583"
    >
      {field}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(72px,31%) 1fr",
          gap: 11,
        }}
      >
        <div
          style={{
            display: "grid",
            placeItems: "end center",
            background: hex,
            borderRadius: 8,
            padding: 6,
            boxShadow: "inset 0 1px 4px #0006",
          }}
        >
          <output
            style={{
              font: "bold 11px monospace",
              color: "black",
              padding: 3,
              background: "#ffffffe0",
            }}
          >
            {hex}
          </output>
        </div>
        <div>
          {names.map((v, i) => (
            <label
              key={v}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr 24px",
                alignItems: "center",
                font: "bold 11px monospace",
                gap: 4,
              }}
            >
              {"CMYK"[i]}
              <input
                type="range"
                style={{
                  accentColor: ["#28c5ed", "#ef5396", "#f1c70b", "#a2a2ab"][i],
                }}
                aria-label={v}
                value={channels[i]}
                onChange={(e) =>
                  update(
                    channels.map((n, j) =>
                      j === i ? Number(e.target.value) : n,
                    ),
                  )
                }
              />
              {channels[i]}
            </label>
          ))}
        </div>
      </div>
    </KitPanel>
  );
}
