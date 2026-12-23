"use client";
import * as React from "react";

// Date-only values use UTC for arithmetic so DST cannot skip or repeat a day.
export function isCalendarDate(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  )
    return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function moveCalendarDate(iso: string, days: number, months = 0) {
  const date = new Date(iso);
  if (months) {
    const day = date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
    date.setUTCDate(Math.min(date.getUTCDate(), day));
  }
  date.setUTCDate(date.getUTCDate() + days);
  if (date.getUTCFullYear() < 1) return "0001-01-01";
  if (date.getUTCFullYear() > 9999) return "9999-12-31";
  return date.toISOString().slice(0, 10);
}

export type FlipDatePickerProps = {
  label?: string;
  name?: string;
  /** YYYY-MM-DD in the local calendar. Pass an empty string to start unselected. */
  defaultValue?: string;
  value?: string;
  onValueChange?: (iso: string) => void;
  min?: string;
  max?: string;
  weekStart?: "monday" | "sunday";
  finish?: "scarlet" | "ink" | "pine";
  disabled?: boolean;
};

const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
const days = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(
  " ",
);
function localToday() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}
function displayDate(iso: string) {
  const date = new Date(iso);
  return (
    days[date.getUTCDay()] +
    ", " +
    months[date.getUTCMonth()] +
    " " +
    date.getUTCDate() +
    ", " +
    iso.slice(0, 4)
  );
}

