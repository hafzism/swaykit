"use client";
import * as React from "react";
import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { ArtKnob } from "../lib/kit-art";

export type CornerRadiusProps = KitProps<number[]> & { radius?: number };
export default function CornerRadius(props: CornerRadiusProps) {
  const { label = "Corners", finish = "ocean", radius = 36 } = props;
  const [entry, update, field] = useEntry(props, [radius, 8, radius, 8]);

  const [index, setIndex] = React.useState(0);
  const [link, lock] = React.useState(false);
  const corners = ["Top left", "Top right", "Bottom right", "Bottom left"];
  const values = corners.map((_, i) => bound(entry[i], 0, 50));

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="corner-radius"
      accent="#ffb53e"
    >
      {field}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "46px 1fr 46px",
          gap: 6,
        }}
      >
        {corners.map((corner, i) => (
          <button
            type="button"
            aria-label={corner}
            key={corner}
            aria-pressed={link || index === i}
            style={{
              gridRow: i > 1 ? 2 : 1,
              gridColumn: i === 0 || i === 3 ? 1 : 3,
            }}
            onClick={() => {
              lock(false);
              setIndex(i);
            }}
          >
            {values[i]}%
          </button>
        ))}
        <button
          type="button"
          aria-label="Link corners"
          aria-pressed={link}
          onClick={() => lock(!link)}
          style={{
            gridColumn: 2,
            gridRow: "1 / 3",
            background: link ? "#222" : "#fffaf1",
            borderRadius: values.map((n) => n + "%").join(" "),
          }}
        >
          {link ? "Linked" : "Link"}
        </button>
      </div>
      <ArtKnob
        label="Corner radius"
        max={50}
        value={values[index]}
        onChange={(v) =>
          update(values.map((old, i) => (link || i === index ? v : old)))
        }
      />
    </KitPanel>
  );
}
