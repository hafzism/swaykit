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

export type JsonInspectorProps = DeskInput<string> & { sample?: string };
export default function JsonInspector(props: JsonInspectorProps) {
  const {
    label = "Object inspector",
    finish = "ink",
    disabled = false,
    sample = '{"name":"Orion","config":{"theme":"light","size":42},"tags":["a","b"]}',
  } = props;

  const [value, change, field] = useDesk<string>(props, "");

  const [trail, setTrail] = React.useState<string[]>([]);
  React.useEffect(() => setTrail([]), [sample]);
  let root: unknown;
  let invalid = false;
  try {
    root = JSON.parse(sample);
  } catch {
    invalid = true;
  }
  const isRecord = (x: unknown): x is Record<string, unknown> =>
    !!x && typeof x === "object";
  const path = trail.reduce<unknown>(
    (o, k) => (isRecord(o) ? o[k] : undefined),
    root,
  );
  const pointer = (steps: string[]) =>
    steps
      .map((s) => "/" + s.split("~").join("~0").split("/").join("~1"))
      .join("");
  const rows = isRecord(path) ? Object.entries(path) : [["", path] as const];

  return (
    <DeskFrame
      variant="json-inspector"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--anvil)",
        color: "#f3f3f8",
        padding: "8px 10px 10px",
        borderRadius: 12,
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-cut dk-id">{label}</span>
        <span className="dk-lit">{"{ }"}</span>
      </div>
      <div
        style={{
          ...recess,
          margin: "8px 0 4px",
          overflowY: "auto",
          height: 137,
          padding: 6,
        }}
      >
        {invalid ? (
          <div role="status">Check JSON syntax</div>
        ) : !rows.length ? (
          <div>Empty</div>
        ) : (
          rows.map(([k, v], i) => {
            const steps = isRecord(path) ? [...trail, k] : trail;
            const pointerKey = pointer(steps);
            return (
              <button
                type="button"
                key={i}
                aria-pressed={value === pointerKey}
                onClick={() => {
                  if (isRecord(v)) setTrail(steps);
                  change(pointerKey);
                }}
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                  boxShadow: "none",
                  borderRadius: 3,
                  padding: 6,
                  background: pointerKey === value ? "#ffffff18" : "none",
                  color: "#fff",
                  font: "13px var(--mono)",
                }}
              >
                <span className="dk-cut" style={{ color: "var(--beam)" }}>
                  {k || '""'}
                </span>
                <span
                  className="dk-cut"
                  style={{
                    maxWidth: "61%",
                    color: isRecord(v) ? "#a0d9ff" : "#ffcb92",
                  }}
                >
                  {isRecord(v)
                    ? (Array.isArray(v) ? "[ ]" : "{ }") +
                      "  " +
                      Object.keys(v).length +
                      " ›"
                    : JSON.stringify(v)}
                </span>
              </button>
            );
          })
        )}
      </div>
      <div className="dk-line">
        <button
          type="button"
          disabled={!trail.length}
          aria-label="Parent level"
          style={{ width: 44, flex: "none", fontSize: 17 }}
          onClick={() => {
            const prev = trail.slice(0, -1);
            setTrail(prev);
            change(pointer(prev));
          }}
        >
          ↑
        </button>
        <output
          className="dk-cut"
          style={{
            font: "12px var(--mono)",
            direction: "rtl",
            unicodeBidi: "plaintext",
          }}
        >
          {value || "Root"}
        </output>
      </div>
    </DeskFrame>
  );
}
