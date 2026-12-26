"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupLaunchTower = motionStage(
  7.1,
  9.66,
  -3.85,
  0.135,
  -0.34,
  [["gantry", 0, 100, 30], ["lift", 0, 100, 0], "ignition", false],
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
      dark,
      enamel,
      orange,
      beam,
      tube,
      red,
      light,
      stripes,
      plinth,
    },
    root,
  ) => {
    plinth(root, 5.36, 3.51, -3.633);
    stripes(root, 4.87, 0.241, 0, -3.633, 1.758);
    const tower = group(root, -1.52, -3.387, -0.49);
    for (const x of [-0.46, 0.46])
      for (const z of [-0.46, 0.46])
        box(tower, 0.135, 5.8, 0.134, 0.025, steel, x, 2.87, z);
    for (let i = 0; i < 6; i++) {
      box(tower, 1.24, 0.132, 1.24, 0.031, enamel, 0, i * 0.929 + 0.151);
      for (const d of [-1, 1])
        beam(
          tower,
          d * 0.446,
          0.151 + i * 0.929,
          -d * 0.445,
          1.063 + i * 0.929,
          0.441,
          0.08,
          chrome,
        );
    }
    box(tower, 1.31, 0.2, 1.28, 0.051, dark, 0, 5.72);
    ball(tower, 0.146, red, 0, 5.94, 0);
    const arms = [1.938, 4.57].map((y) => {
      const arm = group(tower, 0.22, y, 0.61);
      box(arm, 1.922, 0.337, 0.37, 0.056, enamel, 0.957);
      stripes(arm, 1.54, 0.254, 0.976, 0, 0.198);
      face(arm, 0.232, 0.442, dark);
      face(arm, 0.113, 0.471, chrome);
      hit(arm, 0.72, 0, 0, 2.12, 0.92, 0.71, "x");
      return arm;
    });
    hit(tower, 0, 2.886, 0, 1.42, 6.07, 1.37, "x");
    const vehicle = group(root, 1.02, -3.328);
    const jets: THREE.Group[] = [];
    for (const d of [-1, 0, 1]) {
      const booster = group(vehicle, d * 0.95);
      const r = d ? 0.384 : 0.65;
      const h = d ? 2.496 : 4.306;
      disc(booster, r, h, white, 0, 0.81 + h * 0.5);
      for (const y of [1.05, h + 0.48])
        disc(booster, r + 0.016, 0.167, dark, 0, y);
      tube(
        booster,
        0.066,
        r,
        d ? 0.896 : 1.289,
        enamel,
        0,
        h + 0.81 + (d ? 0.448 : 0.6445),
      );
      ball(booster, 0.067, chrome, 0, h + 0.81 + (d ? 0.896 : 1.289), 0);
      disc(booster, r, 0.265, enamel, 0, 0.758);
      tube(booster, r * 0.447, r * 0.763, 0.55, ink, 0, 0.368);
      disc(booster, r * 0.787, 0.11, steel, 0, 0.121);
      const plume = group(booster, 0, 0.104);
      tube(plume, r * 0.625, 0.08, 2.09, orange, 0, -1.04);
      tube(plume, r * 0.494, 0.026, 1.31, light, 0, -0.651, r * 0.199);
      jets.push(plume);
    }
    const label = stamp(
      vehicle,
      1.474,
      0.387,
      0,
      3.253,
      0.663,
      "X • 0 4",
      "#111d29",
    );
    label.item.rotation.z = Math.PI * 0.5;
    hit(vehicle, 0, 2.978, 0, 2.577, 6.21, 1.379, "y");
    return ({ x, y, active, time, reduced }) => {
      const extent = Math.max(x * 0.01, Math.min(1, y * 0.17));
      for (const arm of arms) arm.rotation.y = extent * 1.78;
      vehicle.position.y = -3.328 + 1.246 * y * 0.01;
      jets.forEach((p, i) => {
        p.visible = active > 0.01;
        p.scale.y =
          (0.054 + y * 0.0058) *
          active *
          (reduced ? 1 : 0.891 + 0.11 * Math.sin(time * 27 + i));
      });
      return active > 0.001 && !reduced;
    };
  },
);
export default function LaunchTower({
  finish = "vermilion",
  gantry = 30,
  lift = 0,
  ignition = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "marine" | "coal";
  gantry?: number;
  lift?: number;
  ignition?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLaunchTower}
      settings={{ finish, gantry, lift, ignition, sound }}
      description="Launch Tower. Drag the service arm away. Tap to ignite. Slide up to lift off. Hold to preview the alternate state. Left and right adjust gantry. Up and down adjust lift. Space toggles ignition. Home restores the starting position."
    />
  );
}
