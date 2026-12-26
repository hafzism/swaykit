"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupRallyTruck = motionStage(
  9.9,
  6.95,
  -2.08,
  0.28,
  -0.565,
  [["steer", -32, 32, 0], ["lift", 0, 100, 44], "drive", false],
  (
    {
      box,
      group,
      disc,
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
      beam,
      tire,
      windowGlass,
      red,
      light,
    },
    root,
    s,
  ) => {
    const chassis = group(root, 0, -0.46);
    const tires: { m: THREE.Group; joint: THREE.Group; front: boolean }[] = [];
    const springs: THREE.Group[] = [];
    for (const d of [-1, 1]) {
      for (const px of [-2.21, 2.31]) {
        const joint = group(root, px, -1, d * 1.34);
        tires.push({
          joint,
          front: px > 0,
          m: tire(joint, 0, 0, 0.057 * d, 1.01),
        });
        const spring = group(root, px, -1, d * 0.99);
        disc(spring, 0.13, 1.37, chrome, 0, 0.68);
        s.line(
          spring,
          Array.from({ length: 64 }, (_, i) => [
            0.217 * Math.cos(i * 0.7),
            i * 0.02,
            0.217 * Math.sin(i * 0.7),
          ]),
          0.047,
          red,
        );
        springs.push(spring);
      }
    }
    box(chassis, 6.65, 0.39, 2.281, 0.15, ink);
    box(chassis, 6.89, 1.07, 2.48, 0.189, enamel, 0, 0.598);
    box(chassis, 6.96, 0.25, 2.57, 0.072, ivory, 0, 0.72);
    box(chassis, 3.11, 1.27, 2.36, 0.236, windowGlass, -0.14, 1.674);
    box(chassis, 3.31, 0.21, 2.56, 0.076, enamel, -0.165, 2.31);
    for (const d of [-1, 1]) {
      beam(chassis, 1.22, 2.35, 1.68, 1.047, d * 1.147, 0.141, enamel);
      beam(chassis, -1.51, 2.35, -1.8, 1.04, d * 1.149, 0.141, enamel);
      box(chassis, 0.144, 1.31, 2.389, 0.046, enamel, -0.48, 1.677);
      box(chassis, 1.94, 0.186, 0.32, 0.052, rubber, -0.03, -0.11, d * 1.35);
      box(chassis, 0.41, 0.246, 0.38, 0.064, dark, 1.235, 1.576, d * 1.356);
      box(chassis, 0.44, 0.43, 0.586, 0.055, light, 3.31, 0.724, d * 0.903);
      box(chassis, 0.23, 0.36, 0.56, 0.069, red, -3.4, 0.64, d * 0.831);
      for (const px of [-2.18, 2.34])
        box(chassis, 2.24, 0.226, 0.71, 0.084, dark, px, 0.496, d * 1.29);
      beam(chassis, -3.3, 1.023, -1.578, 2.316, d * 0.995, 0.086, dark);
    }
    box(chassis, 0.16, 0.59, 1.23, 0.063, ink, 3.45, 0.642);
    for (let i = 0; i < 6; i++)
      box(
        chassis,
        0.13,
        0.5,
        0.038,
        0.012,
        steel,
        3.514,
        0.642,
        i * 0.18 - 0.45,
      );
    box(chassis, 0.46, 0.296, 2.89, 0.09, dark, 3.573, 0.11);
    box(chassis, 0.294, 0.1, 2, 0.047, ink, 0.61, 2.48);
    for (let i = 0; i < 4; i++) {
      const spot = group(chassis, 0.62, 2.68, i * 0.48 - 0.72);
      spot.rotation.y = Math.PI * 0.5;
      face(spot, 0.204, 0.28, dark);
      face(spot, 0.166, 0.033, light, 0, 0, 0.151);
    }
    stamp(chassis, 1.14, 0.842, 0.08, 0.728, 1.296, "27", "#151515", "#fff6df");
    hit(root, 0, 0.06, 0, 7.68, 4.42, 3.15, "xy");
    let t = 0;
    return ({ x, y, dt, active, reduced }) => {
      if (!reduced) t += dt * active;
      chassis.position.y = -0.59 + y * 0.008 + 0.058 * active * Math.sin(t * 8);
      chassis.rotation.z = 0.023 * active * Math.sin(t * 6);
      chassis.rotation.x = x * 0.002;
      springs.forEach((m) => (m.scale.y = (1 + chassis.position.y) / 1.14));
      tires.forEach(({ m, front, joint }) => {
        m.rotation.z = -t * 6;
        if (front) joint.rotation.y = (-x * Math.PI) / 180;
      });
      return !reduced && active > 0.001;
    };
  },
);
export default function RallyTruck({
  finish = "saffron",
  steer = 0,
  lift = 44,
  drive = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "vermilion" | "marine";
  steer?: number;
  lift?: number;
  drive?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupRallyTruck}
      settings={{ finish, steer, lift, drive, sound }}
      description="Rally Truck. Drag to steer and raise the suspension. Tap to drive. Hold to preview the alternate state. Left and right adjust steer. Up and down adjust lift. Space toggles drive. Home restores the starting position."
    />
  );
}
