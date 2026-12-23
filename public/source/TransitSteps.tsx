"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type TransitStepsProps = {
  label?: string;
  options?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (station: string) => void;
  finish?: "express" | "coast" | "forest";
  disabled?: boolean;
};

function Carriage() {
  return (
    <span className="sk-stop-car" aria-hidden="true">
      <span className="sk-stop-roof">
        <i />
        <i />
      </span>
      <span className="sk-stop-body">
        <span className="sk-stop-cab" />
        <span className="sk-stop-doors">
          <i />
          <i />
        </span>
        <span className="sk-stop-cab" />
      </span>
      <span className="sk-stop-bogie">
        <i />
        <i />
      </span>
    </span>
  );
}

export default function TransitSteps({
  label = "Checkout",
  options = "Cart, Details, Pay, Done",
  defaultValue = "Details",
  value,
  onValueChange,
  finish = "express",
  disabled = false,
}: TransitStepsProps) {
  const stops = choiceLabels(options);
  const [local, setLocal] = React.useState(defaultValue);
  const selected = Math.max(0, stops.indexOf(value ?? local));
  const board = React.useRef<HTMLDivElement>(null);
  const rail = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ id: number; left: number; step: number } | null>(
    null,
  );
  const current = stops[selected];

  function select(index: number, focus = false) {
    if (disabled || !stops[index]) return;
    if (focus)
      rail.current
        ?.querySelectorAll("button")
        [index]?.focus({ preventScroll: true });
    if (index === selected) return;
    if (value === undefined) setLocal(stops[index]);
    onValueChange?.(stops[index]);
  }
  // Keep the destination in view in narrow forms without moving the document.
  React.useEffect(() => {
    const view = board.current;
    const track = rail.current;
    if (!view || !track) return;
    const w = track.clientWidth / stops.length;
    const x = selected * w;
    if (x < view.scrollLeft) view.scrollLeft = x;
    else if (x + w > view.scrollLeft + view.clientWidth)
      view.scrollLeft = x + w - view.clientWidth;
  }, [selected, current, stops.length]);
  function locationOf(e: React.PointerEvent) {
    const d = drag.current!;
    return Math.min(
      stops.length - 1,
      Math.max(0, (e.clientX - d.left) / d.step - 0.5),
    );
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    const index = Math.round(locationOf(e));
    drag.current = null;
    e.currentTarget.style.removeProperty("--scrub");
    delete e.currentTarget.dataset.drag;
    if (e.type === "pointerup") select(index);
  }

  if (!current) return null;
  return (
    <>
      <style>{`
      [data-sk-transit] {
        --paint:#e34223;--shade:#932214;--light:#ff744c;--case:#f0eddf;--lip:#adab9d;--ink:#292922;
        display:block;box-sizing:border-box;width:332px;max-width:100%;min-width:0;isolation:isolate;
        position:relative;direction:ltr;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
        padding:0 7px 9px;border-radius:17px;color:var(--ink);
        font:650 13px/1.15 system-ui,sans-serif;letter-spacing:-.03em;
      }
      [data-sk-transit=coast]{--paint:#2479be;--shade:#1a4978;--light:#59befc;--case:#e4e9ed;--lip:#93999f}
      [data-sk-transit=forest]{--paint:#208365;--shade:#185345;--light:#54b497;--case:#f5e3c4;--lip:#ae9f87}
      [data-sk-transit][aria-disabled=true]{opacity:.6}
      [data-sk-transit]::before{
        content:"";position:absolute;inset:42px 0 0;background:linear-gradient(#fff5,transparent 30%),var(--case);
        border-radius:14px 14px 17px 17px;z-index:-1;border:1px solid var(--lip);
        box-shadow:inset 0 3px 2px #fff9,inset 1px -3px 3px #23190f19,0 3px var(--lip),0 5px var(--lip),
          0 8px 6px -2px #2b292578,0 21px 23px -13px #29282185
      }
      [data-sk-transit] .sk-stop-board{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}
      [data-sk-transit] .sk-stop-track{
        display:flex;position:relative;box-sizing:border-box;min-width:calc(44px * var(--count));
        gap:0;padding-top:63px;isolation:isolate
      }
      [data-sk-transit] .sk-stop-way{
        position:absolute;inset:0 0 auto;height:62px;touch-action:pan-y pinch-zoom;cursor:grab
      }
      [data-sk-transit] .sk-stop-way[data-drag]{cursor:grabbing}
      [data-sk-transit][aria-disabled=true] .sk-stop-way{cursor:default;touch-action:auto}
      [data-sk-transit] .sk-stop-way::before{
        content:"";position:absolute;inset:auto 2px 3px;height:10px;border-radius:3px;
        background:repeating-linear-gradient(90deg,#6b5544 0 1px,#9a7b5f 2px 5px,#43372c 6px 7px,transparent 7px 12px);
        box-shadow:0 2px 3px #40312444
      }
      [data-sk-transit] .sk-stop-way::after{
        content:"";position:absolute;inset:auto 0 6px;height:6px;border-radius:3px;
        background:linear-gradient(#929294,#f7f8f9 29%,#68696b 50%,#28272a 75%,#545450);box-shadow:0 2px 2px #150c0452
      }
      [data-sk-transit] .sk-stop-car{
        position:absolute;left:var(--scrub, var(--stop));bottom:11px;z-index:1;width:min(76px,calc(100% / var(--count)));
        transform:translateX(-50%);height:46px;transition:left .55s cubic-bezier(.32,.05,.1,1.16);
        filter:drop-shadow(0 3px 2px #211e1a55);pointer-events:none;
      }
      [data-sk-transit] [data-drag] .sk-stop-car{transition:none}
      [data-sk-transit] .sk-stop-body{
        position:absolute;inset:5px 0 5px;display:flex;align-items:center;justify-content:space-between;
        background:linear-gradient(#f8f5e9,#d3d0c7 8%,var(--light) 10%,var(--paint) 18%,var(--paint) 67%,#fffcde 67% 78%,var(--paint) 78%,var(--shade));
        border:1px solid #39261d88;border-radius:8px 8px 5px 5px;
        box-shadow:inset 0 1px white,inset 2px 0 3px #fff4,inset -2px 0 2px #17130d33,0 2px #383739
      }
      [data-sk-transit] .sk-stop-body::after{
        content:"";position:absolute;right:2px;bottom:3px;height:4px;width:4px;border-radius:50%;
        background:#fff4a6;box-shadow:0 0 0 1px var(--shade),0 0 5px 2px #ffdb60,0 0 12px 2px #fff2ab
      }
      [data-sk-transit] .sk-stop-roof{
        position:absolute;display:flex;justify-content:space-between;inset:1px 18% auto;height:6px
      }
      [data-sk-transit] .sk-stop-roof i{width:34%;border-radius:3px;background:linear-gradient(#7e8280,#eaeae6 33%,#575853);border:1px solid #595b5b}
      [data-sk-transit] .sk-stop-cab,[data-sk-transit] .sk-stop-doors i{
        position:absolute;top:20%;left:6%;width:21%;height:39%;background:linear-gradient(130deg,#92bbc2,#496775 38%,#9db6bb 39%,#6694a5 50%,#2f4859 51%,#496069);
        box-shadow:inset 0 2px 2px #16252c,0 0 0 1px #353733,0 1px 1px 1px #fff7;border-radius:3px
      }
      [data-sk-transit] .sk-stop-cab:last-child{left:auto;right:6%}
      [data-sk-transit] .sk-stop-doors{
        position:absolute;inset:14% 34% 1px;border-radius:3px 3px 0 0;
        background:linear-gradient(90deg,#b6b5ad,#f3f2e8 46%,#5f615f 47% 53%,#d1d3d3 54%,#aaa89f);
        box-shadow:0 0 0 1px #61281488
      }
      [data-sk-transit] .sk-stop-doors i{width:27%;left:11%;top:10%;height:46%;border-radius:2px;box-shadow:inset 0 2px 1px #172022,0 0 0 1px #141415aa}
      [data-sk-transit] .sk-stop-doors i:last-child{left:62%}
      [data-sk-transit] .sk-stop-bogie{position:absolute;inset:auto 12% 0;display:flex;justify-content:space-between}
      [data-sk-transit] .sk-stop-bogie i{width:10px;height:10px;border-radius:50%;background:radial-gradient(#c0bebb,#4c4b4a 30%,#a8a8a5 32%,#414144 53%,#1e1c1c 56%)}
      [data-sk-transit] button{
        position:relative;display:flex;flex:1;min-width:0;align-items:center;flex-direction:column;gap:8px;min-height:58px;
        margin:0;padding:2px 0 5px;appearance:none;border:0;touch-action:manipulation;cursor:pointer;
        font:inherit;color:inherit;letter-spacing:inherit;background:none;
      }
      [data-sk-transit] button::before{
        content:"";position:absolute;z-index:-1;top:18px;left:-50%;width:100%;height:3px;
        background:var(--lip);box-shadow:0 1px #fff
      }
      [data-sk-transit] button:first-of-type::before{display:none}
      [data-sk-transit] button[data-passed]::before{background:var(--paint)}
      [data-sk-transit] button b{
        display:grid;place-items:center;width:32px;height:32px;box-sizing:border-box;border-radius:50%;
        color:var(--ink);background:linear-gradient(135deg,#fff,var(--case));font:700 15px/1 ui-monospace,monospace;
        box-shadow:inset 0 1px white,inset 0 -1px 2px #0003,0 2px #aca99d,0 4px 3px #33291c77,0 2px 0 2px #6b665e;
        transition:transform .15s,box-shadow .15s
      }
      [data-sk-transit] button[data-passed] b{
        background:linear-gradient(var(--light),var(--paint) 50%,var(--shade));color:white;
        box-shadow:inset 0 1px 1px #fff8,0 2px var(--shade),0 4px 3px #33291c77,0 2px 0 2px #6b665e
      }
      [data-sk-transit] button[aria-current] b,[data-sk-transit] button:enabled:active b{
        transform:translateY(3px);box-shadow:inset 0 3px 3px #0005,0 0 0 2px #49463f,0 1px 0 2px #fff
      }
      [data-sk-transit] button:focus-visible{outline:2px solid #276dbd;outline-offset:-2px;border-radius:8px}
      [data-sk-transit] button:disabled{cursor:default}
      [data-sk-transit] button span{max-width:100%;padding:0 2px;overflow-wrap:anywhere;text-align:center}
      @media(prefers-reduced-motion:reduce){
        [data-sk-transit] .sk-stop-car,[data-sk-transit] button b{transition:none}
      }
      `}</style>
      <div
        data-sk-transit={finish}
        aria-disabled={disabled}
        role="group"
        aria-label={label.trim() || "Steps"}
      >
        <div className="sk-stop-board" ref={board}>
          <div
            className="sk-stop-track"
            ref={rail}
            style={
              {
                "--count": stops.length,
                "--stop": ((selected + 0.5) * 100) / stops.length + "%",
              } as React.CSSProperties
            }
          >
            <div
              className="sk-stop-way"
              aria-hidden="true"
              onPointerDown={(e) => {
                if (disabled || !e.isPrimary || e.button !== 0) return;
                const { left, width } = e.currentTarget.getBoundingClientRect();
                drag.current = {
                  id: e.pointerId,
                  left,
                  step: width / stops.length,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
                e.currentTarget.dataset.drag = "";
              }}
              onPointerMove={(e) => {
                if (drag.current?.id !== e.pointerId) return;
                const position = locationOf(e);
                e.currentTarget.style.setProperty(
                  "--scrub",
                  ((position + 0.5) * 100) / stops.length + "%",
                );
              }}
              onPointerUp={release}
              onLostPointerCapture={release}
              onPointerCancel={release}
            >
              <Carriage />
            </div>
            {stops.map((name, i) => (
              <button
                key={name}
                type="button"
                data-passed={i <= selected || undefined}
                aria-current={i === selected ? "step" : undefined}
                disabled={disabled}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  if (e.altKey || e.ctrlKey || e.metaKey) return;
                  const targets: Record<string, number> = {
                    Home: 0,
                    End: stops.length - 1,
                    ArrowLeft: i - 1,
                    ArrowRight: i + 1,
                  };
                  if (Object.prototype.hasOwnProperty.call(targets, e.key)) {
                    e.preventDefault();
                    select(targets[e.key], true);
                  }
                }}
              >
                <b aria-hidden="true">
                  {i < selected ? (
                    <svg
                      viewBox="0 0 16 16"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m3 8 3 3 7-7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </b>
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
