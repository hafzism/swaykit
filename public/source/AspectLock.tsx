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

export type KitProps<V> = {
  label?: string;
  name?: string;
  disabled?: boolean;
  finish?: "porcelain" | "graphite" | "ocean" | "fern" | "cherry" | "honey";
  defaultValue?: V;
  value?: V;
  onValueChange?: (value: V) => void;
};
export const bound = (v: number, min: number, max: number) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
export const sequence = (length: number) => Array.from({ length }, (_, i) => i);
export function useEntry<T>(props: KitProps<T>, initial: T) {
  const [local, set] = React.useState(props.defaultValue ?? initial);
  const ref = React.useRef<HTMLInputElement>(null);
  useFieldReset(ref, () => set(props.defaultValue ?? initial));
  const value = props.value ?? local;
  const update = (next: T) => {
    if (props.disabled) return;
    if (props.value === undefined) set(next);
    props.onValueChange?.(next);
  };
  return [
    value,
    update,
    <input
      type="hidden"
      disabled={props.disabled}
      ref={ref}
      name={props.name}
      value={
        typeof value === "string" || typeof value === "number"
          ? value
          : JSON.stringify(value)
      }
    />,
  ] as const;
}

export function KitPanel({
  children,
  title,
  finish = "porcelain",
  disabled,
  accent,
  variant,
}: {
  children: React.ReactNode;
  title: string;
  finish?: KitProps<never>["finish"];
  disabled?: boolean;
  accent: string;
  variant: string;
}) {
  return (
    <fieldset
      data-sk-kit={variant}
      data-tone={finish}
      disabled={disabled}
      aria-label={title}
      style={{ "--kit-light": accent } as React.CSSProperties}
    >
      <style>{`
 [data-sk-kit]{--k-face:#e6e2d9;--k-text:#22252b;--k-soft:#211b172f;--k-dark:#47423b;--k-glow:#fff8;
 font:600 13px/1.28 system-ui,sans-serif;min-inline-size:0;min-width:0;margin:0;width:304px;max-width:100%;
 border:1px solid #27252662;border-radius:18px;padding:12px;
 color:var(--k-text);background:linear-gradient(155deg,#ffffff38,#ffffff02 37%,#08080815),var(--k-face);
 box-shadow:0 2px 1px #fff8 inset,0 -1.5px 1px #0005 inset,0 3px 0 var(--k-dark),0 8px 9px -4px #1d15167a,0 16px 22px -10px #15141954;
 position:relative;isolation:isolate;container-type:inline-size;touch-action:manipulation;color-scheme:light}
 [data-sk-kit][data-tone=graphite]{--k-face:#2b2f37;--k-text:#fcfbef;--k-dark:#11141b;--k-soft:#0006;--k-glow:#fff2}
 [data-sk-kit][data-tone=ocean]{--k-face:#1b489e;--k-text:#fff;--k-dark:#091c4b;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=cherry]{--k-face:#b53e29;--k-text:#fff5ed;--k-dark:#5e1e16;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=fern]{--k-face:#16645c;--k-text:#fbf7e6;--k-dark:#0a322b;--k-soft:#0005;--k-glow:#fff3}
 [data-sk-kit][data-tone=honey]{--k-face:#f0b638;--k-text:#342317;--k-dark:#744821;--k-soft:#2111013a;--k-glow:#fff6}
 [data-sk-kit],[data-sk-kit] *{box-sizing:border-box}
 [data-sk-kit]:disabled{opacity:.65}
 [data-sk-kit] :is(button,select,input){margin:0;min-width:0;max-width:100%;font:inherit;transition:transform .12s ease-out,box-shadow .12s;letter-spacing:normal}
 [data-sk-kit] :is(input,select){color:#171712;background:#fffcf4;border:0;box-shadow:0 1px 1px #fff8,0 1px 4px #251e1459 inset;border-radius:7px;min-height:44px;padding:4px 8px;font-size:16px;width:100%}
 [data-sk-kit] input[type=range]{padding:0;box-shadow:none;accent-color:var(--kit-light);background:none;cursor:pointer;touch-action:pan-y}
 [data-sk-kit] button{display:grid;place-items:center;min-height:44px;overflow-wrap:anywhere;
 border-radius:8px;border:1px solid #0004;padding:4px 6px;color:#211f1d;background:linear-gradient(#fffe,#fff0 49%,#0001),#eeeae3;
 box-shadow:0 1px #fff inset,0 2px 0 #8c8985,0 4px 3px #1115;
 font-size:12px;cursor:pointer;line-height:1.15;touch-action:manipulation}
 [data-sk-kit] button:is(:enabled:active,[aria-pressed=true]){transform:translateY(2px);box-shadow:inset 0 2px 4px #0007,0 1px 0 var(--k-glow);background:#242427;color:var(--kit-light)}
 [data-sk-kit] button:disabled{opacity:.55;cursor:default}
 [data-sk-kit] :is(.kt-row,.kt-top){display:flex;gap:6px;align-items:center;min-width:0}
 [data-sk-kit] .kt-row>*{flex:1;min-width:0}
 [data-sk-kit] .kt-top{font:700 11px/16px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;margin:0 2px 10px;overflow-wrap:anywhere}
 [data-sk-kit] .kt-top:after{content:"";height:7px;flex:1;min-width:12px;margin-left:5px;border-radius:2px;background:repeating-linear-gradient(90deg,#1613106e 0 2px,#fff2 2px 4px,transparent 4px 6px)}
 [data-sk-kit] .kt-screen{font:600 15px/1.3 ui-monospace,monospace;padding:10px;text-align:center;border-radius:8px;color:var(--kit-light);background:linear-gradient(165deg,#ffffff20,#0000 49%),#16181c;
 box-shadow:0 1px 0 #fff6,inset 0 2px 5px #000c;border:1px solid #0008;display:block;overflow-wrap:anywhere}
 [data-sk-kit] :focus-visible{outline:2px solid #176eeb;outline-offset:2px;box-shadow:0 0 0 5px #fff}
 @media(prefers-reduced-motion:reduce){[data-sk-kit] *{transition:none!important}}
 `}</style>
      <div className="kt-top">{title}</div>
      {children}
    </fieldset>
  );
}

