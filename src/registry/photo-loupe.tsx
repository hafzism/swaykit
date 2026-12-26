"use client";
import * as React from "react";
import { TravelPrint } from "../lib/print-art";
export type PhotoLoupeProps = {
  imageSrc?: string;
  alt?: string;
  zoom?: number;
  finish?: "nickel" | "gold" | "graphite";
  scene?: "lake" | "sunset" | "night";
  onPositionChange?: (x: number, y: number) => void;
};
export default function PhotoLoupe({
  imageSrc,
  alt = "Lake study",
  zoom = 2.4,
  finish = "nickel",
  scene = "lake",
  onPositionChange,
}: PhotoLoupeProps) {
  const [pos, set] = React.useState([54, 74]);
  const active = React.useRef<number | null>(null);
  const scale = Number.isFinite(zoom) ? Math.min(6, Math.max(1, zoom)) : 2;
  const index = scene === "night" ? 2 : scene === "sunset" ? 1 : 0;
  function move(x: number, y: number) {
    const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
    set([clamp(x), clamp(y)]);
    onPositionChange?.(clamp(x), clamp(y));
  }
  function follow(e: React.PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    move(
      ((e.clientX - r.left) / r.width) * 100,
      ((e.clientY - r.top) / r.height) * 100,
    );
  }
  const [x, y] = pos;
  const photo = <TravelPrint index={index} src={imageSrc} />;
  return (
    <div data-sk-loupe={finish}>
      <style>{`
 [data-sk-loupe]{width:306px;max-width:100%;min-width:0;background:linear-gradient(140deg,#fffdf8,#f5f1e8);padding:9px;box-sizing:border-box;border-radius:4px;border:1px solid #0002;box-shadow:0 2px #d3d2ca,0 3px 5px #0003,0 18px 22px -10px #20170e4d;--ring:#828487}
 [data-sk-loupe=gold]{--ring:#bb802a}
 [data-sk-loupe=graphite]{--ring:#24272a}
 [data-sk-loupe] button{display:block;position:relative;aspect-ratio:1.63;width:100%;border:0;padding:0;cursor:crosshair;container-type:size;touch-action:none;user-select:none;background:#213944}
 [data-sk-loupe] button:focus-visible{outline:3px solid #1772dd;outline-offset:4px}
 [data-sk-loupe] .sk-glass{display:block;position:absolute;width:39%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--ring);box-shadow:0 6px 2px #191b1dc9,2px 14px 14px #111a,inset 0 2px 1px #ffffff9c;pointer-events:none}
 [data-sk-loupe] .sk-glass:before{content:"";position:absolute;inset:1%;border-radius:50%;background:repeating-conic-gradient(#0005 0deg,transparent .9deg 2deg),conic-gradient(from 135deg,#1116,#fff8,#0004,#fff,transparent,#0005)}
 [data-sk-loupe] .sk-glass>span{display:block;position:absolute;inset:9%;border-radius:50%;overflow:hidden;background:#162630;box-shadow:0 0 0 1.5px #181819,0 1px 0 2px #fff8}
 [data-sk-loupe] .sk-glass i{display:block;position:absolute}
 [data-sk-loupe] .sk-glass>span:after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 7px 3px #0a173884,inset 2px 3px 2px #fff9;background:linear-gradient(135deg,#fff9,#fff1 39%,transparent 40% 79%,#fff7)}
 [data-sk-loupe] .sk-glass b{position:absolute;bottom:-5px;left:50%;translate:-50%;background:#252527;color:white;border-radius:6px;padding:2px 5px;font:10px/1.2 monospace}
 `}</style>
      <button
        type="button"
        aria-label={
          alt + ". Move the loupe with the arrow keys or press to centre."
        }
        onKeyDown={(e) => {
          const delta: Record<string, number[]> = {
            ArrowRight: [5, 0],
            ArrowLeft: [-5, 0],
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
          };
          const step = delta[e.key];
          if (Array.isArray(step)) {
            e.preventDefault();
            move(x + step[0], y + step[1]);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) move(50, 50);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          active.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          follow(e);
        }}
        onLostPointerCapture={() => (active.current = null)}
        onPointerMove={(e) => {
          if (active.current === e.pointerId || e.pointerType === "mouse")
            follow(e);
        }}
      >
        {photo}
        <span
          className="sk-glass"
          style={{
            left: "clamp(16%, " + x + "%, 84%)",
            top: "clamp(21%, " + y + "%, 79%)",
          }}
          aria-hidden="true"
        >
          <span>
            <i
              style={{
                width: scale * 100 + "cqw",
                height: scale * 100 + "cqh",
                left: "50%",
                top: "50%",
                transform: "translate(-" + x + "%, -" + y + "%)",
              }}
            >
              {photo}
            </i>
          </span>
          <b>{scale}×</b>
        </span>
      </button>
    </div>
  );
}
