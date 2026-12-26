"use client";
import * as React from "react";
import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { choiceLabels } from "../lib/choice-labels";

export type PhoneLineProps = KitProps<string> & { prefixes?: string };
export default function PhoneLine(props: PhoneLineProps) {
  const {
    label = "Phone number",
    finish = "porcelain",
    prefixes = "+1, +44, +91, +81, +61",
  } = props;
  const [entry, update, field] = useEntry(props, "");

  const gid = React.useId();
  const codes = choiceLabels(prefixes).filter((v) => /^\+\d{1,4}$/.test(v));
  const dial = codes[0] ?? "+1";
  const active =
    [...codes]
      .sort((a, b) => b.length - a.length)
      .find((v) => entry.startsWith(v)) ?? dial;
  const local = entry.slice(entry.startsWith(active) ? active.length : 0);
  const digits = local.replace(/\D/g, "");

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="phone-line"
      accent="#8affbe"
    >
      {field}

      <svg
        viewBox="0 0 232 54"
        style={{ display: "block", width: "100%", marginBottom: 8 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gid} x2="0" y2="1">
            <stop stopColor="#444" />
            <stop offset=".24" stopColor="#8c8c8c" />
            <stop offset=".48" stopColor="#353535" />
            <stop offset="1" stopColor="#0e0e0e" />
          </linearGradient>
        </defs>
        <path
          d="M12 47Q2 47 4 34L9 16Q14 4 35 4H197Q218 4 223 16L228 34Q230 47 220 47H183Q173 45 173 33L169 26H63L59 33Q59 45 49 47Z"
          fill={"url(#" + gid + ")"}
          stroke="#141414"
          strokeWidth="2"
        />
        <path d="M11 39h41m128 0h41" stroke="#fff9" strokeWidth="1.5" />
      </svg>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(76px,30%) 1fr",
          gap: 6,
        }}
      >
        <select
          aria-label="Dial code"
          value={active}
          onChange={(e) => update((e.target.value + digits).slice(0, 16))}
        >
          {[...new Set([active, ...codes])].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="tel"
          autoComplete="off"
          aria-label={label}
          inputMode="tel"
          placeholder="555 0100"
          value={digits}
          onChange={(e) => {
            const s = e.target.value;
            update(
              ((s.startsWith("+") ? "+" : active) + s.replace(/\D/g, "")).slice(
                0,
                16,
              ),
            );
          }}
        />
      </div>
    </KitPanel>
  );
}
