"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { twoDigits } from "../lib/kit-date";

export type DurationDrumProps = KitProps<number>;
export default function DurationDrum(props: DurationDrumProps) {
  const {
    label = "Duration",
    finish = "graphite",
    defaultValue = 4500,
  } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const total = bound(Math.floor(entry), 0, 359999);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="duration-drum"
      accent="#ffcd75"
    >
      {field}

      <div style={{ display: "flex", gap: 8 }}>
        {["Hours", "Minutes", "Seconds"].map((name, i) => {
          const step = [3600, 60, 1][i];
          return (
            <div key={name} style={{ display: "grid", flex: 1, gap: 4 }}>
              <button
                aria-label={"Add " + name}
                type="button"
                disabled={total + step > 359999}
                onClick={() => update(total + step)}
              >
                ＋
              </button>
              <div
                className="kt-screen"
                style={{
                  padding: "5px 0",
                  fontSize: "clamp(18px,10cqw,33px)",
                  background:
                    "linear-gradient(#292a2d,#000 49%,#393a3e 50%,#141417)",
                }}
              >
                {twoDigits(Math.floor(total / step) % (i === 0 ? 100 : 60))}
                <span style={{ fontSize: 11 }}>{name[0].toLowerCase()}</span>
              </div>
              <button
                aria-label={"Subtract " + name}
                type="button"
                disabled={total < step}
                onClick={() => update(total - step)}
              >
                −
              </button>
            </div>
          );
        })}
      </div>
    </KitPanel>
  );
}
