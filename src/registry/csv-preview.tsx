"use client";
import * as React from "react";
import { type DeskInput, useDesk, DeskFrame } from "../lib/desk-frame";

function readDelimited(source: string, delimiter: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    part = "",
    quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === '"') {
      if (quoted && source[i + 1] === '"') {
        part += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && c === delimiter) {
      if (row.length < 30) row.push(part);
      part = "";
    } else if (!quoted && (c === "\n" || c === "\r")) {
      if (c === "\r" && source[i + 1] === "\n") i++;
      rows.push([...row, part].slice(0, 30));
      if (rows.length >= 100) return rows;
      row = [];
      part = "";
    } else part += c;
  }
  if (part || row.length) rows.push([...row, part].slice(0, 30));
  return rows;
}

export type CsvPreviewProps = DeskInput<{
  source: string;
  delimiter: string;
}> & { sample?: string; delimiter?: "," | ";" | "|" | "tab" };
export default function CsvPreview(props: CsvPreviewProps) {
  const {
    label = "Import preview",
    finish = "marine",
    disabled = false,
    sample = "Item,Qty,Code\nTea,24,A12\nMilk,8,B08",
    delimiter = ",",
  } = props;

  const [value, change, field] = useDesk<{ source: string; delimiter: string }>(
    props,
    { source: sample, delimiter },
  );

  const rows = readDelimited(
    value.source,
    value.delimiter === "tab" ? "\t" : value.delimiter,
  );

  return (
    <DeskFrame
      variant="csv-preview"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        color: "white",
        padding: 10,
        borderRadius: 11,
      }}
    >
      {field}

      <div className="dk-line" style={{ marginBottom: 7 }}>
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">
          {rows.length === 100 ? "First 100" : rows.length + " rows"}
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) 53px",
          gap: 6,
        }}
      >
        <textarea
          aria-label="Delimited text"
          rows={3}
          value={value.source}
          onChange={(e) => change({ ...value, source: e.target.value })}
          spellCheck={false}
          style={{
            font: "16px/1.18 var(--mono)",
            whiteSpace: "pre",
            overflow: "auto",
            height: 70,
          }}
        />
        <select
          aria-label="Separator"
          value={value.delimiter}
          onChange={(e) => change({ ...value, delimiter: e.target.value })}
          style={{ font: "bold 19px var(--mono)", paddingInline: 5 }}
        >
          {[",", ";", "|", "tab"].map((d) => (
            <option key={d} value={d}>
              {d === "tab" ? "⇥" : d}
            </option>
          ))}
        </select>
      </div>
      <div
        style={{
          height: 93,
          borderRadius: 6,
          background: "#fffef9",
          overflow: "auto",
          marginTop: 8,
          boxShadow: "0 2px 4px #0006",
          color: "#26262d",
        }}
      >
        <table
          aria-label="Preview, up to 100 rows and 30 columns"
          style={{
            minWidth: "100%",
            borderCollapse: "collapse",
            font: "13px var(--mono)",
          }}
        >
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((s, j) => (
                  <td
                    style={{
                      padding: "6px 9px",
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #0002",
                      borderRight: "1px solid #0002",
                      background: i === 0 ? "var(--beam)" : "transparent",
                      fontWeight: i === 0 ? 700 : 400,
                    }}
                    key={j}
                  >
                    {s}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DeskFrame>
  );
}
