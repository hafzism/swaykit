"use client";
import * as React from "react";
import { createPortal } from "react-dom";

export type PagerToastProps = {
  label?: string;
  message?: string;
  finish?: "mango" | "ink" | "mint";
  placement?: "top" | "bottom";
  /** Display time in milliseconds, or zero to keep it on screen. */
  duration?: number;
  /** Hide the built-in send key when using your own event source. */
  showTrigger?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  onAction?: () => void;
};

function Display({ text, ringing }: { text: string; ringing: boolean }) {
  return (
    <span className="sk-page-display" aria-hidden={ringing || undefined}>
      {!ringing && (
        <span aria-hidden="true" className="sk-page-status">
          <svg width="15" height="10" viewBox="0 0 15 10" fill="currentColor">
            <path d="M0 8h3v2H0zm4-2h3v4H4zm4-3h3v7H8zm4-3h3v10h-3z" />
          </svg>
          <i />
          <svg width="20" height="10" viewBox="0 0 20 10" fill="currentColor">
            <path fillRule="evenodd" d="M0 0h18v3h2v4h-2v3H0zM2 2v6h14V2z" />
            <path d="M3 3h3v4H3zm4 0h3v4H7zm4 0h3v4h-3z" />
          </svg>
        </span>
      )}
      <span className="sk-page-line">
        <svg
          aria-hidden="true"
          data-ring={ringing}
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
        >
          <path d="M10 2h4v2h3v2h2v8h2v4H3v-4h2V6h2V4h3zM10 20h4v2h-4zM1 4h2v6H1zm20 0h2v6h-2z" />
        </svg>
        <span>{text}</span>
      </span>
    </span>
  );
}

