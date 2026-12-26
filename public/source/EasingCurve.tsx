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

export type EasingCurveProps = DeskInput<number[]> & { duration?: number };
export default function EasingCurve(props: EasingCurveProps) {
  const {
    label = "Timing function",
    finish = "violet",
    disabled = false,
    duration = 480,
  } = props;

  const [value, change, field] = useDesk<number[]>(
    props,
    [0.16, 0.8, 0.54, 0.16],
  );

  const x = (n: number) => 10 + clampDesk(value[n], 0, 1) * 200;
  const y = (n: number) => 105 - clampDesk(value[n], 0, 1) * 95;
  const svg = React.useRef<SVGSVGElement>(null);
  const [play, replay] = React.useState(0);
  const timing = "cubic-bezier(" + value.slice(0, 4).join(",") + ")";
  function move(i: number, a: number, b: number) {
    const next = [...value];
    next[i] = +clampDesk(a, 0, 1).toFixed(2);
    next[i + 1] = +clampDesk(b, 0, 1).toFixed(2);
    change(next);
  }
  function drag(i: number, e: React.PointerEvent<HTMLButtonElement>) {
    const r = svg.current!.getBoundingClientRect();
    move(
      i,
      (((e.clientX - r.left) * 220) / r.width - 10) / 200,
      (105 - ((e.clientY - r.top) * 115) / r.height) / 95,
    );
  }

  return (
    <DeskFrame
      variant="easing-curve"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--metal)", borderRadius: 13 }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <span className="dk-lit">{duration}ms</span>
      </div>
      <div
        style={{ ...recess, position: "relative", padding: 7, marginBlock: 7 }}
      >
        <div style={{ height: 110, position: "relative" }}>
          <svg
            viewBox="0 0 220 115"
            ref={svg}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden
          >
            {seq(6).map((i) => (
              <path
                key={i}
                d={"M" + (i * 40 + 10) + " 10v95 M10 " + (i * 19 + 10) + "h200"}
                stroke="#ffffff20"
              />
            ))}
            <path
              d={`M10 105 L${x(0)} ${y(1)} M210 10 L${x(2)} ${y(3)}`}
              fill="none"
              stroke="#b5bbce"
              strokeDasharray="4 3"
            />
            <path
              d={`M10 105 C${x(0)} ${y(1)} ${x(2)} ${y(3)} 210 10`}
              stroke="var(--beam)"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          {[0, 2].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={
                "Point " + (i / 2 + 1) + " at " + value[i] + ", " + value[i + 1]
              }
              onPointerDown={(e) => {
                if (!disabled && e.button === 0 && e.isPrimary)
                  e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(i, e);
              }}
              onKeyDown={(e) => {
                if (!e.key.startsWith("Arrow")) return;
                e.preventDefault();
                move(
                  i,
                  value[i] +
                    (e.key === "ArrowRight"
                      ? 0.05
                      : e.key === "ArrowLeft"
                        ? -0.05
                        : 0),
                  value[i + 1] +
                    (e.key === "ArrowUp"
                      ? 0.05
                      : e.key === "ArrowDown"
                        ? -0.05
                        : 0),
                );
              }}
              style={{
                position: "absolute",
                left: x(i) / 2.2 + "%",
                top: y(i) / 1.15 + "%",
                width: 40,
                height: 40,
                minHeight: 40,
                transform: "translate(-50%,-50%)",
                background: "none",
                border: 0,
                boxShadow: "none",
                cursor: "grab",
                touchAction: "none",
              }}
            >
              <span
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 20,
                  border: "2px solid white",
                  background: "var(--tint)",
                  boxShadow: "0 3px 5px #1119",
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="dk-line">
        <div style={{ flex: 1, minWidth: 0 }}>
          <output className="dk-cut" style={{ font: "bold 11px var(--mono)" }}>
            {value.join(" ")}
          </output>
          <div
            style={{
              marginTop: 8,
              height: 4,
              borderRadius: 4,
              background: "#0003",
              position: "relative",
            }}
          >
            <i
              style={{
                position: "absolute",
                height: 12,
                width: 12,
                borderRadius: 12,
                background: "var(--tint)",
                top: -4,
                boxShadow: "0 2px 2px #3337",
                left: play % 2 ? "calc(100% - 12px)" : 0,
                transition:
                  "left " + clampDesk(duration, 100, 5000) + "ms " + timing,
              }}
            />
          </div>
        </div>
        <button
          type="button"
          className="dk-on"
          onClick={() => replay((n) => n + 1)}
          style={{ width: 54 }}
        >
          Test
        </button>
      </div>
    </DeskFrame>
  );
}
