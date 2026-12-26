"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
} from "../lib/desk-frame";

export type CellEditorProps = DeskInput<string[]> & {
  rows?: string;
  maxLength?: number;
};
export default function CellEditor(props: CellEditorProps) {
  const {
    label = "Quick edit",
    finish = "ink",
    disabled = false,
    rows = "Studio A,Gallery B,Workshop",
    maxLength = 32,
  } = props;

  const [value, change, field] = useDesk<string[]>(
    props,
    entriesOf(rows, 3, "Draft"),
  );

  const [edit, setEdit] = React.useState(-1);
  const [draft, update] = React.useState("");
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  function close(save: boolean) {
    if (save) change(value.map((v, i) => (i === edit ? draft : v)));
    const focus = buttons.current[edit];
    setEdit(-1);
    requestAnimationFrame(() => focus?.focus());
  }

  return (
    <DeskFrame
      variant="cell-editor"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        padding: 0,
        background: "var(--paper)",
        borderRadius: 13,
        width: 262,
      }}
    >
      {field}

      <div
        className="dk-line"
        style={{
          background: "var(--coat)",
          borderRadius: "12px 12px 0 0",
          padding: "10px 13px",
          color: "white",
        }}
      >
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">A{edit < 0 ? "—" : edit + 1}</span>
      </div>
      <div
        style={{ padding: "5px 10px 10px", maxHeight: 176, overflowY: "auto" }}
      >
        {value.map((name, i) => (
          <div
            key={i}
            className="dk-line"
            style={{ height: 51, borderBottom: "1px solid #0002" }}
          >
            <span style={{ font: "12px var(--mono)", color: "var(--tint)" }}>
              {i + 1}
            </span>
            <button
              hidden={i === edit}
              key={i}
              type="button"
              ref={(e) => {
                buttons.current[i] = e;
              }}
              onClick={() => {
                setEdit(i);
                update(name);
              }}
              aria-label={"Edit cell A" + (i + 1) + ", " + name}
              style={{
                display: i === edit ? "none" : "flex",
                flex: 1,
                justifyContent: "space-between",
                background: "none",
                border: 0,
                boxShadow: "none",
                fontSize: 14,
              }}
            >
              <span className="dk-cut">{name || "Empty"}</span>
              <svg
                viewBox="0 0 20 20"
                width="16"
                height="16"
                fill="none"
                stroke="var(--tint)"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="M4 12 15 1l4 4L8 16l-6 2zM12 4l4 4" />
              </svg>
            </button>
            {i === edit && (
              <>
                <input
                  aria-label={"Cell A" + (i + 1)}
                  autoFocus
                  value={draft}
                  maxLength={maxLength}
                  onChange={(e) => update(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      !e.nativeEvent.isComposing &&
                      (e.key === "Escape" || e.key === "Enter")
                    ) {
                      e.preventDefault();
                      e.stopPropagation();
                      close(e.key === "Enter");
                    }
                  }}
                />
                <button
                  type="button"
                  aria-label="Save edit"
                  className="dk-on"
                  onClick={() => close(true)}
                  style={{ width: 42, flex: "none" }}
                >
                  ✓
                </button>
                <button
                  type="button"
                  aria-label="Cancel edit"
                  onClick={() => close(false)}
                  style={{ width: 42, flex: "none" }}
                >
                  ×
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </DeskFrame>
  );
}
