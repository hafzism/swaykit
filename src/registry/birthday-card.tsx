"use client";

import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";
import { kitMonths, twoDigits, calendarSize } from "../lib/kit-date";

export type BirthdayCardProps = KitProps<string> & { latest?: number };
export default function BirthdayCard(props: BirthdayCardProps) {
  const { label = "Birthday", finish = "honey", latest = 2026 } = props;
  const [entry, update, field] = useEntry(props, "");

  const [y, m, d] = entry.split("-").map(Number);
  const cap = bound(Math.floor(latest), 1900, 2100);
  const year = bound(y || cap, 1900, cap);
  const month = bound(m || 1, 1, 12);
  const day = bound(d || 1, 1, calendarSize(year, month));
  const names = ["Month", "Day", "Year"];
  function set(i: number, v: number) {
    const [mm, dd, yy] = [month, day, year].map((a, k) => (i === k ? v : a));
    update(
      yy +
        "-" +
        twoDigits(mm) +
        "-" +
        twoDigits(Math.min(dd, calendarSize(yy, mm))),
    );
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="birthday-card"
      accent="#ffeeba"
    >
      {field}

      <div
        style={{
          background:
            "repeating-linear-gradient(120deg,#eff8fd 0 14px,#ecd7cb 14px 19px)",
          padding: "8px 4px",
          borderRadius: 10,
          boxShadow: "0 3px 4px #1116",
        }}
      >
        <div
          style={{
            fontSize: 32,
            letterSpacing: 8,
            color: "#b54632",
            textAlign: "center",
            paddingBottom: 5,
          }}
        >
          ✦ ✴ ✦
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr .82fr 1.15fr",
            gap: 4,
          }}
        >
          {[month, day, year].map((v, i) => (
            <select
              key={i}
              style={{ padding: "2px", fontSize: "clamp(12px,6cqw,16px)" }}
              value={entry ? v : ""}
              aria-label={names[i]}
              onChange={(e) => set(i, Number(e.target.value))}
            >
              <option value="" disabled>
                {["MM", "DD", "YYYY"][i]}
              </option>
              {sequence([12, calendarSize(year, month), cap - 1899][i]).map(
                (k) => (
                  <option value={i === 2 ? cap - k : k + 1} key={k}>
                    {i === 0 ? kitMonths[k] : i === 1 ? k + 1 : cap - k}
                  </option>
                ),
              )}
            </select>
          ))}
        </div>
      </div>
    </KitPanel>
  );
}
