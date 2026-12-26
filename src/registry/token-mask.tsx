"use client";
import * as React from "react";
import { useFieldReset } from "../lib/field-state";
import { KitPanel, type KitProps, sequence } from "../lib/kit-panel";

export type TokenMaskProps = KitProps<string>;
export default function TokenMask(props: TokenMaskProps) {
  const { label = "Access key", finish = "graphite" } = props;
  const input = React.useRef<HTMLInputElement>(null);
  const [local, set] = React.useState(props.defaultValue ?? "");
  const entry = props.value ?? local;
  const update = (next: string) => {
    if (props.value === undefined) set(next);
    props.onValueChange?.(next);
  };
  useFieldReset(input, () => {
    set(props.defaultValue ?? "");
    reveal(false);
  });

  const [show, reveal] = React.useState(false);
  React.useEffect(() => {
    const hide = () => reveal(false);
    window.addEventListener("blur", hide);
    return () => window.removeEventListener("blur", hide);
  }, []);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="token-mask"
      accent="#95ffa2"
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 46px", gap: 8 }}>
        <input
          ref={input}
          name={props.name}
          type={show && !props.disabled ? "text" : "password"}
          aria-label={label}
          placeholder="••••  ••••"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="none"
          value={entry}
          onChange={(e) => update(e.target.value)}
        />
        <button
          type="button"
          aria-label="Hold to reveal"
          aria-pressed={show}
          style={{ touchAction: "none", userSelect: "none" }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (props.disabled || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            reveal(true);
          }}
          onLostPointerCapture={() => reveal(false)}
          onBlur={() => reveal(false)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") reveal(true);
          }}
          onKeyUp={() => reveal(false)}
        >
          <svg
            width="27"
            height="20"
            viewBox="0 0 28 20"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
          >
            <path d="M1 10Q14 -6 27 10Q14 26 1 10Z" />
            <circle cx={14} cy={10} r={4} />
            {!show && <path d="M4 1L24 19" />}
          </svg>
        </button>
      </div>
      <div style={{ display: "flex", gap: 3, marginTop: 14 }}>
        {sequence(12).map((i) => (
          <span
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 3,
              background: entry.length > i ? "#60da8e" : "var(--k-soft)",
              boxShadow: "inset 0 1px 2px #0005",
            }}
          />
        ))}
      </div>
    </KitPanel>
  );
}
