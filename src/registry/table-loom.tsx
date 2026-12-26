"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupTableLoom = benchStage(
  8.6,
  7.4,
  -3.12,
  0.22,
  -0.21,
  (
    {
      v,
      n,
      change,
      steel,
      brass,
      ivory,
      enamel,
      group,
      box,
      disc,
      hit,
      ring,
      ball,
      screw,
      stamp,
      click,
    },
    r,
    s,
  ) => {
    const g = group(r);
    g.rotation.x = -0.11;
    const wood = s.finish(0xb97437, 0.09, 0.48),
      oak = s.finish(0x7a4624, 0.11, 0.39);
    for (const d of [-1, 1]) {
      box(g, 0.61, 5.84, 0.86, 0.15, wood, d * 3.06, 0);
      box(g, 0.65, 1.26, 1.79, 0.13, oak, d * 3.06, -2.3, -0.35);
      for (const k of [-1, 1]) screw(g, 3.06 * d, 2.28 * k, 0.43, 0.14);
      disc(g, 0.33, 7.14, enamel, 0, 2.34 * d).rotation.z = Math.PI / 2;
      disc(g, 0.18, 7.48, brass, 0, 2.34 * d).rotation.z = Math.PI / 2;
    }
    for (let i = 0; i < 25; i++) disc(g, 0.042, 4.46, ivory, (i - 12) * 0.201);
    const a = s.artwork(500, 460),
      c = a.ctx;
    s.plane(g, 5.02, 4.44, a.mat, 0, 0, 0.13, "fabric");
    const mover = group(g);
    box(mover, 5.94, 0.15, 0.21, 0.06, steel, 0, 0.04, 0.29);
    const shuttle = group(mover, 0, 0, 0.62);
    const spindle = ball(shuttle, 0.42, oak, 0, 0, 0, "thread");
    spindle.scale.set(2.89, 0.75, 0.64);
    box(shuttle, 1.91, 0.44, 0.24, 0.12, wood, 0, 0, 0.08);
    disc(shuttle, 0.28, 1.18, enamel, 0, 0, 0.16).rotation.z = 1.57;
    for (let i = 0; i < 13; i++)
      ring(shuttle, 0.276, 0.024, ivory, (i - 6) * 0.09, 0, 0.159).rotation.y =
        1.57;
    hit(shuttle, 0, 0, 0, 2.86, 1.39, 1.32, "thread");
    const plate = stamp(g, 2.39, 0.28, 0, -2.36, 0.34, "");
    const colours = ["#d14a2b", "#163756", "#fae3b0", "#de922b"];
    function paint() {
      c.clearRect(0, 0, 500, 460);
      for (let y = 0; y < n("rows"); y++) {
        for (let x = 0; x < 25; x++) {
          const sel =
            v.weave === "check"
              ? Math.floor(x / 3) + Math.floor(y / 3)
              : v.weave === "zigzag"
                ? Math.floor((Math.abs((x % 10) - 5) + y) / 3)
                : Math.floor((x + y) / 3);
          const px = 20 * x,
            py = 460 - 23 * (y + 1);
          c.fillStyle = colours[sel % 4];
          c.fillRect(px, py, 20, 23);
          c.fillStyle = "#0003";
          c.fillRect(px, py + 20, 20, 3);
          c.fillRect(px, py, 2, 23);
          c.fillStyle = "#fff4";
          c.fillRect(px, py + 3, 20, 3);
          if ((x + y) % 2) c.fillRect(px + 7, py, 7, 23);
        }
      }
      a.texture.needsUpdate = true;
    }
    let prev = "",
      target = -1.72,
      start = 0;
    function addRow() {
      if (n("rows") === 20) s.set({ rows: 0 });
      else change("rows", n("rows") + 1, 0, 20);
      target = -target;
      click("wood");
    }
    function next() {
      s.set({
        weave:
          v.weave === "check"
            ? "zigzag"
            : v.weave === "zigzag"
              ? "twill"
              : "check",
      });
    }
    return {
      press() {
        start = shuttle.position.x;
      },
      drag(e) {
        if (e.part === "thread")
          shuttle.position.x = THREE.MathUtils.clamp(start + e.dx, -1.72, 1.72);
      },
      release(e, cancel) {
        if (cancel) return;
        if (e.part === "fabric") {
          if (!e.moved) next();
        } else if (
          !e.moved ||
          Math.sign(shuttle.position.x) !== Math.sign(start)
        )
          addRow();
      },
      key(k) {
        if (k === "Enter") next();
        else if (k === "ArrowLeft" || k === "ArrowDown")
          change("rows", n("rows") - 1, 0, 20);
        else addRow();
      },
      draw(dt, held, reduced) {
        const id = String(v.weave) + n("rows");
        if (id !== prev) {
          prev = id;
          paint();
          plate.print(String(v.weave).toUpperCase() + " · " + n("rows"));
        }
        mover.position.y = Math.min(1.67, -1.91 + n("rows") * 0.215);
        if (held?.part !== "thread")
          shuttle.position.x = reduced
            ? target
            : THREE.MathUtils.damp(shuttle.position.x, target, 14, dt);
        return Math.abs(shuttle.position.x - target) > 0.009;
      },
    };
  },
);

export default function TableLoom({
  finish = "marine",
  rows = 12,
  weave = "twill",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "juniper" | "vermilion";
  rows?: number;
  weave?: "twill" | "check" | "zigzag";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTableLoom}
      settings={{ finish, rows, weave, sound }}
      description="Table Loom. Slide the shuttle across the loom · Tap the fabric to change the weave. Arrows add or remove rows, Space passes the shuttle and Enter changes weave."
    />
  );
}
