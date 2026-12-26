"use client";
import * as React from "react";

export type CopyStampProps = {
  text?: string;
  label?: string;
  success?: string;
  finish?: "oxide" | "bottle" | "blue";
  onResult?: (copied: boolean) => void;
  disabled?: boolean;
};
export default function CopyStamp({
  text = "npm install swaykit",
  label = "Copy",
  success = "Copied",
  finish = "oxide",
  onResult,
  disabled = false,
}: CopyStampProps) {
  const [status, set] = React.useState<"idle" | "copying" | "ok" | "failed">(
    "idle",
  );
  const message =
    status === "ok"
      ? success
      : status === "failed"
        ? "Select text"
        : status === "copying"
          ? "…"
          : label;
  const field = React.useRef<HTMLInputElement>(null);
  const request = React.useRef(0);
  React.useEffect(() => {
    set("idle");
    return () => {
      request.current++;
    };
  }, [text]);
  React.useEffect(() => {
    if (status !== "ok" && status !== "failed") return;
    const t = setTimeout(() => set("idle"), 2500);
    return () => clearTimeout(t);
  }, [status]);
  async function copy() {
    const id = ++request.current;
    set("copying");
    let done = false;
    try {
      await navigator.clipboard.writeText(text);
      done = true;
    } catch {
      if (id === request.current) {
        field.current?.focus();
        field.current?.select();
      }
    }
    if (id === request.current) {
      set(done ? "ok" : "failed");
      onResult?.(done);
    }
  }
  return (
    <div data-sk-stamp={finish} data-stamped={status === "ok"}>
      <style>{`
 [data-sk-stamp]{--ink:#ac2e1c;--edge:#61170d;min-width:0;width:326px;max-width:100%;box-sizing:border-box;isolation:isolate;display:flex;align-items:center;padding:7px;position:relative;border-radius:9px;border:1px solid #bbb39e;background:repeating-linear-gradient(45deg,#816d5006 0px 1px,transparent 1px 3px),linear-gradient(#fffdf3,#f3ead3);box-shadow:0 2px #faf7ec,0 3px #afa995,0 5px #faf7ec,0 6px #9f9786,0 12px 16px #37240b38}
 [data-sk-stamp=bottle]{--ink:#186748;--edge:#0f4527}
 [data-sk-stamp=blue]{--ink:#2649a3;--edge:#142451}
 [data-sk-stamp] input{flex:1;min-width:0;margin:0 8px 0 2px;padding:10px 2px;color:#272520;font:12px monospace;letter-spacing:-.4px;background:none;border:none;direction:ltr;text-overflow:ellipsis;cursor:text}
 [data-sk-stamp] input:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
 [data-sk-stamp] button{position:relative;box-sizing:border-box;min-width:70px;max-width:45%;height:48px;padding:0 8px;margin:0;border:1px solid var(--edge);border-radius:6px;box-shadow:inset 0 2px 2px #fff6,0 2px var(--ink),0 4px var(--edge),0 6px 6px #1116;background:linear-gradient(170deg,#fff3,#fff0 50%,#0002),var(--ink);color:#fff;cursor:pointer;touch-action:manipulation;transition:transform .16s}
 [data-sk-stamp] button:enabled:active{transform:translateY(4px);box-shadow:0 1px var(--edge)}
 [data-sk-stamp] button span{display:block;border:1px solid currentColor;border-radius:2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:4px;font:800 12px monospace;text-transform:uppercase}
 [data-sk-stamp] button:focus-visible{outline:3px solid var(--ink);outline-offset:4px}
 [data-sk-stamp][data-stamped=true] button{animation:sk-stamp .32s both;border:0;background:none;box-shadow:none;color:var(--ink);transform:rotate(-7deg)}
 [data-sk-stamp][data-stamped=true] span{border-width:2px;outline:1px solid;outline-offset:2px}
 @keyframes sk-stamp{from{transform:scale(1.25) rotate(6deg)}45%{transform:scale(.89) rotate(-9deg)}}
 @media(prefers-reduced-motion:reduce){[data-sk-stamp][data-stamped=true] button{animation:none}}
 `}</style>
      <input
        ref={field}
        readOnly
        value={text}
        aria-label="Text to copy"
        onClick={(e) => e.currentTarget.select()}
      />
      <button
        type="button"
        aria-busy={status === "copying"}
        disabled={disabled || !text || status === "copying"}
        onClick={copy}
      >
        <span role="status">{message}</span>
      </button>
    </div>
  );
}
