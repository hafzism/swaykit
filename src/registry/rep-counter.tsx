"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  clampDesk,
  seq,
  gridDesk,
  recess,
} from "../lib/desk-frame";

export type RepCounterProps = DeskInput<number> & {
  start?: number;
  goal?: number;
};
export default function RepCounter(props: RepCounterProps) {
  const {
    label = "Repetitions",
    finish = "ivy",
    disabled = false,
    start = 8,
    goal = 12,
  } = props;

  const [value, change, field] = useDesk<number>(props, start);

  const current = Math.floor(clampDesk(value, 0, 9999));
  const repeat = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanced = React.useRef(false);
  const increment = React.useRef(() => {});
  React.useEffect(() => {
    increment.current = () => {
      if (current < 9999) change(current + 1);
    };
  });
  function cancel() {
    if (repeat.current !== null) clearTimeout(repeat.current);
    repeat.current = null;
  }
  React.useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancel();
    };
  }, [disabled]);
  const digits = String(current).padStart(4, "0");

  return (
    <DeskFrame
      variant="rep-counter"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        width: 216,
        background: "var(--coat)",
        color: "white",
        padding: "14px 14px 12px",
        borderRadius: "33px 33px 68px 68px",
        boxShadow:
          "0 2px 1px #fff6 inset,0 -3px 1px #0003 inset,0 4px var(--base),0 9px 9px #0006",
      }}
    >
      {field}

      <div className="dk-line" style={{ paddingInline: 8, marginBottom: 9 }}>
        <span className="dk-id dk-cut">{label}</span>
        <i
          aria-hidden
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            background: current >= goal ? "#bfff76" : "#13151a",
            boxShadow:
              current >= goal
                ? "0 0 10px #bbff91"
                : "0 1px 2px #000 inset,0 1px #fff4",
          }}
        />
      </div>
      <output
        aria-label={current + " reps"}
        style={{ ...gridDesk(4, 2), ...recess, padding: 7 }}
      >
        {seq(4).map((i) => (
          <span
            aria-hidden
            key={i}
            style={{
              height: 47,
              overflow: "hidden",
              position: "relative",
              background:
                "linear-gradient(#858994,#f5f5ec 31%,#fff 53%,#c1c1bf 82%,#767881)",
              borderRadius: 4,
              boxShadow: "0 1px 3px #fff5 inset",
              color: i === 3 ? "var(--tint)" : "#212329",
              textAlign: "center",
              font: "bold 35px/47px var(--mono)",
            }}
          >
            <span
              style={{
                display: "block",
                transform: "translateY(-" + Number(digits[i]) * 47 + "px)",
                transition: "transform .16s ease-out",
              }}
            >
              {seq(10).map((d) => (
                <span key={d} style={{ display: "block", height: 47 }}>
                  {d}
                </span>
              ))}
            </span>
            <i
              style={{
                position: "absolute",
                height: 1,
                left: 0,
                right: 0,
                top: "50%",
                background: "#0003",
              }}
            />
          </span>
        ))}
      </output>
      <div className="dk-line" style={{ marginTop: 14 }}>
        <button
          type="button"
          disabled={!current}
          aria-label="Subtract one"
          onClick={() => change(current - 1)}
          style={{ width: 44, borderRadius: "50%", fontSize: 21 }}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Count a rep"
          disabled={current >= 9999}
          style={{
            width: 72,
            height: 69,
            borderRadius: "50%",
            background: "linear-gradient(#fff8,#fff0 40%,#0002),#ec5824",
            color: "white",
            fontSize: 28,
            border: "4px solid #21222a",
            touchAction: "none",
            userSelect: "none",
          }}
          onPointerDown={(e) => {
            if (disabled || e.button !== 0 || !e.isPrimary) return;
            cancel();
            e.currentTarget.setPointerCapture(e.pointerId);
            advanced.current = false;
            function step() {
              advanced.current = true;
              increment.current();
              repeat.current = setTimeout(step, 180);
            }
            repeat.current = setTimeout(step, 440);
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
          onPointerUp={cancel}
          onClick={(e) => {
            if (!advanced.current || e.detail === 0) increment.current();
            advanced.current = false;
          }}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Clear reps"
          onClick={() => change(0)}
          style={{ width: 44, borderRadius: "50%", fontSize: 20 }}
        >
          ↺
        </button>
      </div>
      <div className="dk-id" style={{ textAlign: "center", marginTop: 7 }}>
        Goal {goal}
      </div>
    </DeskFrame>
  );
}
