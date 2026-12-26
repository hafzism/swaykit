"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupRescueHelicopter = motionStage(
  11,
  7.67,
  -2.5,
  0.23,
  0.34,
  [["bank", -14, 14, 0], ["altitude", 0, 100, 36], "rotors", false],
  (
    {
      box,
      group,
      disc,
      face,
      ball,
      hit,
      ink,
      chrome,
      steel,
      ivory,
      dark,
      enamel,
      beam,
      tube,
      windowGlass,
      hazard,
      red,
      light,
    },
    root,
    s,
  ) => {
    const fuselage = group(root, -0.92);
    ball(fuselage, 1.51, enamel, 0, 0, 0).scale.set(1.69, 1, 0.91);
    ball(fuselage, 1.39, windowGlass, -0.775, 0.14, 0).scale.set(
      1.405,
      0.966,
      0.967,
    );
    box(fuselage, 0.103, 1.78, 2.5, 0.037, enamel, -0.774, 0.24);
    box(fuselage, 1.48, 0.134, 2.49, 0.046, ivory, -0.334, -0.44);
    box(fuselage, 1.745, 1.82, 2.73, 0.31, enamel, 0.498, -0.089);
    box(fuselage, 1.18, 0.96, 2.81, 0.199, windowGlass, 0.446, 0.114);
    box(fuselage, 2.72, 0.781, 1.56, 0.29, enamel, 0.65, 1.165);
    for (let i = 0; i < 6; i++)
      box(
        fuselage,
        0.061,
        0.38,
        1.572,
        0.024,
        ink,
        1.44 - i * 0.152,
        1.22,
      ).rotation.z = -0.34;
    const tail = tube(fuselage, 0.224, 0.76, 4.25, enamel, 3.26, 0.554);
    tail.rotation.z = -1.36;
    box(fuselage, 0.581, 1.96, 0.196, 0.09, enamel, 5.048, 1.27).rotation.z =
      -0.21;
    box(fuselage, 0.66, 0.133, 1.82, 0.06, ivory, 4.163, 0.9);
    for (const d of [-1, 1]) {
      s.line(
        fuselage,
        [
          [-2.413, -1.39, d],
          [-1.965, -1.7, d],
          [1.912, -1.7, d],
        ],
        0.083,
        dark,
      );
      for (const x of [-0.973, 1.23])
        beam(fuselage, x, -1.69, x - 0.155, -0.68, d, 0.103, chrome);
    }
    disc(fuselage, 0.187, 0.739, steel, 0, 1.67);
    disc(fuselage, 0.346, 0.215, dark, 0, 1.868);
    const rotor = group(fuselage, 0, 2.061);
    disc(rotor, 0.311, 0.148, chrome);
    const fin = group(fuselage, 5.05, 1.254, 0.28);
    for (let i = 0; i < 3; i++) {
      const arm = group(rotor);
      arm.rotation.y = 2.094 * i + 0.12;
      box(arm, 4.09, 0.086, 0.264, 0.037, ink, 2.06);
      box(arm, 0.238, 0.089, 0.27, 0.03, hazard, 3.914);
      const tip = group(fin);
      tip.rotation.z = 2.094 * i;
      box(tip, 0.85, 0.169, 0.067, 0.03, ivory, 0.42);
      box(tip, 0.23, 0.174, 0.074, 0.028, red, 0.721);
    }
    face(fin, 0.165, 0.21, chrome);
    ball(fuselage, 0.169, light, -2.069, -0.71, 0.25);
    face(fuselage, 0.377, 0.095, ivory, 1.221, -0.328, 1.357);
    for (let i = 0; i < 2; i++)
      box(
        fuselage,
        0.112,
        0.514,
        0.05,
        0,
        red,
        1.221,
        -0.328,
        1.418,
      ).rotation.z = i * 1.571;
    hit(fuselage, 1.49, 0.155, 0, 8.25, 4.024, 2.59, "xy");
    let spin = 0;
    return ({ x, y, active, dt, reduced }) => {
      if (!reduced) spin += dt * active * 12;
      rotor.rotation.y = spin;
      fin.rotation.z = spin * 2.17;
      fuselage.position.y =
        -0.54 + y * 0.0093 + 0.051 * active * Math.sin(spin * 0.3);
      fuselage.rotation.z = x * 0.01745;
      return active > 0.001 && !reduced;
    };
  },
);
export default function RescueHelicopter({
  finish = "vermilion",
  bank = 0,
  altitude = 36,
  rotors = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "saffron" | "juniper";
  bank?: number;
  altitude?: number;
  rotors?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupRescueHelicopter}
      settings={{ finish, bank, altitude, rotors, sound }}
      description="Rescue Helicopter. Drag to bank and climb. Tap to spin up both rotors. Hold to preview the alternate state. Left and right adjust bank. Up and down adjust altitude. Space toggles rotors. Home restores the starting position."
    />
  );
}
