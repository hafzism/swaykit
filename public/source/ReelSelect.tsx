"use client";
import * as React from "react";
import { createPortal } from "react-dom";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type ReelSelectProps = {
  label?: string;
  options?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: "graphite" | "silver";
  name?: string;
  disabled?: boolean;
};

export default function ReelSelect({
  label = "Playback",
  options = "Stereo, Mono, Spatial, Surround",
  value,
  defaultValue = "Stereo",
  onValueChange,
  finish = "graphite",
  name,
  disabled = false,
}: ReelSelectProps) {
  const choices = choiceLabels(options);
  const count = choices.length;
  const trigger = React.useRef<HTMLButtonElement>(null);
  const popup = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const [local, setLocal] = React.useState(defaultValue);
  const [cursor, setCursor] = React.useState<number | null>(null);
  const [roll, setRoll] = React.useState({ direction: 0, from: "" });
  const [scrub, setScrub] = React.useState(0);
  const drag = React.useRef<{ id: number; y: number } | null>(null);
  const moved = React.useRef(false);
  const search = React.useRef({ text: "", time: 0 });
  const selected = Math.max(0, choices.indexOf(value ?? local));
  const current = choices[selected];
  const active = Math.min(count - 1, cursor ?? selected);
  const locked = disabled || !count;
  const open = cursor !== null && !locked;
  const caption = label.trim() || "Playback";
  const offset = Math.round(scrub);
  const indexAt = (step: number) =>
    (((selected + step) % count) + count) % count;

  function close() {
    setCursor(null);
    search.current.text = "";
  }
  function select(index: number, animate = true) {
    close();
    if (locked || selected === index) return;
    const next = choices[index];
    if (animate)
      setRoll({ direction: index > selected ? 1 : -1, from: current });
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  // Scroll the drum in detents. Commit once on release, never on cancellation.
  function finishDrag(e: React.PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    const distance = drag.current.y - e.clientY;
    drag.current = null;
    setScrub(0);
    if (e.type === "pointerup" && moved.current && !locked)
      select(indexAt(Math.round(distance / 38)), false);
  }

  React.useEffect(() => {
    const form = trigger.current?.form;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        close();
        setLocal(defaultValue);
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  React.useEffect(() => {
    if (locked) close();
  }, [locked]);

  React.useEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const list = popup.current!;
    function place() {
      const rect = button.getBoundingClientRect();
      const { clientHeight: h, clientWidth: w } = document.documentElement;
      if (rect.bottom < 0 || rect.top > h || rect.right < 0 || rect.left > w) {
        close();
        return;
      }
      const edge = 8;
      const gap = 10;
      const width = Math.min(w - 2 * edge, rect.width);
      list.style.width = width + "px";
      list.style.left =
        Math.max(edge, Math.min(w - width - edge, rect.left)) + "px";
      // In a short iframe there may be less than one row above or below
      // the button. Float over it rather than clipping the remaining options.
      const below = h - rect.bottom - edge - gap;
      const above = rect.top - edge - gap;
      const desired = Math.min(list.scrollHeight + 2, 276);
      const overlay = Math.max(above, below) < Math.min(desired, 144);
      const up = below < desired && above > below;
      const room = overlay ? h - edge * 2 : up ? above : below;
      const height = Math.min(desired, room);
      const top = overlay
        ? (h - height) / 2
        : up
          ? rect.top - gap - height
          : rect.bottom + gap;
      list.style.maxHeight = height + "px";
      list.style.top = top + "px";
      list.style.transformOrigin = overlay ? "center" : up ? "bottom" : "top";
      list.style.visibility = "visible";
    }
    function outside(event: Event) {
      const node = event.target as Node;
      if (!list.contains(node) && !button.contains(node)) close();
    }
    place();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("blur", close);
    };
  }, [open, count]);

  React.useEffect(() => {
    if (!open) return;
    const list = popup.current!;
    const row = list.children[active] as HTMLElement;
    const top = row.offsetTop - 5;
    const bottom = row.offsetTop + row.offsetHeight + 5;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight;
  }, [open, active]);

  function keyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (locked || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "Escape":
        if (!open) return;
        e.stopPropagation();
        close();
        break;
      case "Tab":
        if (open) select(active);
        return;
      case "Enter":
      case " ":
        if (!e.repeat) {
          if (open) select(active);
          else setCursor(selected);
        }
        break;
      case "ArrowDown":
      case "ArrowUp":
        setCursor(
          !open
            ? selected
            : Math.max(
                0,
                Math.min(count - 1, active + (e.key === "ArrowDown" ? 1 : -1)),
              ),
        );
        break;
      case "Home":
      case "End":
        setCursor(e.key === "Home" ? 0 : count - 1);
        break;
      default: {
        if (e.key.length !== 1 || e.altKey) return;
        const time = Date.now();
        const key = e.key.toLowerCase();
        const previous =
          time - search.current.time < 650 ? search.current.text : "";
        const text = previous === key ? key : previous + key;
        search.current = { text, time };
        // Repeated initials cycle. Continued typing refines the current match.
        const start = active + (text.length === 1 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          const index = (start + i) % count;
          if (choices[index].toLowerCase().startsWith(text)) {
            setCursor(index);
            break;
          }
        }
      }
    }
    e.preventDefault();
  }

  return (
    <>
      <style>{`
        [data-sk-reel], [data-sk-reel-menu] {
          box-sizing:border-box; color:#f6f5f0; font:600 15px/1.2 system-ui,sans-serif;
          letter-spacing:-.025em; user-select:none; -webkit-tap-highlight-color:transparent;
          border:1px solid #191a1b; text-align:left;
          background:linear-gradient(142deg,#545659,#363738 49%,#2b2c2d);
          box-shadow:inset 0 1px 1px #fff7,inset 0 -1px 1px #0006,0 3px #18191b,0 4px #0e0f10,0 6px 5px #0005,0 17px 23px -9px #10111170;
        }
        [data-sk-reel=silver], [data-sk-reel-menu=silver] {
          background:linear-gradient(145deg,#fafbf9,#e2e3e0 48%,#c3c4c1); color:#292a2a;
          border-color:#adafac;
          box-shadow:inset 0 1px 1px #fff,inset 0 -1px #0001,0 3px #aaa9a7,0 4px #888986,0 6px 5px #0004,0 17px 23px -9px #10111160;
        }
        [data-sk-reel] {
          appearance:none;display:block;position:relative;width:min(100%,270px);min-width:0;
          border-radius:18px;cursor:pointer;touch-action:manipulation;padding:11px 12px 12px;
        }
        [data-sk-reel]:focus-visible {outline:2px solid #fd762f;outline-offset:6px}
        [data-sk-reel]:disabled {opacity:.55;cursor:not-allowed}
        [data-sk-reel] .sk-reel-header {
          display:flex;align-items:center;gap:8px;margin:0 4px 9px;line-height:1;
          font:600 10px/1.2 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;
          text-shadow:0 1px #0009;
        }
        [data-sk-reel=silver] .sk-reel-header {text-shadow:0 1px #fff}
        [data-sk-reel] .sk-reel-header::before {
          content:"";flex:none;width:6px;height:6px;border-radius:50%;
          background:radial-gradient(circle at 40% 30%,#fff6c2,#ffa32c 48%,#ff4b00 85%);
          box-shadow:0 0 0 1px #190d03,0 1px 1px 1px #fff4,0 0 7px #ff6700a8
        }
        [data-sk-reel]:disabled .sk-reel-header::before {background:#666;box-shadow:inset 0 1px 1px #222}
        [data-sk-reel] .sk-reel-header span:first-child {overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
        [data-sk-reel] .sk-reel-header span+span {margin-left:auto;flex:none;opacity:.82;letter-spacing:.03em}
        [data-sk-reel] .sk-reel-controls {
          display:grid;grid-template-columns:minmax(0,1fr) 49px;gap:9px;align-items:center;
        }
        [data-sk-reel] .sk-reel-window {
          position:relative;perspective:240px;overflow:hidden;height:52px;border-radius:8px;
          background:linear-gradient(#08090a,#252628 24%,#1c1d1e 60%,#08090a);
          box-shadow:0 -1px 1px #000c,0 1px 1px #fff6,inset 0 1px 2px #000;
        }
        [data-sk-reel][aria-expanded=false]:enabled .sk-reel-window {cursor:ns-resize;touch-action:pan-x pinch-zoom}
        [data-sk-reel] .sk-reel-window::before {
          position:absolute;content:"";left:5px;top:22px;
          border:4px solid transparent;border-left:5px solid #ff832d;
        }
        [data-sk-reel] .sk-reel-window::after {
          position:absolute;content:"";inset:0;border-radius:inherit;
          background:linear-gradient(#000c,#0005 16%,#fff1 32%,transparent 47%,transparent 61%,#0009 90%,#000e);
          box-shadow:inset 0 0 0 2px #090a0a,inset 2px 3px 4px #000b,inset -3px -2px 5px #0008
        }
        [data-sk-reel] .sk-reel-track {
          position:absolute;inset:0 15px;transform:translateZ(-36px) rotateX(0);transform-style:preserve-3d;
          transition:transform .22s cubic-bezier(.2,1.4,.4,1);
          color:#faf9f4;text-shadow:0 1px 2px #000;
        }
        [data-sk-reel] .sk-reel-track span {
          position:absolute;inset:0;white-space:nowrap;text-align:center;text-overflow:ellipsis;
          overflow:hidden;backface-visibility:hidden;font-size:18px;line-height:52px;letter-spacing:-.025em
        }
        @keyframes sk-reel-roll {
          from {transform:translateZ(-36px) rotateX(var(--sk-reel-from))}
          to {transform:translateZ(-36px) rotateX(0)}
        }
        [data-sk-reel] .sk-reel-track[data-step="1"] {--sk-reel-from:-60deg}
        [data-sk-reel] .sk-reel-track[data-step="-1"] {--sk-reel-from:60deg}
        [data-sk-reel] .sk-reel-track:not([data-step="0"]) {animation:sk-reel-roll .34s cubic-bezier(.18,1.15,.35,1)}
        [data-sk-reel] .sk-reel-key {
          width:100%;height:52px;position:relative;border-radius:9px;
          background:#121314;box-shadow:inset 0 2px 2px #000d,0 1px 1px #fff5
        }
        [data-sk-reel] .sk-reel-key span {
          position:absolute;inset:2px 3px 6px;display:grid;place-items:center;color:#391400;border-radius:7px;
          background:linear-gradient(150deg,#ff9e53,#ff7420 55%,#fc5f15);
          box-shadow:inset 0 1px 1px #ffdbac,inset 0 0 0 1px #ffbb7744,inset 0 -1px 2px #b6380033,0 3px #aa3809,0 4px #872500,0 5px 4px #000d;
          transition:transform .16s cubic-bezier(.2,1.5,.4,1),box-shadow .12s,filter .14s;
        }
        [data-sk-reel] svg {display:block;filter:drop-shadow(0 1px 0 #fff5);transition:transform .22s ease}
        [data-sk-reel][aria-expanded=true] svg {transform:rotateX(180deg)}
        [data-sk-reel]:enabled:hover .sk-reel-key span {filter:brightness(1.08)}
        [data-sk-reel][aria-expanded=true] .sk-reel-key span,
        [data-sk-reel]:enabled:is(:active,[data-held]) .sk-reel-key span {
          transform:translateY(3px);
          box-shadow:inset 0 1px 1px #ffce98,inset 0 2px 4px #b3340033,0 1px #9e3200;
        }
        [data-sk-reel-menu] {
          position:fixed;visibility:hidden;z-index:2147483646;overflow-y:auto;overscroll-behavior:contain;
          padding:5px;border-radius:14px;scrollbar-width:thin;touch-action:pan-y;
          animation:sk-reel-open .16s cubic-bezier(.2,.8,.3,1);
        }
        @keyframes sk-reel-open {
          from {opacity:.25;transform:perspective(420px) rotateX(-15deg) scale(.98)}
        }
        [data-sk-reel-menu] [role=option] {
          display:flex;align-items:center;gap:12px;padding:0 11px;border-radius:9px;
          height:44px;box-sizing:border-box;cursor:pointer;
        }
        [data-sk-reel-menu] [role=option] span {
          white-space:nowrap;text-overflow:ellipsis;overflow:hidden;flex:1;
        }
        [data-sk-reel-menu] [role=option] small {
          font:500 11px/1 ui-monospace,monospace;opacity:.7;
        }
        [data-sk-reel-menu] [role=option][data-active=true] {
          color:#f7f7f4;background:#171818;box-shadow:inset 0 1px 3px #000b,0 1px 0 #fff3;
        }
        [data-sk-reel-menu] svg {color:#ff792d;flex:none}
        [data-sk-reel-menu=silver] [aria-selected=true]:not([data-active=true]) svg {color:#9a3c0a}
        @media (prefers-reduced-motion:reduce) {
          [data-sk-reel] .sk-reel-track:not([data-step="0"]), [data-sk-reel-menu] {animation:none}
          [data-sk-reel] .sk-reel-track, [data-sk-reel] svg, [data-sk-reel] .sk-reel-key span {transition:none}
        }
      `}</style>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={caption}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? listId + "-" + active : undefined}
        disabled={locked}
        data-sk-reel={finish}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.dataset.held = "true";
          moved.current = false;
        }}
        onPointerUp={(e) => delete e.currentTarget.dataset.held}
        onPointerLeave={(e) => delete e.currentTarget.dataset.held}
        onPointerCancel={(e) => delete e.currentTarget.dataset.held}
        onClick={(e) => {
          if (moved.current && e.detail) return;
          e.currentTarget.focus({ preventScroll: true });
          if (open) close();
          else setCursor(selected);
        }}
        onKeyDown={keyDown}
      >
        <span className="sk-reel-header" aria-hidden="true">
          <span>{caption}</span>
          <span>
            {String(current ? selected + 1 : 0).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
        </span>
        <span className="sk-reel-controls">
          <span
            className="sk-reel-window"
            onPointerDown={(e) => {
              if (open || locked || count < 2 || !e.isPrimary || e.button !== 0)
                return;
              drag.current = { id: e.pointerId, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current?.id !== e.pointerId) return;
              const distance = drag.current.y - e.clientY;
              if (!moved.current) {
                if (Math.abs(distance) < 5) return;
                moved.current = true;
                setRoll({ direction: 0, from: "" });
              }
              setScrub(distance / 38);
            }}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onLostPointerCapture={finishDrag}
          >
            <span
              className="sk-reel-track"
              key={current}
              data-step={roll.direction}
              style={
                scrub
                  ? {
                      transform:
                        "translateZ(-36px) rotateX(" +
                        (scrub - offset) * 60 +
                        "deg)",
                      transition: "none",
                    }
                  : undefined
              }
            >
              {[-1, 0, 1].map((step) => (
                <span
                  key={step}
                  aria-hidden={!!step}
                  style={{
                    transform:
                      "rotateX(" + -step * 60 + "deg) translateZ(36px)",
                  }}
                >
                  {step && count < 2
                    ? null
                    : step && step === -roll.direction
                      ? roll.from
                      : (choices[indexAt(step + offset)] ?? "—")}
                </span>
              ))}
            </span>
          </span>
          <span className="sk-reel-key" aria-hidden="true">
            <span>
              <svg viewBox="0 0 24 24" width="23" height="23" fill="none">
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </span>
        </span>
      </button>
      {name && (
        <input
          type="hidden"
          name={name}
          value={current ?? ""}
          disabled={locked}
        />
      )}
      {open &&
        createPortal(
          <div
            ref={popup}
            id={listId}
            role="listbox"
            aria-label={caption}
            data-sk-reel-menu={finish}
            onMouseDown={(e) => e.preventDefault()}
          >
            {choices.map((option, i) => (
              <div
                key={option}
                id={listId + "-" + i}
                role="option"
                aria-selected={selected === i}
                data-active={active === i}
                onPointerMove={(e) => {
                  if (e.pointerType === "mouse") setCursor(i);
                }}
                onClick={() => select(i)}
              >
                <small aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </small>
                <span>{option}</span>
                {selected === i && (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12l5 5L20 7"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>,
          trigger.current!.ownerDocument.body,
        )}
    </>
  );
}
