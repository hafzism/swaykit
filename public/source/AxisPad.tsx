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

export type AxisPadProps = {
  label?: string;
  finish?: "cherry" | "amber" | "mint";
  /** Submit the two coordinates as name.x and name.y. */
  name?: string;
  disabled?: boolean;
  defaultX?: number;
  defaultY?: number;
  x?: number;
  y?: number;
  onPositionChange?: (x: number, y: number) => void;
};
function axisLimit(n: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 50;
}

export default function AxisPad({
  label = "Position",
  name,
  finish = "cherry",
  disabled = false,
  defaultX = 67,
  defaultY = 33,
  x,
  y,
  onPositionChange,
}: AxisPadProps) {
  const [point, setPoint] = React.useState([defaultX, defaultY]);
  const axis = React.useRef<HTMLInputElement>(null);
  const touch = React.useRef<number | null>(null);
  const pad = React.useRef<HTMLDivElement>(null);
  const [held, setHeld] = React.useState(false);
  const px = axisLimit(x ?? point[0]),
    py = axisLimit(y ?? point[1]);
  useFieldReset(axis, () => setPoint([defaultX, defaultY]));
  function position(a: number, b: number) {
    if (disabled) return;
    const u = axisLimit(a),
      v = axisLimit(b);
    if (px === u && py === v) return;
    setPoint([u, v]);
    onPositionChange?.(u, v);
  }
  function seek(e: React.PointerEvent) {
    if (!pad.current || touch.current !== e.pointerId) return;
    const { left, top, width, height } = pad.current.getBoundingClientRect();
    position(
      (100 * (e.clientX - left)) / width,
      (100 * (e.clientY - top)) / height,
    );
  }
  function stop(e: React.PointerEvent) {
    if (touch.current !== e.pointerId) return;
    touch.current = null;
    setHeld(false);
  }
  const caption = label.trim() || "Position";
  return (
    <>
      <style>{`
 [data-sk-axis]{
 --orb:#f9452a;--edge:#760805;--base:#260108;--lit:#ff6336;
 display:flex;align-items:stretch;gap:8px;box-sizing:border-box;max-width:100%;width:288px;min-width:0;direction:ltr;
 padding:10px;position:relative;container-type:inline-size;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
 border-radius:24px;background:linear-gradient(120deg,#565759,#353638 44%,#25272b);color:#ecece8;
 border:1px solid #242528;box-shadow:inset 0 1px 1px #ffffff80,inset 0 0 0 2px #fff1,0 5px #15161a,0 9px 6px -3px #08070a99,0 18px 26px -9px #17162588
 }
 [data-sk-axis=amber]{--orb:#ffbd29;--edge:#98410c;--base:#490c03;--lit:#ffd04b}
 [data-sk-axis=mint]{--orb:#66eabc;--edge:#026458;--base:#02272f;--lit:#84ffd7}
 [data-sk-axis][aria-disabled=true]{opacity:.6}
 [data-sk-axis] *{box-sizing:border-box}
 [data-sk-axis] .sk-axis-surface{
 display:grid;position:relative;flex:1;isolation:isolate;height:clamp(150px,67cqw,176px);min-width:0;padding:24px;border-radius:15px;
 background:linear-gradient(#18191c,#2d2e31);box-shadow:inset 0 0 0 2px #16171a,inset 0 4px 9px #000a,0 1px 0 #fff5;
 touch-action:pinch-zoom;cursor:grab
 }
 [data-sk-axis][aria-disabled=true] .sk-axis-surface{cursor:default;touch-action:auto}
 [data-sk-axis] .sk-axis-surface:active{cursor:grabbing}
 [data-sk-axis] .sk-axis-grid{
 display:block;position:relative;pointer-events:none;
 background:linear-gradient(90deg,#fff2 1px,#fff0 1px) 0 0/10% 100%,linear-gradient(#fff2 1px,#fff0 1px) 0 0/100% 10%;
 box-shadow:1px 1px #fff2
 }
 [data-sk-axis] .sk-axis-grid:before,[data-sk-axis] .sk-axis-grid:after{
 position:absolute;content:"";background:var(--lit);box-shadow:0 0 4px var(--orb);opacity:.9;
 transition:inset .22s ease
 }
 [data-sk-axis] .sk-axis-grid:before{left:var(--axis-x);top:-12px;bottom:-12px;width:1px}
 [data-sk-axis] .sk-axis-grid:after{top:var(--axis-y);left:-12px;right:-12px;height:1px}
 [data-sk-axis] .sk-axis-pocket{
 width:58px;height:58px;position:absolute;left:50%;top:50%;margin:-29px;border-radius:50%;
 background:repeating-radial-gradient(#17171a 0,#09090a 2px,#4f5051 4px,#161719 6px);
 box-shadow:inset 0 2px 4px black,0 0 0 2px #151314,0 2px 2px 2px #888
 }
 [data-sk-axis] svg.sk-axis-link{position:absolute;top:0;left:0;overflow:visible;width:100%;height:100%;z-index:1}
 [data-sk-axis] .sk-axis-ball{
 display:block;position:absolute;width:50px;height:50px;left:var(--axis-x);top:var(--axis-y);
 border-radius:50%;margin:-25px;z-index:2;
 background:radial-gradient(ellipse 13% 8% at 38% 21%,#fff9fb 30%,#fff0 100%),
 radial-gradient(ellipse 36% 25% at 39% 25%,#fff9 0%,#ffffff42 61%,#fff0 70%),
 radial-gradient(at 39% 29%,var(--orb) 20%,var(--edge) 55%,var(--base) 73%,var(--orb) 89%);
 box-shadow:inset 0 1px 2px #fff9,inset 0 -2px 2px #ffffff26,0 1px 1px #070507aa,2px 15px 8px -3px #000b,5px 21px 16px -2px #0005;
 transition:transform .16s ease-out
 }
 [data-sk-axis] [data-held] .sk-axis-ball{transform:scale(.91)}
 [data-sk-axis] [data-held] .sk-axis-grid:before,[data-sk-axis] [data-held] .sk-axis-grid:after{transition:none}
 [data-sk-axis] .sk-axis-bank{display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;min-width:50px;width:24%;gap:4px}
 [data-sk-axis] label{position:relative;display:flex;gap:4px;align-items:center;justify-content:center;width:100%;height:34px;border-radius:6px;
 background:repeating-linear-gradient(#fff1 0 1px,#fff0 1px 3px),#131518;
 box-shadow:inset 1px 2px 4px black,0 1px #ffffff61;font:600 13px/1 ui-monospace,monospace;color:var(--lit);text-shadow:0 0 6px var(--edge)}
 [data-sk-axis] label b{font-size:10px;color:#ddd}
 [data-sk-axis] input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;pointer-events:none}
 [data-sk-axis] button{height:44px;width:44px;appearance:none;padding:0;margin:0;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;
 border:1px solid #121316;color:#29282a;background:linear-gradient(#fff,#babbba);border-radius:50%;
 box-shadow:inset 0 2px 1px #fff,0 3px 0 #767676,0 4px 1px 1px #111,0 5px 5px #0007;transition:transform .12s}
 [data-sk-axis] button:enabled:active{transform:translateY(3px);box-shadow:0 2px 2px #0006}
 [data-sk-axis] button:disabled{cursor:default}
 [data-sk-axis] label:focus-within,[data-sk-axis] button:focus-visible{outline:3px solid #80c4ff;outline-offset:2px}
 @media(prefers-reduced-motion:reduce){[data-sk-axis] .sk-axis-ball,[data-sk-axis] button,[data-sk-axis] .sk-axis-grid:before,[data-sk-axis] .sk-axis-grid:after{transition:none}}
 `}</style>
      <div
        data-sk-axis={finish}
        role="group"
        aria-disabled={disabled}
        aria-label={caption}
      >
        <div
          aria-hidden="true"
          className="sk-axis-surface"
          data-held={held || undefined}
          onPointerDown={(e) => {
            if (!e.isPrimary || disabled || e.button !== 0) return;
            touch.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            setHeld(true);
            seek(e);
          }}
          onPointerMove={seek}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
        >
          <div
            className="sk-axis-grid"
            ref={pad}
            style={
              {
                "--axis-x": px + "%",
                "--axis-y": py + "%",
              } as React.CSSProperties
            }
          >
            <span className="sk-axis-pocket" />
            <svg className="sk-axis-link">
              {["#0c0b11", "#8d8e8e", "#d7d8d9", "#fff"].map((tone, i) => (
                <line
                  key={tone}
                  x1="50%"
                  y1="50%"
                  x2={px + "%"}
                  y2={py + "%"}
                  stroke={tone}
                  strokeWidth={[18, 15, 9, 3][i]}
                  strokeLinecap="round"
                  transform={"translate(" + -i * 0.8 + " " + -i * 0.85 + ")"}
                />
              ))}
            </svg>
            <span className="sk-axis-ball" />
          </div>
        </div>
        <div className="sk-axis-bank">
          {[px, py].map((n, i) => (
            <label key={i}>
              <b>{i ? "Y" : "X"}</b>
              {String(n).padStart(3, "0")}
              <input
                ref={i ? undefined : axis}
                name={name ? name + (i ? ".y" : ".x") : undefined}
                aria-label={caption + (i ? " Y" : " X")}
                type="range"
                min={0}
                max={100}
                value={n}
                disabled={disabled}
                onChange={(event) =>
                  i
                    ? position(px, +event.currentTarget.value)
                    : position(+event.currentTarget.value, py)
                }
              />
            </label>
          ))}
          <button
            aria-label="Centre position"
            type="button"
            disabled={disabled}
            onClick={() => position(50, 50)}
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="2" />
              <path d="M12 1v4m0 14v4M1 12h4m14 0h4" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
