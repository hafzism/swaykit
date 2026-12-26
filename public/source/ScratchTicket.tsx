"use client";
import * as React from "react";

export type ScratchTicketProps = {
  label?: string;
  prize?: string;
  finish?: "gold" | "silver" | "copper";
  threshold?: number;
  onReveal?: () => void;
};
const foil = {
  gold: ["#926025", "#ffffd4", "#d39532"],
  silver: ["#575964", "#fff", "#b8b9c7"],
  copper: ["#843421", "#ffdccb", "#bd7251"],
};
export default function ScratchTicket({
  label = "Lucky ticket",
  prize = "Free entry",
  finish = "gold",
  threshold = 55,
  onReveal,
}: ScratchTicketProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const line = React.useRef<{ id: number; x: number; y: number } | null>(null);
  const fill = React.useRef(0);
  const [open, setOpen] = React.useState(false);
  const [round, play] = React.useState(0);
  const limit = Number.isFinite(threshold)
    ? Math.max(10, Math.min(95, threshold))
    : 55;
  React.useEffect(() => {
    const sheet = canvas.current!,
      c = sheet.getContext("2d", { willReadFrequently: true });
    if (!c) return;
    sheet.dataset.ready = "true";
    fill.current = 0;
    line.current = null;
    setOpen(false);
    const colours = foil[finish] || foil.gold;
    const gradient = c.createLinearGradient(0, 0, 480, 200);
    for (let k = 0; k <= 8; k++)
      gradient.addColorStop(k / 8, colours[[0, 2, 1, 2, 0, 2, 1, 2, 0][k]]);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = gradient;
    c.fillRect(0, 0, 480, 160);
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = i % 2 ? "#ffffff45" : "#2416072b";
      c.fillRect(Math.random() * 480, Math.random() * 160, 1.5, 1.5);
    }
    c.font = "bold italic 32px Georgia";
    c.fillStyle = "#301b1759";
    c.textAlign = "center";
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(40 + i * 80, 92);
      c.rotate(-0.27);
      c.fillText("★", 0, 0);
      c.restore();
    }
    c.globalCompositeOperation = "destination-out";
    c.lineWidth = 58;
    c.lineCap = "round";
  }, [round, finish, label, prize]);
  function reveal() {
    if (open || fill.current >= 1) return;
    fill.current = 1;
    line.current = null;
    setOpen(true);
    onReveal?.();
  }
  function erase(e: React.PointerEvent<HTMLCanvasElement>) {
    const prev = line.current;
    if (!prev || prev.id !== e.pointerId || open) return;
    const r = e.currentTarget.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 480) / r.width,
      y = ((e.clientY - r.top) * 160) / r.height;
    const c = e.currentTarget.getContext("2d");
    if (!c) return;
    c.beginPath();
    c.moveTo(prev.x, prev.y);
    c.lineTo(x + 0.01, y);
    c.stroke();
    prev.x = x;
    prev.y = y;
  }
  function measure() {
    const c = canvas.current?.getContext("2d");
    if (!c || open) return;
    const pixels = c.getImageData(0, 0, 480, 160).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 4 * 11)
      if (pixels[i] < 100) cleared++;
    if (cleared * 11 * 100 >= 480 * 160 * limit) reveal();
  }
  return (
    <div data-sk-scratch={finish}>
      <style>{`
 [data-sk-scratch]{width:294px;max-width:100%;min-width:0;box-sizing:border-box;background:repeating-linear-gradient(-45deg,#fff1 0 2px,transparent 2px 5px),linear-gradient(140deg,#f74522,#a41520);position:relative;border-radius:9px;padding:8px;color:#fff3d3;box-shadow:inset 1px 1px 2px #fffa,0 1px #701313,0 2px #fff6d9,0 4px #d6c7a1,0 11px 20px -4px #1d0f0a66;isolation:isolate;transform:rotate(-3deg);font:600 14px/1.15 system-ui;container-type:inline-size}
 [data-sk-scratch=silver]{background:linear-gradient(150deg,#4567ab,#0a1834)}
 [data-sk-scratch=copper]{background:linear-gradient(150deg,#366d58,#08372a)}
 [data-sk-scratch] .sk-rub{position:relative;display:grid;place-items:center;border-radius:6px;border:1px solid #ffefbf;padding:12px;gap:10px}
 [data-sk-scratch] strong,[data-sk-scratch] b{display:block;min-width:0;max-width:100%;text-align:center;overflow-wrap:anywhere;line-height:1;font:italic 700 clamp(17px,10cqw,32px)/1 Georgia,serif;letter-spacing:-.045em;text-shadow:0 2px #0004}
 [data-sk-scratch] .sk-rub div{position:relative;aspect-ratio:3;width:100%;min-height:53px;background:#fbf1da;display:grid;place-items:center;isolation:isolate;border-radius:5px;box-shadow:0 0 0 2px #7e512d55,0 0 0 4px #fff5;overflow:hidden}
 [data-sk-scratch] b{color:#241f1a;text-shadow:none;font-size:clamp(13px,7.8cqw,24px);padding:5px;line-height:1.14}
 [data-sk-scratch] canvas{position:absolute;width:100%;height:100%;inset:0;touch-action:none;cursor:crosshair;background:linear-gradient(135deg,#b68035,#e3b271);transition:opacity .4s}
 [data-sk-scratch] canvas[data-ready=true]{background:transparent}
 [data-sk-scratch] canvas[data-open=true]{opacity:0;pointer-events:none}
 [data-sk-scratch] button{touch-action:manipulation;min-height:44px;color:inherit;background:none;border:0;text-transform:uppercase;letter-spacing:.13em;cursor:pointer;font:600 11px monospace;margin:-6px 0 -12px;touch-action:manipulation}
 [data-sk-scratch] button:focus-visible{outline:2px solid;outline-offset:-3px}
 @media(prefers-reduced-motion:reduce){[data-sk-scratch] canvas{transition:none}}
 `}</style>
      <div className="sk-rub">
        <strong>{label}</strong>
        <div aria-live="polite">
          <b aria-hidden={!open}>{prize}</b>
          <canvas
            ref={canvas}
            data-open={open}
            width="480"
            height="160"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (open || e.button !== 0 || !e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              line.current = {
                id: e.pointerId,
                x: ((e.clientX - rect.left) / rect.width) * 480,
                y: ((e.clientY - rect.top) / rect.height) * 160,
              };
              erase(e);
            }}
            onPointerMove={erase}
            onPointerUp={(e) => {
              if (line.current?.id === e.pointerId) {
                erase(e);
                line.current = null;
                measure();
              }
            }}
            onLostPointerCapture={() => {
              line.current = null;
              measure();
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => (open ? play((r) => r + 1) : reveal())}
        >
          {open ? "Play again" : "Scratch or reveal"}
        </button>
      </div>
    </div>
  );
}
