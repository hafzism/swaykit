"use client";
import * as React from "react";
import { createPortal } from "react-dom";

export type LabelTooltipProps = {
  text?: string;
  /** A single focusable trigger that accepts aria-describedby. Omit for the three-key demo. */
  children?: React.ReactElement;
  placement?: "top" | "bottom";
  finish?: "ivory" | "graphite" | "yellow";
  /** Hover delay in milliseconds. Keyboard focus and touch are immediate. */
  delay?: number;
  leftText?: string;
  rightText?: string;
};

function KeySymbol({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      width="29"
      height="29"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d={
          [
            "M13 8.5l3-3a4.6 4.6 0 0 1 6.5 6.5l-3 3M15 19.5l-3 3a4.6 4.6 0 0 1-6.5-6.5l3-3M10 18l8-8",
            "M7 6.5A2.5 2.5 0 0 1 9.5 4h9A2.5 2.5 0 0 1 21 6.5V24l-7-5-7 5Z",
            "M14 17V4m-5 5 5-5 5 5M9 13H7a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-5a3 3 0 0 0-3-3h-2",
          ][index]
        }
      />
    </svg>
  );
}

type Trigger = { key: number; node: HTMLElement };

export default function LabelTooltip({
  children,
  text = "Save for later",
  leftText = "Copy link",
  rightText = "Share",
  delay = 200,
  placement = "top",
  finish = "ivory",
}: LabelTooltipProps) {
  const id = React.useId();
  const [active, setActive] = React.useState<Trigger | null>(null);
  const [sample, setSample] = React.useState(true);
  const label = React.useRef<HTMLSpanElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const demo = !children;
  const messages = [leftText, text, rightText];
  const message = active ? messages[active.key] : "";

  function hide() {
    clearTimeout(timer.current);
    setActive(null);
  }
  function reveal(key: number, node: HTMLElement, wait = 0) {
    clearTimeout(timer.current);
    const show = () => {
      setSample(false);
      setActive({ key, node });
    };
    if (wait > 0) timer.current = setTimeout(show, wait);
    else show();
  }
  function leave() {
    clearTimeout(timer.current);
    if (
      !active ||
      active.node.matches(":focus-visible") ||
      active.node.querySelector(":focus-visible")
    )
      return;
    // Give the pointer time to cross from the trigger to the tape.
    timer.current = setTimeout(hide, 160);
  }

  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (!active || !message || !label.current) return;
    const tape = label.current;
    const { node } = active;
    const doc = node.ownerDocument,
      win = doc.defaultView!;
    const viewport = win.visualViewport;
    function position() {
      const box = node.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0,
        left = viewport?.offsetLeft ?? 0;
      const width = viewport?.width ?? doc.documentElement.clientWidth;
      const height = viewport?.height ?? doc.documentElement.clientHeight;
      if (
        box.top > top + height ||
        box.bottom < top ||
        box.right < left ||
        box.left > left + width
      ) {
        hide();
        return;
      }
      const gap = demo ? 30 : 12;
      const above = box.top - top - gap,
        below = top + height - box.bottom - gap;
      tape.style.maxWidth = Math.min(width - 14, 264) + "px";
      const w = tape.offsetWidth,
        h = tape.offsetHeight;
      const down =
        placement === "bottom"
          ? below >= h + 6 || below >= above
          : above < h + 6 && below > above;
      const center = box.left + box.width / 2;
      const x = Math.max(
        left + 7,
        Math.min(center - w / 2, left + width - w - 7),
      );
      const y = down ? box.bottom + gap : box.top - h - gap;
      tape.dataset.side = down ? "bottom" : "top";
      tape.style.left = x + "px";
      tape.style.top =
        Math.max(top + 10, Math.min(y, top + height - h - 10)) + "px";
      tape.style.setProperty(
        "--pivot",
        Math.max(11, Math.min(w - 11, center - x)) + "px",
      );
      tape.style.visibility = "visible";
    }
    function outside(e: Event) {
      if (!node.contains(e.target as Node) && !tape.contains(e.target as Node))
        hide();
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      hide();
    }
    position();
    const resize = new ResizeObserver(position);
    resize.observe(tape);
    resize.observe(node);
    doc.addEventListener("keydown", escape);
    doc.addEventListener("pointerdown", outside, true);
    doc.addEventListener("focusin", outside);
    win.addEventListener("blur", hide);
    win.addEventListener("scroll", position, true);
    win.addEventListener("resize", position);
    viewport?.addEventListener("resize", position);
    viewport?.addEventListener("scroll", position);
    return () => {
      resize.disconnect();
      doc.removeEventListener("keydown", escape);
      doc.removeEventListener("pointerdown", outside, true);
      doc.removeEventListener("focusin", outside);
      win.removeEventListener("blur", hide);
      win.removeEventListener("scroll", position, true);
      win.removeEventListener("resize", position);
      viewport?.removeEventListener("resize", position);
      viewport?.removeEventListener("scroll", position);
    };
  }, [active, placement, message, demo]);

  function events(key: number): React.HTMLAttributes<HTMLElement> {
    return {
      onPointerEnter: (e) => {
        if (e.pointerType === "mouse")
          reveal(key, e.currentTarget, active ? 0 : delay);
      },
      onPointerLeave: (e) => {
        if (demo) delete e.currentTarget.dataset.pressed;
        if (e.pointerType === "mouse") leave();
      },
      onPointerDown: (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        if (demo) e.currentTarget.dataset.pressed = "";
        if (e.pointerType !== "mouse" && active?.key === key) hide();
        else reveal(key, e.currentTarget);
      },
      onPointerUp: (e) => {
        if (demo) delete e.currentTarget.dataset.pressed;
      },
      onPointerCancel: (e) => {
        if (demo) delete e.currentTarget.dataset.pressed;
        hide();
      },
      onFocus: (e) => {
        if (e.target.matches(":focus-visible")) reveal(key, e.currentTarget);
      },
      onBlur: (e) => {
        // On touch, the previous key can blur after the next one opens.
        const node = e.currentTarget;
        setActive((current) => (current?.node === node ? null : current));
      },
      onClick: (e) => {
        if (!e.detail) reveal(key, e.currentTarget);
      },
    };
  }

  const describe = (key: number) =>
    messages[key] ? id + "-" + key : undefined;
  const child = children as
    React.ReactElement<{ "aria-describedby"?: string }> | undefined;
  return (
    <>
      <style>{`
      [data-sk-label] {display:inline-flex;vertical-align:middle;max-width:100%;min-width:0;position:relative}
      [data-sk-label][data-demo] {
        --surface:#ece9df;--edge:#aaa89d;--key:#fcfaf0;--wall:#b6b3a9;--ink:#25262a;
        box-sizing:border-box;isolation:isolate;direction:ltr;width:262px;padding-top:44px;
        user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
      }
      [data-sk-label][data-demo=bottom] {padding:0 0 52px}
      [data-sk-label=graphite][data-demo] {--surface:#373a3c;--edge:#151619;--key:#48494e;--wall:#1c1c1e;--ink:#fbf9ee}
      [data-sk-label=yellow][data-demo] {--surface:#ffbe24;--edge:#a8670d;--key:#343538;--wall:#1f1e1a;--ink:#fff8df}
      [data-sk-label] .sk-label-body {
        display:flex;width:100%;position:relative;box-sizing:border-box;padding:17px 13px 12px;border-radius:22px;
        background:linear-gradient(148deg,#fff4,transparent 48%,#241e150e),var(--surface);
        border:1px solid var(--edge);
        box-shadow:inset 0 2px 1px #fff9,inset 0 -2px 3px #3529181a,0 2px var(--edge),0 5px var(--edge),
          0 7px 1px #18171270,0 10px 6px #211e174d,0 22px 23px -10px #1a160d6b
      }
      [data-sk-label] .sk-label-body::before {
        position:absolute;content:"";left:23%;right:23%;top:6px;height:4px;border-radius:5px;
        background:linear-gradient(90deg,#171718,#474647 20%,#252423 80%,#131314);
        box-shadow:inset 0 2px 2px #090909,0 1px 1px #fff8,0 -1px 1px #231e1c47
      }
      [data-sk-label] .sk-label-keys {
        display:flex;width:100%;gap:6px;padding:4px;box-sizing:border-box;border-radius:13px;background:#201f1e;
        box-shadow:0 1px #fff8,inset 0 3px 2px #000,0 -1px 2px #27242099
      }
      [data-sk-label] .sk-label-key {
        min-width:0;position:relative;flex:1;aspect-ratio:1.08;min-height:48px;appearance:none;cursor:pointer;
        border:0;outline:none;box-shadow:none;padding:0;margin:0;border-radius:10px;background:none;
        touch-action:manipulation;perspective:190px;-webkit-touch-callout:none;
      }
      [data-sk-label] .sk-label-key:nth-child(2){--key:#ff7527;--wall:#ad3c03;--ink:#411e0b}
      [data-sk-label=yellow] .sk-label-key:nth-child(2){--key:#fffaee;--wall:#b4afa0;--ink:#28221e}
      [data-sk-label] .sk-label-cap {
        position:absolute;inset:0 0 5px;display:grid;place-items:center;color:var(--ink);border-radius:10px;
        transform:translateY(-2px);background:linear-gradient(151deg,#fff3,#fff0 52%,#1e17051a),var(--key);
        box-shadow:inset 0 2px 1px #fff7,inset 1px 0 1px #fff3,inset 0 -1px 1px #3d30154d,
          0 2px var(--wall),0 6px var(--wall),0 7px 2px #090909,0 8px 6px #0007;
        transition:transform .22s cubic-bezier(.25,1.8,.5,1),box-shadow .15s,filter .15s;
      }
      [data-sk-label] .sk-label-cap::before {
        position:absolute;content:"";inset:5px 6px;border-radius:7px;
        background:linear-gradient(160deg,#2417010e,transparent 48%,#fff2);box-shadow:inset 0 1px 2px #14090015,0 1px #fff3;
      }
      [data-sk-label] .sk-label-cap svg {max-width:64%;filter:drop-shadow(0 1px 0 #fff3)}
      [data-sk-label] .sk-label-key[data-on] .sk-label-cap {filter:brightness(1.05);transform:translateY(0) rotateX(-3deg)}
      [data-sk-label] .sk-label-key:focus-visible {outline:2px solid #3085ff;outline-offset:2px;z-index:1}
      [data-sk-label] .sk-label-key:is(:active,[data-pressed]) .sk-label-cap {
        transform:translateY(4px) rotateX(-5deg);
        box-shadow:inset 0 2px 1px #fff5,inset 0 -1px 1px #0002,0 1px var(--wall),0 2px 3px #0008;
        transition-duration:.04s
      }
      [data-sk-ribbon] {
        --pivot:50%;--turn:-2deg;--motion:12px;--start:#333438;--end:#111114;
        width:max-content;box-sizing:border-box;position:fixed;visibility:hidden;z-index:2147483645;
        color:#fff;display:block;text-align:center;font:750 13px/1.35 ui-monospace,"Courier New",monospace;
        letter-spacing:.055em;text-transform:uppercase;overflow-wrap:anywhere;
        transform-origin:var(--pivot) bottom;transform:rotate(var(--turn));
        filter:drop-shadow(0 2px 1px #211c1666) drop-shadow(0 6px 5px #1e191522);
        animation:sk-label-print .26s cubic-bezier(.2,1.32,.4,1);
      }
      [data-sk-ribbon=graphite] {--start:#363e49;--end:#131b2b}
      [data-sk-ribbon=yellow] {--start:#4a3523;--end:#291a0e;color:#fff7c8}
      [data-sk-ribbon]::after {
        content:"";position:absolute;left:var(--pivot);bottom:-6px;transform:translateX(-50%);
        border:7px solid transparent;border-bottom:0;border-top-color:var(--end)
      }
      [data-sk-ribbon][data-side=bottom]{--motion:-12px;--turn:2deg;transform-origin:var(--pivot) top}
      [data-sk-ribbon][data-side=bottom]::after {top:-6px;bottom:auto;border-top:0;border-bottom:7px solid var(--start)}
      [data-sk-ribbon] .sk-label-print {
        display:block;padding:9px 20px 8px;position:relative;background:
          repeating-linear-gradient(0deg,#fff0 0 1px,#fff1 1px 2px),linear-gradient(145deg,var(--start),var(--end) 80%,var(--start));
        border-radius:3px;box-shadow:inset 0 1px #fff4,inset 0 -2px #111;white-space:normal;
        text-shadow:0 1px #58595b,0 2px 1px #090909,0 -1px 1px #000;
      }
      [data-sk-ribbon] .sk-label-print::before, [data-sk-ribbon] .sk-label-print::after {
        content:"";position:absolute;left:5px;top:4px;bottom:4px;width:8px;
        background:repeating-linear-gradient(90deg,#0006 0 1px,#fff3 1px 2px,transparent 2px 3px)
      }
      [data-sk-ribbon] .sk-label-print::after {left:auto;right:5px}
      [data-sk-label] [data-sk-ribbon] {position:absolute;visibility:visible;left:50%;bottom:calc(100% - 34px);translate:-50%;animation:none;max-width:100%;pointer-events:none}
      [data-sk-label] [data-sk-ribbon][data-side=bottom] {bottom:auto;top:calc(100% - 32px)}
      [data-sk-label] [data-sk-ribbon] .sk-label-print {white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
      @keyframes sk-label-print {
        from {opacity:0;transform:perspective(190px) translateY(var(--motion)) rotateX(-55deg) scaleY(.42)}
        to {opacity:1;transform:perspective(190px) rotate(var(--turn))}
      }
      @media(prefers-reduced-motion:reduce) {
        [data-sk-ribbon]{animation:none}
        [data-sk-label] .sk-label-cap {transition:none}
      }
      `}</style>
      {child ? (
        <span data-sk-label={finish} {...events(1)}>
          {React.cloneElement(child, {
            "aria-describedby":
              [child.props["aria-describedby"], describe(1)]
                .filter(Boolean)
                .join(" ") || undefined,
          })}
        </span>
      ) : (
        <span data-sk-label={finish} data-demo={placement}>
          {sample && text && (
            <span
              aria-hidden="true"
              data-sk-ribbon={finish}
              data-side={placement}
            >
              <span className="sk-label-print">{text}</span>
            </span>
          )}
          <span className="sk-label-body">
            <span className="sk-label-keys">
              {messages.map((_, key) => (
                <button
                  className="sk-label-key"
                  key={key}
                  type="button"
                  aria-label={["Link", "Bookmark", "Share"][key]}
                  aria-describedby={describe(key)}
                  data-on={active?.key === key || undefined}
                  {...events(key)}
                >
                  <span className="sk-label-cap">
                    <KeySymbol index={key} />
                  </span>
                </button>
              ))}
            </span>
          </span>
        </span>
      )}
      {messages.map(
        (tip, key) =>
          (demo || key === 1) &&
          tip &&
          active?.key !== key && (
            <span hidden id={describe(key)} key={key}>
              {tip}
            </span>
          ),
      )}
      {active &&
        message &&
        createPortal(
          <span
            data-sk-ribbon={finish}
            role="tooltip"
            ref={label}
            id={describe(active.key)}
            key={active.key}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") leave();
            }}
          >
            <span className="sk-label-print">{message}</span>
          </span>,
          active.node.closest("dialog[open], [popover]") ??
            active.node.ownerDocument.body,
        )}
    </>
  );
}
