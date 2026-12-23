"use client";
import * as React from "react";

export type QuantityStepperProps = {
  label?: string;
  name?: string;
  min?: number;
  max?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  finish?: "navy" | "silver" | "cherry";
  disabled?: boolean;
};

function integer(n: number, fallback: number) {
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export default function QuantityStepper({
  label = "Quantity",
  name,
  min = 0,
  max = 99,
  value,
  defaultValue = 3,
  onValueChange,
  finish = "navy",
  disabled = false,
}: QuantityStepperProps) {
  const floor = integer(min, 0);
  const ceiling = Math.max(floor, integer(max, 99));
  const clamp = (n: number) =>
    Math.max(floor, Math.min(ceiling, integer(n, floor)));
  const [local, setLocal] = React.useState(defaultValue);
  const count = clamp(value ?? local);
  const resetValue = value === undefined ? defaultValue : undefined;
  const title = label.trim() || "Quantity";
  const [direction, setDirection] = React.useState(1);
  const heldKey = React.useRef<HTMLButtonElement | null>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const repeat = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const hold = React.useRef<number | null>(null);
  const repeated = React.useRef(false);
  const drag = React.useRef<{ id: number; y: number; start: number } | null>(
    null,
  );

  function update(n: number) {
    const next = clamp(n);
    if (disabled || next === count) return;
    setDirection(next < count ? -1 : 1);
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  // Re-read the controlled value and the current limits on each repeat.
  const step = React.useRef((delta: number) => update(count + delta));
  React.useEffect(() => {
    step.current = (delta) => update(count + delta);
  });
  function stop() {
    clearTimeout(repeat.current);
    if (heldKey.current) delete heldKey.current.dataset.held;
    heldKey.current = null;
    hold.current = null;
    drag.current = null;
  }
  React.useEffect(() => {
    if (disabled || heldKey.current?.disabled) stop();
  }, [count, disabled, floor, ceiling]);
  React.useEffect(() => {
    const form = input.current?.form;
    function reset(event: Event) {
      stop();
      queueMicrotask(() => {
        if (!event.defaultPrevented && resetValue !== undefined)
          setLocal(resetValue);
      });
    }
    form?.addEventListener("reset", reset);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      form?.removeEventListener("reset", reset);
      window.removeEventListener("blur", stop);
    };
  }, [resetValue]);

  function button(delta: -1 | 1) {
    const limit = delta < 0 ? floor : ceiling;
    return (
      <button
        type="button"
        aria-label={(delta < 0 ? "Decrease " : "Increase ") + title}
        disabled={disabled || count === limit}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          repeated.current = false;
          hold.current = e.pointerId;
          heldKey.current = e.currentTarget;
          heldKey.current.dataset.held = "true";
          let delay = 160;
          function tick() {
            if (heldKey.current?.disabled || !heldKey.current) return stop();
            repeated.current = true;
            step.current(delta);
            delay = Math.max(65, delay - 12);
            repeat.current = setTimeout(tick, delay);
          }
          repeat.current = setTimeout(tick, 390);
        }}
        onPointerMove={(e) => {
          if (hold.current !== e.pointerId) return;
          const b = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < b.left - 8 ||
            e.clientX > b.right + 8 ||
            e.clientY < b.top - 8 ||
            e.clientY > b.bottom + 8
          ) {
            repeated.current = true;
            stop();
          }
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onBlur={(e) => {
          if (heldKey.current === e.currentTarget) stop();
        }}
        onClick={(e) => {
          if (!repeated.current || !e.detail) update(count + delta);
          repeated.current = false;
        }}
      >
        <span aria-hidden="true">{delta === 1 && <i />}</span>
      </button>
    );
  }

  const digits = String(Math.abs(count)).padStart(2, "0");
  return (
    <>
      <style>{`
      [data-sk-quantity] {
        --top:#4f6477;--bottom:#1a2b40;--edge:#10202f;
        display:inline-grid;grid-template-columns:clamp(46px,24%,58px) minmax(0,1fr) clamp(46px,24%,58px);
        gap:4%;align-items:center;isolation:isolate;width:min(100%,248px);padding:9px;
        box-sizing:border-box;border:1px solid var(--edge);border-radius:60px;
        background:linear-gradient(147deg,#fff2,transparent 45%),linear-gradient(var(--top),var(--bottom));
        box-shadow:inset 0 1px 1px #fff9,inset 0 -2px 1px #0003,0 2px var(--edge),0 5px var(--edge),
          0 8px 6px -3px #0a10196b,0 19px 22px -11px #0a101972;
        user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent
      }
      [data-sk-quantity=silver]{--top:#fafaf7;--bottom:#b9b9b6;--edge:#8b8d8c}
      [data-sk-quantity=cherry]{--top:#dd4632;--bottom:#a3180c;--edge:#80180e}
      [data-sk-quantity][aria-disabled=true]{opacity:.55}
      [data-sk-quantity] button {
        position:relative;appearance:none;display:block;width:100%;aspect-ratio:1;box-sizing:border-box;
        background:#0e1217;border-radius:50%;border:0;padding:0;cursor:pointer;touch-action:manipulation;
        box-shadow:0 1px 1px #fff7,0 -1px 1px #0009,inset 0 4px 4px #000;opacity:1
      }
      [data-sk-quantity] button span {
        position:absolute;inset:3px;display:grid;place-items:center;border-radius:50%;transform:translateY(-4px);
        background:radial-gradient(circle at 50% 45%,#fafaf9 0,#d3d5d6 64%,#b8babc 68%,#fff 72%,#a1a3a5);
        box-shadow:inset 0 1px 2px #fff,0 1px #96989a,0 3px #82858a,0 5px #6c7073,0 6px 3px #0009;
        transition:transform .2s cubic-bezier(.24,1.8,.45,1),box-shadow .12s
      }
      [data-sk-quantity] button span::before, [data-sk-quantity] button i {
        content:"";position:absolute;width:38%;height:3px;border-radius:2px;
        background:#252b32;box-shadow:0 1px 0 #fff9,inset 0 1px 1px #0008
      }
      [data-sk-quantity] button i {transform:rotate(90deg);box-shadow:none}
      [data-sk-quantity] button:enabled:is(:active,[data-held]) span {
        transform:translateY(1px);box-shadow:inset 0 1px 3px #0002,0 1px 1px #8c8f92;transition-duration:50ms
      }
      [data-sk-quantity] button:disabled {cursor:default}
      [data-sk-quantity] button:disabled span {filter:brightness(.68)}
      [data-sk-quantity] [role=spinbutton] {
        touch-action:none;cursor:ns-resize;height:49px;display:flex;align-items:stretch;justify-content:center;
        background:#0a0b0c;border-radius:8px;padding:0 4px;gap:2px;box-sizing:border-box;position:relative;
        box-shadow:0 1px 1px #fff7,0 -1px 1px #0009,inset 0 0 0 2px #14171a;
        font:600 32px/1 ui-monospace,"Courier New",monospace;color:#fff9e8;container-type:inline-size
      }
      [data-sk-quantity] [role=spinbutton]::after {
        content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
        background:linear-gradient(168deg,#fff3,#fff0 38%),linear-gradient(transparent 49%,#0008 50%,#fff2 52%,transparent 53%);
        box-shadow:inset 0 4px 5px #000b,inset 0 -5px 5px #000b,inset 0 0 0 1px #000
      }
      [data-sk-quantity] [role=spinbutton] > span {
        overflow:hidden;flex:1;min-width:0;text-align:center;max-width:36px;
        background:linear-gradient(#111215,#343537 40%,#2b2d31 62%,#111418)
      }
      [data-sk-quantity] [role=spinbutton] b {
        display:grid;place-items:center;height:100%;font-size:min(34px,calc(138cqw / var(--places)));
        text-shadow:0 1px 1px #000;animation:sk-count-tick .18s cubic-bezier(.16,.79,.4,1);
      }
      @keyframes sk-count-tick {from {transform:translateY(var(--roll)) rotateX(65deg);opacity:.22}}
      @media (prefers-reduced-motion:reduce){
        [data-sk-quantity] [role=spinbutton] b {animation:none}
        [data-sk-quantity] button span {transition:none}
      }
      [data-sk-quantity] :is(button,[role=spinbutton]):focus-visible {outline:2px solid #488bf9;outline-offset:3px}
      `}</style>
      <div
        data-sk-quantity={finish}
        role="group"
        aria-label={title}
        aria-disabled={disabled}
      >
        {button(-1)}
        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={title}
          aria-valuenow={count}
          aria-valuemin={floor}
          aria-valuemax={ceiling}
          aria-disabled={disabled}
          style={
            {
              "--places": digits.length + Number(count < 0),
              "--roll": direction > 0 ? "78%" : "-78%",
            } as React.CSSProperties
          }
          onKeyDown={(e) => {
            if (disabled || e.metaKey || e.altKey || e.ctrlKey) return;
            const values: Record<string, number> = {
              ArrowUp: count + 1,
              ArrowDown: count - 1,
              ArrowRight: count + 1,
              ArrowLeft: count - 1,
              PageUp: count + 10,
              PageDown: count - 10,
              Home: floor,
              End: ceiling,
            };
            if (typeof values[e.key] !== "number") return;
            e.preventDefault();
            update(values[e.key]);
          }}
          onPointerDown={(e) => {
            if (disabled || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { id: e.pointerId, y: e.clientY, start: count };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id === e.pointerId)
              update(d.start + Math.round((d.y - e.clientY) / 13));
          }}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onPointerUp={stop}
        >
          {((count < 0 ? "−" : "") + digits).split("").map((digit, i) => (
            <span aria-hidden="true" key={digits.length - i}>
              <b key={digit}>{digit}</b>
            </span>
          ))}
        </div>
        {button(1)}
        <input
          type="hidden"
          ref={input}
          name={name}
          disabled={disabled}
          value={count}
        />
      </div>
    </>
  );
}