export default function PagerToast({
  label = "Send ping",
  message = "Message sent",
  finish = "mango",
  placement = "bottom",
  duration = 5000,
  showTrigger = true,
  open,
  defaultOpen = false,
  onOpenChange,
  actionLabel = "Undo",
  onAction,
}: PagerToastProps) {
  const [local, setLocal] = React.useState(defaultOpen);
  const active = open ?? local;
  const [host, setHost] = React.useState<Element | null>(null);
  const [ping, setPing] = React.useState(0);
  const [hover, setHover] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const [holding, setHolding] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const paused = hover || focus || holding || hidden;
  const anchor = React.useRef<HTMLSpanElement>(null);
  const sender = React.useRef<HTMLButtonElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    id: number;
    x: number;
    y: number;
    width: number;
  } | null>(null);
  const time = duration > 0 ? Math.max(1000, Math.min(60000, duration)) : 0;
  const notice = message.trim() || "Message sent";
  const remaining = React.useRef(time);
  const callback = React.useRef(onOpenChange);
  React.useEffect(() => {
    callback.current = onOpenChange;
  }, [onOpenChange]);

  const change = React.useCallback(
    (next: boolean) => {
      if (
        !next &&
        card.current?.parentElement?.contains(document.activeElement)
      )
        sender.current?.focus({ preventScroll: true });
      if (open === undefined) setLocal(next);
      if (next !== active) callback.current?.(next);
    },
    [active, open],
  );

  React.useEffect(() => {
    if (!active) return;
    const node = anchor.current!;
    setHost(node.closest("dialog, [popover]") ?? node.ownerDocument.body);
  }, [active]);
  React.useEffect(() => {
    if (!active) {
      setHover(false);
      setFocus(false);
      setHolding(false);
      drag.current = null;
      return;
    }
    function visibility() {
      setHidden(document.hidden);
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const modal = document.querySelector("dialog[open]");
      if (modal && !modal.contains(card.current)) return;
      e.preventDefault();
      e.stopPropagation();
      change(false);
    }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("keydown", escape);
    };
  }, [active, change]);

  // Preserve the unspent display time across holds, hover and keyboard focus.
  React.useEffect(() => {
    remaining.current = time;
  }, [active, notice, time, ping]);
  React.useEffect(() => {
    if (!active || !host || !time || paused) return;
    const start = performance.now();
    const timer = setTimeout(() => change(false), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(
        0,
        remaining.current - (performance.now() - start),
      );
    };
  }, [active, host, notice, ping, paused, time, change]);

  function release(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setHolding(false);
    const sheet = e.currentTarget;
    const dx = e.clientX - d.x;
    sheet.style.removeProperty("--swipe");
    sheet.style.removeProperty("--roll");
    sheet.style.removeProperty("opacity");
    if (
      e.type === "pointerup" &&
      Math.abs(dx) > d.width * 0.24 &&
      Math.abs(dx) > Math.abs(e.clientY - d.y)
    )
      change(false);
  }

  return (
    <>
      <style>{`
      [data-sk-pager] {
        --lid:#ffbc37;--rim:#ffdc78;--base:#ec8e10;--edge:#ad5603;--light:#ff3e11;
        --glass:#c6d4a0;--digit:#253428;
        box-sizing:border-box;display:flex;align-items:center;gap:10px;position:relative;
        margin:0;padding:18px 11px 14px 13px;border-radius:22px;border:1px solid var(--edge);
        font:700 16px/1.15 ui-monospace, "Courier New",monospace;letter-spacing:-.035em;
        color:var(--digit);text-align:left;user-select:none;-webkit-user-select:none;
        background:linear-gradient(162deg,#fff2,transparent 38%),linear-gradient(var(--lid) 72%,var(--base));
        box-shadow:inset 0 2px 2px var(--rim),inset 2px 0 2px #fff3,inset 0 -2px 3px #36160530,
          0 2px var(--edge),0 3px #312b23,0 6px var(--edge),0 8px 5px -2px #15151066,0 18px 25px -9px #100e096b;
        -webkit-tap-highlight-color:transparent
      }
      [data-sk-pager=ink]{--lid:#444649;--base:#22252b;--rim:#797b7f;--edge:#131519;--glass:#f4bd61;--digit:#402815}
      [data-sk-pager=mint]{--lid:#a8e1cf;--base:#75b6a2;--rim:#e1fff5;--edge:#416f67;--glass:#c2e6e6;--digit:#26343d}
      [data-sk-pager]::before{
        content:"";position:absolute;top:6px;left:24px;width:23px;height:6px;
        border-radius:5px;background:linear-gradient(#fff6,transparent 55%),#621e12;
        box-shadow:inset 0 1px 2px #000a,0 1px 1px #fff6
      }
      [data-sk-pager][data-lit=true]::before{background:linear-gradient(#fff9,transparent 75%),var(--light);box-shadow:0 0 8px 2px var(--light),inset 0 1px 2px #a3000066}
      [data-sk-pager]::after{
        content:"";position:absolute;top:6px;right:17px;width:37px;height:7px;
        background:radial-gradient(ellipse at center,#120b09 31%,#0004 40%,transparent 51%) 0 0/5px 4px;
        filter:drop-shadow(0 1px #fff6)
      }
      [data-sk-pager] .sk-page-display{
        box-sizing:border-box;display:block;flex:1;min-width:0;padding:9px 10px 11px;
        border-radius:11px;border:5px solid #212124;
        background:radial-gradient(#2028171a .7px,transparent .9px) 0 0/3px 3px,
          linear-gradient(130deg,#fff3 26%,transparent 26% 30%,#fff2 30% 36%,transparent 36%),var(--glass);
        box-shadow:inset 0 3px 5px #26251077,inset 1px 0 2px #0008,0 0 0 1px #0c0c0f,0 1px 1px 1px var(--rim);
        text-shadow:0 1px 1px #1f2a1638
      }
      [data-sk-pager] .sk-page-status,[data-sk-pager] .sk-page-line{display:flex;align-items:center;gap:8px}
      [data-sk-pager] .sk-page-status{opacity:.87;margin-bottom:7px}
      [data-sk-pager] .sk-page-status i{flex:1;height:2px;background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px);opacity:.4}
      [data-sk-pager] svg{display:block;flex:none}
      [data-sk-pager] .sk-page-line{overflow-wrap:anywhere}
      [data-sk-pager] .sk-page-line span{min-width:0}
      [data-sk-pager] .sk-page-key{
        flex:none;display:grid;place-items:center;box-sizing:border-box;border:0;appearance:none;
        padding:3px 3px 6px;background:#1c1b1c;border-radius:13px;height:55px;min-width:44px;
        color:#fff;box-shadow:0 1px 1px var(--rim),0 -1px 1px var(--edge),inset 1px 2px 2px #100c08;
        font:650 13px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation
      }
      [data-sk-pager] .sk-page-key > span{
        display:grid;place-content:center;width:100%;height:100%;border-radius:10px;
        background:linear-gradient(145deg,#545659,#303134 80%);box-shadow:inset 0 1px 1px #fff6,0 3px #141417,0 4px 1px #000;
        transition:transform .13s,box-shadow .13s
      }
      button[data-sk-pager]{appearance:none;cursor:pointer;width:263px;max-width:100%;touch-action:manipulation;
        text-transform:uppercase;container-type:inline-size}
      button[data-sk-pager]:active .sk-page-key>span,[data-sk-pager] button:active>span{
        transform:translateY(3px);box-shadow:inset 0 1px 3px #0006;transition-duration:40ms
      }
      button[data-sk-pager]:focus-visible,[data-sk-pager] button:focus-visible{outline:3px solid #2772df;outline-offset:3px}
      @container(max-width:200px){
        button[data-sk-pager] .sk-page-line{font-size:14px;gap:4px}
        button[data-sk-pager] .sk-page-display{padding-inline:6px}
        button[data-sk-pager] .sk-page-line svg{width:18px}
      }
      [data-sk-page-slot]{
        position:fixed;z-index:2147483644;left:50%;transform:translateX(-50%);width:min(346px,calc(100% - 32px));
        bottom:calc(22px + env(safe-area-inset-bottom,0px));animation:sk-pager-in .38s cubic-bezier(.19,1.42,.4,1)
      }
      [data-sk-page-slot=top]{top:calc(14px + env(safe-area-inset-top,0px));bottom:auto;--arrive:-65%}
      [data-sk-page-slot] [data-sk-pager]{
        padding:15px 10px 11px;gap:8px;border-radius:18px;
        transform:translateX(var(--swipe,0)) rotate(var(--roll,0deg));touch-action:pan-y pinch-zoom;
        transition:transform .25s cubic-bezier(.2,1.5,.3,1),opacity .2s;cursor:grab
      }
      [data-sk-page-slot] [data-hold=true]{transition:none;cursor:grabbing}
      [data-sk-page-slot] .sk-page-key{height:48px}
      [data-sk-page-slot] .sk-page-display{
        padding:9px 8px;max-height:clamp(56px,calc(100vh - 215px),40vh);
        overflow:auto;overscroll-behavior:contain
      }
      [data-sk-page-slot] .sk-page-line{font-size:15px;gap:6px}
      [data-sk-page-slot] .sk-page-line svg{width:20px;height:20px}
      @media(max-width:300px){
        [data-sk-page-slot] .sk-page-line{font-size:14px}
        [data-sk-page-slot] .sk-page-display {padding:9px 6px}
      }
      [data-sk-page-slot] .sk-page-timer{
        display:block;position:absolute;bottom:5px;left:19px;right:19px;height:3px;border-radius:4px;
        overflow:hidden;background:#170e0a40;box-shadow:0 1px #fff4
      }
      [data-sk-page-slot] .sk-page-timer::after{
        display:block;content:"";height:100%;background:#212124;transform-origin:left;
        animation:sk-page-time var(--timeout) linear forwards;animation-play-state:inherit
      }
      [data-sk-page-slot] .sk-page-action{display:block;margin:0 0 0 auto;max-width:100%;min-height:44px;
        border:none;border-radius:0 0 12px 12px;background:#242429;color:white;padding:8px 19px;
        font:600 14px/1.15 system-ui;cursor:pointer;overflow-wrap:anywhere}
      [data-sk-page-slot=bottom]:has(.sk-page-action){display:flex;flex-direction:column-reverse;gap:6px}
      [data-sk-page-slot=bottom] .sk-page-action{border-radius:12px 12px 0 0}
      [data-sk-page-slot] .sk-page-action:focus-visible{outline:3px solid #2772df;outline-offset:2px}
      @keyframes sk-pager-in{0%{transform:translate(-50%,var(--arrive,65%)) rotateX(-23deg);opacity:0}}
      @keyframes sk-page-time{to{transform:scaleX(0)}}
      @keyframes sk-page-ring{0%,100%{transform:rotate(0)}30%{transform:rotate(18deg)}65%{transform:rotate(-18deg)}}
      [data-sk-pager] [data-ring=true]{animation:sk-page-ring .24s ease-in-out 2;transform-origin:50% 10%}
      @media(prefers-reduced-motion:reduce){
        [data-sk-page-slot],[data-sk-pager] [data-ring=true]{animation:none}
        [data-sk-page-slot] [data-sk-pager],[data-sk-pager] .sk-page-key > span {transition:none}
        [data-sk-page-slot] .sk-page-timer{display:none}
      }
      `}</style>
      <span
        ref={anchor}
        role="status"
        aria-atomic="true"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {active && host && <span key={ping}>{notice}</span>}
      </span>
      {showTrigger && (
        <button
          type="button"
          data-sk-pager={finish}
          ref={sender}
          data-lit={active}
          onClick={() => {
            setPing((n) => n + 1);
            change(true);
          }}
        >
          <Display text={label.trim() || "Send ping"} ringing={false} />
          <span className="sk-page-key" aria-hidden="true">
            <span>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M6 4 20 12 6 20z" />
              </svg>
            </span>
          </span>
        </button>
      )}
      {active &&
        host &&
        createPortal(
          <div
            data-sk-page-slot={placement}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(true);
            }}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setFocus(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
            }}
          >
            <div
              ref={card}
              data-sk-pager={finish}
              data-lit="true"
              data-hold={holding}
              onPointerDown={(e) => {
                if (
                  !e.isPrimary ||
                  e.button !== 0 ||
                  (e.target as Element).closest("button")
                )
                  return;
                drag.current = {
                  id: e.pointerId,
                  x: e.clientX,
                  y: e.clientY,
                  width: e.currentTarget.offsetWidth,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
                setHolding(true);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d || d.id !== e.pointerId) return;
                const dx = e.clientX - d.x;
                e.currentTarget.style.setProperty("--swipe", dx + "px");
                e.currentTarget.style.setProperty("--roll", dx / 26 + "deg");
                e.currentTarget.style.opacity = String(
                  Math.max(0.38, 1 - Math.abs(dx) / d.width),
                );
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
            >
              <Display text={notice} ringing />
              <button
                type="button"
                className="sk-page-key"
                aria-label="Dismiss notification"
                onClick={() => change(false)}
              >
                <span>
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    fill="none"
                    strokeLinecap="round"
                  >
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </span>
              </button>
              {time > 0 && (
                <span
                  aria-hidden="true"
                  className="sk-page-timer"
                  key={JSON.stringify([time, notice, ping])}
                  style={
                    {
                      "--timeout": time + "ms",
                      animationPlayState: paused ? "paused" : "running",
                    } as React.CSSProperties
                  }
                />
              )}
            </div>
            {onAction && actionLabel.trim() && (
              <button
                type="button"
                className="sk-page-action"
                onClick={() => {
                  change(false);
                  onAction();
                }}
              >
                {actionLabel}
              </button>
            )}
          </div>,
          host,
        )}
    </>
  );
}
