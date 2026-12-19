"use client";
import * as React from "react";

export type HoldButtonProps = {
  label?: string;
  success?: string;
  duration?: number;
  disabled?: boolean;
  onConfirm?: () => void;
};

export default function HoldButton({
  label = "Hold to unlock",
  success = "Unlocked",
  duration = 1200,
  disabled = false,
  onConfirm,
}: HoldButtonProps) {
  const [phase, setPhase] = React.useState<"idle" | "holding" | "done">("idle");
  const active = React.useRef<number | string | null>(null);
  const callback = React.useRef(onConfirm);
  React.useEffect(() => {
    callback.current = onConfirm;
  }, [onConfirm]);
  const time = Math.max(300, Math.min(duration, 10000));
  const cancel = React.useCallback(() => {
    active.current = null;
    setPhase((current) => (current === "holding" ? "idle" : current));
  }, []);
  React.useEffect(() => {
    if (phase === "idle") return;
    if (phase === "done") {
      const reset = setTimeout(() => setPhase("idle"), 1600);
      return () => clearTimeout(reset);
    }
    if (disabled) {
      cancel();
      return;
    }
    const timer = setTimeout(() => {
      if (active.current === null || document.hidden) return;
      active.current = null;
      setPhase("done");
      callback.current?.();
    }, time);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [phase, time, disabled, cancel]);

  function start(id: string | number) {
    if (disabled || phase !== "idle" || active.current !== null) return;
    active.current = id;
    setPhase("holding");
  }
  return (
    <>
      <style>{`
        [data-sk-hold] {
          position:relative; display:inline-flex; align-items:center; justify-content:center;
          width:126px; height:126px; padding:0; flex:none; border:0; border-radius:50%; cursor:pointer;
          color:#171816; background:conic-gradient(#a5a6a3,#fafafa,#c4c5c0,#efefeb,#acaca8,#fff,#a5a6a3);
          box-shadow:inset 0 1px 1px #fff,inset 0 -1px 1px #0003,0 2px #92938f,0 4px 6px #12120c4d,0 14px 22px -5px #12130e38;
          user-select:none; -webkit-user-select:none; touch-action:pan-y;
          -webkit-tap-highlight-color:transparent; -webkit-touch-callout:none
        }
        [data-sk-hold]:disabled {cursor:not-allowed;opacity:.55}
        [data-sk-hold]:focus-visible {outline:2px solid #888;outline-offset:5px}
        [data-sk-hold] .sk-dial {
          width:116px; height:116px; position:absolute; border-radius:50%; background:#222320;
          box-shadow:inset 0 4px 8px #000,0 1px 1px white; transform:rotate(-90deg)
        }
        [data-sk-hold] .sk-arc {stroke-dasharray:100;stroke-dashoffset:100}
        [data-sk-hold=holding] .sk-arc {animation:sk-count var(--hold-ms) linear forwards}
        [data-sk-hold=done] .sk-arc {stroke-dashoffset:0}
        @keyframes sk-count {to{stroke-dashoffset:0}}
        [data-sk-hold] .sk-seal {
          width:92px; height:92px; position:relative; display:grid; place-content:center; justify-items:center;
          gap:7px; border-radius:50%; background:linear-gradient(#fff,#d9dad6);
          box-shadow:inset 0 0 2px white,0 3px #989995,0 4px 6px #0009;
          font:600 10px/1.12 system-ui,sans-serif;letter-spacing:-.035em;transition:transform .22s,box-shadow .2s
        }
        [data-sk-hold] .sk-seal span {max-width:80px; overflow-wrap:anywhere}
        [data-sk-hold=holding] .sk-seal {transform:translateY(2px) scale(.97);box-shadow:inset 0 1px 4px #0004,0 1px #989995}
        [data-sk-hold=done] .sk-seal {background:#fff}
        @media(prefers-reduced-motion:reduce){[data-sk-hold] .sk-seal {transition:none}}
      `}</style>
      <button
        type="button"
        data-sk-hold={phase}
        disabled={disabled}
        style={{ "--hold-ms": time + "ms" } as React.CSSProperties}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (active.current !== e.pointerId) return;
          const box = e.currentTarget.getBoundingClientRect();
          if (
            Math.hypot(
              e.clientX - box.left - box.width / 2,
              e.clientY - box.top - box.height / 2,
            ) >
            box.width / 2 + 6
          )
            cancel();
        }}
        onPointerUp={(e) => {
          if (active.current === e.pointerId) cancel();
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onBlur={cancel}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel();
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat) start(e.key);
          }
        }}
        onKeyUp={(e) => {
          if (active.current === e.key) cancel();
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg
          className="sk-dial"
          viewBox="0 0 116 116"
          fill="none"
          strokeWidth="4"
          aria-hidden="true"
        >
          <circle
            cx="58"
            cy="58"
            r="53"
            stroke="#686964"
            strokeDasharray="1 4.55"
          />
          <circle
            className="sk-arc"
            cx="58"
            cy="58"
            r="53"
            stroke="white"
            pathLength="100"
          />
        </svg>
        <span className="sk-seal">
          <svg
            viewBox="0 0 24 24"
            width="25"
            height="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {phase === "done" ? (
              <path d="M4 12l5 5L20 6" />
            ) : (
              <>
                <rect x="5" y="10" width="14" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v1" />
              </>
            )}
          </svg>
          <span aria-live="polite">
            {phase === "done"
              ? success || "Unlocked"
              : label || "Hold to unlock"}
          </span>
        </span>
      </button>
    </>
  );
}
