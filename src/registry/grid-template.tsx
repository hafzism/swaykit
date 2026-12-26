"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
  gridDesk,
} from "../lib/desk-frame";

export type GridTemplateProps = DeskInput<{ columns: number; gap: number }> & {
  columns?: number;
  gap?: number;
  tiles?: number;
};
export default function GridTemplate(props: GridTemplateProps) {
  const {
    label = "Grid layout",
    finish = "marine",
    disabled = false,
    columns = 4,
    gap = 5,
    tiles = 12,
  } = props;

  const [value, change, field] = useDesk<{ columns: number; gap: number }>(
    props,
    { columns, gap },
  );

  const n = Math.round(clampDesk(value.columns, 1, 6)),
    space = clampDesk(value.gap, 0, 12);

  return (
    <DeskFrame
      variant="grid-template"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", color: "white", paddingBottom: 2 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{n} × 1fr</output>
      </div>
      <div
        style={{
          ...gridDesk(n, space),
          rowGap: Math.min(space, 45 / Math.ceil(clampDesk(tiles, 1, 12) / n)),
          background: "#101625",
          height: 96,
          padding: 8,
          marginBlock: 9,
          borderRadius: 8,
          boxShadow: "0 2px 4px #0009 inset",
          overflow: "auto",
          gridAutoRows: "1fr",
        }}
      >
        {seq(Math.round(clampDesk(tiles, 1, 12))).map((i) => (
          <span
            key={i}
            style={{
              background: "linear-gradient(#fff4,#fff0),var(--beam)",
              boxShadow: "inset 0 1px 0 #fff9,0 2px #0007",
              borderRadius: 3,
            }}
          />
        ))}
      </div>
      <div style={gridDesk(2, 13)}>
        {(["columns", "gap"] as const).map((k) => (
          <label key={k}>
            <span className="dk-id dk-cut">
              {k} {value[k]}
            </span>
            <input
              type="range"
              aria-label={k}
              min={k === "columns" ? 1 : 0}
              max={k === "columns" ? 6 : 12}
              value={value[k]}
              onChange={(e) =>
                change({ ...value, [k]: e.target.valueAsNumber })
              }
              style={{ accentColor: "var(--beam)" }}
            />
          </label>
        ))}
      </div>
    </DeskFrame>
  );
}
