"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type QueueListProps = {
  label?: string;
  options?: string | readonly string[];
  value?: string | readonly string[];
  onOrderChange?: (order: string[]) => void;
  finish?: "ivory" | "sage" | "berry";
  disabled?: boolean;
};
export default function QueueList({
  label = "Up next",
  options = "Opening, Interlude, Finale",
  value,
  onOrderChange,
  finish = "ivory",
  disabled = false,
}: QueueListProps) {
  const [local, set] = React.useState(() => choiceLabels(options));
  const items = value === undefined ? local : choiceLabels(value);
  const [message, say] = React.useState("");
  const [drag, setDrag] = React.useState<{ from: number; to: number } | null>(
    null,
  );
  const held = React.useRef<{
    id: number;
    start: number;
    index: number;
    step: number;
  } | null>(null);
  function move(from: number, to: number) {
    if (disabled || from === to || to < 0 || to >= items.length || !items[from])
      return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    if (value === undefined) set(next);
    onOrderChange?.(next);
    say(next[to] + " moved to " + (to + 1) + " of " + next.length);
  }
  function destination(y: number) {
    const h = held.current!;
    return Math.max(
      0,
      Math.min(items.length - 1, h.index + Math.round((y - h.start) / h.step)),
    );
  }
  function release(e: React.PointerEvent<HTMLButtonElement>) {
    if (held.current?.id !== e.pointerId) return;
    const { index } = held.current;
    if (e.type === "pointerup") move(index, destination(e.clientY));
    held.current = null;
    setDrag(null);
  }
  return (
    <section data-sk-queue={finish} aria-label={label || "Queue"}>
      <style>{`
 [data-sk-queue]{--tint:#e6dfd0;--paint:#e84b1b;--cap:#f9f5ea;display:block;box-sizing:border-box;width:322px;min-width:0;max-width:100%;background:linear-gradient(125deg,#fff3,#0002),var(--tint);border-radius:15px;color:#232320;border:1px solid #211d1433;padding:8px;box-shadow:inset 1px 2px 1px white,0 3px #969183,0 5px 6px #19191633,0 17px 17px -9px #211e1544;font:600 13px/1.2 system-ui}
 [data-sk-queue=sage]{--tint:#a3b9ae;--cap:#e5f0e7;--paint:#0c685c}
 [data-sk-queue=berry]{--tint:#c7b5cb;--cap:#f5eaf5;--paint:#932263}
 [data-sk-queue]>strong{display:block;text-transform:uppercase;letter-spacing:.12em;font:700 11px monospace;text-indent:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 0 8px}
 [data-sk-queue] ol{display:grid;gap:5px;list-style:none;background:#343635;padding:5px;margin:0;border-radius:9px;max-height:162px;overflow:auto;scrollbar-width:thin}
 [data-sk-queue] li{display:flex;min-width:0;gap:4px;align-items:center;position:relative;height:46px;border-radius:5px;background:linear-gradient(#fff4,#0001),var(--cap);box-shadow:inset 0 1px 1px #fff,0 2px #a39f97;transition:transform .2s;user-select:none}
 [data-sk-queue] li[data-moving=true]{background:var(--paint);color:white;z-index:2;box-shadow:0 2px 7px #0007}
 [data-sk-queue] li>span{white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis;flex:1}
 [data-sk-queue] button{width:44px;flex:none;display:grid;place-items:center;padding:0;height:44px;border:0;background:none;color:inherit;cursor:pointer;touch-action:manipulation}
 [data-sk-queue] button:first-child{touch-action:none;cursor:grab}
 [data-sk-queue] button:first-child:active{cursor:grabbing}
 [data-sk-queue] button:focus-visible{outline-offset:-4px;outline:2px solid}
 [data-sk-queue] button:disabled{opacity:.28;cursor:default}
 [data-sk-queue] button:not(:first-child) svg{padding:4px;border-radius:50%;box-shadow:0 1px 3px #0004,inset 0 1px #fffb;background:#fff3;box-sizing:content-box}
 [data-sk-queue] button:active svg{transform:translateY(2px)}
 [data-sk-queue] [role=status]{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 @media(prefers-reduced-motion:reduce){[data-sk-queue] li{transition:none}}
 `}</style>
      <strong>{label}</strong>
      <ol>
        {items.map((name, i) => {
          const diff = drag
            ? drag.from === i
              ? drag.to - i
              : drag.from < i && i <= drag.to
                ? -1
                : drag.from > i && i >= drag.to
                  ? 1
                  : 0
            : 0;
          return (
            <li
              key={name}
              data-moving={drag?.from === i}
              style={{ transform: "translateY(" + 51 * diff + "px)" }}
            >
              <button
                type="button"
                disabled={disabled || items.length < 2}
                aria-label={"Move " + name + " with up and down arrows"}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    move(i, i + (e.key === "ArrowUp" ? -1 : 1));
                    requestAnimationFrame(() =>
                      document.activeElement?.scrollIntoView({
                        block: "nearest",
                      }),
                    );
                  }
                }}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  held.current = {
                    id: e.pointerId,
                    start: e.clientY,
                    index: i,
                    step: 51,
                  };
                  setDrag({ from: i, to: i });
                }}
                onPointerMove={(e) => {
                  if (held.current?.id === e.pointerId)
                    setDrag({ from: i, to: destination(e.clientY) });
                }}
                onPointerUp={release}
                onPointerCancel={release}
                onLostPointerCapture={release}
              >
                <svg
                  width="16"
                  height="20"
                  viewBox="0 0 16 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  {[4, 12].flatMap((x) =>
                    [4, 10, 16].map((y) => (
                      <circle key={x + ":" + y} cx={x} cy={y} r="1.85" />
                    )),
                  )}
                </svg>
              </button>
              <span>{name}</span>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={"Move " + name + (d < 0 ? " up" : " down")}
                  disabled={disabled || !items[i + d]}
                  onClick={() => move(i, i + d)}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    style={{ transform: d < 0 ? "rotate(180deg)" : undefined }}
                  >
                    <path
                      d="M3 6l5 5 5-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                </button>
              ))}
            </li>
          );
        })}
      </ol>
      <span role="status">{message}</span>
    </section>
  );
}