export const tidy = (n: number) =>
  Number(Number.isFinite(n) ? n.toFixed(6) : 0);
export function DecimalField({
  title,
  value,
  max = 999999,
  min = 0,
  set,
  step = "any",
}: {
  title: string;
  value: number;
  min?: number;
  max?: number;
  set: (n: number) => void;
  step?: "any" | number;
}) {
  const [draft, edit] = React.useState<string | null>(null);
  const read = bound(value, min, max);
  return (
    <input
      aria-label={title}
      type="number"
      inputMode={step === 1 ? "numeric" : "decimal"}
      value={draft ?? tidy(read)}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        edit(e.target.value);
        const n = e.target.valueAsNumber;
        if (Number.isFinite(n))
          set(step === 1 ? Math.round(bound(n, min, max)) : bound(n, min, max));
      }}
      onBlur={() => edit(null)}
    />
  );
}

export type AspectLockProps = KitProps<{
  width: number;
  height: number;
  locked: boolean;
}> & { widthPx?: number; heightPx?: number };
export default function AspectLock(props: AspectLockProps) {
  const {
    label = "Canvas size",
    finish = "graphite",
    widthPx = 1920,
    heightPx = 1080,
  } = props;
  const [entry, update, field] = useEntry(props, {
    width: widthPx,
    height: heightPx,
    locked: true,
  });

  const ratio = entry.width / Math.max(1, entry.height);
  function resize(n: number, h: boolean) {
    const r = h ? 1 / ratio : ratio;
    const a = entry.locked ? Math.min(n, Math.floor(32768 * r)) : n;
    const b = entry.locked
      ? bound(Math.round(a / r), 1, 32768)
      : h
        ? entry.width
        : entry.height;
    update({ ...entry, width: h ? b : a, height: h ? a : b });
  }

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="aspect-lock"
      accent="#ffd986"
    >
      {field}

      <div
        style={{
          height: 72,
          background:
            "repeating-linear-gradient(45deg,#151a20,#151a20 6px,#272932 6px,#272932 12px)",
          display: "grid",
          placeItems: "center",
          borderRadius: 5,
          padding: 5,
        }}
      >
        <div
          style={{
            width: Math.min(160, ratio * 60),
            minWidth: 2,
            height: Math.min(60, 160 / ratio),
            minHeight: 2,
            border: "1px solid #a7d0f9",
            boxShadow: "1px 2px 7px #0007",
            background: "#5697ef",
          }}
        />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 44px 1fr",
          alignItems: "end",
          gap: 6,
          marginBlock: 6,
        }}
      >
        <label>
          W
          <DecimalField
            title="Width"
            min={1}
            max={32768}
            step={1}
            value={entry.width}
            set={(v) => resize(v, false)}
          />
        </label>
        <button
          type="button"
          aria-label="Lock ratio"
          aria-pressed={entry.locked}
          onClick={() => update({ ...entry, locked: !entry.locked })}
        >
          {entry.locked ? "Link" : "Free"}
        </button>
        <label>
          H
          <DecimalField
            title="Height"
            min={1}
            max={32768}
            step={1}
            value={entry.height}
            set={(v) => resize(v, true)}
          />
        </label>
      </div>
      <button
        style={{ width: "100%" }}
        type="button"
        onClick={() =>
          update({ ...entry, width: entry.height, height: entry.width })
        }
      >
        ↻ Rotate
      </button>
    </KitPanel>
  );
}
