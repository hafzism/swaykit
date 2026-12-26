"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupBenchVise = benchStage(
  10.5,
  6.65,
  -2.52,
  0.32,
  -0.34,
  (
    {
      n,
      group,
      base,
      box,
      disc,
      ball,
      screw,
      steel,
      chrome,
      enamel,
      dark,
      ink,
      stamp,
      hit,
      change,
    },
    r,
  ) => {
    r.position.x = -0.86;
    base(r, 4.9, 0.48, 3.06, -1.85, dark);
    disc(r, 1.8, 0.29, steel, 0, -1.52);
    hit(r, 0, -1.73, 0, 5.2, 1.33, 3.41, "rotate");
    const vise = group(r);
    disc(vise, 1.58, 0.6, enamel, 0, -1.14);
    box(vise, 3.24, 1.74, 1.85, 0.22, enamel, -0.38, -0.27);
    stamp(vise, 1.18, 0.34, -0.58, -0.49, 0.935, "B • 06");
    const moving = group(vise);
    box(moving, 4.5, 0.74, 1.24, 0.081, steel, -1.59, -0.18);
    for (const sign of [-1, 1]) {
      const jaw = sign === -1 ? group(vise, -1.37) : moving;
      box(jaw, 1.27, 1.89, 1.82, 0.25, enamel, 0, 0.47);
      box(jaw, 1.36, 0.56, 2.28, 0.11, enamel, 0, 1.32);
      box(jaw, 0.24, 0.65, 2.36, 0.04, steel, -sign * 0.67, 1.42);
      for (let i = 0; i < 19; i++)
        box(
          jaw,
          0.19,
          0.025,
          0.033,
          0.005,
          dark,
          -sign * 0.67,
          1.75,
          0.12 * (i - 9),
        );
      screw(jaw, 0, 1.32, 1.14);
    }
    const handle = group(moving, 1.2, -0.18);
    disc(handle, 0.32, 1, chrome, -0.24).rotation.z = 1.571;
    disc(handle, 0.088, 2.92, chrome);
    for (const y of [-1.46, 1.46]) ball(handle, 0.21, ink, 0, y, 0);
    hit(moving, 0.65, 0.11, 0, 2.64, 3.4, 2.6, "move");
    hit(vise, -0.79, 0.38, 0, 2.54, 2.45, 2.6, "move");
    let start = 0;
    function toggle() {
      change("gap", n("gap") > 10 ? 0 : 100, 0, 100);
    }
    function swivel() {
      change("swivel", n("swivel") > 0 ? -14 : 18, -20, 20);
    }
    return {
      press(e) {
        start = n(e.part === "rotate" ? "swivel" : "gap");
      },
      drag(e) {
        if (e.part === "rotate") change("swivel", start + e.dx * 10, -20, 20);
        else change("gap", start + e.dx * 43 - e.dy * 29, 0, 100);
      },
      release(e, c) {
        if (!c && !e.moved) {
          if (e.part === "rotate") swivel();
          else toggle();
        }
      },
      key(k) {
        if (k === "Enter") swivel();
        else if (k === " ") toggle();
        else change("gap", n("gap") + (k === "ArrowLeft" ? -5 : 5), 0, 100);
      },
      draw() {
        const d = 0.21 + (2.4 * n("gap")) / 100;
        moving.position.x = d;
        handle.rotation.x = d * 5.6;
        vise.rotation.y = THREE.MathUtils.degToRad(n("swivel"));
        return false;
      },
    };
  },
);

export default function BenchVise({
  finish = "sky",
  gap = 61,
  swivel = 0,
  ...events
}: InstrumentProps & {
  finish?: "sky" | "vermilion" | "coal";
  gap?: number;
  swivel?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupBenchVise}
      settings={{ finish, gap, swivel }}
      description="Bench Vise. Drag the handle or use the arrows to set the jaws. Space toggles the gap and Enter swivels the base."
    />
  );
}
