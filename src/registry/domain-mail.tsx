"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { choiceLabels } from "../lib/choice-labels";

export type DomainMailProps = KitProps<string> & { domains?: string };
export default function DomainMail(props: DomainMailProps) {
  const {
    label = "Email address",
    finish = "ocean",
    domains = "gmail.com, icloud.com, hey.com",
  } = props;
  const [entry, update, field] = useEntry(props, "");

  const choices = choiceLabels(domains).slice(0, 3);
  const user = entry.split("@")[0];

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="domain-mail"
      accent="#ffe197"
    >
      {field}

      <div
        style={{
          padding: "12px 8px 8px",
          background:
            "linear-gradient(25deg,transparent 49%,#b79b6933 50%,transparent 51%),linear-gradient(-25deg,transparent 49%,#b79b6933 50%,transparent 51%),#fff5db",
          borderRadius: 5,
          boxShadow: "0 3px 4px #0005",
        }}
      >
        <div
          style={{
            height: 6,
            background:
              "repeating-linear-gradient(115deg,#ca3c2c 0 11px,#fff 11px 17px,#294994 17px 29px,#fff 29px 35px)",
            margin: "-9px -5px 14px",
          }}
        />
        <input
          type="email"
          aria-label={label}
          autoComplete="off"
          autoCapitalize="none"
          value={entry}
          placeholder="name@example.com"
          onChange={(e) => update(e.currentTarget.value)}
        />
      </div>
      <div className="kt-row" style={{ marginTop: 10 }}>
        {choices.map((v) => (
          <button
            key={v}
            style={{ fontSize: "clamp(10px,4.8cqw,12px)", padding: "3px 2px" }}
            type="button"
            aria-pressed={entry.endsWith("@" + v)}
            onClick={() => update(user + "@" + v)}
          >
            {v}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
