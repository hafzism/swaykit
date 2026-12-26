"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type MagneticDockProps = {
  options?: string | readonly string[];
  label?: string;
  icons?: readonly React.ReactNode[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: "satin" | "smoke" | "frost";
  magnify?: boolean;
};
const shapes = [
  "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  "M4 4h16v16H4Z M4 17l6-7 5 5 3-3 2 2 M15 8h.01",
  "M12 4v16M4 12h16",
  "M12 21C8 18 2 14 2 9C2 3 9 2 12 7C15 2 22 3 22 9C22 14 16 18 12 21Z",
  "M7 8A5 5 0 1 1 17 8A5 5 0 0 1 7 8M3 21Q3 15 12 15T21 21",
];
export default function MagneticDock({
  options = "Home, Photos, Add, Likes, Profile",
  icons = [],
  label = "Navigation",
  value,
  defaultValue = "Home",
  onValueChange,
  finish = "satin",
  magnify = true,
}: MagneticDockProps) {
  const names = choiceLabels(options);
  const [local, set] = React.useState(defaultValue);
  const active = names.includes(value ?? local) ? (value ?? local) : names[0];
  const [focus, over] = React.useState(-1);
  function pick(i: number) {
    if (!names[i] || names[i] === active) return;
    if (value === undefined) set(names[i]);
    onValueChange?.(names[i]);
  }
  if (!names.length) return null;
  return (
    <nav data-sk-dock={finish} aria-label={label || "Navigation"}>
      <style>{`
 [data-sk-dock]{position:relative;min-width:0;display:block;width:max-content;max-width:100%;box-sizing:border-box;isolation:isolate;font:600 12px system-ui;color:#232323;--material:linear-gradient(#fff,#c4c7cb 6%,#efefed 23%,#b4b5b9 81%,#e0e0e1);--edge:#7c7e85;--face:linear-gradient(#fefefe,#e6e6e5 65%,#d3d4d4);--base:#9a9ca4}
 [data-sk-dock=smoke]{--material:linear-gradient(#48484b,#1f1f21);--edge:#101012;--face:linear-gradient(#505258,#363738);--base:#101013;color:#fff}
 [data-sk-dock=frost]{--face:linear-gradient(#fff,#cbdfef);--base:#7391ab;--material:linear-gradient(#fbffff,#94b1cb);--edge:#67859c}
 [data-sk-dock] .sk-magnet{display:flex;position:relative;isolation:isolate;overflow-x:auto;scrollbar-width:none;gap:5px;padding:53px 10px 23px;margin-block:-36px -10px}
 [data-sk-dock]:before{content:"";position:absolute;inset:34px 0 0;background:var(--material);border:1px solid var(--edge);border-radius:18px;box-shadow:inset 1px 1px 1px white,0 2px var(--edge),0 5px 4px #0004,0 18px 18px -9px #0005}
 [data-sk-dock] button{display:grid;place-items:center;box-sizing:border-box;isolation:isolate;position:relative;width:clamp(44px,9vw,54px);flex:none;aspect-ratio:1;border:0;background:transparent;border-radius:14px;color:inherit;cursor:pointer;touch-action:manipulation}
 [data-sk-dock] button span{border-radius:13px;position:absolute;inset:2px;display:grid;place-items:center;box-shadow:inset 0 1px 1px #fff8,0 3px var(--base),0 4px 6px #0006;background:var(--face);transition:transform .24s cubic-bezier(.15,.83,.28,1.45);transform-origin:50% 100%}
 [data-sk-dock] button[aria-current]{--face:linear-gradient(135deg,#ffaa69,#fb581c 70%);--base:#9f350f;color:white}
 [data-sk-dock] button[aria-current]:after{content:"";width:5px;height:5px;border-radius:100%;position:absolute;bottom:-9px;background:#fa631f;box-shadow:0 1px 1px #fff,0 -1px #953b14}
 [data-sk-dock] button[data-close=true] span{transform:translateY(-4px) scale(1.07)}
 [data-sk-dock] button[data-over=true]{z-index:2}
 [data-sk-dock] button[data-over=true] span{transform:translateY(-10px) scale(1.32)}
 [data-sk-dock] button:active span{transform:translateY(2px) scale(.97)}
 [data-sk-dock] small{position:absolute;top:-27px;left:50%;transform:translateX(-50%);border-radius:6px;padding:4px 8px;max-width:90%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;background:#18191c;color:white;font:600 11px system-ui}
 @media(prefers-reduced-motion:reduce){[data-sk-dock] button span{transition:none}}
 `}</style>
      <small aria-live="polite">{names[focus] ?? active}</small>
      <div className="sk-magnet" onPointerLeave={() => over(-1)}>
        {names.map((name, i) => (
          <button
            type="button"
            key={name}
            aria-label={name}
            aria-current={name === active ? "page" : undefined}
            onClick={() => pick(i)}
            onPointerEnter={() => over(i)}
            onPointerCancel={() => over(-1)}
            onPointerUp={(e) => {
              if (e.pointerType !== "mouse") over(-1);
            }}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) over(i);
            }}
            onBlur={() => over(-1)}
            onKeyDown={(e) => {
              const dir =
                e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (dir) {
                e.preventDefault();
                e.currentTarget.parentElement
                  ?.querySelectorAll("button")
                  [(i + dir + names.length) % names.length].focus();
              }
            }}
            data-close={focus !== -1 && magnify && Math.abs(i - focus) === 1}
            data-over={magnify && focus === i}
          >
            <span aria-hidden="true">
              {icons[i] ??
                (shapes[i] ? (
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={shapes[i]} />
                  </svg>
                ) : (
                  name.slice(0, 2)
                ))}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
