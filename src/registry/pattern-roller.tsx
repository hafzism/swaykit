"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupPatternRoller = benchStage(
  8.9,
  7.2,
  -2.88,
  0.46,
  -0.24,
  (
    {
      n,
      change,
      ink,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      stamp,
    },
    r,
    s,
  ) => {
    r.position.x = -0.34;
    const tray = group(r);
    tray.rotation.x = -0.47;
    box(tray, 7.24, 5.52, 0.38, 0.2, steel, 0, 0, -0.29);
    box(tray, 7.03, 5.29, 0.18, 0.06, ivory, 0, 0, -0.06, "paper");
    const a = s.artwork(700, 514),
      c = a.ctx;
    s.plane(tray, 6.85, 5.06, a.mat, 0, 0, 0.046);
    const tool = group(tray);
    disc(tool, 0.53, 5.03, enamel, 0, 0, 0.585);
    disc(tool, 0.25, 5.47, brass, 0, 0, 0.585);
    for (const sign of [-1, 1]) {
      const end = group(tool, 0, sign * 2.72, 0.585);
      disc(end, 0.16, 0.43, ink);
      box(end, 1.26, 0.14, 0.25, 0.052, steel, 0.59, 0, 0.35);
      box(end, 0.15, 0.14, 0.71, 0.049, steel, 0, 0, 0.1);
    }
    disc(tool, 0.16, 5.55, steel, 1.22, 0, 0.91);
    disc(tool, 0.31, 2.52, dark, 1.22, 0, 0.91);
    const rotary = group(tool, 0, 0, 0.585);
    for (let i = 0; i < 12; i++) {
      const g = group(rotary);
      g.rotation.y = (i * Math.PI) / 6;
      box(g, 0.05, 5.01, 0.032, 0, ivory, 0, 0, 0.536);
    }
    hit(tool, 0.2, 0, 0.58, 2.69, 5.72, 1.21, "roll");
    const band = stamp(
      tray,
      1.63,
      0.29,
      -2.34,
      2.12,
      0.061,
      "",
      "#202020",
      "#f0e9c9",
    );
    let start = 0,
      prev = "",
      amount = n("spread");
    function next() {
      s.set({ repeatCount: n("repeatCount") >= 9 ? 3 : n("repeatCount") + 1 });
    }
    function paint() {
      const step = 655 / n("repeatCount");
      c.clearRect(0, 0, 700, 514);
      c.save();
      c.beginPath();
      c.rect(16, 16, amount * 6.57, 482);
      c.clip();
      c.fillStyle = "#f7d99e";
      c.fillRect(0, 0, 700, 514);
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 8; j++) {
          c.save();
          c.translate(16 + step * i, 16 + step * j);
          c.fillStyle = (i + j) % 2 ? "#e76337" : "#224c5b";
          c.fillRect(0, 0, step, step);
          c.fillStyle = "#ffd480";
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, step * 0.94, 0, Math.PI / 2);
          c.fill();
          c.fillStyle = (i + j) % 2 ? "#ce3423" : "#145b5c";
          c.beginPath();
          c.arc(step * 0.34, step * 0.34, step * 0.23, 0, 2 * Math.PI);
          c.fill();
          c.restore();
        }
      c.restore();
      a.texture.needsUpdate = true;
    }
    return {
      press() {
        start = n("spread");
      },
      drag(e) {
        change("spread", start + e.dx * 15.3, 0, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "paper") next();
          else s.set({ spread: start > 55 ? 0 : 100 });
        }
      },
      key(k) {
        if (k === " " || k === "Enter") next();
        else
          change("spread", n("spread") + (k === "ArrowLeft" ? -5 : 5), 0, 100);
      },
      draw(dt, _, reduced) {
        amount = reduced
          ? n("spread")
          : THREE.MathUtils.damp(amount, n("spread"), 19, dt);
        tool.position.x = -3.26 + amount * 0.0643;
        rotary.rotation.y = tool.position.x / 0.53;
        const id = Math.round(amount) + ":" + n("repeatCount");
        if (id !== prev) {
          prev = id;
          paint();
          band.print("R · " + n("repeatCount") + " ×");
        }
        return Math.abs(n("spread") - amount) > 0.06;
      },
    };
  },
);

export default function PatternRoller({
  finish = "saffron",
  spread = 51,
  repeatCount = 5,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "marine" | "vermilion";
  spread?: number;
  repeatCount?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPatternRoller}
      settings={{ finish, spread, repeatCount }}
      description="Pattern Roller. Drag the roller across the sheet · Tap paper to switch repeats. Arrows roll the pattern and Space changes repeat count."
    />
  );
}
