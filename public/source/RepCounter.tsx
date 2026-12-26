"use client";
import * as React from "react";

// React manages the displayed value. Follow a native form reset only after it
// has passed through any form-level preventDefault handler.
export function useFieldReset(
  ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  reset: () => void,
) {
  React.useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    function restore(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && ref.current?.form === form) reset();
      });
    }
    form.addEventListener("reset", restore);
    return () => form.removeEventListener("reset", restore);
  });
}

const tones = {
  vermilion: ["#b33214", "#721705", "#ffd7ae"],
  marine: ["#174d93", "#0b2249", "#9fd5ff"],
  ivy: ["#1b6351", "#0b3227", "#aafcbd"],
  violet: ["#6340b5", "#382359", "#d9c9fe"],
  ink: ["#393c46", "#1c1d23", "#f8d682"],
  peat: ["#844b24", "#462d1d", "#ffce92"],
};
export type DeskInput<T> = {
  label?: string;
  finish?: keyof typeof tones;
  disabled?: boolean;
  name?: string;
  defaultValue?: T;
  value?: T;
  onValueChange?: (value: T) => void;
};
export function useDesk<T>(props: DeskInput<T>, initial: T) {
  const [local, set] = React.useState(props.defaultValue ?? initial);
  const value = props.value ?? local;
  const ref = React.useRef<HTMLInputElement>(null);
  useFieldReset(ref, () => set(props.defaultValue ?? initial));
  const change = (next: T) => {
    if (props.disabled) return;
    if (props.value === undefined) set(next);
    props.onValueChange?.(next);
  };
  return [
    value,
    change,
    <input
      type="hidden"
      ref={ref}
      name={props.name}
      disabled={props.disabled}
      value={typeof value === "object" ? JSON.stringify(value) : String(value)}
    />,
  ] as const;
}
export const clampDesk = (v: number, lo: number, hi: number) =>
  Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export const entriesOf = (text: string, max: number, fallback: string) => {
  const items = text
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, max);
  return items.length ? items : fallback.split(",");
};
export const gridDesk = (n: number, gap = 6): React.CSSProperties => ({
  display: "grid",
  gridTemplateColumns: "repeat(" + n + ",minmax(0,1fr))",
  gap,
});
export const recess: React.CSSProperties = {
  color: "var(--beam)",
  background: "linear-gradient(163deg,#ffffff16,transparent 52%),#141921",
  boxShadow: "inset 0 3px 6px #070c13,0 1px 1px #fff8",
  borderRadius: 8,
  padding: 10,
};
export function DeskFrame({
  label,
  finish,
  disabled,
  variant,
  style,
  children,
}: {
  label: string;
  finish: keyof typeof tones;
  disabled?: boolean;
  variant: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const [ink, base, beam] = tones[finish];
  return (
    <fieldset
      data-sk-desk={variant}
      disabled={disabled}
      aria-label={label}
      style={
        {
          "--tint": ink,
          "--base": base,
          "--beam": beam,
          ...style,
        } as React.CSSProperties
      }
    >
      <style>{`
 [data-sk-desk]{--paper:linear-gradient(145deg,#fffef9,#e8e4dc);--anvil:linear-gradient(144deg,#555961,#22232b 62%,#363740);--coat:linear-gradient(145deg,#fff3,#fff0 54%,#0003),var(--tint);--metal:linear-gradient(151deg,#f8f8fa,#d0d3d5 65%,#e0e1df);--cast:0 2px 1px #fff7 inset,0 -1px 1px #1116 inset,0 3px 0 #12121599,0 5px 7px #13121b38,0 18px 20px -12px #1119;
 --mono:ui-monospace,"Courier New",monospace;--serif:Georgia,"Times New Roman",serif;
 isolation:isolate;position:relative;min-inline-size:0;min-width:0;max-width:100%;width:300px;margin:0;color:#22232a;color-scheme:light;
 border:1px solid #2225;background:var(--metal);padding:12px;box-shadow:var(--cast);container-type:inline-size;border-radius:18px;font:600 13px/1.25 system-ui,sans-serif;letter-spacing:-.02em;overflow-wrap:anywhere;touch-action:manipulation;text-align:left}
 [data-sk-desk],[data-sk-desk] *{box-sizing:border-box}
 [data-sk-desk]:disabled{opacity:.62}
 [data-sk-desk] :is(button,textarea,input,select){min-width:0;max-width:100%;margin:0;font:inherit;letter-spacing:inherit;color:#202129;touch-action:manipulation}
 [data-sk-desk] button{border:1px solid #201c1729;background:linear-gradient(#fffc,#fff1 42%,#0001),#eeeae5;border-radius:8px;box-shadow:0 1px 0 #fffd inset,0 2px 0 #93908a,0 4px 4px #0b0a1440;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;cursor:pointer;font-size:12px;line-height:1.1;font-weight:650;padding:4px;transition:transform .12s ease-out,box-shadow .12s;overflow-wrap:anywhere}
 [data-sk-desk] button[aria-pressed=true],[data-sk-desk] .dk-on{color:white;background:var(--coat);box-shadow:0 1px 1px #fff5 inset,0 2px 0 var(--base),0 3px 5px #15152666}
 [data-sk-desk] button:enabled:active{transform:translateY(2px);box-shadow:0 1px 4px #1116 inset,0 1px 0 #fff4}
 [data-sk-desk] button:disabled{opacity:.55;cursor:default}
 [data-sk-desk] :is(input,textarea,select){font-size:16px;min-height:44px;border:0;border-radius:7px;padding:5px 8px;box-shadow:0 1px 1px #fff6,0 2px 4px #1113 inset;background:#fffdf9;width:100%;resize:none}
 [data-sk-desk] input[type=range]{box-shadow:none;padding:0;background:none;cursor:pointer;accent-color:var(--tint);touch-action:pan-y}
 [data-sk-desk] .dk-line{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}
 [data-sk-desk] .dk-cut{min-width:0;max-width:100%;display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 [data-sk-desk] .dk-id{font:700 11px/1.3 var(--mono);letter-spacing:.065em;text-transform:uppercase}
 [data-sk-desk] .dk-lit{font:600 13px/1.3 var(--mono);border-radius:6px;padding:4px 7px;color:var(--beam);background:#191d21;box-shadow:0 1px 0 #fff6,0 2px 3px #000a inset;flex:none}
 [data-sk-desk] svg{display:block;max-width:100%}
 [data-sk-desk] :focus-visible{outline:3px solid #2268e1!important;outline-offset:1px;box-shadow:0 0 0 5px white!important;z-index:2}
 @media (prefers-reduced-motion:reduce){[data-sk-desk] *{transition:none!important;animation:none!important}}
 `}</style>
      {children}
    </fieldset>
  );
}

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
