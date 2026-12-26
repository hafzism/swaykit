"use client";
import * as React from "react";
import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";

export type ShortcutRecorderProps = KitProps<string>;
export default function ShortcutRecorder(props: ShortcutRecorderProps) {
  const {
    label = "Shortcut",
    finish = "honey",
    defaultValue = "Ctrl+K",
  } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const [armed, arm] = React.useState(false);
  const [mods, setMods] = React.useState<string[]>([]);
  const options = ["Ctrl", "Alt", "Shift", "Meta"];
  function finishKey(keys: string[]) {
    update(keys.join("+"));
    arm(false);
    setMods([]);
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="shortcut-recorder"
      accent="#ffe9a0"
    >
      {field}

      <div
        className="kt-screen"
        style={{ marginBottom: 9, fontSize: 19 }}
        aria-live="polite"
      >
        {armed
          ? mods.join(" + ") || "Press keys"
          : entry.split("+").join(" + ") || "—"}
      </div>
      <div className="kt-row" style={{ marginBottom: 7 }}>
        {options.map((mod) => (
          <button
            key={mod}
            type="button"
            aria-pressed={mods.includes(mod)}
            onClick={() => {
              arm(true);
              setMods(
                mods.includes(mod)
                  ? mods.filter((x) => x !== mod)
                  : [...mods, mod],
              );
            }}
          >
            {mod}
          </button>
        ))}
      </div>
      <div className="kt-row">
        <button
          type="button"
          aria-pressed={armed}
          onClick={() => {
            arm(!armed);
            setMods([]);
          }}
          onKeyDown={(e) => {
            if (!armed || e.key === "Tab") return;
            if (e.key === "Escape") {
              arm(false);
              setMods([]);
              return;
            }
            if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            const key =
              e.key === " "
                ? "Space"
                : e.key === "+"
                  ? "Plus"
                  : e.key.toUpperCase();
            finishKey([
              ...options.filter(
                (v, i) =>
                  mods.includes(v) ||
                  [e.ctrlKey, e.altKey, e.shiftKey, e.metaKey][i],
              ),
              key,
            ]);
          }}
        >
          {armed ? "Cancel" : "Record"}
        </button>
        <select
          aria-label="Pick key"
          value=""
          onChange={(e) => finishKey([...mods, e.target.value])}
        >
          <option value="" disabled>
            Key
          </option>
          {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789").map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <button type="button" onClick={() => finishKey([])}>
          Clear
        </button>
      </div>
    </KitPanel>
  );
}
