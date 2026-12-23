"use client";
import * as React from "react";
import { createPortal, flushSync } from "react-dom";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type LensSearchProps = {
  label?: string;
  placeholder?: string;
  suggestions?: string | readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (query: string) => void;
  onSearch?: (query: string) => void;
  finish?: "graphite" | "silver";
  disabled?: boolean;
  name?: string;
};

export default function LensSearch({
  label = "Search",
  placeholder = "Search components",
  suggestions = "Range Slider, Reel Select, Latch Checkbox, Solar Orrery, Instant Camera",
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  finish = "graphite",
  disabled = false,
  name,
}: LensSearchProps) {
  const field = React.useRef<HTMLInputElement>(null);
  const shell = React.useRef<HTMLDivElement>(null);
  const popup = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const [local, setLocal] = React.useState(defaultValue);
  const [expanded, setExpanded] = React.useState(false);
  const [cursor, setCursor] = React.useState(-1);
  const choices = React.useMemo(() => choiceLabels(suggestions), [suggestions]);
  const query = value ?? local;
  const filter = query.trim().toLowerCase();
  const matches = choices.filter((item) => item.toLowerCase().includes(filter));
  const open = expanded && !disabled && choices.length > 0;
  const active = open && cursor < matches.length ? cursor : -1;
  const caption = label.trim() || "Search";

  function close() {
    setExpanded(false);
    setCursor(-1);
  }
  function change(text: string) {
    if (value === undefined) setLocal(text);
    onValueChange?.(text);
    setCursor(-1);
  }
  function submit(next = query, picked = false) {
    const el = field.current;
    if (!el || disabled || el.matches(":disabled")) return;
    const form = el.form;
    // A form submit handler must see the selected suggestion in FormData
    // even when the parent controls the input.
    if (next !== query) {
      if (form && !onSearch) flushSync(() => change(next));
      else change(next);
    }
    close();
    if (onSearch) onSearch(next);
    else if (form) form.requestSubmit();
    else if (!picked) {
      el.focus({ preventScroll: true });
      setExpanded(true);
    }
  }

  React.useEffect(() => {
    const form = field.current?.form;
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
    if (disabled) close();
  }, [disabled]);

  React.useEffect(() => {
    if (!open) return;
    const box = shell.current!;
    const list = popup.current!;
    const doc = box.ownerDocument;
    const win = doc.defaultView!;
    const viewport = win.visualViewport;
    function place() {
      const r = box.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const left = viewport?.offsetLeft ?? 0;
      const height = viewport?.height ?? doc.documentElement.clientHeight;
      const width = viewport?.width ?? doc.documentElement.clientWidth;
      if (
        r.bottom < top ||
        r.top > top + height ||
        r.right < left ||
        r.left > left + width
      ) {
        close();
        return;
      }
      const w = Math.min(width - 12, r.width);
      const above = r.top - top - 13;
      const below = top + height - r.bottom - 15;
      const up = below < Math.min(230, list.scrollHeight + 2) && above > below;
      // Leave the field visible when a small preview or keyboard limits space.
      const available = Math.max(54, up ? above : below);
      const h = Math.min(available, list.scrollHeight + 2, 230);
      list.style.width = w + "px";
      list.style.left =
        Math.max(left + 6, Math.min(r.left, left + width - w - 6)) + "px";
      list.style.maxHeight = h + "px";
      list.style.top =
        Math.max(
          top + 4,
          Math.min(up ? r.top - h - 8 : r.bottom + 10, top + height - h - 4),
        ) + "px";
      list.style.transformOrigin = up ? "bottom" : "top";
      list.style.visibility = "visible";
    }
    function outside(e: Event) {
      const node = e.target as Node;
      if (!list.contains(node) && !box.contains(node)) close();
    }
    place();
    const resize = new ResizeObserver(place);
    resize.observe(box);
    doc.addEventListener("pointerdown", outside, true);
    doc.addEventListener("focusin", outside);
    doc.addEventListener("scroll", place, true);
    win.addEventListener("blur", close);
    win.addEventListener("resize", place);
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    return () => {
      resize.disconnect();
      doc.removeEventListener("pointerdown", outside, true);
      doc.removeEventListener("focusin", outside);
      doc.removeEventListener("scroll", place, true);
      win.removeEventListener("blur", close);
      win.removeEventListener("resize", place);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
    };
  }, [open, matches.length]);

  React.useEffect(() => {
    const list = popup.current;
    if (!list) return;
    if (active === -1) {
      list.scrollTop = 0;
      return;
    }
    const row = list.children[active] as HTMLElement;
    const start = row.offsetTop - 4;
    const end = row.offsetTop + row.offsetHeight + 4;
    if (start < list.scrollTop) list.scrollTop = start;
    else if (end > list.scrollTop + list.clientHeight)
      list.scrollTop = end - list.clientHeight;
  }, [active, query, open]);

  function keyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "Tab") close();
    if (event.key === "Escape" && (open || query)) {
      event.stopPropagation();
      event.preventDefault();
      if (open) close();
      else change("");
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) submit(matches[active] ?? query, active !== -1);
    }
    if (
      matches.length &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault();
      setExpanded(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setCursor(
        active === -1
          ? step > 0
            ? 0
            : matches.length - 1
          : (active + step + matches.length) % matches.length,
      );
    }
  }

  return (
    <>
      <style>{`
      [data-sk-lens],[data-sk-lens-results] {
        box-sizing:border-box;border:1px solid #191b1d;
        background:linear-gradient(135deg,#fff1,transparent 45%),linear-gradient(#46484b,#27292b);
        box-shadow:inset 0 1px 1px #fff8,inset 0 -1px 1px #0006,0 2px #202125,0 4px #101113,0 7px 6px -1px #14151a55,0 18px 24px -10px #171a1d70;
        color:#f6f7f5;font:500 16px/1.2 system-ui,sans-serif;letter-spacing:-.03em;
        -webkit-tap-highlight-color:transparent;
      }
      [data-sk-lens=silver],[data-sk-lens-results=silver]{
        border-color:#a5a6a6;color:#191a1c;background:linear-gradient(166deg,#fafaf9 2%,#d0d2d3 95%);
        box-shadow:inset 0 1px 1px white,inset 0 -1px 1px #0002,0 2px #bcbdbe,0 4px #909294,0 7px 6px -1px #14151a4d,0 18px 24px -10px #171a1d60
      }
      [data-sk-lens] {
        position:relative;width:332px;max-width:100%;min-width:0;
        padding:8px;gap:7px;display:flex;align-items:center;border-radius:22px;
        container-type:inline-size;isolation:isolate
      }
      [data-sk-lens]:has(input:disabled){opacity:.55}
      [data-sk-lens] button {
        appearance:none;box-sizing:border-box;display:grid;place-items:center;flex:none;padding:0;
        cursor:pointer;border:0;border-radius:14px;background:none;margin:0;touch-action:manipulation;
      }
      [data-sk-lens] button:disabled{cursor:not-allowed}
      [data-sk-lens] button:focus-visible{outline:2px solid #ff802a;outline-offset:3px}
      [data-sk-lens] .sk-lens-well {
        position:relative;min-width:0;flex:1;display:flex;align-items:center;gap:10px;
        height:52px;padding:0 10px;background:linear-gradient(#0b0c0f,#1c1e21);cursor:text;
        border-radius:14px;box-shadow:inset 0 3px 5px #000,inset 0 0 0 1px #050609,0 -1px #0008,0 1px #fff5;
        transition:box-shadow .2s
      }
      [data-sk-lens] .sk-lens-well:focus-within {
        box-shadow:inset 0 3px 5px #000,inset 0 0 0 1px #ffa054,0 0 0 1px #b7561b,0 0 9px #fd722736
      }
      [data-sk-lens] .sk-lens-optic {
        flex:none;width:30px;height:30px;position:relative;display:grid;place-items:center;
        border-radius:50%;background:conic-gradient(#9d9f9f,#343539 11%,#bdbfc0,#343639 45%,#969899,#444549 62%,#babdc2,#292c2d 92%,#9d9f9f);
        box-shadow:0 1px 2px #000,0 0 0 1px #07080a,inset 0 1px 1px #fff7
      }
      [data-sk-lens] .sk-lens-optic::before{
        content:"";position:absolute;inset:2px;border-radius:50%;
        background:repeating-conic-gradient(from 10deg,#263445 0deg,#6a747e 40deg,#061523 45deg);
        box-shadow:inset 0 0 0 2px #101116,inset 0 0 4px 3px #0009;
        transition:transform .45s cubic-bezier(.2,1.25,.36,1)
      }
      [data-sk-lens] .sk-lens-optic i {
        position:absolute;inset:9px;border-radius:50%;background:#040812;box-shadow:inset 0 0 4px #000,0 0 2px #000;
        transition:transform .4s cubic-bezier(.22,1.5,.4,1)
      }
      [data-sk-lens] .sk-lens-optic::after {
        content:"";position:absolute;inset:3px;border-radius:50%;
        background:radial-gradient(circle at var(--lx,33%) var(--ly,26%),white 0 4%,#7ee8ffbd 6%,transparent 18%),
          radial-gradient(ellipse at 67% 79%,#65dceaa6,transparent 24%),linear-gradient(145deg,#91a5ffb0 16%,#9482fa29 36%,transparent 38% 57%,#3374b543);
        box-shadow:inset 0 0 0 1px #acbeff54,inset 0 -1px 4px #588eff89
      }
      [data-sk-lens]:focus-within .sk-lens-optic::before {transform:rotate(58deg)}
      [data-sk-lens]:focus-within .sk-lens-optic i {transform:scale(1.6)}
      [data-sk-lens] input[type=search] {
        appearance:none;-webkit-appearance:none;flex:1;min-width:0;width:0;height:100%;
        margin:0;outline:none;border:0;box-shadow:none;background:none;padding:0;
        color:white;caret-color:#ff843c;font:inherit;letter-spacing:inherit;text-overflow:ellipsis;
      }
      [data-sk-lens] input::-webkit-search-cancel-button{display:none}
      [data-sk-lens] input::placeholder{color:#c2c4c6;opacity:1;text-overflow:ellipsis}
      [data-sk-lens] .sk-lens-clear {
        width:44px;height:44px;margin:0 -7px 0 -8px;color:#c1c4c7;
      }
      [data-sk-lens] .sk-lens-clear:is(:active,:hover){color:white}
      [data-sk-lens] .sk-lens-go {
        position:relative;width:52px;height:52px;color:#361805;perspective:220px;
        background:#121315;box-shadow:inset 0 1px 3px #000,0 1px #ffffff52
      }
      [data-sk-lens] .sk-lens-go span{
        display:grid;place-items:center;position:absolute;inset:3px;border-radius:11px;
        background:linear-gradient(160deg,#ff983f,#ff701d 66%,#ef5305);transform:translateY(-3px);
        box-shadow:inset 0 2px 1px #ffdfa0,inset 1px 0 1px #fff4,inset 0 -1px #bd45069e,0 4px #a33405,0 5px 3px #0007;
        transition:transform .22s cubic-bezier(.21,1.6,.37,1),box-shadow .15s;
      }
      [data-sk-lens] .sk-lens-go svg{filter:drop-shadow(0 1px #fff5)}
      [data-sk-lens] .sk-lens-go:enabled:hover span{filter:brightness(1.08)}
      [data-sk-lens] .sk-lens-go:enabled:is(:active,[data-held]) span{
        transform:translateY(1px) rotateX(-6deg);box-shadow:inset 0 1px 2px #fff6,0 1px #993403;transition-duration:55ms
      }
      [data-sk-lens-results] {
        position:fixed;visibility:hidden;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;z-index:2147483645;
        padding:4px;scrollbar-width:thin;border-radius:15px;font-size:14px;animation:sk-lens-in .14s ease-out
      }
      @keyframes sk-lens-in{from{opacity:.3;transform:perspective(350px) rotateX(-12deg)}}
      [data-sk-lens-results] [role=option] {
        box-sizing:border-box;display:flex;gap:10px;align-items:center;min-height:44px;
        padding:0 12px;border-radius:10px;cursor:pointer
      }
      [data-sk-lens-results] [role=option][aria-selected=true] {
        color:white;background:#17181a;box-shadow:inset 0 2px 3px #0009,0 1px 1px #fff3
      }
      [data-sk-lens-results] [role=option][aria-disabled=true] {opacity:.72;cursor:default}
      [data-sk-lens-results] [role=option] span{overflow:hidden;white-space:nowrap;flex:1;text-overflow:ellipsis}
      [data-sk-lens-results] [role=option] svg{flex:none;opacity:.66}
      @container (max-width:272px){
        [data-sk-lens] .sk-lens-well{padding-inline:8px;gap:6px}
        [data-sk-lens] .sk-lens-go{width:45px}
        [data-sk-lens] .sk-lens-optic{width:26px;height:26px}
      }
      @container (max-width:245px){
        [data-sk-lens] .sk-lens-well:has(.sk-lens-clear) .sk-lens-optic {display:none}
        [data-sk-lens] .sk-lens-well:has(input[placeholder="Search components"]:placeholder-shown)::after {
          content:"Search";position:absolute;left:40px;color:#c2c4c6;pointer-events:none
        }
        [data-sk-lens] input[placeholder="Search components"]::placeholder{color:transparent}
      }
      @media(prefers-reduced-motion:reduce) {
        [data-sk-lens] .sk-lens-optic::before,[data-sk-lens] .sk-lens-optic i,
        [data-sk-lens] .sk-lens-well,[data-sk-lens] .sk-lens-go span{transition:none}
        [data-sk-lens-results]{animation:none}
      }
      `}</style>
      <div
        ref={shell}
        data-sk-lens={finish}
        onPointerMove={(event) => {
          if (disabled) return;
          const r = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty(
            "--lx",
            23 + ((event.clientX - r.left) / r.width) * 47 + "%",
          );
          event.currentTarget.style.setProperty(
            "--ly",
            19 + ((event.clientY - r.top) / r.height) * 37 + "%",
          );
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--lx");
          event.currentTarget.style.removeProperty("--ly");
        }}
      >
        <div
          className="sk-lens-well"
          onClick={(event) => {
            if (!(event.target as Element).closest("button"))
              field.current?.focus();
          }}
        >
          <span className="sk-lens-optic" aria-hidden="true">
            <i />
          </span>
          <input
            ref={field}
            name={name}
            type="search"
            disabled={disabled}
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="search"
            aria-label={caption}
            role={choices.length ? "combobox" : undefined}
            aria-autocomplete={choices.length ? "list" : undefined}
            aria-expanded={choices.length ? open : undefined}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={
              active >= 0 ? listId + "-" + active : undefined
            }
            onKeyDown={keyDown}
            onFocus={() => setExpanded(true)}
            onClick={() => setExpanded(true)}
            onChange={(event) => {
              change(event.currentTarget.value);
              setExpanded(true);
            }}
          />
          {query && (
            <button
              type="button"
              className="sk-lens-clear"
              aria-label="Clear search"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                change("");
                field.current?.focus({ preventScroll: true });
                setExpanded(true);
              }}
            >
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M5 5l10 10M5 15L15 5" />
              </svg>
            </button>
          )}
        </div>
        <button
          type="button"
          className="sk-lens-go"
          aria-label="Submit search"
          disabled={disabled}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0)
              e.currentTarget.dataset.held = "true";
          }}
          onPointerUp={(e) => delete e.currentTarget.dataset.held}
          onPointerLeave={(e) => delete e.currentTarget.dataset.held}
          onPointerCancel={(e) => delete e.currentTarget.dataset.held}
          onClick={() => submit()}
        >
          <span>
            <svg
              viewBox="0 0 24 24"
              width="25"
              height="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="6.6" />
              <path d="M15 15l6 6" />
            </svg>
          </span>
        </button>
      </div>
      {open &&
        createPortal(
          <div
            ref={popup}
            id={listId}
            role="listbox"
            aria-label={caption + " suggestions"}
            data-sk-lens-results={finish}
            onMouseDown={(event) => event.preventDefault()}
          >
            {!matches.length && (
              <div role="option" aria-disabled="true">
                No results
              </div>
            )}
            {matches.map((item, index) => (
              <div
                key={item}
                id={listId + "-" + index}
                role="option"
                aria-selected={active === index}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse") setCursor(index);
                }}
                onClick={() => submit(item, true)}
              >
                <span>{item}</span>
                <svg
                  viewBox="0 0 20 20"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M15 15 5 5m0 8V5h8" />
                </svg>
              </div>
            ))}
          </div>,
          // A modal makes portals outside it inert, including touch targets.
          shell.current!.closest("dialog[open], [popover]") ??
            shell.current!.ownerDocument.body,
        )}
    </>
  );
}
