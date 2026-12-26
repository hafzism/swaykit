"use client";
import * as React from "react";

export type TicketPagerProps = {
  label?: string;
  pages?: number;
  value?: number;
  defaultValue?: number;
  finish?: "cobalt" | "paprika" | "ink";
  onValueChange?: (page: number) => void;
  disabled?: boolean;
};
export default function TicketPager({
  label = "Issue",
  pages = 12,
  value,
  defaultValue = 4,
  finish = "cobalt",
  onValueChange,
  disabled = false,
}: TicketPagerProps) {
  const [local, set] = React.useState(defaultValue);
  const count = Number.isFinite(pages)
    ? Math.max(1, Math.min(999, Math.round(pages)))
    : 12;
  const v = value ?? local,
    page = Number.isFinite(v) ? Math.max(1, Math.min(count, Math.round(v))) : 1;
  const start = React.useRef<{ id: number; x: number } | null>(null);
  function show(n: number) {
    if (disabled || n < 1 || n > count || n === page) return;
    if (value === undefined) set(n);
    onValueChange?.(n);
  }
  function pad(n: number) {
    return String(n).padStart(count > 99 ? 3 : 2, "0");
  }
  return (
    <nav
      data-sk-ticket={finish}
      aria-label={label + " pages"}
      aria-disabled={disabled}
    >
      <style>{`
 [data-sk-ticket]{--stock:#174bb8;--dark:#0d2465;box-sizing:border-box;position:relative;direction:ltr;isolation:isolate;display:flex;align-items:center;width:303px;max-width:100%;min-width:0;padding:8px;background:linear-gradient(#fff3,transparent 45%,#0002),var(--stock);border:1px solid var(--dark);box-shadow:inset 0 2px 0 #fff5,0 4px var(--dark),0 6px 6px #0003,0 20px 19px -11px #1117;border-radius:14px;user-select:none;color:#fffefa;font:600 12px system-ui}
 [data-sk-ticket=paprika]{--stock:#cf401f;--dark:#71201e}
 [data-sk-ticket=ink]{--stock:#36393b;--dark:#101215}
 [data-sk-ticket] button{color:inherit;min-width:44px;min-height:54px;border:1px solid var(--dark);padding:0;display:grid;place-items:center;border-radius:7px;box-shadow:0 3px 1px var(--dark),0 4px 4px #0004,inset 0 2px #fff7;background:linear-gradient(#fff3,transparent 77%,#0001),var(--stock);cursor:pointer;touch-action:manipulation;transition:transform .13s}
 [data-sk-ticket] button:disabled{opacity:.46;cursor:default}
 [data-sk-ticket] button:enabled:active{transform:translateY(3px);box-shadow:inset 0 1px 4px #0007}
 [data-sk-ticket] button:focus-visible{outline:2px solid white;outline-offset:1px}
 [data-sk-ticket] .sk-ticket-roll{flex:1;min-width:0;position:relative;overflow:hidden;margin:0 8px;padding:7px 5px;background:linear-gradient(var(--dark) 10px,transparent 10px);border-radius:5px 5px 0 0;container-type:inline-size;touch-action:pan-y;cursor:ew-resize}
 [data-sk-ticket] .sk-ticket-roll span{color:var(--dark);display:flex;align-items:center;flex-direction:column;gap:3px;padding:12px 2px;border-radius:3px;background:linear-gradient(#a09b8a,#fdf4d7 14%,#fffcee 72%,#f5ebc9);box-shadow:0 2px #bea984,0 3px #fff,0 4px #a79262,0 6px 6px #0006;animation:ticket-feed .32s cubic-bezier(.23,.73,.23,1.17)}
 [data-sk-ticket] small{max-width:92%;font:700 10px monospace;letter-spacing:.1em;text-transform:uppercase;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 [data-sk-ticket] b{font:750 clamp(26px,30cqw,45px)/1 system-ui;letter-spacing:-.055em}
 [data-sk-ticket] i{width:68%;height:7px;background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px,transparent 5px 8px,currentColor 8px 11px,transparent 11px 12px)}
 @keyframes ticket-feed{from{transform:translateY(-70%)}}
 @media(prefers-reduced-motion:reduce){[data-sk-ticket] .sk-ticket-roll span{animation:none}}
 `}</style>
      {[-1, 1].map((d) => (
        <React.Fragment key={d}>
          {d === 1 && (
            <div
              className="sk-ticket-roll"
              aria-live="polite"
              aria-atomic="true"
              onPointerDown={(e) => {
                if (disabled || !e.isPrimary || e.button !== 0) return;
                start.current = { id: e.pointerId, x: e.clientX };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                if (start.current?.id !== e.pointerId) return;
                const dx = e.clientX - start.current.x;
                if (Math.abs(dx) > 18) show(page - Math.sign(dx));
                start.current = null;
              }}
              onLostPointerCapture={() => (start.current = null)}
            >
              <span key={page} aria-current="page">
                <small>{label}</small>
                <b>{pad(page)}</b>
                <i />
                <small>of {pad(count)}</small>
              </span>
            </div>
          )}
          <button
            type="button"
            disabled={disabled || page + d < 1 || page + d > count}
            aria-label={d > 0 ? "Next page" : "Previous page"}
            onClick={() => show(page + d)}
          >
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              style={{ transform: d < 0 ? "rotate(180deg)" : undefined }}
            >
              <path d="M4 12h16M13 5l7 7-7 7" />
            </svg>
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
}
