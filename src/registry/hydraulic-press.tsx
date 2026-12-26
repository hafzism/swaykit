"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupHydraulicPress = benchStage(
  7.65,
  7,
  -2.95,
  0.15,
  0.28,
  (
    {
      v,
      n,
      group,
      box,
      disc,
      stamp,
      chrome,
      enamel,
      dark,
      ring,
      ball,
      hit,
      screw,
      base,
      change,
    },
    r,
    s,
  ) => {
    base(r, 5.24, 0.57, 2.56, -2.56);
    for (const x of [-2, 2]) {
      disc(r, 0.188, 4.92, chrome, x, 0);
      for (const y of [2.3, -2.21]) disc(r, 0.298, 0.2, dark, x, y);
    }
    box(r, 5.24, 0.86, 2, 0.12, enamel, 0, 2.36);
    stamp(
      r,
      2.61,
      0.35,
      -0.52,
      2.36,
      1.02,
      "H Y D R A   80",
      "#fff",
      "#181b1a",
    );
    const display = stamp(
      r,
      0.93,
      0.38,
      1.49,
      2.36,
      1.02,
      "",
      "#ffca65",
      "#111",
    );
    for (const x of [-2.26, 2.26]) screw(r, x, 2.36, 1.02);
    disc(r, 0.82, 0.82, dark, 0, 1.63);
    const ram = group(r);
    disc(ram, 0.56, 2, chrome, 0, 0.99);
    box(ram, 4.63, 0.43, 1.96, 0.072, dark);
    for (let i = -8; i < 9; i++)
      box(ram, 0.135, 0.35, 0.02, 0, enamel, i * 0.246, 0, 0.989).rotation.z =
        -0.41;
    hit(r, 0, 0.91, 0, 5.5, 4, 2, "pump");
    const sample = group(r, 0, -1.2);
    const mat = s.finish(0xda3f7a, 0.09, 0.43);
    const shapes = [
      ball(sample, 1, mat, 0, 0, 0),
      box(sample, 1.83, 2, 1.77, 0.36, s.finish(0x20a677)),
      ring(sample, 0.74, 0.27, s.finish(0x663df1)),
    ];
    hit(sample, 0, 0, 0.32, 2.25, 2.12, 1.81, "switch");
    disc(r, 1.72, 0.13, dark, 0, -2.205);
    const styles = ["ball", "cube", "ring"];
    let pressure = n("pressure"),
      pulse = 0;
    function swap() {
      s.set({ sample: styles[(styles.indexOf(String(v.sample)) + 1) % 3] });
    }
    return {
      press(e) {
        if (e.part === "switch") swap();
      },
      key(k) {
        if (k === "Enter") swap();
        else if (k === " ") pulse = 1;
        else
          change(
            "pressure",
            n("pressure") + (k === "ArrowUp" ? 10 : -10),
            0,
            100,
          );
      },
      draw(dt, e) {
        pulse -= dt;
        const target = e?.part === "pump" || pulse > 0 ? 100 : n("pressure");
        pressure = THREE.MathUtils.damp(pressure, target, 7, dt);
        const h = 1 - pressure * 0.0078;
        sample.scale.set(h ** -0.34, h, h ** -0.34);
        sample.position.y = -2.14 + h;
        ram.position.y = -1.93 + 2 * h;
        shapes.forEach((m, i) => (m.visible = styles[i] === v.sample));
        display.print(Math.round(pressure) + "%");
        return pulse > 0 || Math.abs(pressure - target) > 0.04;
      },
    };
  },
);

export default function HydraulicPress({
  finish = "saffron",
  sample = "ball",
  pressure = 14,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "vermilion" | "marine";
  sample?: "ball" | "cube" | "ring";
  pressure?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupHydraulicPress}
      settings={{ finish, sample, pressure }}
      description="Hydraulic Press. Hold the crossbar or Space to press. Tap the sample or Enter for a new shape. Use arrows for pressure."
    />
  );
}
