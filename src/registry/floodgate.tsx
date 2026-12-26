"use client";

import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupFloodgate = motionStage(
  10.84,
  8.3,
  -2.414,
  0.301,
  -0.321,
  [["inflow", 0, 100, 74], ["opening", 0, 100, 51], "pump", true],
  (
    {
      box,
      group,
      disc,
      ring,
      ball,
      stamp,
      hit,
      ink,
      chrome,
      white,
      steel,
      dark,
      enamel,
      red,
      stripes,
      sea,
    },
    root,
    s,
  ) => {
    root.position.set(-0.244, 0, 0);
    const water = s.finish(0x1888a5, 0.336, 0.184);
    sea(root, 8.48, 5.944, -2.467);
    const gate = group(root, 0, -1.076, 0.237);
    box(gate, 4.725, 2.645, 0.346, 0.114, enamel);
    for (let i = 0; i < 6; i++)
      box(gate, 4.769, 0.116, 0.2, 0.031, steel, 0, -1.075 + i * 0.435, 0.183);
    box(gate, 1.65, 0.495, 0.078, 0.031, dark, 0, 0, 0.318);
    const label = stamp(gate, 1.546, 0.365, 0, 0, 0.366, "");
    hit(gate, 0, 0, 0, 4.934, 3.157, 0.586, "xy");
    const pond = box(root, 6.632, 1, 2.886, 0.088, water, 0, -1.41, -1.389);
    const control = group(root, 0, 1.732, 0.156);
    box(control, 6.991, 0.383, 1.454, 0.054, enamel);
    stripes(control, 4.633, 0.218, 0, 0.027, 0.745);
    const screws = [-1, 1].map((d) => {
      box(root, 1.43, 4.318, 3.56, 0.131, steel, d * 3.132, -0.372, -0.291);
      box(root, 1.546, 0.348, 3.694, 0.069, dark, d * 3.132, 1.679, -0.295);
      box(root, 0.232, 4.214, 0.392, 0.067, dark, d * 2.516, -0.413, 0.261);
      for (let i = 0; i < 15; i++)
        box(
          root,
          i % 3 ? 0.213 : 0.523,
          0.044,
          0.057,
          0,
          ink,
          d * 3.138,
          -1.824 + i * 0.216,
          1.498,
        );
      const screwRod = disc(
        root,
        0.106,
        4.469,
        chrome,
        d * 1.955,
        1.056,
        0.255,
      );
      const wheel = group(control, d * 1.938, 0.633, 0.167);
      disc(wheel, 0.29, 0.661, ink);
      const rim = ring(wheel, 0.526, 0.081, red);
      rim.rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++)
        box(wheel, 1.039, 0.094, 0.058, 0, red).rotation.y = i * 1.047;
      hit(wheel, 0, 0, 0, 1.37, 1.058, 1.27, "y");
      return { wheel, screwRod };
    });
    const sky = s.finish(0x38b1be);
    const stream = Array.from({ length: 17 }, (_, i) =>
      box(
        root,
        0.284,
        1,
        2.357,
        0.071,
        i % 3 === 0 ? sky : water,
        (i - 8) * 0.263,
        -1.964,
        1.564,
      ),
    );
    const foam = Array.from({ length: 32 }, (_, i) =>
      ball(root, 0.115, white, (i % 16) * 0.267 - 2.027, -2.11, 0),
    );
    hit(root, 0, -0.817, 0, 7.343, 4.723, 2.317, "xy");
    return ({ x, y, active, time, reduced }) => {
      gate.position.y = -1.091 + 0.0212 * y;
      label.print(Math.round(y) + " %");
      const source = 0.133 + x * 0.021;
      pond.scale.y = source;
      pond.position.y = -2.439 + source * 0.5;
      const h = Math.min(0.0194 * y, x * 0.0161) * active;
      screws.forEach(({ wheel, screwRod }) => {
        wheel.rotation.y = y * 0.177;
        screwRod.scale.y = 0.811 - y * 0.0036;
        screwRod.position.y = 0.731 + y * 0.009;
      });
      stream.forEach((m, i) => {
        m.visible = h > 0.05;
        const flow =
          h *
          (reduced ? 0.623 : 0.665 + 0.089 * Math.sin(time * 5 + i * 0.571));
        m.scale.y = flow;
        m.position.y = -2.428 + flow * 0.46;
        m.rotation.x = flow * 0.249;
      });
      foam.forEach((m, i) => {
        const u = (reduced ? i * 0.216 : time * 0.937 + i * 0.216) % 1;
        m.visible = h > 0.05;
        m.position.y =
          -2.398 + h * (0.925 - 0.692 * u) + 0.111 * Math.cos(u * 6.28);
        m.position.z = 0.409 + u * 2.379;
        m.scale.setScalar(0.625 + 0.284 * Math.sin(i));
      });
      return active > 0.001 && !reduced && h > 0.05;
    };
  },
);
export default function Floodgate({
  finish = "juniper",
  inflow = 74,
  opening = 51,
  pump = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "sky" | "saffron";
  inflow?: number;
  opening?: number;
  pump?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupFloodgate}
      settings={{ finish, inflow, opening, pump, sound }}
      description="Floodgate. Drag up to lift the sluice. Slide to change inflow. Tap to run the pump. Hold to preview the alternate state. Left and right adjust inflow. Up and down adjust opening. Space toggles pump. Home restores the starting position."
    />
  );
}
