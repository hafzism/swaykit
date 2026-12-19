"use client";
import * as React from "react";

export type PressButtonProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "children"
> & {
  label?: string;
  finish?: "graphite" | "porcelain";
  depth?: number;
  feedback?: boolean;
};

export default function PressButton({
  label = "Continue",
  finish = "graphite",
  depth = 6,
  feedback = true,
  onClick,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
  style,
  ...button
}: PressButtonProps) {
  const [done, setDone] = React.useState(false);
  const timeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  React.useEffect(() => () => clearTimeout(timeout.current), []);
  function lean(event: React.PointerEvent<HTMLButtonElement>) {
    const element = event.currentTarget,
      rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    element.style.setProperty("--press-tilt", (x - 0.5) * 4 + "deg");
    element.style.setProperty("--press-x", x * 100 + "%");
  }

  return (
    <>
      <style>{`
        [data-sk-press] {
          --edge-ink:#131414; --press-tilt:0deg; --press-x:35%;
          position:relative; display:inline-grid; max-width:100%; box-sizing:border-box;
          background:linear-gradient(#777975,#fdfdfb); border:0; border-radius:23px;
          box-shadow:0 1px 1px #fff,0 2px 3px #10110f25;
          padding:2px; color:#fff; font:550 16px/1.1 system-ui,sans-serif;
          cursor:pointer; touch-action:manipulation; user-select:none;
          -webkit-tap-highlight-color:transparent;
        }
        [data-sk-press]:disabled {cursor:not-allowed;opacity:.55}
        [data-sk-press]:focus-visible {outline:2px solid #888;outline-offset:5px}
        [data-sk-press] .sk-press-seat {
          display:grid; border-radius:21px; padding:calc(4px + var(--travel)) 4px 4px;
          background:#090a0a; perspective:450px; min-width:0
        }
        [data-sk-press] .sk-press-cap {
          display:flex; align-items:center; justify-content:space-between; gap:28px;
          padding:0 22px; height:56px; border-radius:18px;
          background:radial-gradient(ellipse 90% 110% at var(--press-x) -15%,#ffffff22,transparent),linear-gradient(#3f4141,#222323);
          border:1px solid #ffffff20; letter-spacing:-.035em;
          box-shadow:inset 0 1px #ffffff55,0 var(--travel) var(--edge-ink),0 6px 10px #0006;
          transform:translateY(calc(-1 * var(--travel))) rotateY(var(--press-tilt));
          transition:transform .32s cubic-bezier(.22,1.7,.3,1),box-shadow .22s;
          min-width:0
        }
        [data-sk-press="porcelain"] {--edge-ink:#adada9; color:#171816}
        [data-sk-press="porcelain"] .sk-press-cap {
          background:radial-gradient(ellipse at var(--press-x) 0%,#fff,transparent),linear-gradient(#f6f6f2,#e2e2de);
          border-color:#fff
        }
        [data-sk-press] .sk-press-cap span {white-space:nowrap; text-overflow:ellipsis; overflow:hidden}
        [data-sk-press]:enabled:active .sk-press-cap {
          transform:translateY(-1px) rotateY(var(--press-tilt));
          box-shadow:inset 0 1px #fff3,0 1px var(--edge-ink); transition-duration:.055s
        }
        [data-sk-press] svg {flex:none; transition:transform .22s}
        [data-sk-press]:enabled:hover svg {transform:translateX(3px)}
        [data-sk-press] svg[data-done=true] {animation:sk-tick .35s both}
        @keyframes sk-tick {from{transform:scale(.55)} 65%{transform:scale(1.18)} to{transform:scale(1)}}
        @media(prefers-reduced-motion:reduce){
          [data-sk-press] .sk-press-cap,[data-sk-press] svg[data-done] {transition:none;animation:none}
        }
      `}</style>
      <button
        type="button"
        {...button}
        data-sk-press={finish}
        style={
          {
            "--travel": Math.max(2, Math.min(10, depth)) + "px",
            ...style,
          } as React.CSSProperties
        }
        onPointerDown={(e) => {
          lean(e);
          onPointerDown?.(e);
        }}
        onPointerMove={(e) => {
          lean(e);
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty("--press-tilt");
          onPointerLeave?.(e);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!feedback || event.defaultPrevented) return;
          clearTimeout(timeout.current);
          setDone(true);
          timeout.current = setTimeout(() => setDone(false), 1100);
        }}
      >
        <span className="sk-press-seat">
          <span className="sk-press-cap">
            <span>{label || "Continue"}</span>
            <svg
              width="21"
              height="21"
              data-done={done && feedback}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d={
                  done && feedback ? "M4 12l5 5L20 6" : "M4 12h16m-7-7 7 7-7 7"
                }
              />
            </svg>
          </span>
        </span>
      </button>
    </>
  );
}