function arrow(next: boolean) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
    >
      <path
        d={next ? "M7 4.5 12.5 10 7 15.5" : "M13 4.5 7.5 10 13 15.5"}
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FlipDatePicker({
  label = "Date",
  name,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  finish = "scarlet",
  weekStart = "monday",
  disabled = false,
}: FlipDatePickerProps) {
  const first = isCalendarDate(min) ? min : "0001-01-01";
  const last = isCalendarDate(max) ? max : "9999-12-31";
  const locked = disabled || first > last;
  const clamp = (iso: string) =>
    iso < first ? first : iso > last ? last : iso;
  const caption = label.trim() || "Date";
  const [today, setToday] = React.useState("");
  const [local, setLocal] = React.useState(defaultValue);
  const raw = value ?? local ?? today;
  const current = isCalendarDate(raw) && first <= last ? clamp(raw) : "";
  const [cursor, setCursor] = React.useState("");
  const [backwards, setBackwards] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const activeDay = React.useRef<HTMLButtonElement>(null);
  const drag = React.useRef<{ id: number; x: number } | null>(null);
  const swiped = React.useRef(false);
  const needsFocus = React.useRef(false);
  const id = React.useId();
  const open = Boolean(cursor) && !locked;
  const viewed = cursor ? clamp(cursor) : "";
  const calendarMonth = viewed.slice(0, 7);
  const monthIndex = Number(viewed.slice(5, 7)) - 1;
  const year = Number(viewed.slice(0, 4));
  const offset = weekStart === "monday" ? 1 : 0;
  const firstOfMonth = (calendarMonth || "2000-01") + "-01";
  const lead = (new Date(firstOfMonth).getUTCDay() + 7 - offset) % 7;
  const endOfMonth = new Date(firstOfMonth);
  endOfMonth.setUTCMonth(endOfMonth.getUTCMonth() + 1, 0);
  const length = endOfMonth.getUTCDate();

  React.useEffect(() => {
    setToday(localToday());
    const form = trigger.current?.form;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        setLocal(defaultValue);
        setCursor("");
      });
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);
  React.useEffect(() => {
    if (!open) {
      dialog.current?.close();
      if (locked) setCursor("");
      return;
    }
    if (!dialog.current?.open) dialog.current?.showModal();
    if (needsFocus.current) {
      activeDay.current?.focus();
      needsFocus.current = false;
    }
  }, [open, locked, viewed]);

  function choose(iso: string) {
    setCursor("");
    if (locked || iso === current) return;
    setBackwards(iso < current);
    if (value === undefined) setLocal(iso);
    onValueChange?.(iso);
  }
  function step(delta: number) {
    choose(
      current ? clamp(moveCalendarDate(current, delta)) : clamp(localToday()),
    );
  }
  function browse(next: string, focus = true) {
    const date = clamp(next);
    if (date === viewed) return;
    needsFocus.current = focus;
    setCursor(date);
  }
  function keyDay(e: React.KeyboardEvent<HTMLButtonElement>) {
    const weekday = (new Date(viewed).getUTCDay() + 7 - offset) % 7;
    switch (e.key) {
      case "ArrowUp":
        browse(moveCalendarDate(viewed, -7));
        break;
      case "ArrowDown":
        browse(moveCalendarDate(viewed, 7));
        break;
      case "ArrowRight":
        browse(moveCalendarDate(viewed, 1));
        break;
      case "ArrowLeft":
        browse(moveCalendarDate(viewed, -1));
        break;
      case "PageUp":
        browse(moveCalendarDate(viewed, 0, e.shiftKey ? -12 : -1));
        break;
      case "PageDown":
        browse(moveCalendarDate(viewed, 0, e.shiftKey ? 12 : 1));
        break;
      case "Home":
        browse(moveCalendarDate(viewed, -weekday));
        break;
      case "End":
        browse(moveCalendarDate(viewed, 6 - weekday));
        break;
      default:
        return;
    }
    e.preventDefault();
  }
  const paging = (next: boolean, month = false) => {
    const base = month ? calendarMonth : current;
    const limit = next ? last : first;
    const blocked = !!base && base === limit.slice(0, base.length);
    const delta = next ? 1 : -1;
    return (
      <button
        type="button"
        className="sk-date-arrow"
        aria-label={(next ? "Next " : "Previous ") + (month ? "month" : "day")}
        disabled={locked || blocked}
        onClick={() =>
          month
            ? browse(moveCalendarDate(viewed, 0, delta), false)
            : step(delta)
        }
      >
        {arrow(next)}
      </button>
    );
  };
  return (
    <>
      <style>{`
      [data-sk-calendar], [data-sk-date-dialog] {
        --color:#c32b19;--flare:#fa4b2d;--shade:#931c0f;--paper:#fffdf6;
        font:600 14px/1.2 system-ui,sans-serif;color:#242221;letter-spacing:-.025em;
        direction:ltr;box-sizing:border-box;user-select:none;-webkit-user-select:none;
      }
      :is([data-sk-calendar],[data-sk-date-dialog])[data-finish=ink] {
        --color:#2b3a4d;--flare:#475b72;--shade:#19222f
      }
      :is([data-sk-calendar],[data-sk-date-dialog])[data-finish=pine] {
        --color:#16513e;--flare:#258567;--shade:#0c352a
      }
      :is([data-sk-calendar],[data-sk-date-dialog]) button {
        appearance:none;display:grid;place-items:center;border:0;margin:0;padding:0;
        font:inherit;letter-spacing:inherit;color:inherit;box-sizing:border-box;
        background:none;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent
      }
      :is([data-sk-calendar],[data-sk-date-dialog]) button:disabled {opacity:.32;cursor:default}
      :is([data-sk-calendar],[data-sk-date-dialog]) :is(button,select):focus-visible {
        outline:2px solid #3788fd;outline-offset:1px;z-index:3
      }
      [data-sk-calendar] {
        display:inline-block;position:relative;isolation:isolate;vertical-align:middle;
        width:202px;max-width:100%;padding-top:10px;perspective:500px
      }
      [data-sk-calendar][aria-disabled=true]{opacity:.55}
      [data-sk-calendar] button.sk-date-main {
        width:100%;border-radius:16px;display:block;position:relative;place-items:stretch;
        background:var(--paper);touch-action:pan-y pinch-zoom;perspective:360px;
        box-shadow:0 0 0 1px #26211b2e,0 1px #a9a89f,0 3px #fffcf2,0 4px #bcb9b0,0 6px #f1eee6,0 7px #a09e96,0 9px #dedbd3,
          0 10px #97968d,0 13px 7px -2px #1a181345,0 24px 24px -10px #17141159
      }
      [data-sk-calendar] .sk-date-main:disabled{opacity:1}
      [data-sk-calendar] .sk-date-spine {
        position:relative;display:grid;place-items:center;box-sizing:border-box;
        width:100%;height:39px;padding:6px 4px 0;border-radius:16px 16px 2px 2px;
        font:750 13px/1 system-ui,sans-serif;letter-spacing:.105em;
        text-transform:uppercase;color:white;text-shadow:0 1px 1px #0003;
        background:linear-gradient(110deg,#ffffff1c,transparent 66%),linear-gradient(var(--flare),var(--color));
        box-shadow:inset 0 1px 2px #fff9,inset 0 -1px 0 #0004,0 1px 3px #40200035;
      }
      [data-sk-calendar] .sk-date-spine b {
        font:inherit;min-width:0;max-width:114px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden
      }
      [data-sk-calendar] .sk-date-spine i {
        position:absolute;top:7px;width:15px;height:12px;background:#2d120d;
        border-radius:50%;box-shadow:inset 0 2px 3px #000b,0 1px 2px #fff8
      }
      [data-sk-calendar] .sk-date-spine i:first-child{left:12%}
      [data-sk-calendar] .sk-date-spine i:last-child{right:12%}
      [data-sk-calendar] .sk-date-spine i::after {
        content:"";position:absolute;bottom:2px;left:3px;width:9px;height:26px;border-radius:6px;
        background:linear-gradient(#fff8,transparent 13% 35%,#0004 54%,#fff4 77%,#000b),
        linear-gradient(90deg,#636465,#f1f2f1 20%,white 32%,#a0a2a5 52%,#666 78%,#eee);
        box-shadow:0 0 0 1px #0003,1px 3px 4px #0007
      }
      [data-sk-calendar] .sk-date-face {
        width:100%;display:flex;flex-direction:column;align-items:center;padding:6px 0 13px;
        border-radius:0 0 16px 16px;transform-origin:center top;
        background:linear-gradient(#0001,transparent 9%,#fff0 90%,#8056210a),var(--paper);
        box-shadow:inset 0 -1px #fff;
      }
      [data-sk-calendar] .sk-date-number {
        display:block;position:relative;font:680 76px/1 Arial,sans-serif;
        letter-spacing:-.075em;padding-right:.075em;color:#272725;
        background:linear-gradient(172deg,#1f201f,#454341 52%,#1d1f20 53%);
        background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;
      }
      [data-sk-calendar] .sk-date-number::after {
        content:"";position:absolute;top:50%;left:-4%;right:-4%;height:2px;
        background:linear-gradient(#150e0b22,#fffdf6);transform:translateY(-1px)
      }
      [data-sk-calendar] .sk-date-face small{
        font:700 10px/1.25 system-ui,sans-serif;text-transform:uppercase;
        color:#625f59;letter-spacing:.19em;max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap
      }
      [data-sk-calendar] .sk-date-main:enabled:active .sk-date-face{transform:rotateX(6deg)}
      [data-sk-calendar] .sk-date-main[data-flip] .sk-date-face {animation:sk-calendar-leaf .33s cubic-bezier(.23,.84,.27,1)}
      [data-sk-calendar] .sk-date-main[data-flip=back]{--hinge:65deg}
      @keyframes sk-calendar-leaf {from{transform:rotateX(var(--hinge,-65deg));filter:brightness(.74)}}
      [data-sk-calendar] .sk-date-arrow{
        position:absolute;z-index:4;top:65px;width:46px;height:54px;color:#56554e;
      }
      [data-sk-calendar] .sk-date-arrow:first-of-type{left:0}
      [data-sk-calendar] .sk-date-arrow:last-of-type{right:0}
      [data-sk-calendar] .sk-date-arrow:before{
        content:"";grid-area:1/1;width:30px;height:34px;border-radius:10px;
        background:linear-gradient(#fff,#ebe9df);
        box-shadow:inset 0 1px 1px white,0 0 0 1px #bbb9b0,0 2px #cbc8be,0 3px #a09f97,0 5px 5px #0003;
        transition:transform .1s,box-shadow .1s
      }
      [data-sk-calendar] .sk-date-arrow svg{grid-area:1/1;position:relative}
      [data-sk-calendar] .sk-date-arrow:enabled:active::before{transform:translateY(3px);box-shadow:inset 0 1px 2px #0002,0 0 0 1px #bbb9b0}
      [data-sk-calendar] .sk-date-arrow:enabled:active svg{transform:translateY(3px)}
      [data-sk-date-dialog] {
        position:fixed;inset:0;width:min(342px,calc(100vw - 12px));max-width:none;
        max-height:calc(100dvh - 12px);overflow:auto;overscroll-behavior:contain;
        margin:auto;padding:10px;border:1px solid #b4b1a8;border-radius:18px;
        background:var(--paper);box-shadow:inset 0 1px 1px white,0 3px #cccac3,0 4px #9e9d95,0 10px 14px #0003,0 20px 40px #0002;
      }
      [data-sk-date-dialog]::backdrop{background:rgb(15 15 14 / .27)}
      [data-sk-date-dialog] :is(header,footer) {display:flex;align-items:center;justify-content:space-between;gap:4px}
      [data-sk-date-dialog] button,[data-sk-date-dialog] select {
        min-width:0;border-radius:10px;height:clamp(32px,10dvh,44px);padding:0 6px
      }
      [data-sk-date-dialog] select{
        cursor:pointer;appearance:none;text-align:center;text-align-last:center;
        font:700 16px/1.2 system-ui,sans-serif;color:inherit;
        border:0;background:transparent
      }
      [data-sk-date-dialog] header {
        margin:-10px -10px 2px;padding:8px 10px;
        background:linear-gradient(var(--flare),var(--color));color:#fff;
        box-shadow:inset 0 1px 2px #fff6,0 2px 3px #24130822;
      }
      [data-sk-date-dialog] header select {
        padding:0 18px 0 6px;color:#fff;
        background:linear-gradient(45deg,transparent 49%,white 50%) calc(100% - 9px) 53%/5px 5px no-repeat,
          linear-gradient(135deg,white 49%,transparent 50%) calc(100% - 4px) 53%/5px 5px no-repeat;
      }
      [data-sk-date-dialog] header option {color:#181819;background:white}
      [data-sk-date-dialog] header button {flex:0 0 clamp(30px,10dvh,44px);color:#212121}
      [data-sk-date-dialog] header button:disabled {color:white;opacity:.5}
      [data-sk-date-dialog] header button:not(:disabled),[data-sk-date-dialog] footer button {
        background:linear-gradient(white,#eeece5);box-shadow:0 0 0 1px #c8c6bf,0 2px 1px #c6c3bb
      }
      [data-sk-date-dialog] footer{margin-top:8px}
      [data-sk-date-dialog] footer button {flex:1;font-size:13px}
      [data-sk-date-dialog] footer button:nth-child(2):enabled {background:var(--color);color:white;box-shadow:0 2px var(--shade)}
      [data-sk-date-dialog] [role=grid]{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin:6px 0}
      [data-sk-date-dialog] [role=row]{display:contents}
      [data-sk-date-dialog] [role=columnheader]{text-align:center;font:650 11px/24px system-ui,sans-serif;color:#767168}
      [data-sk-date-dialog] [role=gridcell] button{width:100%;padding:0}
      [data-sk-date-dialog] [aria-current=date]{color:var(--color);box-shadow:inset 0 0 0 1px var(--color)}
      [data-sk-date-dialog] [aria-selected=true] button{color:white;background:var(--color);box-shadow:0 2px var(--shade)}
      [data-sk-date-dialog] button:enabled:active {transform:translateY(1px);filter:brightness(.9)}
      @media(hover:hover){[data-sk-date-dialog] [aria-selected=false] button:enabled:hover{background-color:#eae6dc}}
      @media(max-height:355px){
        [data-sk-date-dialog]{padding:5px;border-radius:12px}
        [data-sk-date-dialog] header{margin:-5px -5px 4px;padding:4px 5px}
        [data-sk-date-dialog] [role=grid]{margin:3px 0}
        [data-sk-date-dialog] [role=columnheader]{line-height:17px}
        [data-sk-date-dialog] button,[data-sk-date-dialog] select{height:clamp(24px,calc((100dvh - 58px) / 8),36px);border-radius:6px}
        [data-sk-date-dialog] [role=gridcell] button{font-size:12px}
        [data-sk-date-dialog] footer{margin-top:2px}
      }
      @media(max-width:300px){[data-sk-date-dialog] header select{padding:0 1px;background:none}}
      @media(prefers-reduced-motion:no-preference){
        [data-sk-date-dialog] [role=grid]{animation:sk-calendar-drop .21s ease-out}
        @keyframes sk-calendar-drop{from{opacity:.35;transform:perspective(500px) rotateX(-12deg)}}
      }
      @media(prefers-reduced-motion:reduce){[data-sk-calendar] .sk-date-face{animation:none!important}}
      @media(forced-colors:active){[data-sk-calendar] .sk-date-number{-webkit-text-fill-color:currentColor}}
    `}</style>
      <div
        data-sk-calendar=""
        data-finish={finish}
        role="group"
        aria-label={caption}
        aria-disabled={locked}
      >
        {paging(false)}
        <button
          className="sk-date-main"
          type="button"
          disabled={locked}
          ref={trigger}
          aria-label={
            caption + ", " + (current ? displayDate(current) : "Choose date")
          }
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          data-flip={current ? (backwards ? "back" : "forward") : undefined}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            swiped.current = false;
            drag.current = { id: e.pointerId, x: e.clientX };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (drag.current?.id !== e.pointerId) return;
            const dx = e.clientX - drag.current.x;
            drag.current = null;
            if (Math.abs(dx) > 24) {
              swiped.current = true;
              step(dx < 0 ? 1 : -1);
            }
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onClick={(e) => {
            if (swiped.current && e.detail) return;
            const now = localToday();
            setToday(now);
            needsFocus.current = true;
            setCursor(current || clamp(now));
          }}
        >
          <span className="sk-date-spine" aria-hidden="true">
            <i />
            <b>
              {current
                ? months[Number(current.slice(5, 7)) - 1].slice(0, 3) +
                  " " +
                  current.slice(0, 4)
                : caption}
            </b>
            <i />
          </span>
          <span className="sk-date-face" key={current} aria-hidden="true">
            <span className="sk-date-number">
              {current ? current.slice(-2) : "–"}
            </span>
            <small>
              {current ? days[new Date(current).getUTCDay()] : "Choose date"}
            </small>
          </span>
        </button>
        {paging(true)}
        {name && (
          <input type="hidden" disabled={locked} name={name} value={current} />
        )}
      </div>
      <dialog
        id={id}
        data-sk-date-dialog=""
        data-finish={finish}
        aria-label={caption}
        ref={dialog}
        onCancel={() => setCursor("")}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            setCursor("");
          }
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientY < r.top ||
            e.clientY > r.bottom ||
            e.clientX > r.right
          )
            setCursor("");
        }}
      >
        {open && (
          <>
            <header>
              {paging(false, true)}
              <select
                aria-label="Month"
                value={monthIndex}
                onChange={(e) =>
                  browse(
                    moveCalendarDate(
                      viewed,
                      0,
                      Number(e.target.value) - monthIndex,
                    ),
                    false,
                  )
                }
              >
                {months.map((month, i) => {
                  const ym =
                    viewed.slice(0, 5) + String(i + 1).padStart(2, "0");
                  return (
                    <option
                      key={month}
                      value={i}
                      disabled={ym < first.slice(0, 7) || ym > last.slice(0, 7)}
                    >
                      {month.slice(0, 3)}
                    </option>
                  );
                })}
              </select>
              <select
                aria-label="Year"
                value={year}
                onChange={(e) =>
                  browse(
                    moveCalendarDate(
                      viewed,
                      0,
                      (Number(e.target.value) - year) * 12,
                    ),
                    false,
                  )
                }
              >
                {Array.from({ length: 201 }, (_, i) => year - 100 + i)
                  .filter(
                    (y) =>
                      y >= Number(first.slice(0, 4)) &&
                      y <= Number(last.slice(0, 4)),
                  )
                  .map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
              </select>
              {paging(true, true)}
            </header>
            <div
              role="grid"
              key={calendarMonth}
              aria-label={months[monthIndex] + " " + viewed.slice(0, 4)}
            >
              <div role="row">
                {days.map((_, i) => {
                  const day = days[(i + offset) % 7];
                  return (
                    <span key={day} role="columnheader" aria-label={day}>
                      {day.slice(0, 2)}
                    </span>
                  );
                })}
              </div>
              {Array.from(
                { length: Math.ceil((lead + length) / 7) },
                (_, week) => (
                  <div role="row" key={week}>
                    {Array.from({ length: 7 }, (_, col) => {
                      const d = week * 7 + col - lead + 1;
                      if (d < 1 || d > length)
                        return <span key={col} role="gridcell" />;
                      const iso =
                        calendarMonth + "-" + String(d).padStart(2, "0");
                      return (
                        <span
                          role="gridcell"
                          aria-selected={iso === current}
                          key={col}
                        >
                          <button
                            type="button"
                            ref={iso === viewed ? activeDay : null}
                            tabIndex={iso === viewed ? 0 : -1}
                            disabled={iso < first || iso > last}
                            aria-current={iso === today ? "date" : undefined}
                            aria-label={displayDate(iso)}
                            onClick={() => choose(iso)}
                            onKeyDown={keyDay}
                          >
                            {d}
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ),
              )}
            </div>
            <footer>
              <button type="button" onClick={() => choose("")}>
                Clear
              </button>
              <button
                type="button"
                disabled={today < first || today > last}
                onClick={() => choose(today)}
              >
                Today
              </button>
              <button type="button" onClick={() => setCursor("")}>
                Cancel
              </button>
            </footer>
          </>
        )}
      </dialog>
    </>
  );
}
