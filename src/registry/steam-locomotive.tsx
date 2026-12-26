"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupSteamLocomotive = motionStage(
  10.2,
  7.64,
  -2.42,
  0.18,
  -0.42,
  [["throttle", 5, 100, 36], ["cutoff", 0, 100, 48], "running", false],
  (
    {
      box,
      group,
      disc,
      face,
      ball,
      stamp,
      hit,
      ink,
      chrome,
      white,
      steel,
      brass,
      dark,
      enamel,
      tube,
      windowGlass,
      red,
    },
    root,
    s,
  ) => {
    const track = group(root, 0, -2.3);
    for (let i = 0; i < 15; i++)
      box(track, 0.27, 0.12, 2.72, 0.04, s.finish(0x753d21), i * 0.63 - 4.41);
    for (const d of [-1, 1])
      box(track, 9.49, 0.14, 0.11, 0.022, steel, 0, 0.115, d * 0.934);
    const coach = group(root, 0, -0.71);
    box(coach, 7.95, 0.41, 2.06, 0.12, dark);
    box(coach, 8.01, 0.142, 2.19, 0.054, red, 0, 0.225);
    const boiler = group(coach, 1.18, 1.33);
    boiler.rotation.z = -Math.PI * 0.5;
    disc(boiler, 1.01, 4.96, enamel);
    for (const pos of [-1.71, -0.83, 0.02, 0.85, 1.67])
      disc(boiler, 1.042, 0.074, brass, 0, pos);
    disc(boiler, 1.031, 0.73, dark, 0, 2.19);
    disc(boiler, 0.88, 0.24, chrome, 0, 2.56);
    disc(boiler, 0.794, 0.25, ink, 0, 2.61);
    disc(boiler, 0.292, 0.17, brass, 0, 2.78);
    box(coach, 2.35, 2.65, 2.23, 0.13, enamel, -2.6, 1.59);
    box(coach, 2.74, 0.249, 2.566, 0.114, ink, -2.6, 2.99);
    for (const d of [-1, 1]) {
      box(coach, 1.76, 1.14, 0.1, 0.05, brass, -2.58, 2.11, 1.11 * d);
      box(coach, 1.61, 1, 0.11, 0.053, windowGlass, -2.58, 2.11, 1.119 * d);
      box(coach, 0.1, 1.09, 0.18, 0.028, enamel, -2.57, 2.11, 1.12 * d);
      box(coach, 4.55, 0.069, 0.07, 0, steel, 1.16, 1.45, d * 1.082);
      face(coach, 0.186, 0.31, steel, -3.88, -0.45, d * 0.93);
    }
    stamp(
      coach,
      1.2,
      0.46,
      -2.66,
      0.919,
      1.121,
      "Nº 219",
      "#ffe7a1",
      "#201e18",
    );
    tube(coach, 0.443, 0.263, 0.92, dark, 2.62, 2.686);
    disc(coach, 0.498, 0.19, brass, 2.62, 3.17);
    disc(coach, 0.35, 0.54, brass, -0.42, 2.463);
    ball(coach, 0.36, brass, -0.42, 2.705, 0).scale.y = 0.52;
    disc(coach, 0.24, 0.41, brass, 1.05, 2.44);
    const axles: THREE.Group[] = [],
      rods: THREE.Group[] = [];
    for (const d of [-1, 1]) {
      for (const x of [-2.87, -1.086, 0.69, 2.95]) {
        const m = group(coach, x, -0.608, d * 0.93);
        if (x > 2) {
          m.scale.setScalar(0.69);
          m.position.y -= 0.248;
        }
        face(m, 0.814, 0.24, chrome);
        face(m, 0.715, 0.265, dark);
        for (let i = 0; i < 7; i++)
          box(m, 1.35, 0.065, 0.28, 0, red).rotation.z = i * 0.449;
        face(m, 0.23, 0.33, brass);
        axles.push(m);
      }
      const rod = group(coach, -1.09, -0.608, d * 1.17);
      box(rod, 3.77, 0.16, 0.11, 0.047, steel);
      for (const px of [-1.78, 0, 1.78]) face(rod, 0.11, 0.16, brass, px);
      rods.push(rod);
      box(coach, 1.51, 0.517, 0.47, 0.12, dark, 2.145, -0.17, d * 1.18);
    }
    hit(coach, 0, 0.66, 0, 8.14, 4.22, 2.47, "xy");
    const smoke = Array.from({ length: 7 }, () =>
      ball(root, 0.256, white, 0, 0, 0),
    );
    let angle = 0;
    return ({ x, y, active, reduced, dt }) => {
      if (!reduced) angle += active * dt * (0.6 + x * 0.098);
      axles.forEach(
        (m, i) => (m.rotation.z = -angle * (i % 4 === 3 ? 1.45 : 1)),
      );
      rods.forEach((m) => {
        m.position.x = -1.09 + 0.44 * Math.cos(angle);
        m.position.y = -0.608 - 0.44 * Math.sin(angle);
      });
      smoke.forEach((m, i) => {
        const u = (angle * 0.18 + i / 7) % 1;
        m.visible = active > 0.01;
        m.position.set(
          2.62 - u * (1 + y * 0.03),
          2.54 + 0.72 * u,
          0.14 * Math.sin(i),
        );
        m.scale.setScalar(Math.sin(u * Math.PI) * active * (0.38 + y * 0.011));
      });
      return active > 0.001 && !reduced;
    };
  },
);
export default function SteamLocomotive({
  finish = "juniper",
  throttle = 36,
  cutoff = 48,
  running = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "oxblood" | "coal";
  throttle?: number;
  cutoff?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSteamLocomotive}
      settings={{ finish, throttle, cutoff, running, sound }}
      description="Steam Locomotive. Tap to drive the wheels. Drag to adjust speed and steam. Hold to preview the alternate state. Left and right adjust throttle. Up and down adjust cutoff. Space toggles running. Home restores the starting position."
    />
  );
}
