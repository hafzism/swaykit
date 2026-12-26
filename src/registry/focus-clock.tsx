"use client";
import * as React from "react";
import { KitPanel, useEntry, type KitProps, bound } from "../lib/kit-panel";
import { twoDigits } from "../lib/kit-date";

export type FocusClockProps = KitProps<number> & { minutes?: number };
export default function FocusClock(props: FocusClockProps) {
  const { label = "Focus", finish = "fern", minutes = 25 } = props;
  const [entry, update, field] = useEntry(props, minutes * 60);

  const root = React.useRef<HTMLDivElement>(null);
  const [until, setUntil] = React.useState(0);
  const total = bound(Math.floor(minutes), 1, 90) * 60;
  const left = bound(Math.floor(entry), 0, total);
  const emit = React.useRef(update);
  React.useEffect(() => {
    emit.current = update;
  });
  React.useEffect(() => {
    if (!until) return;
    if (props.disabled) {
      setUntil(0);
      return;
    }
    let previous = -1;
    const id = setInterval(() => {
      const secs = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      if (previous !== secs) {
        previous = secs;
        emit.current(secs);
      }
      if (!secs) setUntil(0);
    }, 160);
    const form = root.current?.closest("form");
    const clear = () => setUntil(0);
    form?.addEventListener("reset", clear);
    return () => {
      clearInterval(id);
      form?.removeEventListener("reset", clear);
    };
  }, [until, props.disabled]);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="focus-clock"
      accent="#fff2b0"
    >
      {field}

      <div
        ref={root}
        style={{ display: "flex", gap: 10, alignItems: "center" }}
      >
        <div
          style={{
            borderRadius: "50%",
            width: "60%",
            aspectRatio: 1,
            background:
              "conic-gradient(#ffc34a " + (left * 100) / total + "%,#0006 0)",
            padding: 9,
            boxShadow: "0 1px #fffd,0 2px 3px #0005 inset",
          }}
        >
          <output
            className="kt-screen"
            style={{
              height: "100%",
              borderRadius: "50%",
              padding: 0,
              display: "grid",
              placeItems: "center",
              fontSize: "clamp(17px,10cqw,32px)",
            }}
          >
            {twoDigits(Math.floor(left / 60))}:{twoDigits(left % 60)}
          </output>
        </div>
        <div style={{ display: "grid", gap: 9, flex: 1 }}>
          <button
            type="button"
            aria-pressed={!!until}
            onClick={() => {
              if (!left) update(total);
              setUntil(until ? 0 : Date.now() + 1000 * (left || total));
            }}
          >
            {until ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => {
              setUntil(0);
              update(total);
            }}
          >
            Reset
          </button>
        </div>
      </div>
    </KitPanel>
  );
}
