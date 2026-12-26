"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  entriesOf,
  gridDesk,
} from "../lib/desk-frame";

export type AccessGridProps = DeskInput<boolean[][]> & {
  roles?: string;
  permissions?: string;
};
export default function AccessGrid(props: AccessGridProps) {
  const {
    label = "Access matrix",
    finish = "ivy",
    disabled = false,
    roles = "Guest,Editor,Owner",
    permissions = "Read,Edit,Add",
  } = props;
  const names = entriesOf(roles, 3, "Guest,Owner"),
    rights = entriesOf(permissions, 3, "Read,Edit");
  const [value, change, field] = useDesk<boolean[][]>(
    props,
    names.map((_, i) => rights.map((_, j) => i >= j)),
  );

  return (
    <DeskFrame
      variant="access-grid"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--coat)", borderRadius: 15, padding: 10 }}
    >
      {field}

      <div className="dk-line" style={{ color: "white", marginBottom: 8 }}>
        <span className="dk-cut dk-id">{label}</span>
        <output className="dk-lit">
          {value.flat().filter(Boolean).length} / {names.length * rights.length}
        </output>
      </div>
      <div
        style={{
          ...gridDesk(rights.length + 1, 4),
          gridTemplateColumns:
            "minmax(0,1fr) repeat(" + rights.length + ",minmax(38px,21%))",
          alignItems: "center",
          background: "#191d25",
          padding: "8px 6px 10px",
          boxShadow: "0 2px 4px #1117 inset,0 1px 0 #fff5",
          borderRadius: 8,
          color: "white",
        }}
      >
        <span aria-hidden />
        {rights.map((r, i) => (
          <span
            className="dk-cut"
            key={i}
            style={{
              textAlign: "center",
              font: "11px var(--mono)",
              lineHeight: "18px",
            }}
          >
            {r}
          </span>
        ))}
        {names.map((t, i) => (
          <React.Fragment key={i}>
            <span className="dk-cut" style={{ fontSize: 12 }}>
              {t}
            </span>
            {rights.map((r, j) => {
              const allowed = value[i]?.[j] ?? false;
              return (
                <button
                  type="button"
                  key={j}
                  aria-label={t + " " + r}
                  aria-pressed={allowed}
                  onClick={() =>
                    change(
                      names.map((_, a) =>
                        rights.map((_, b) =>
                          a === i && b === j
                            ? !allowed
                            : (value[a]?.[b] ?? false),
                        ),
                      ),
                    )
                  }
                  style={{
                    background: allowed
                      ? "var(--beam)"
                      : "linear-gradient(#41444c,#2b3037)",
                    boxShadow: allowed
                      ? "inset 0 1px 3px #0006"
                      : "0 2px 1px #0007,0 1px #fff3 inset",
                    color: allowed ? "#172527" : "white",
                    font: "bold 20px system-ui",
                    borderRadius: 7,
                  }}
                >
                  {allowed ? "✓" : "−"}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </DeskFrame>
  );
}
