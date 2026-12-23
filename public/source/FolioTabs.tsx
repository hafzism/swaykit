"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type FolioTabsProps = {
  label?: string;
  options?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: "manila" | "sage" | "slate";
  disabled?: boolean;
  children?: React.ReactNode;
};

function SampleSheet({ name, disabled }: { name: string; disabled: boolean }) {
  if (name === "Tasks")
    return (
      <div className="sk-folio-tasks">
        {["Pack camera", "Check the light"].map((task, index) => (
          <label key={task}>
            <input
              type="checkbox"
              defaultChecked={!index}
              disabled={disabled}
            />
            <span>{task}</span>
          </label>
        ))}
      </div>
    );
  const image = name === "Files";
  return (
    <div className="sk-folio-note">
      <svg
        aria-hidden="true"
        viewBox="0 0 128 64"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        <circle cx="83" cy="20" r="11.5" fill="#f18a47" stroke="none" />
        <path d="M5 48q7-1 19-15l6-3 5-6 17 15 19-28 4 3 9 15 3 1 11 12 7-8 11 11 6 2M37 52l12-10 3-3m40-3 4 4 11 12M27 36l8-12 1 13 7-6m15 0 10-7 4 4 2-7 6 2M47 53h47M20 54l17-1m27 5h16M86 10l3-5m6 13 6-2M76 6l-1-3" />
        <path
          d="m67 32-10 14m11-9-4 8m10-5-3 5m-44-5-5 7m41-34 5-5M87 37l6 8M27 59h12m58-5h11"
          strokeWidth="1.1"
        />
      </svg>
      <span>
        {image ? "Alpine.jpg" : name === "Notes" ? "Field notes" : name}
      </span>
      {image ? <small>2.4 MB</small> : <i aria-hidden="true" />}
    </div>
  );
}

