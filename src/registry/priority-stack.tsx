"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";

export type PriorityStackProps = KitProps<number>;
export default function PriorityStack(props: PriorityStackProps) {
  const { label = "Priority", finish = "ocean", defaultValue = 2 } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const n = bound(Math.round(entry), 0, 3);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="priority-stack"
      accent="#ffd669"
    >
      {field}

      <div
        style={{
          display: "grid",
          alignItems: "end",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 6,
        }}
      >
        {["Low", "Mid", "High", "Urgent"].map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === n}
            onClick={() => update(i)}
            style={{
              height: 65 + i * 19,
              borderTop:
                "6px solid " + ["#8fc1b1", "#4dacff", "#feaa39", "#e13b40"][i],
              display: "flex",
              flexDirection: "column",
              justifyContent: "end",
              gap: 5,
              padding: "4px 1px 8px",
              fontSize: "clamp(10px,4cqw,12px)",
            }}
          >
            <span style={{ font: "bold 19px monospace" }}>{i + 1}</span>
            {name}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
