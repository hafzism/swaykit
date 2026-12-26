"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  seq,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type FlexAlignProps = DeskInput<{
  justifyContent: "flex-start" | "center" | "flex-end";
  alignItems: "flex-start" | "center" | "flex-end";
}> & { direction?: "row" | "column" };
export default function FlexAlign(props: FlexAlignProps) {
  const {
    label = "Flex alignment",
    finish = "marine",
    disabled = false,
    direction = "row",
  } = props;

  const [value, change, field] = useDesk<{
    justifyContent: "flex-start" | "center" | "flex-end";
    alignItems: "flex-start" | "center" | "flex-end";
  }>(props, { justifyContent: "center", alignItems: "center" });

  const mode = ["flex-start", "center", "flex-end"] as const;

  return (
    <DeskFrame
      variant="flex-align"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", borderRadius: 19, width: 281 }}
    >
      {field}

      <div className="dk-cut dk-id" style={{ marginBottom: 9 }}>
        {label}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) 132px",
          gap: 7,
        }}
      >
        <div
          style={{
            ...recess,
            display: "flex",
            flexDirection: direction,
            justifyContent: value.justifyContent,
            alignItems: value.alignItems,
            gap: 3,
            padding: 5,
          }}
        >
          {seq(3).map((i) => (
            <span
              key={i}
              style={{
                background:
                  "linear-gradient(135deg,#fff9,transparent),var(--beam)",
                width: direction === "row" ? 8 : 18 + i * 8,
                height: direction === "row" ? 18 + i * 8 : 8,
                borderRadius: 3,
                boxShadow: "0 2px #0006",
              }}
            />
          ))}
        </div>
        <div style={gridDesk(3, 3)}>
          {seq(9).map((i) => {
            const row = Math.floor(i / 3),
              col = i % 3,
              alignItems = mode[direction === "row" ? row : col],
              justifyContent = mode[direction === "row" ? col : row];
            return (
              <button
                key={i}
                type="button"
                aria-label={
                  ["Top", "Middle", "Bottom"][row] +
                  " " +
                  ["left", "center", "right"][col]
                }
                aria-pressed={
                  value.alignItems === alignItems &&
                  value.justifyContent === justifyContent
                }
                onClick={() => change({ justifyContent, alignItems })}
                style={{ font: "bold 19px system-ui", minHeight: 42 }}
              >
                {"↖↑↗←•→↙↓↘"[i]}
              </button>
            );
          })}
        </div>
      </div>
      <output
        className="dk-cut"
        style={{ font: "bold 12px var(--mono)", marginTop: 10 }}
      >
        {value.justifyContent} / {value.alignItems}
      </output>
    </DeskFrame>
  );
}
