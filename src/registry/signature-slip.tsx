"use client";
import * as React from "react";
import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";

export type SignatureSlipProps = KitProps<string> & { weight?: number };
export default function SignatureSlip(props: SignatureSlipProps) {
  const { label = "Sign here", finish = "fern", weight = 2 } = props;
  const [entry, update, field] = useEntry(props, "");

  const live = React.useRef<{ id: number; lines: string } | undefined>(
    undefined,
  );

  const ink = entry.startsWith("M") && /^[ML0-9 .]+$/.test(entry) ? entry : "";
  const [typed, setTyped] = React.useState(!!entry && !ink);
  const point = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (
      bound(((e.clientX - r.left) * 300) / r.width, 0, 300).toFixed(1) +
      " " +
      bound(((e.clientY - r.top) * 100) / r.height, 0, 100).toFixed(1)
    );
  };

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="signature-slip"
      accent="#ffd68d"
    >
      {field}

      <div
        style={{
          background:
            "repeating-linear-gradient(transparent 0 19px,#6489b82e 19px 20px),#fffbee",
          boxShadow: "0 2px 3px #1117",
          borderRadius: 4,
          marginBottom: 8,
        }}
      >
        {typed ? (
          <input
            aria-label="Typed signature"
            value={entry}
            onChange={(e) => update(e.currentTarget.value)}
            maxLength={40}
            style={{
              font: "italic 24px Georgia",
              height: 80,
              background: "none",
              boxShadow: "none",
            }}
          />
        ) : (
          <svg
            viewBox="0 0 300 100"
            style={{
              display: "block",
              width: "100%",
              cursor: "crosshair",
              touchAction: "none",
            }}
            aria-label="Signature drawing surface"
            onPointerDown={(e) => {
              if (props.disabled || !e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const p = point(e);
              const lines = ink + "M" + p + "L" + p;
              live.current = { id: e.pointerId, lines };
              update(lines);
            }}
            onPointerMove={(e) => {
              const drag = live.current;
              if (!props.disabled && drag?.id === e.pointerId) {
                drag.lines += "L" + point(e);
                update(drag.lines);
              }
            }}
            onLostPointerCapture={() => (live.current = undefined)}
          >
            <path d="M15 83h270" stroke="#736645" strokeDasharray="3 2" />
            <path
              d={ink}
              stroke="#102755"
              strokeWidth={weight}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
      <div className="kt-row">
        <button
          type="button"
          onClick={() => {
            setTyped(!typed);
            update("");
          }}
        >
          {typed ? "Draw" : "Type"}
        </button>
        <button
          type="button"
          disabled={!ink || typed}
          onClick={() => update(ink.slice(0, ink.lastIndexOf("M")))}
        >
          Undo
        </button>
        <button type="button" onClick={() => update("")}>
          Clear
        </button>
      </div>
    </KitPanel>
  );
}
