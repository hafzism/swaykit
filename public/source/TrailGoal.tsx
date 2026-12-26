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

export type TrailGoalProps = DeskInput<number> & {
  steps?: number;
  goal?: number;
};
export default function TrailGoal(props: TrailGoalProps) {
  const {
    label = "Daily steps",
    finish = "ivy",
    disabled = false,
    steps = 6300,
    goal = 10000,
  } = props;

  const [value, change, field] = useDesk<number>(props, steps);

  const n = clampDesk(value, 0, 30000);
  const ratio = clampDesk(n / Math.max(1, goal), 0, 1);
  const a = 1 - ratio,
    b = ratio;
  const x =
    20 * a * a * a + 3 * 222 * a * a * b + 3 * 47 * a * b * b + 236 * b * b * b;
  const y =
    92 * a * a * a + 3 * 102 * a * a * b + 3 * 8 * a * b * b + 17 * b * b * b;
  const path = "M20,92 C222,102 47,8 236,17";

  return (
    <DeskFrame
      variant="trail-goal"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--paper)",
        padding: "10px 12px 12px",
        borderRadius: "14px 14px 7px 7px",
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{n.toLocaleString("en-US")}</output>
      </div>
      <svg
        viewBox="0 0 260 111"
        width="100%"
        height="109"
        preserveAspectRatio="none"
        aria-hidden
        style={{ marginTop: 9, borderRadius: 7, boxShadow: "0 2px 3px #0006" }}
      >
        <rect width="260" height="111" fill="#e8ddbd" />
        <g transform="translate(28 13) rotate(-26)">
          {seq(14).map((i) => (
            <ellipse
              key={i}
              rx={15 + i * 10}
              ry={9 + i * 6}
              stroke="#86704d45"
              fill="none"
              strokeWidth=".85"
            />
          ))}
        </g>
        <g transform="translate(225 107) rotate(-26)">
          {seq(10).map((i) => (
            <ellipse
              key={i}
              rx={28 + i * 10}
              ry={18 + i * 5}
              stroke="#86704d45"
              fill="none"
              strokeWidth=".85"
            />
          ))}
        </g>
        <path
          d="M-12 26 C13 102 110 11 178 75 Q210 117 270 107"
          stroke="#7ab9cb"
          strokeWidth="8"
          fill="none"
        />
        <path d={path} stroke="white" strokeWidth="8" fill="none" />
        <path
          d={path}
          stroke="#0007"
          strokeWidth="2"
          strokeDasharray="4 3"
          fill="none"
        />
        <path
          d={path}
          stroke="var(--tint)"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - ratio * 100}
          fill="none"
        />
        <circle cx="20" cy="92" r="4" fill="#422a17" />
        <path
          d="M236 17V4h10l-3 3 3 4h-10"
          fill="#ed5121"
          stroke="#482815"
          strokeWidth="1"
        />
        <circle
          cx={x}
          cy={y}
          r="7"
          fill="var(--tint)"
          stroke="white"
          strokeWidth="3"
          style={{ filter: "drop-shadow(0 2px 2px #28201288)" }}
        />
      </svg>
      <input
        type="range"
        value={n}
        min="0"
        max={Math.max(goal, n, 15000)}
        step="100"
        aria-label="Steps"
        onChange={(e) => change(e.target.valueAsNumber)}
      />
      <div className="dk-line dk-id">
        <span>Goal {goal}</span>
        <output>{Math.floor((n / Math.max(goal, 1)) * 100)}%</output>
      </div>
    </DeskFrame>
  );
}
