"use client";
import * as React from "react";
import { type DeskInput, useDesk, DeskFrame, recess } from "../lib/desk-frame";

export type RequestBuilderProps = DeskInput<{
  method: string;
  path: string;
  query: string;
}> & { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; route?: string };
export default function RequestBuilder(props: RequestBuilderProps) {
  const {
    label = "Request path",
    finish = "ivy",
    disabled = false,
    method = "GET",
    route = "/v2/posts",
  } = props;

  const [value, change, field] = useDesk<{
    method: string;
    path: string;
    query: string;
  }>(props, { method, path: route, query: "" });

  const full =
    value.path +
    (!value.query
      ? ""
      : (value.path.includes("?") ? "&" : "?") +
        value.query.replace(/^\?/, ""));

  return (
    <DeskFrame
      variant="request-builder"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", color: "white", borderRadius: 9 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">PREVIEW</span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "40% minmax(0,1fr)",
          gap: 5,
          marginBlock: 9,
        }}
      >
        <select
          aria-label="HTTP method"
          value={value.method}
          onChange={(e) => change({ ...value, method: e.target.value })}
          style={{
            font: "bold 13px var(--mono)",
            paddingInline: 4,
            color: "var(--tint)",
          }}
        >
          {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input
          aria-label="Path"
          spellCheck={false}
          value={value.path}
          onChange={(e) => change({ ...value, path: e.target.value })}
        />
      </div>
      <input
        aria-label="Query string"
        placeholder="limit=10"
        spellCheck={false}
        value={value.query}
        onChange={(e) => change({ ...value, query: e.target.value })}
      />
      <div style={{ ...recess, marginTop: 10 }}>
        <div className="dk-line" style={{ font: "bold 13px var(--mono)" }}>
          <span style={{ flex: "none" }}>{value.method}</span>
          <output
            style={{
              whiteSpace: "nowrap",
              overflowX: "auto",
              fontSize: 14,
              color: "white",
            }}
          >
            {full || "/"}
          </output>
        </div>
      </div>
    </DeskFrame>
  );
}
