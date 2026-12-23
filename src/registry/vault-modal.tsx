"use client";
import * as React from "react";

export type VaultModalProps = {
  label?: string;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  finish?: "graphite" | "steel" | "olive";
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void;
  /** Custom content takes the place of the message. */
  children?: React.ReactNode;
};

export default function VaultModal({
  label = "Open vault",
  title = "Open this vault?",
  message = "Anyone here will be able to see its contents.",
  confirmLabel = "Open",
  cancelLabel = "Cancel",
  finish = "graphite",
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  onConfirm,
  children,
}: VaultModalProps) {
  const id = React.useId();
  const [local, setLocal] = React.useState(defaultOpen);
  const shown = open ?? local;
  const dialog = React.useRef<HTMLDialogElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const backdrop = React.useRef(false);
  const turned = React.useRef(false);
  const drag = React.useRef<{
    id: number;
    cx: number;
    cy: number;
    x: number;
    y: number;
    last: number;
    angle: number;
    hub: boolean;
    radius: number;
  } | null>(null);

  function request(next: boolean) {
    if (next === shown || (next && disabled)) return;
    if (next) trigger.current?.focus({ preventScroll: true });
    if (open === undefined) setLocal(next);
    onOpenChange?.(next);
  }

  React.useEffect(() => {
    const el = dialog.current!;
    if (shown && !el.open) el.showModal();
    else if (!shown && el.open) el.close();
  }, [shown]);

  function resetWheel() {
    drag.current = null;
    const el = trigger.current;
    if (!el) return;
    el.style.removeProperty("--turn");
    delete el.dataset.rotating;
    delete el.dataset.ready;
  }
  React.useEffect(() => {
    if (disabled || shown) resetWheel();
  }, [disabled, shown]);

  function turn(event: React.PointerEvent<HTMLSpanElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const x = event.clientX - d.cx;
    const y = event.clientY - d.cy;
    const next = Math.atan2(y, x);
    // Take the shortest arc across the ±π boundary.
    const delta = Math.atan2(Math.sin(next - d.last), Math.cos(next - d.last));
    d.last = next;
    const travel = event.clientX - d.x;
    const movement = Math.hypot(travel, event.clientY - d.y);
    if (movement < 5 && !turned.current) return;
    turned.current = true;
    d.angle = d.hub
      ? (travel / d.radius) * 78
      : Math.min(99, Math.max(-16, d.angle + (delta * 180) / Math.PI));
    const el = trigger.current!;
    el.dataset.ready = String(d.angle >= 60);
    el.style.setProperty("--turn", Math.min(90, Math.max(-9, d.angle)) + "deg");
  }

  function release(event: React.PointerEvent<HTMLSpanElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    resetWheel();
    if (event.type === "pointerup" && turned.current && d.angle >= 60)
      request(true);
  }

  function outside(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target !== e.currentTarget) return false;
    const r = e.currentTarget.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  }
  return (
    <>
      <style>{`
      [data-sk-vault],[data-sk-vault-dialog] {
        --sk-case:#44484d;--sk-hi:#62666c;--sk-low:#232629;--sk-text:#f8f9f9;
        --sk-stamp:#2a2b2e;--sk-lit:#ff7333;
        box-sizing:border-box;isolation:isolate;font:600 14px/1.3 system-ui,sans-serif;
        letter-spacing:0;color:var(--sk-text);text-transform:none;
      }
      :is([data-sk-vault],[data-sk-vault-dialog])[data-finish=steel] {
        --sk-case:#bebfbe;--sk-hi:#eeefee;--sk-low:#707377;
        --sk-text:#222325;--sk-stamp:#d7d8d5
      }
      :is([data-sk-vault],[data-sk-vault-dialog])[data-finish=olive] {
        --sk-case:#535b47;--sk-hi:#747e65;--sk-low:#282d22;--sk-stamp:#303726
      }
      [data-sk-vault],[data-sk-vault-dialog] .sk-vault-action {
        cursor:pointer;appearance:none;border:none;padding:0;touch-action:manipulation;
        -webkit-tap-highlight-color:transparent;
      }
      [data-sk-vault]:focus-visible,[data-sk-vault-dialog] .sk-vault-action:focus-visible {
        outline:3px solid #2883fd;outline-offset:3px
      }
      [data-sk-vault] {
        display:inline-block;vertical-align:middle;position:relative;width:238px;max-width:100%;aspect-ratio:1.36;
        border-radius:10% / 13%;margin:0;user-select:none;-webkit-user-select:none;
        background:linear-gradient(155deg,var(--sk-hi),var(--sk-case) 58%,var(--sk-low));
        box-shadow:inset 0 2px 2px #fffa,inset 0 -2px 3px #0006,0 0 0 1px var(--sk-low),
          0 7px 0 -1px var(--sk-low),0 9px 3px -2px #0005,0 22px 28px -12px #12131291;
        perspective:600px;
      }
      [data-sk-vault]:disabled {opacity:.55;cursor:default}
      [data-sk-vault] span {display:block;box-sizing:border-box;position:absolute;pointer-events:none}
      [data-sk-vault]::before {
        content:"";position:absolute;inset:7.2% 6.6% 7.2% 5.5%;border-radius:7% / 10%;
        background:#18191b;box-shadow:0 1px 1px #fff6,0 -1px 2px #000a,inset 0 8px 24px #000,inset 0 0 0 9px #0006
      }
      [data-sk-vault] .sk-vault-door {
        inset:8.9% 8% 8.9% 6.8%;border-radius:6.5% / 9%;
        background:repeating-linear-gradient(178deg,#ffffff03 0 1px,#00000003 1px 2px),
          linear-gradient(128deg,#fff1,transparent 37%,#0001),
          linear-gradient(175deg,var(--sk-hi),var(--sk-case) 45%,var(--sk-case) 83%,var(--sk-low) 128%);
        box-shadow:inset 0 2px 2px #fff6,inset 0 -2px 3px #0007,0 1px 2px #0009;
        transform-origin:100% 50%;transform:rotateY(0deg);transition:transform .32s cubic-bezier(.25,.8,.35,1);
      }
      [data-sk-vault][aria-expanded=true] .sk-vault-door {transform:rotateY(52deg);transition-delay:.17s}
      [data-sk-vault] .sk-vault-pin {
        width:4%;aspect-ratio:1;border-radius:50%;
        background:linear-gradient(135deg,transparent 42%,#17181a 43% 55%,#fff7 56%,transparent 65%),
          linear-gradient(155deg,#c7c8c7,#7c8083 52%,#393a3e);
        box-shadow:0 1px 1px #fff5,0 0 0 1px #0008,inset 0 0 1px #fff
      }
      [data-sk-vault] .sk-vault-hinge {
        height:23%;width:8%;right:3.3%;border-radius:27% / 12%;
        background:linear-gradient(#fff7,transparent 8% 31%,#191a1d 33%,#fff7 36%,transparent 40% 60%,#191a1d 63%,#fff7 66%,transparent 70%,#0008),
          linear-gradient(90deg,#3b3c3d,#8e8f90 14%,#dfdfdf 30%,#adadad 44%,#656668 67%,#3e4144 88%,#999);
        box-shadow:inset 0 1px 1px #fffa,0 0 1px 1px #0007,0 4px 4px #0007
      }
      [data-sk-vault] .sk-vault-wheel {
        width:49%;aspect-ratio:1;top:5%;left:25.5%;border-radius:50%;cursor:grab;
        touch-action:none;pointer-events:auto;
        background:radial-gradient(circle,#202224 63%,transparent 64%),
          repeating-conic-gradient(#a4a9ac 0deg 1.1deg,#282b2e 1.3deg 6deg);
        box-shadow:0 0 0 2px #131416,0 -2px 2px 2px #0007,0 3px 2px 1px #fff5,inset 0 1px 3px #000;
      }
      [data-sk-vault]:disabled .sk-vault-wheel {pointer-events:none}
      [data-sk-vault][data-rotating] .sk-vault-wheel {cursor:grabbing}
      [data-sk-vault] .sk-vault-wheel::after {
        content:"";position:absolute;top:4.5%;left:89%;width:7%;aspect-ratio:1;border-radius:50%;
        background:var(--sk-lit);box-shadow:0 0 0 1px #0007,0 0 7px var(--sk-lit),inset 0 1px 3px #fff9
      }
      [data-sk-vault][data-ready=true],[data-sk-vault][aria-expanded=true] {--sk-lit:#86f9a7}
      [data-sk-vault] .sk-vault-rotor {
        inset:9%;border-radius:50%;transform:rotate(var(--turn,0deg));
        transition:transform .45s cubic-bezier(.26,1.56,.42,.97);
        filter:drop-shadow(0 4px 3px #000a);
      }
      [data-sk-vault][aria-expanded=true] {--turn:90deg}
      [data-sk-vault][aria-expanded=true] .sk-vault-rotor {transition-duration:.25s}
      [data-sk-vault][data-rotating] .sk-vault-rotor {transition:none}
      [data-sk-vault] .sk-vault-rim {
        inset:0;border-radius:50%;border:8px solid transparent;
        background:conic-gradient(from calc(0deg - var(--turn,0deg)),#a6a8ab,#fafbf9 10%,#707479 19%,#d7d8d8 26%,#ffffff 31%,#9a9d9f 42%,#f6f7f8 55%,#686a6e 66%,#c1c2c4 74%,#fff 83%,#a6a8ab) border-box;
        -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
        -webkit-mask-composite:xor;mask-composite:exclude;
      }
      [data-sk-vault] .sk-vault-spoke {
        width:14%;height:50%;top:0;left:43%;border-radius:40% 40% 10% 10%;
        background:linear-gradient(90deg,#54585d,#eff1f2 32%,#c8c9cb 53%,#7b7c7f 90%,#acacae);
        box-shadow:0 1px 2px #1118;transform-origin:50% 100%
      }
      [data-sk-vault] .sk-vault-hub,[data-sk-vault] .sk-vault-grip {
        inset:30%;border-radius:50%;background:conic-gradient(#b4b5b5,#fff,#84888c,#f2f2f3,#969697,#fff,#b4b5b5);
        box-shadow:0 0 0 1px #27282b,0 2px 0 1px #6d6e6e,0 3px 3px 1px #0009,inset 0 1px 2px #fff;
      }
      [data-sk-vault] .sk-vault-hub::before,[data-sk-vault] .sk-vault-grip::before {
        position:absolute;content:"";inset:13%;border-radius:50%;
        box-shadow:inset 0 0 1px 1px #0005,0 1px 0 #ffff;
        background:repeating-radial-gradient(circle,#fff3 0 1px,#0001 1px 2px);
      }
      [data-sk-vault] .sk-vault-hub::after {
        content:"";position:absolute;inset:28% 36% 28% 36%;background:#202226;
        clip-path:polygon(0 28%,9% 12%,27% 2%,73% 2%,91% 12%,100% 28%,96% 46%,74% 58%,91% 98%,9% 98%,26% 58%,4% 46%);
      }
      [data-sk-vault] .sk-vault-grip {
        inset:7% auto auto 7%;width:24%;aspect-ratio:1;background:linear-gradient(150deg,#ffb56e,#ff7129 45%,#b53808);
        box-shadow:0 0 0 2px #242322,0 3px 0 2px #101113,0 5px 5px #000c,inset 0 2px 1px #fffe
      }
      [data-sk-vault] .sk-vault-grip::before {inset:23%;box-shadow:inset 0 1px 2px #8c2308b3,0 1px #fff7;background:#f9742e}
      [data-sk-vault] .sk-vault-label {
        bottom:4.6%;max-width:77%;left:50%;transform:translateX(-50%);border-radius:5px;
        padding:4px 11px 4px 12px;background:var(--sk-stamp);white-space:nowrap;
        box-shadow:inset 0 1px 3px #000c,0 1px 0 #fff3;
        font:650 11px/1.2 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.085em;
        text-overflow:ellipsis;overflow:hidden;
      }
      @media (hover:hover){
        [data-sk-vault]:enabled:not([aria-expanded=true]):hover {--turn:10deg}
      }
      [data-sk-vault]:enabled:active .sk-vault-grip {filter:brightness(.88)}
      html:has([data-sk-vault-dialog][open]){overflow:hidden}
      [data-sk-vault-dialog] {
        position:fixed;inset:0;width:350px;max-width:calc(100vw - 20px);margin:auto;
        max-height:calc(100% - 22px);max-height:calc(100dvh - 22px);
        padding:18px;overflow:auto;overscroll-behavior:contain;
        border:1px solid var(--sk-low);border-radius:22px;
        text-align:start;overflow-wrap:anywhere;
        background:linear-gradient(160deg,var(--sk-hi),var(--sk-case) 60%);
        box-shadow:inset 0 2px 2px #fff7,inset 0 -2px 3px #0006,0 5px 0 var(--sk-low),
          0 9px 8px #0003,0 36px 90px -20px #000b
      }
      [data-sk-vault-dialog]::backdrop{background:#12161c80;backdrop-filter:blur(4px)}
      [data-sk-vault-dialog] .sk-vault-title {
        margin:0;display:flex;align-items:center;gap:12px;
        font:700 19px/1.15 system-ui,sans-serif;letter-spacing:-.035em;color:inherit
      }
      [data-sk-vault-dialog] .sk-vault-title svg {
        width:34px;height:34px;flex:none;padding:6px;color:#ff8c43;box-sizing:border-box;
        border-radius:10px;background:#222429;
        box-shadow:inset 0 2px 3px #000b,0 1px 1px #fff5
      }
      [data-sk-vault-dialog] .sk-vault-copy {margin:14px 0 0;font:450 15px/1.45 system-ui,sans-serif;color:inherit}
      [data-sk-vault-dialog] .sk-vault-actions {display:flex;gap:12px;margin-top:20px}
      [data-sk-vault-dialog] .sk-vault-action {
        flex:1;min-width:0;min-height:44px;border-radius:12px;padding:7px;margin:0;overflow-wrap:anywhere;
        font:650 14px/1.2 system-ui,sans-serif;color:#1b1d1e;
        background:linear-gradient(#fff,#dfdfdb);
        box-shadow:inset 0 2px 1px #fff9,0 3px #969796,0 3px 0 2px #1a1a1b,0 6px 6px #0006;
        transition:transform .14s,box-shadow .14s;
      }
      [data-sk-vault-dialog] .sk-vault-action:last-child {background:linear-gradient(#ffad70,#ff722a);color:#301706;
        box-shadow:inset 0 2px 1px #fff9,0 3px #be4a10,0 3px 0 2px #1a1a1b,0 6px 6px #0006}
      [data-sk-vault-dialog] .sk-vault-action:active {transform:translateY(3px);box-shadow:inset 0 2px 3px #0002,0 0 0 2px #1a1a1b;transition-duration:40ms}
      @media(max-width:300px),(max-height:300px){
        [data-sk-vault-dialog]{padding:14px;border-radius:17px}
        [data-sk-vault-dialog] .sk-vault-title {font-size:17px;gap:8px}
        [data-sk-vault-dialog] .sk-vault-copy {margin-top:10px;font-size:14px}
        [data-sk-vault-dialog] .sk-vault-actions {margin-top:14px}
      }
      @media(prefers-reduced-motion:no-preference){
        [data-sk-vault-dialog][open]{animation:sk-vault-open .28s .13s cubic-bezier(.22,1.18,.25,1) backwards}
        [data-sk-vault-dialog][open]::backdrop{animation:sk-vault-dim .28s .13s ease-out backwards}
        @keyframes sk-vault-open {from{opacity:0;transform:perspective(600px) translateZ(-100px) translateY(12px) rotateX(-18deg)}}
        @keyframes sk-vault-dim {from{opacity:0}}
      }
      @media(prefers-reduced-motion:reduce){
        [data-sk-vault] .sk-vault-door,[data-sk-vault] .sk-vault-rotor,[data-sk-vault-dialog] .sk-vault-action{transition:none}
      }
    `}</style>
      <button
        data-sk-vault=""
        ref={trigger}
        type="button"
        disabled={disabled}
        data-finish={finish}
        aria-label={label.trim() || "Open vault"}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={shown}
        onPointerDown={(e) => {
          if (e.isPrimary) turned.current = false;
        }}
        onClick={(e) => {
          if (!e.detail || !turned.current) request(true);
        }}
      >
        <span className="sk-vault-door">
          {["8%", "88%"].map((left) =>
            ["10%", "84%"].map((top) => (
              <span
                key={left + top}
                aria-hidden="true"
                className="sk-vault-pin"
                style={{ left, top }}
              />
            )),
          )}
          <span
            className="sk-vault-wheel"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0 || disabled) return;
              const wheel = e.currentTarget;
              const r = wheel.getBoundingClientRect();
              const cx = r.x + r.width / 2,
                cy = r.y + r.height / 2;
              trigger.current!.dataset.rotating = "true";
              wheel.setPointerCapture(e.pointerId);
              drag.current = {
                id: e.pointerId,
                cx,
                cy,
                x: e.clientX,
                y: e.clientY,
                last: Math.atan2(e.clientY - cy, e.clientX - cx),
                angle: 0,
                hub: Math.hypot(e.clientY - cy, e.clientX - cx) < r.width / 8,
                radius: r.width / 2,
              };
            }}
            onPointerMove={turn}
            onPointerUp={release}
            onLostPointerCapture={release}
            onPointerCancel={release}
          >
            <span className="sk-vault-rotor">
              {[0, 120, 240].map((angle) => (
                <span
                  key={angle}
                  className="sk-vault-spoke"
                  style={{ transform: "rotate(" + angle + "deg)" }}
                />
              ))}
              <span className="sk-vault-rim" />
              <span className="sk-vault-hub" />
              <span className="sk-vault-grip" />
            </span>
          </span>
          <span className="sk-vault-label">{label.trim() || "Open vault"}</span>
        </span>
        <span
          className="sk-vault-hinge"
          aria-hidden="true"
          style={{ top: "16%" }}
        />
        <span
          className="sk-vault-hinge"
          aria-hidden="true"
          style={{ bottom: "16%" }}
        />
      </button>
      <dialog
        id={id}
        ref={dialog}
        data-sk-vault-dialog=""
        data-finish={finish}
        aria-labelledby={id + "-title"}
        aria-describedby={
          children == null && message ? id + "-message" : undefined
        }
        onPointerDown={(e) => {
          backdrop.current = outside(e);
        }}
        onClick={(e) => {
          if (backdrop.current && outside(e)) request(false);
        }}
        // Let inner overlays consume Escape before the native cancel event.
        onCancel={(e) => {
          e.preventDefault();
          request(false);
        }}
        onClose={(e) => {
          if (shown && !e.currentTarget.open) request(false);
        }}
      >
        <h2 id={id + "-title"} className="sk-vault-title">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth={2}
          >
            <path d="M8 11V7a5 5 0 0 1 10 0" />
            <rect x={4} y={11} width={16} height={11} rx={3} />
            <path d="M12 15v3" />
          </svg>
          {title.trim() || "Confirm"}
        </h2>
        {children == null
          ? message && (
              <p id={id + "-message"} className="sk-vault-copy">
                {message}
              </p>
            )
          : shown && children}
        <div className="sk-vault-actions">
          <button
            type="button"
            className="sk-vault-action"
            onClick={() => request(false)}
          >
            {cancelLabel.trim() || "Cancel"}
          </button>
          <button
            type="button"
            className="sk-vault-action"
            onClick={() => {
              request(false);
              onConfirm?.();
            }}
          >
            {confirmLabel.trim() || "Open"}
          </button>
        </div>
      </dialog>
    </>
  );
}
