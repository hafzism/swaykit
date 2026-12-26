"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";
import { posterArt } from "../lib/atelier-graphics";

const setupScreenPrint = benchStage(
  8.8,
  7.1,
  -3.03,
  0.69,
  0.18,
  (
    {
      v,
      n,
      change,
      ink,
      white,
      steel,
      orange,
      brass,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      screw,
      stamp,
    },
    r,
    s,
  ) => {
    const bed = group(r);
    bed.rotation.x = -0.34;
    box(bed, 6.62, 6.38, 0.45, 0.17, dark, 0, 0, -0.37);
    box(bed, 5.78, 5.98, 0.13, 0.06, white, 0, 0, -0.11);
    const a = s.artwork(400, 500);
    s.plane(bed, 4.44, 5.55, a.mat, 0, 0, 0.01, "screen");
    for (const d of [-1, 1]) {
      box(bed, 0.52, 6.62, 0.49, 0.09, enamel, d * 2.89, 0, 0.21, "screen");
      box(bed, 5.37, 0.43, 0.49, 0.09, enamel, 0, d * 3.09, 0.21, "screen");
      for (const k of [-1, 1]) {
        screw(bed, 2.9 * d, 3.07 * k, 0.47, 0.13);
        box(bed, 0.92, 0.58, 0.29, 0.08, steel, 3.32 * d, 2.12 * k, 0.43);
        screw(bed, 3.49 * d, 2.12 * k, 0.58, 0.12);
      }
      disc(bed, 0.093, 5.64, steel, d * 2.39, 0, 0.25);
      hit(bed, d * 3.07, 0, 0.37, 1.49, 6.36, 0.81, "screen");
    }
    const blade = group(bed);
    box(blade, 4.55, 0.22, 0.09, 0.04, ink, 0, -0.14, 0.09);
    box(blade, 4.59, 0.35, 0.28, 0.09, orange, 0, 0, 0.25);
    box(blade, 4.96, 0.59, 0.35, 0.12, brass, 0, 0.25, 0.46);
    box(blade, 2.71, 0.58, 0.58, 0.19, dark, 0, 0.31, 0.68);
    stamp(blade, 2.1, 0.3, 0, 0.31, 0.99, "PULL   ↓");
    hit(blade, 0, 0.1, 0.36, 5.49, 1.56, 1.55, "blade");
    let prev = "",
      start = 0,
      coverage = n("pass");
    function next() {
      s.set({
        screen:
          v.screen === "orbit"
            ? "pulse"
            : v.screen === "pulse"
              ? "wave"
              : "orbit",
      });
    }
    return {
      press() {
        start = n("pass");
      },
      drag(e) {
        change("pass", start - e.dy * 19, 0, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "screen") next();
          else s.set({ pass: start > 80 ? 0 : 100 });
        }
      },
      key(k) {
        if (k === " " || k === "Enter") next();
        else
          change(
            "pass",
            n("pass") + (k === "ArrowUp" || k === "ArrowLeft" ? -6 : 6),
            0,
            100,
          );
      },
      draw(dt, _, reduced) {
        coverage = reduced
          ? n("pass")
          : THREE.MathUtils.damp(coverage, n("pass"), 18, dt);
        blade.position.y = 2.91 - coverage * 0.055;
        const id = Math.round(coverage) + String(v.screen) + v.finish;
        if (id !== prev) {
          prev = id;
          posterArt(
            a.ctx,
            String(v.screen),
            v.finish === "juniper"
              ? "#17433a"
              : v.finish === "sky"
                ? "#0f4d9d"
                : "#a72728",
            coverage / 100,
          );
          a.texture.needsUpdate = true;
        }
        return Math.abs(n("pass") - coverage) > 0.05;
      },
    };
  },
);

export default function ScreenPrint({
  finish = "juniper",
  pass = 66,
  screen = "orbit",
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "sky" | "oxblood";
  pass?: number;
  screen?: "orbit" | "pulse" | "wave";
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupScreenPrint}
      settings={{ finish, pass, screen }}
      description="Screen Print. Pull the squeegee down to transfer ink · Tap the frame to change screens. Arrows pull the blade and Space switches the stencil."
    />
  );
}
