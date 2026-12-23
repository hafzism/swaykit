"use client";
import * as React from "react";

export type DrawerAccordionProps = {
  label?: string;
  heading1?: string;
  heading2?: string;
  heading3?: string;
  content1?: string;
  content2?: string;
  content3?: string;
  /** The keys are first, second, third and none (all closed). */
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  finish?: "teal" | "graphite" | "clay";
  disabled?: boolean;
  /** Pass one child per drawer to replace its text with a custom panel. */
  children?: React.ReactNode;
};

const drawers = ["first", "second", "third"];

export default function DrawerAccordion({
  label = "Archive",
  heading1 = "Field notes",
  heading2 = "Equipment",
  heading3 = "Contacts",
  content1 = "Meet at the north pier at sunrise.",
  content2 = "Camera, spare film and a light meter.",
  content3 = "Call the studio after the shoot.",
  defaultValue = "first",
  value,
  onValueChange,
  finish = "teal",
  disabled = false,
  children,
}: DrawerAccordionProps) {
  const id = React.useId();
  const [local, setLocal] = React.useState(defaultValue);
  const selected = drawers.indexOf(value ?? local);
  const headings = [heading1, heading2, heading3];
  const copy = [content1, content2, content3];
  const panels = React.Children.map(children, (child) => <>{child}</>);
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const drag = React.useRef<{
    id: number;
    y: number;
    row: HTMLElement;
    travel: number;
    open: boolean;
  } | null>(null);
  const moved = React.useRef(false);

  function select(index: number) {
    if (disabled || index === selected) return;
    const next = drawers[index] ?? "none";
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function begin(e: React.PointerEvent<HTMLButtonElement>, open: boolean) {
    if (!e.isPrimary || e.button !== 0 || disabled) return;
    moved.current = false;
    // Keep ordinary vertical scrolling available on the rest of the cabinet.
    if (!(e.target as Element).closest(".sk-drawer-handle")) return;
    const row = e.currentTarget.closest<HTMLElement>(".sk-drawer-row")!;
    const height =
      row.querySelector<HTMLElement>(".sk-drawer-card")!.offsetHeight;
    drag.current = {
      id: e.pointerId,
      y: e.clientY,
      row,
      open,
      travel: Math.max(44, height),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    row.dataset.pulling = "";
  }

  function pull(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 5) moved.current = true;
    const travel = Math.min(
      d.open ? 0 : selected < 0 ? d.travel : 24,
      Math.max(d.open ? -d.travel : 0, dy),
    );
    d.row.style.setProperty(
      "--peek",
      (d.open ? 1 : 0) + travel / d.travel + "fr",
    );
    d.row.style.setProperty(
      "--tilt",
      -Math.max(-7, Math.min(7, dy / 4)) + "deg",
    );
  }

  function stop() {
    const d = drag.current;
    if (!d) return;
    delete d.row.dataset.pulling;
    d.row.style.removeProperty("--peek");
    d.row.style.removeProperty("--tilt");
    drag.current = null;
  }

  React.useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  function release(e: React.PointerEvent<HTMLButtonElement>, index: number) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    stop();
    if (e.type !== "pointerup") return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 5) moved.current = true;
    if (dy > 16) select(index);
    if (dy < -16 && d.open) select(-1);
  }

  return (
    <>
      <style>{`
      [data-sk-drawers] {
        --paint:#568087;--shade:#294248;--edge:#83a4a7;
        --spring:cubic-bezier(.22,.85,.23,1.15);
        --alloy:linear-gradient(105deg,#8b8683,#e5e5df 10%,#959597 20%,#f5f3eb 37%,#bfbfb8 60%,#78797b 81%,#dfddd8 95%,#89878a);
        box-sizing:border-box;container-type:inline-size;position:relative;isolation:isolate;
        width:302px;max-width:100%;min-width:0;padding:7px 6px;
        background:linear-gradient(165deg,#fff3,#fff0 37%,#0001),var(--paint);
        border-radius:9px;border:1px solid var(--shade);
        box-shadow:inset 0 2px 1px #fffb, inset 0 -2px 2px #0003, inset 2px 0 1px #fff2,
          0 2px var(--edge),0 5px var(--shade),0 7px 4px #19232642,0 18px 26px -9px #13232766;
        -webkit-tap-highlight-color:transparent;
      }
      [data-sk-drawers=graphite] {--paint:#4a4d51;--shade:#202329;--edge:#828488}
      [data-sk-drawers=clay] {--paint:#bf6441;--shade:#6b3322;--edge:#dc987e}
      [data-sk-drawers][aria-disabled=true] {opacity:.65}
      [data-sk-drawers] .sk-drawer-row {
        --reveal:0fr;position:relative;display:flex;flex-direction:column-reverse;
        border-radius:4px;background:#15191a;
        box-shadow:0 0 0 1px #0b1114cd,0 1px 0 1px #fff4;
      }
      [data-sk-drawers] .sk-drawer-row + .sk-drawer-row {margin-top:4px}
      [data-sk-drawers] .sk-drawer-row[data-open] {--reveal:1fr}
      [data-sk-drawers] .sk-drawer-title {margin:0;padding:0;position:relative;z-index:1}
      [data-sk-drawers] .sk-drawer-front {
        appearance:none;display:flex;align-items:center;justify-content:space-between;box-sizing:border-box;
        width:100%;height:clamp(44px,16cqw,48px);padding:0 4.8%;gap:6px;
        position:relative;border:none;border-radius:4px;outline-offset:2px;opacity:1;
        background:linear-gradient(115deg,#ffffff13 10%,#fff0 62%,#121c250f),
          linear-gradient(#fff3,#fff0 20%,#1111 90%,#14121133),var(--paint);
        box-shadow:inset 0 1px .5px #fff9,inset 1px 0 #fff4,inset -1px 0 #0003,
          inset 0 -2px 1px #1818185c,0 1px 2px #0008;
        cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;
        transition:transform .29s var(--spring),box-shadow .23s;
        transform:perspective(480px) rotateX(var(--tilt,0deg));
      }
      [data-sk-drawers] .sk-drawer-front:disabled {cursor:default}
      [data-sk-drawers] .sk-drawer-front[aria-expanded=true] {
        width:calc(100% + 6px);margin-inline:-3px;
        box-shadow:inset 0 2px 1px #fff9,inset 0 -2px #0002,0 2px 0 var(--shade),0 4px 6px #09121299;
      }
      [data-sk-drawers] .sk-drawer-front:focus-visible {
        outline:2px solid #17211c;outline-offset:0;box-shadow:inset 0 0 0 3px #fffaf0
      }
      [data-sk-drawers] .sk-drawer-tag {
        display:block;box-sizing:border-box;padding:3px;min-width:0;width:52%;border-radius:3px;
        background:var(--alloy);
        box-shadow:0 0 0 1px #2227,inset 0 1px 0 #fff9,inset 0 -1px 0 #34363caa,
          0 2px 2px #12131544;
      }
      [data-sk-drawers] .sk-drawer-tag span {
        display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        text-align:center;padding:0 3px;color:#343329;
        font:600 clamp(12px,5cqw,14px)/21px ui-monospace,"Courier New",monospace;
        letter-spacing:-.03em;
        background:linear-gradient(97deg,#ede4cc,#fffbee 73%,#eee2c7);
        box-shadow:0 1px 0 #fff9,inset 0 1px 2px #241b0da8;
      }
      @container (max-width:215px) {
        [data-sk-drawers] .sk-drawer-tag {width:58%}
        [data-sk-drawers] .sk-drawer-front {padding:0 3%}
      }
      [data-sk-drawers] .sk-drawer-handle {
        touch-action:none;display:flex;align-items:center;justify-content:center;
        width:34%;min-width:51px;height:44px;cursor:grab;
      }
      [data-sk-drawers] .sk-drawer-front:disabled .sk-drawer-handle {cursor:inherit;touch-action:auto}
      [data-sk-drawers] .sk-drawer-pull {
        position:relative;display:flex;align-items:center;justify-content:space-between;
        box-sizing:border-box;width:100%;height:15px;padding:0 4px;
        background:linear-gradient(#fff8,#fff0 46%,#0004),var(--alloy);
        border-radius:10px;box-shadow:inset 0 1px 0 #fffb,0 1px 0 1px #242422aa,0 3px 3px #0005;
        transform:translateY(2px);transition:transform .22s var(--spring);
        pointer-events:none
      }
      [data-sk-drawers] .sk-drawer-pull i {
        width:6px;height:6px;border-radius:50%;background:linear-gradient(131deg,#e2e0d8 39%,#24272b 42% 54%,#e5e0d7 57%,#7e7c78);
        box-shadow:0 0 0 1px #2122239f,0 1px 1px #fff9;
      }
      [data-sk-drawers] .sk-drawer-pull i + i {transform:rotate(79deg)}
      [data-sk-drawers] .sk-drawer-pull::before {
        content:"";position:absolute;inset:-8px 16% 0;
        border-radius:55% 55% 21% 21% / 100% 100% 15% 15%;
        background:radial-gradient(ellipse at 52% 115%,#262728 0%,#58585c 36%,#afb2b7 54%,#fffffa 69%,#fff0 75%),
          linear-gradient(105deg,#484949,#fff 24%,#b2b4b3 55%,#545758 81%,#b2b3b1);
        box-shadow:inset 0 1px 0 #fffd,inset 0 0 1px 1px #20242655,
          0 0 0 1px #20252a70,1px 4px 4px #0008;
      }
      [data-sk-drawers] .sk-drawer-pull::after {
        content:"";position:absolute;inset:auto 19% -1px;height:5px;
        border-radius:50%;background:linear-gradient(#000,#383a3c);box-shadow:0 -1px #dde0de,0 1px #393a38;
      }
      @media (hover:hover) {
        [data-sk-drawers] .sk-drawer-front:enabled:hover .sk-drawer-pull {transform:translateY(0) scale(1.035)}
      }
      [data-sk-drawers] .sk-drawer-front:enabled:active .sk-drawer-pull,
      [data-sk-drawers] [data-pulling] .sk-drawer-pull {transform:translateY(4px) scale(.98);transition-duration:60ms}
      [data-sk-drawers] [data-pulling] .sk-drawer-handle {cursor:grabbing}
      [data-sk-drawers] .sk-drawer-tray {
        display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:var(--peek,var(--reveal));
        transition:grid-template-rows .32s cubic-bezier(.32,.05,.1,1),visibility 0s;
      }
      [data-sk-drawers] .sk-drawer-row:not([data-pulling]) > .sk-drawer-tray[aria-hidden=true] {
        visibility:hidden;transition-delay:0s,.32s
      }
      [data-sk-drawers] [data-pulling] > .sk-drawer-tray,
      [data-sk-drawers] [data-pulling] > .sk-drawer-title .sk-drawer-front {transition:none}
      [data-sk-drawers] .sk-drawer-cavity {min-height:0;overflow:hidden}
      [data-sk-drawers] .sk-drawer-card {
        position:relative;margin:7px 7px 0;box-sizing:border-box;
        padding:8px 10px 10px;border-radius:3px 3px 0 0;
        background:repeating-linear-gradient(transparent 0 17px,#6385a924 17px 18px),
          linear-gradient(#fffdf5,#f9f4e6);background-position:0 6px,0 0;
        box-shadow:inset 0 1px 1px white,0 0 0 1px #896a37,0 -2px #dab375,0 -3px #f5d799,
          0 -5px 1px #9e7437;
        transform-origin:50% 0;transform:perspective(230px) rotateX(-33deg);
        transition:transform .38s var(--spring);
        text-align:start;font:italic 15px/18px Georgia,serif;color:#352c23;overflow-wrap:anywhere;
      }
      [data-sk-drawers] [data-open] .sk-drawer-card {transform:none}
      [data-sk-drawers] .sk-drawer-text {white-space:pre-line}
      [data-sk-drawers] .sk-drawer-text[data-custom] {white-space:normal;font:normal 14px/1.5 system-ui,sans-serif}
      @media(prefers-reduced-motion:reduce) {
        [data-sk-drawers] .sk-drawer-card, [data-sk-drawers] .sk-drawer-tray,
        [data-sk-drawers] .sk-drawer-front, [data-sk-drawers] .sk-drawer-pull {transition:none}
      }
      `}</style>
      <div
        data-sk-drawers={finish}
        role="group"
        aria-label={label.trim() || "Archive"}
        aria-disabled={disabled}
      >
        {drawers.map((key, index) => {
          const open = selected === index;
          const button = id + "-drawer-" + index;
          const region = id + "-region-" + index;
          return (
            <div
              key={key}
              className="sk-drawer-row"
              data-open={open || undefined}
            >
              <h3 className="sk-drawer-title">
                <button
                  id={button}
                  type="button"
                  className="sk-drawer-front"
                  ref={(el) => {
                    buttons.current[index] = el;
                  }}
                  disabled={disabled}
                  aria-expanded={open}
                  aria-controls={region}
                  onPointerDown={(e) => begin(e, open)}
                  onPointerMove={pull}
                  onPointerUp={(e) => release(e, index)}
                  onPointerCancel={(e) => release(e, index)}
                  onLostPointerCapture={(e) => release(e, index)}
                  onClick={(e) => {
                    if (e.detail && moved.current) return;
                    select(open ? -1 : index);
                  }}
                  onKeyDown={(e) => {
                    if (e.altKey || e.ctrlKey || e.metaKey) return;
                    const count = drawers.length;
                    const next =
                      e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? count - 1
                          : e.key === "ArrowUp"
                            ? (index + count - 1) % count
                            : e.key === "ArrowDown"
                              ? (index + 1) % count
                              : -1;
                    if (next < 0) return;
                    e.preventDefault();
                    buttons.current[next]?.focus();
                  }}
                >
                  <span className="sk-drawer-tag">
                    <span>
                      {headings[index].trim() || "Drawer " + (index + 1)}
                    </span>
                  </span>
                  <span className="sk-drawer-handle" aria-hidden="true">
                    <span className="sk-drawer-pull">
                      <i />
                      <i />
                    </span>
                  </span>
                </button>
              </h3>
              <div
                id={region}
                role="region"
                className="sk-drawer-tray"
                aria-hidden={!open}
                aria-labelledby={button}
                ref={(el) => {
                  // Keep nested controls mounted, but out of the tab order while shut.
                  el?.toggleAttribute("inert", !open || disabled);
                }}
              >
                <div className="sk-drawer-cavity">
                  <div className="sk-drawer-card">
                    <div
                      className="sk-drawer-text"
                      data-custom={panels?.[index] ? "" : undefined}
                    >
                      {panels?.[index] ?? copy[index]}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
