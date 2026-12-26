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

export type QuadrantBoardProps = DeskInput<{
  effort: number;
  impact: number;
}> & { effort?: number; impact?: number };
export default function QuadrantBoard(props: QuadrantBoardProps) {
  const {
    label = "Impact & effort",
    finish = "vermilion",
    disabled = false,
    effort = 38,
    impact = 66,
  } = props;

  const [value, change, field] = useDesk<{ effort: number; impact: number }>(
    props,
    { effort, impact },
  );

  const x = clampDesk(value.effort, 0, 100),
    y = clampDesk(value.impact, 0, 100);
  function place(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || !e.isPrimary) return;
    const r = e.currentTarget.getBoundingClientRect();
    change({
      effort: clampDesk(
        Math.round(((e.clientX - r.left) * 100) / r.width),
        0,
        100,
      ),
      impact: clampDesk(
        Math.round(((r.bottom - e.clientY) * 100) / r.height),
        0,
        100,
      ),
    });
  }

  return (
    <DeskFrame
      variant="quadrant-board"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{ background: "var(--paper)", paddingBottom: 2, borderRadius: 8 }}
    >
      {field}

      <div className="dk-cut dk-id">{label}</div>
      <div
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          place(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) place(e);
        }}
        style={{
          ...gridDesk(2, 2),
          position: "relative",
          userSelect: "none",
          cursor: "crosshair",
          touchAction: "none",
          margin: "11px 6px 7px",
          height: 120,
        }}
      >
        {["Quick win", "Big bet", "Later", "Avoid"].map((s, i) => (
          <div
            key={s}
            style={{
              padding: 7,
              fontSize: 12,
              borderRadius: 3,
              boxShadow: "inset 0 1px 3px #2223",
              background: ["#a1dfbb", "#aaccfb", "#f6dfa0", "#f5b49c"][i],
              display: "flex",
              justifyContent: i % 2 ? "end" : "start",
              alignItems: i > 1 ? "end" : "start",
            }}
          >
            {s}
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: x + "%",
            bottom: y + "%",
            width: 20,
            height: 20,
            borderRadius: 20,
            boxShadow: "0 0 0 3px white,0 5px 5px #0008",
            background:
              "radial-gradient(circle at 30% 20%,#fff,var(--tint) 40%,var(--base))",
            transform: "translate(-50%,50%)",
          }}
        />
      </div>
      <div style={gridDesk(2, 14)}>
        {(["effort", "impact"] as const).map((k) => (
          <label key={k} style={{ display: "grid" }}>
            <span className="dk-id">
              {k} {value[k]}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              aria-label={k}
              value={value[k]}
              onChange={(e) =>
                change({ ...value, [k]: e.target.valueAsNumber })
              }
            />
          </label>
        ))}
      </div>
    </DeskFrame>
  );
}
