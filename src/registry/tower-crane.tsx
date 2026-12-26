"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupTowerCrane = motionStage(
  10.13,
  8.96,
  -3.34,
  0.141,
  -0.32,
  [["trolley", 0, 100, 63], ["hoist", 0, 100, 40], "magnet", true],
  (
    {
      box,
      group,
      face,
      ball,
      stamp,
      hit,
      ink,
      steel,
      ivory,
      dark,
      enamel,
      orange,
      beam,
      cab,
      red,
      stripes,
      plinth,
    },
    root,
  ) => {
    plinth(root, 8.45, 2.344, -3.23);
    const mast = group(root, -1.555, -2.995);
    for (const x of [-0.433, 0.433])
      for (const z of [-0.4, 0.4])
        box(mast, 0.121, 5.522, 0.131, 0, enamel, x, 2.751, z);
    for (let j = 0; j < 6; j++) {
      for (const d of [-1, 1]) {
        beam(
          mast,
          -0.419,
          0.928 * j,
          0.429,
          0.928 * (j + 1),
          d * 0.402,
          0.103,
          enamel,
        );
        beam(
          mast,
          0.419,
          0.928 * j,
          -0.429,
          0.928 * (j + 1),
          d * 0.402,
          0.103,
          enamel,
        );
      }
      box(mast, 1.054, 0.104, 1.061, 0.039, dark, 0, j * 0.92);
    }
    box(mast, 1.58, 0.654, 1.514, 0.141, enamel, 0, 0.35);
    stripes(mast, 1.377, 0.338, 0, 0.33, 0.773);
    const jib = group(mast, 0, 5.691);
    for (const d of [-1, 1]) {
      for (const v of [-1, 1])
        box(jib, 8.73, 0.113, 0.107, 0, enamel, 1.39, d * 0.268, v * 0.428);
      for (let i = 0; i < 16; i++)
        beam(
          jib,
          -2.905 + i * 0.538,
          d * 0.254,
          -2.367 + i * 0.538,
          -d * 0.254,
          0.437,
          0.079,
          enamel,
        );
      beam(jib, -2.684, 0, 0, 1.177, d * 0.402, 0.049, ink);
      beam(jib, 0, 1.177, 5.36, 0.058, d * 0.402, 0.049, ink);
    }
    box(jib, 0.219, 1.244, 0.866, 0.061, enamel, 0, 0.64);
    box(jib, 1.22, 1.178, 0.904, 0.086, dark, -2.277, -0.131);
    for (let i = 0; i < 4; i++)
      box(jib, 0.263, 1.275, 0.936, 0.036, steel, -2.747 + i * 0.311, -0.143);
    cab(jib, 0.06, -0.539, 0.688, 1.221, 1.216, 0.914);
    ball(jib, 0.131, red, 0, 1.33, 0);
    hit(jib, 1.474, 0, 0, 8.856, 1.164, 0.98, "x");
    const sled = group(jib, 3, -0.332);
    box(sled, 0.736, 0.347, 0.798, 0.068, dark);
    face(sled, 0.2, 0.831, steel);
    const cords = [-0.172, 0.172].map((x) =>
      box(sled, 0.044, 1, 0.052, 0, dark, x),
    );
    const hook = group(sled);
    box(hook, 0.922, 0.384, 0.825, 0.114, ink);
    stripes(hook, 0.762, 0.221, 0, 0, 0.414);
    const load = group(root);
    box(load, 1.991, 1.274, 1.476, 0.066, orange);
    for (let i = 0; i < 9; i++)
      box(load, 0.088, 1.171, 1.531, 0, red, i * 0.203 - 0.808);
    box(load, 0.941, 0.467, 0.051, 0.024, ivory, 0, 0, 0.781);
    stamp(load, 0.832, 0.354, 0, 0, 0.809, "240 kg", "#201911");
    hit(load, 0, 0, 0, 2.238, 1.692, 1.612, "xy");
    hit(hook, 0, 0, 0, 1.504, 1.314, 1.086, "xy");
    hit(root, 1.464, 0.046, 0, 5.47, 4.99, 1.421, "xy");
    let velocity = 0;
    return ({ x, y, dt, on, reduced }) => {
      sled.position.x = 2.019 + x * 0.026;
      const drop = 4.489 - y * 0.038;
      cords.forEach((m) => {
        m.scale.y = drop;
        m.position.y = -drop / 2;
      });
      hook.position.y = -drop;
      load.position.x = -1.555 + sled.position.x;
      const floor = -2.332,
        target = on ? 2.364 - drop - 0.855 : floor;
      if (on || reduced) {
        load.position.y = target;
        velocity = 0;
      } else {
        velocity -= 19 * dt;
        load.position.y = Math.max(floor, load.position.y + dt * velocity);
        if (load.position.y === floor) velocity = 0;
      }
      return velocity !== 0;
    };
  },
);
export default function TowerCrane({
  finish = "saffron",
  trolley = 63,
  hoist = 40,
  magnet = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "vermilion" | "juniper";
  trolley?: number;
  hoist?: number;
  magnet?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTowerCrane}
      settings={{ finish, trolley, hoist, magnet, sound }}
      description="Tower Crane. Drag the cable to slide and hoist. Tap to release or pick up the crate. Hold to preview the alternate state. Left and right adjust trolley. Up and down adjust hoist. Space toggles magnet. Home restores the starting position."
    />
  );
}
