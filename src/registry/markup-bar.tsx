"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  gridDesk,
} from "../lib/desk-frame";

export type MarkupBarProps = DeskInput<string> & {
  sample?: string;
  placeholder?: string;
};
export default function MarkupBar(props: MarkupBarProps) {
  const {
    label = "Markdown",
    finish = "marine",
    disabled = false,
    sample = "A **field** guide",
    placeholder = "text",
  } = props;

  const [value, change, field] = useDesk<string>(props, sample);

  const editor = React.useRef<HTMLTextAreaElement>(null);
  function format(token: string) {
    const area = editor.current;
    if (!area) return;
    const a = area.selectionStart,
      b = area.selectionEnd;
    const left = value.slice(0, a),
      right = value.slice(b);
    const inner = value.slice(a, b);
    const unwrap = left.endsWith(token) && right.startsWith(token);
    const target = inner || placeholder;
    const before = unwrap ? left.slice(0, -token.length) : left + token;
    const after = unwrap ? right.slice(token.length) : token + right;
    change(before + target + after);
    area.focus();
    requestAnimationFrame(() =>
      area.setSelectionRange(before.length, before.length + target.length),
    );
  }

  return (
    <DeskFrame
      variant="markup-bar"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--paper)", padding: 0, borderRadius: 14 }}
    >
      {field}

      <div
        style={{
          ...gridDesk(4, 6),
          padding: "10px 10px 12px",
          background: "var(--coat)",
          borderRadius: "13px 13px 0 0",
        }}
      >
        {["**", "_", "~~", "`"].map((token, i) => (
          <button
            key={i}
            aria-label={["Bold", "Italic", "Strikethrough", "Code"][i]}
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => format(token)}
            style={{
              font: "bold 20px var(--serif)",
              fontStyle: i === 1 ? "italic" : "normal",
              textDecoration: i === 2 ? "line-through" : "none",
            }}
          >
            {["B", "I", "S", "<>"][i]}
          </button>
        ))}
      </div>
      <textarea
        ref={editor}
        aria-label="Markdown text"
        value={value}
        onChange={(e) => change(e.target.value)}
        rows={3}
        style={{
          background: "transparent",
          font: "16px/1.42 var(--mono)",
          padding: 12,
          color: "#181818",
          display: "block",
          height: 96,
          borderRadius: 0,
          boxShadow: "inset 0 3px 3px #14121120",
        }}
      />
      <div
        className="dk-line"
        style={{ borderTop: "1px solid #0002", padding: "8px 12px" }}
      >
        <span className="dk-id dk-cut">{label}</span>
        <output style={{ font: "11px var(--mono)" }}>{value.length}</output>
      </div>
    </DeskFrame>
  );
}
