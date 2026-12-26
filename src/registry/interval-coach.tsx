"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
} from "../lib/desk-frame";

export type IntervalCoachProps = DeskInput<number> & {
  work?: number;
  rest?: number;
  rounds?: number;
};
export default function IntervalCoach(props: IntervalCoachProps) {
  const {
    label = "Intervals",
    finish = "vermilion",
    disabled = false,
    work = 45,
    rest = 15,
    rounds = 6,
  } = props;

  const [value, change, field] = useDesk<number>(props, 0);

  const active = Math.round(clampDesk(work, 1, 600));
  const cycle = active + Math.round(clampDesk(rest, 1, 600));
  const limit = Math.round(clampDesk(rounds, 1, 99));
  const length = cycle * (limit - 1) + active;
  const time = clampDesk(value, 0, length);
  const round = Math.min(limit, 1 + Math.floor(time / cycle));
  const off = time % cycle >= active && time < length;
  const duration = off ? cycle - active : active;
  const remaining =
    time >= length ? 0 : (off ? cycle : active) - (time % cycle);
  const [running, start] = React.useState(false);
  const control = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    const form = control.current?.form;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) start(false);
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);
  const anchor = React.useRef({ time: 0, base: 0 });
  const tickRef = React.useRef(change);
  React.useEffect(() => {
    tickRef.current = change;
  });
  React.useEffect(() => {
    if (disabled || time >= length) {
      start(false);
      return;
    }
    if (!running) return;
    const timer = setInterval(() => {
      const seconds =
        anchor.current.base +
        Math.floor((performance.now() - anchor.current.time) / 1000);
      if (seconds !== time) tickRef.current(Math.min(seconds, length));
    }, 100);
    return () => clearInterval(timer);
  }, [running, disabled, length, time]);
  function jump(next: number) {
    const n = clampDesk(next, 0, length);
    anchor.current = { time: performance.now(), base: n };
    change(n);
  }
  const color = off ? "#a0efbc" : "var(--beam)";

  return (
    <DeskFrame
      variant="interval-coach"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        width: 225,
        padding: 11,
        borderRadius: 33,
        background:
          "linear-gradient(134deg,#fff2,#fff0 40%,#0003),repeating-linear-gradient(57deg,#44484f 0 1px,#3b4046 1px 3px)",
        boxShadow:
          "0 1px 1px #fff8 inset,0 4px #2b2e34,0 6px #14171c,0 9px 7px #090a0d66,0 18px 25px -13px #1119",
      }}
    >
      {field}

      <div className="dk-line" style={{ padding: "0 6px", color: "#fff" }}>
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">
          {round} / {limit}
        </span>
      </div>
      <div
        style={{
          position: "relative",
          height: 129,
          display: "grid",
          placeItems: "center",
          marginBlock: 5,
        }}
      >
        <svg
          viewBox="0 0 136 136"
          height="129"
          width="136"
          aria-hidden
          style={{
            position: "absolute",
            filter: "drop-shadow(0 3px 3px #0008)",
          }}
        >
          <circle
            cx="68"
            cy="68"
            r="65"
            fill="#12161d"
            stroke="#0e1113"
            strokeWidth="4"
          />
          <circle
            cx="68"
            cy="68"
            r="59"
            stroke="#42484e"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="68"
            cy="68"
            r="59"
            pathLength="100"
            transform="rotate(-90 68 68)"
            fill="none"
            strokeWidth="6"
            stroke={color}
            strokeDasharray="100"
            strokeDashoffset={100 - (100 * remaining) / duration}
            style={{ transition: "stroke-dashoffset .35s" }}
          />
          {seq(60).map((i) => (
            <path
              key={i}
              d={i % 5 ? "M68 16v2" : "M68 16v6"}
              stroke={i % 5 ? "#696c71" : "#ddddde"}
              transform={"rotate(" + i * 6 + " 68 68)"}
            />
          ))}
        </svg>
        <div
          style={{
            position: "relative",
            textAlign: "center",
            color: "white",
            textShadow: "0 0 8px #fff3",
          }}
        >
          <output style={{ font: "bold 26px var(--mono)" }}>
            {String(Math.floor(remaining / 60)).padStart(2, "0")}:
            {String(Math.floor(remaining % 60)).padStart(2, "0")}
          </output>
          <div role="status" className="dk-id" style={{ color }}>
            {time === length ? "Done" : off ? "Rest" : "Work"}
          </div>
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "45px 1fr 45px",
          gap: 6,
        }}
      >
        <button
          type="button"
          ref={control}
          aria-label="Restart intervals"
          onClick={() => {
            start(false);
            jump(0);
          }}
          style={{ borderRadius: 35, fontSize: 22 }}
        >
          ↺
        </button>
        <button
          type="button"
          className="dk-on"
          style={{
            borderRadius: 25,
            boxShadow: "inset 0 1px #fff6,0 3px 0 var(--base),0 6px 6px #0007",
          }}
          onClick={() => {
            if (!running) jump(time === length ? 0 : time);
            start(!running);
          }}
        >
          {running
            ? "Pause"
            : time === length
              ? "Again"
              : time
                ? "Resume"
                : "Start"}
        </button>
        <button
          type="button"
          aria-label="Skip phase"
          disabled={time >= length}
          onClick={() => jump(time + remaining)}
          style={{ borderRadius: 35, fontSize: 20 }}
        >
          ›
        </button>
      </div>
    </DeskFrame>
  );
}
