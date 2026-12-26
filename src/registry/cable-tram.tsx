"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupCableTram = motionStage(
  10,
  7.9,
  -3.12,
  0.14,
  -0.22,
  [["position", 0, 100, 50], ["sway", -18, 18, 0], "open", false],
  (
    {
      box,
      group,
      face,
      stamp,
      hit,
      ink,
      chrome,
      rubber,
      steel,
      ivory,
      dark,
      enamel,
      windowGlass,
    },
    root,
    s,
  ) => {
    const line = group(root, 0, 2.63);
    line.rotation.z = 0.125;
    for (const d of [-1, 1])
      box(line, 9.46, 0.062, 0.061, 0.024, ink, 0, 0, d * 0.2);
    const carriage = group(line);
    box(carriage, 2.31, 0.35, 0.55, 0.09, dark, 0, -0.31);
    const rollers = [-0.85, -0.31, 0.31, 0.85].map((x) => {
      const m = group(carriage, x, 0.044);
      face(m, 0.245, 0.56, steel);
      face(m, 0.184, 0.61, dark);
      box(m, 0.25, 0.044, 0.045, 0, chrome, 0, 0, 0.318);
      return m;
    });
    const cabin = group(carriage, 0, -0.37);
    s.line(
      cabin,
      [
        [0, 0, 0],
        [0.17, -0.31, 0],
        [0.14, -0.74, 0],
        [-0.46, -1.13, 0],
        [0, -1.45, 0],
      ],
      0.106,
      dark,
    );
    face(cabin, 0.18, 0.69, chrome);
    box(cabin, 1.72, 0.2, 0.53, 0.081, ink, 0, -1.43);
    box(cabin, 3.94, 2.98, 2.38, 0.42, enamel, 0, -3);
    box(cabin, 4.05, 1.77, 2.47, 0.27, windowGlass, 0, -2.7);
    box(cabin, 3.91, 0.25, 2.38, 0.11, ivory, 0, -1.62);
    box(cabin, 3.64, 0.12, 2.13, 0.05, dark, 0, -4.48);
    box(cabin, 1.56, 2.67, 0.12, 0.051, rubber, 0, -3.04, 1.211);
    box(cabin, 1.45, 0.46, 0.11, 0.02, dark, 0, -3.95, 1.279);
    for (let i = 0; i < 5; i++)
      box(cabin, 1.42, 0.032, 0.022, 0, steel, 0, -4.13 + i * 0.086, 1.35);
    const doors = [-1, 1].map((d) => {
      box(cabin, 0.1, 2.43, 2.48, 0.031, enamel, d * 1.74, -2.91);
      const panel = group(cabin, 0, -3, 1.36);
      box(panel, 0.785, 2.64, 0.11, 0.045, enamel);
      box(panel, 0.66, 1.62, 0.13, 0.05, windowGlass, 0, 0.3);
      box(panel, 0.055, 2.63, 0.15, 0.023, dark, -d * 0.36);
      box(panel, 0.044, 0.4, 0.066, 0.022, steel, -d * 0.24, -0.73, 0.086);
      return panel;
    });
    stamp(cabin, 0.69, 0.43, 1.37, -4.026, 1.196, "08");
    for (const d of [-1, 1])
      box(cabin, 0.99, 0.088, 0.08, 0.022, ivory, d * 1.367, -3.72, 1.19);
    hit(cabin, 0, -2.86, 0, 4.2, 3.6, 2.85, "xy");
    hit(carriage, 0, 0, 0, 2.72, 1.12, 0.74, "x");
    let delay = 0;
    return ({ x, y, active, dt, reduced }) => {
      const delta = (x - 50) * 0.047 - carriage.position.x;
      delay = reduced ? 0 : THREE.MathUtils.damp(delay, -delta * 0.34, 5, dt);
      carriage.position.x = (x - 50) * 0.047;
      // Limit the swing as the car approaches either end of the visible cable.
      const freedom =
        1 - 0.92 * THREE.MathUtils.smoothstep(Math.abs(x - 50), 16, 50);
      cabin.rotation.z =
        -0.125 +
        THREE.MathUtils.clamp(y * 0.01745 + delay, -0.34, 0.34) * freedom;
      doors.forEach(
        (p, i) => (p.position.x = (i ? 1 : -1) * (0.406 + 0.785 * active)),
      );
      rollers.forEach((m) => (m.rotation.z = -x * 0.32));
      return Math.abs(delay) > 0.0005;
    };
  },
);
export default function CableTram({
  finish = "vermilion",
  position = 50,
  sway = 0,
  open = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "saffron" | "marine";
  position?: number;
  sway?: number;
  open?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupCableTram}
      settings={{ finish, position, sway, open, sound }}
      description="Cable Tram. Slide the gondola along the cable. Drag up to swing it. Tap to open the doors. Hold to preview the alternate state. Left and right adjust position. Up and down adjust sway. Space toggles open. Home restores the starting position."
    />
  );
}
