"use client";

import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { kitMonths, twoDigits } from "../lib/kit-date";

export type MonthCarouselProps = KitProps<string>;
export default function MonthCarousel(props: MonthCarouselProps) {
  const {
    label = "Month",
    finish = "cherry",
    defaultValue = "2026-06",
  } = props;
  const [entry, update, field] = useEntry(props, defaultValue);

  const [yy, mm] = entry.split("-").map(Number);
  const year = bound(Math.floor(yy), 1900, 2200),
    month = bound(Math.floor(mm), 1, 12);
  const move = (by: number) => {
    const n = bound((year - 1900) * 12 + month - 1 + by, 0, 3611);
    update(1900 + Math.floor(n / 12) + "-" + twoDigits((n % 12) + 1));
  };

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="month-carousel"
      accent="#f9e8a8"
    >
      {field}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          gap: 6,
          alignItems: "center",
        }}
      >
        <button
          aria-label="Previous month"
          type="button"
          onClick={() => move(-1)}
        >
          ◀
        </button>
        <div
          style={{
            textAlign: "center",
            background: "#fff6db",
            color: "#323235",
            borderRadius: 6,
            paddingBlock: 6,
            boxShadow:
              "0 3px 0 #dcd3b9,0 4px 0 #888478,0 6px 0 #faf4df,0 8px 3px #0007",
            margin: "6px 0 12px",
          }}
        >
          <div
            style={{
              height: 6,
              margin: "-1px 9px 2px",
              background:
                "repeating-linear-gradient(90deg,#462619 0 4px,transparent 4px 13px)",
            }}
          />
          <output style={{ font: "800 italic clamp(24px,15cqw,46px) Georgia" }}>
            {kitMonths[month - 1]}
          </output>
          <div style={{ letterSpacing: 3 }}>{year}</div>
        </div>
        <button aria-label="Next month" type="button" onClick={() => move(1)}>
          ▶
        </button>
      </div>
    </KitPanel>
  );
}