export default function FolioTabs({
  label = "Workspace",
  options = "Notes, Tasks, Files",
  defaultValue = "Notes",
  value,
  onValueChange,
  finish = "manila",
  disabled = false,
  children,
}: FolioTabsProps) {
  const id = React.useId();
  const names = choiceLabels(options);
  const [local, setLocal] = React.useState(defaultValue);
  const selected = Math.max(0, names.indexOf(value ?? local));
  const panels = React.Children.map(children, (child) => <>{child}</>);
  const rail = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ id: number; x: number; y: number } | null>(null);
  const [direction, setDirection] = React.useState(1);
  const current = names[selected];

  // Reveal the selected folder without scrolling the whole document.
  React.useEffect(() => {
    const list = rail.current;
    const key = list?.children[selected] as HTMLElement | undefined;
    if (!list || !key) return;
    const { left, right } = list.getBoundingClientRect();
    const rect = key.getBoundingClientRect();
    if (rect.left < left) list.scrollLeft += rect.left - left;
    else if (rect.right > right) list.scrollLeft += rect.right - right;
  }, [selected, current, options]);

  function choose(index: number, focus = false) {
    if (disabled || !names.length) return;
    const next = (index + names.length) % names.length;
    if (focus)
      (rail.current?.children[next] as HTMLElement)?.focus({
        preventScroll: true,
      });
    if (next === selected) return;
    setDirection(index > selected ? 1 : -1);
    if (value === undefined) setLocal(names[next]);
    onValueChange?.(names[next]);
  }

  function begin(e: React.PointerEvent<HTMLDivElement>) {
    if (
      disabled ||
      names.length < 2 ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.defaultPrevented
    )
      return;
    // Preserve taps and gestures on controls inside a panel.
    const target = e.target as Element;
    if (target.closest(".sk-folio-page") !== e.currentTarget) return;
    // The sample checklist covers most of a phone-sized sheet. Capture only
    // after horizontal movement so its labels still toggle on a normal tap.
    if (
      !target.closest(".sk-folio-tasks") &&
      target.closest(
        "a,button,input,label,select,textarea,[contenteditable],[draggable=true],[role=button],[role=slider],[role=switch],[role=spinbutton],[role=tab],[role=group],[role=checkbox]",
      )
    )
      return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || disabled) return;
    const dx = e.clientX - d.x;
    const el = e.currentTarget;
    if (!el.dataset.dragging) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "true";
    }
    const f = Math.max(-1, Math.min(1, dx / 100));
    el.style.setProperty("--pull", 16 * f + "px");
    el.style.setProperty("--tilt", -12 * f + "deg");
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // Moving capture from a touch target to the sheet emits a bubbling loss event.
    if (e.type === "lostpointercapture" && e.target !== e.currentTarget) return;
    drag.current = null;
    const el = e.currentTarget;
    if (!el.dataset.dragging) return;
    delete el.dataset.dragging;
    el.style.removeProperty("--pull");
    el.style.removeProperty("--tilt");
    const dx = e.clientX - d.x;
    if (
      e.type === "pointerup" &&
      Math.abs(dx) >= Math.max(26, el.clientWidth * 0.13) &&
      Math.abs(dx) > Math.abs(e.clientY - d.y)
    ) {
      const rtl = getComputedStyle(el).direction === "rtl";
      choose(selected + ((rtl ? dx > 0 : dx < 0) ? 1 : -1));
    }
  }
  if (!current) return null;
  return (
    <>
      <style>{`
      [data-sk-folio] {
        --tone-0:#ebb860;--tone-1:#df9373;--tone-2:#98b8a8;
        --grain:repeating-linear-gradient(117deg,#fff1 0 1px,transparent 1px 3px,#2b211007 3px 4px,transparent 4px 6px);
        box-sizing:border-box;isolation:isolate;width:306px;max-width:100%;min-width:0;container-type:inline-size;
        -webkit-tap-highlight-color:transparent;
      }
      [data-sk-folio=sage] {--tone-0:#a2bfae;--tone-1:#b6c58f;--tone-2:#ebc984}
      [data-sk-folio=slate] {--tone-0:#9cb6d1;--tone-1:#b7b0d4;--tone-2:#9bbfc3}
      [data-sk-folio] .sk-folio-rail {
        position:relative;display:flex;overflow:auto hidden;scrollbar-width:none;
        margin-bottom:-7px;padding-inline:4px;touch-action:pan-x pan-y pinch-zoom;
      }
      [data-sk-folio] .sk-folio-rail::-webkit-scrollbar {display:none}
      [data-sk-folio] .sk-folio-tab {
        --lift:6px;appearance:none;position:relative;box-sizing:border-box;isolation:isolate;
        display:block;flex:1 0 63px;min-width:0;height:51px;cursor:pointer;
        padding:0 7px;background:none;border:0;outline:none;touch-action:manipulation;
        font:600 clamp(12px,4.7cqw,14px)/1.2 system-ui,sans-serif;letter-spacing:-.025em;
        color:#32291f;text-shadow:0 1px 1px #fff5;user-select:none;-webkit-user-select:none;
      }
      [data-sk-folio] .sk-folio-tab::before {
        content:"";position:absolute;inset:1px -2px -8px;z-index:-1;
        background:var(--grain),linear-gradient(0deg,#35220042,transparent 49%,#fff2),var(--stock);
        box-shadow:inset 0 1px #fffb,inset 0 0 0 1px #2814002e,0 1px 3px #2c1b0040;
        transform:perspective(135px) translateY(var(--lift)) rotateX(17deg);transform-origin:50% 100%;
        border-radius:10px 10px 0 0;transition:transform .2s ease-out;
      }
      [data-sk-folio] .sk-folio-tab span {
        display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
        transform:translateY(var(--lift));transition:transform .2s ease-out
      }
      [data-sk-folio] .sk-folio-tab[aria-selected=true] {
        --lift:0px;z-index:2;
      }
      [data-sk-folio] .sk-folio-tab[aria-selected=true]::before {
        background:var(--grain),linear-gradient(#fff3,transparent 70%),var(--stock);
        box-shadow:inset 0 1px #fffa,inset 0 0 0 1px #28140022,0 2px 5px #3723004a;
      }
      [data-sk-folio] .sk-folio-tab:disabled {cursor:default;opacity:1}
      [data-sk-folio] .sk-folio-tab:focus-visible span {outline:2px solid #163e6d;outline-offset:2px;border-radius:3px}
      @media(hover:hover){[data-sk-folio] .sk-folio-tab:enabled:hover:not([aria-selected=true]){--lift:3px}}
      [data-sk-folio] .sk-folio-tab:enabled:is(:active,[data-held]) {--lift:8px}
      [data-sk-folio] .sk-folio-shell {
        box-sizing:border-box;isolation:isolate;position:relative;z-index:1;
        padding:clamp(10px,4.6cqw,14px) clamp(10px,4cqw,13px) 15px;border-radius:9px;
        background:var(--grain),linear-gradient(180deg,transparent,#0000000c 75%,#0001),var(--stock);
        box-shadow:inset 0 1px #fff7,inset 0 -1px 0 #0003,0 1px #70523a70,
          0 3px #faeed4,0 4px #775c4099,0 5px #e3d7c0,0 6px #2c241c66,
          0 8px 6px #19110933,0 19px 26px -10px #1c130959;
        transition:background-color .25s;
      }
      [data-sk-folio] .sk-folio-shell::before {
        content:"";position:absolute;inset:7px 14px 13px;border-radius:4px;
        background:#eee7d6;transform:rotate(-1deg);box-shadow:0 0 1px #35241188,0 2px 5px #1a120844;
      }
      [data-sk-folio] .sk-folio-page {
        position:relative;touch-action:pan-y pinch-zoom;perspective:600px;
        transform:perspective(480px) translateX(var(--pull,0px)) rotateY(var(--tilt,0deg));
        transition:transform .22s cubic-bezier(.2,1.4,.3,1);
      }
      [data-sk-folio] .sk-folio-page[data-dragging] {transition:none}
      [data-sk-folio] .sk-folio-sheet {
        box-sizing:border-box;position:relative;
        border-radius:4px;padding:14px;background:#fffef8;color:#25292d;overflow-wrap:anywhere;
        box-shadow:inset 0 1px #fff,0 0 0 1px #54351614,0 1px 1px #593c202c,0 3px 6px #35251836;
        animation:sk-folio-turn .32s cubic-bezier(.21,.65,.28,1);
      }
      [data-sk-folio] .sk-folio-sheet:focus-visible {outline:2px solid #163e6d;outline-offset:2px}
      @keyframes sk-folio-turn {
        from {transform:translateX(var(--entry)) rotateY(var(--angle)) rotateX(-9deg);opacity:.3}
        65% {transform:translateX(0) rotateX(3deg)}
      }
      [data-sk-folio] .sk-folio-sheet[data-demo] {
        user-select:none;-webkit-user-select:none;
        background:linear-gradient(90deg,transparent 10%,#c8463333 10% calc(10% + 1px),transparent calc(10% + 1px)),
          repeating-linear-gradient(0deg,transparent 0 17px,#477bc525 17px 18px),linear-gradient(115deg,#fffef9,#f6f4ed);
        font:500 14px/1.2 system-ui,sans-serif;color:#25426e;
        padding:0;height:clamp(99px,42cqw,128px);
      }
      [data-sk-folio] .sk-folio-note,[data-sk-folio] .sk-folio-tasks {
        display:flex;align-items:center;justify-content:center;height:100%;gap:4px;flex-direction:column;
      }
      [data-sk-folio] .sk-folio-note span {max-width:80%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
        font:italic 600 clamp(16px,7cqw,21px)/1.1 Georgia,serif;letter-spacing:-.035em;transform:rotate(-4deg)}
      [data-sk-folio] .sk-folio-note svg {height:47%;width:78%;transform:rotate(-4deg)}
      [data-sk-folio] .sk-folio-note i {
        position:absolute;right:7%;top:-9px;width:13px;height:33px;box-sizing:border-box;
        border-radius:8px;border:2px solid #808689;transform:rotate(10deg);
        box-shadow:inset 1px 0 #fff,1px 1px #fff,2px 3px 2px #0003;
      }
      [data-sk-folio] .sk-folio-note i::after {
        content:"";position:absolute;inset:5px 1px -6px;border-radius:7px;border:2px solid #95989c;border-bottom-color:transparent;
      }
      [data-sk-folio] .sk-folio-note:has(small) {flex-direction:row;gap:8px}
      [data-sk-folio] .sk-folio-note:has(small) svg {width:22%;height:37%;background:#d5e0f1;border:4px solid white;box-shadow:0 2px 6px #162a4455}
      [data-sk-folio] .sk-folio-note:has(small) span {font:600 14px/1.3 system-ui,sans-serif;transform:none}
      [data-sk-folio] .sk-folio-note small {font:11px/1.2 ui-monospace,monospace}
      [data-sk-folio] .sk-folio-tasks {gap:6px}
      [data-sk-folio] .sk-folio-tasks label {display:flex;align-items:center;gap:9px;min-height:44px;width:fit-content;cursor:pointer;align-self:flex-start;margin-left:19%}
      [data-sk-folio] .sk-folio-tasks input {height:18px;width:18px;accent-color:#294673;margin:0;cursor:inherit}
      [data-sk-folio] .sk-folio-tasks input:checked + span {text-decoration:line-through}
      [data-sk-folio][data-disabled=true] {opacity:.6}
      @media(prefers-reduced-motion:reduce){
        [data-sk-folio] .sk-folio-sheet,[data-sk-folio] .sk-folio-tab::before,
        [data-sk-folio] .sk-folio-tab span, [data-sk-folio] .sk-folio-page {transition:none;animation:none}
        [data-sk-folio] .sk-folio-page {transform:none}
      }
      `}</style>
      <div
        data-sk-folio={finish}
        data-disabled={disabled}
        style={
          {
            "--stock": "var(--tone-" + (selected % 3) + ")",
          } as React.CSSProperties
        }
      >
        <div
          role="tablist"
          aria-disabled={disabled}
          className="sk-folio-rail"
          ref={rail}
          aria-label={label.trim() || "Workspace"}
        >
          {names.map((name, i) => (
            <button
              key={name}
              type="button"
              role="tab"
              className="sk-folio-tab"
              style={
                {
                  "--stock": "var(--tone-" + (i % 3) + ")",
                } as React.CSSProperties
              }
              id={id + "-tab-" + i}
              aria-controls={id + "-panel-" + i}
              title={name}
              aria-selected={selected === i}
              tabIndex={selected === i ? 0 : -1}
              disabled={disabled}
              onPointerDown={(e) => {
                if (e.isPrimary && e.button === 0)
                  e.currentTarget.dataset.held = "true";
              }}
              onPointerUp={(e) => delete e.currentTarget.dataset.held}
              onPointerCancel={(e) => delete e.currentTarget.dataset.held}
              onPointerLeave={(e) => delete e.currentTarget.dataset.held}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                if (e.altKey || e.ctrlKey || e.metaKey) return;
                const forward =
                  getComputedStyle(e.currentTarget).direction === "rtl"
                    ? -1
                    : 1;
                let next;
                switch (e.key) {
                  case "ArrowRight":
                    next = i + forward;
                    break;
                  case "ArrowLeft":
                    next = i - forward;
                    break;
                  case "Home":
                    next = 0;
                    break;
                  case "End":
                    next = names.length - 1;
                    break;
                  default:
                    return;
                }
                e.preventDefault();
                choose(next, true);
              }}
            >
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className="sk-folio-shell">
          <div
            className="sk-folio-page"
            onPointerDown={begin}
            onPointerMove={move}
            onPointerUp={release}
            onPointerLeave={(event) => {
              if (
                event.pointerType === "mouse" &&
                !event.currentTarget.hasPointerCapture(event.pointerId)
              )
                release(event);
            }}
            onPointerCancel={release}
            onLostPointerCapture={release}
          >
            {names.map((name, i) => (
              <div
                key={name}
                id={id + "-panel-" + i}
                role="tabpanel"
                className="sk-folio-sheet"
                aria-labelledby={id + "-tab-" + i}
                hidden={selected !== i}
                tabIndex={disabled ? -1 : 0}
                data-demo={children == null || undefined}
                style={
                  {
                    "--entry": 14 * direction + "px",
                    "--angle": -18 * direction + "deg",
                  } as React.CSSProperties
                }
              >
                {children == null ? (
                  <SampleSheet name={name} disabled={disabled} />
                ) : (
                  panels?.[i]
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
