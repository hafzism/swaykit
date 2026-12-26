"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupScissorLift = motionStage(
  8.55,
  8.8,
  -3.535,
  0.178,
  -0.424,
  [["extension", 0, 100, 32], ["height", 0, 100, 66], "gate", false],
  (
    {
      box,
      group,
      disc,
      face,
      hit,
      chrome,
      steel,
      dark,
      enamel,
      tire,
      hazard,
      stripes,
    },
    root,
  ) => {
    const baseFrame = group(root, -0.474, -2.783);
    box(baseFrame, 5.812, 0.776, 2.026, 0.132, enamel);
    box(baseFrame, 5.575, 0.151, 1.913, 0.041, dark, 0, 0.452);
    stripes(baseFrame, 2.091, 0.294, -0.225, 0.003, 1.02);
    for (const d of [-1, 1])
      for (const px of [-2.17, 2.17])
        tire(baseFrame, px, -0.296, d * 0.955, 0.453, false);
    const links: { leg: THREE.Group; i: number; d: number }[] = [];
    for (let i = 0; i < 3; i++)
      for (const d of [-1, 1])
        for (const side of [-1, 1]) {
          const leg = group(baseFrame, 0, 0, side * (d === 1 ? 0.74 : 0.482));
          box(leg, 4.287, 0.19, 0.16, 0.041, d === 1 ? enamel : steel);
          for (const x of [-2.031, 0, 2.031]) face(leg, 0.132, 0.242, dark, x);
          face(leg, 0.079, 0.28, chrome);
          links.push({ leg, i, d });
        }
    const deck = group(baseFrame);
    box(deck, 4.927, 0.371, 2.056, 0.084, enamel);
    const ext = group(deck);
    box(ext, 2.371, 0.16, 2.014, 0.052, dark, -1.155, 0.126);
    for (const side of [-1, 1]) {
      for (const px of [-2.297, 0, 2.222])
        disc(deck, 0.059, 1.251, hazard, px, 0.777, side * 0.96);
      for (const py of [0.736, 1.406]) {
        box(deck, 4.593, 0.089, 0.091, 0.042, hazard, 0, py, side * 0.964);
        box(ext, 2.117, 0.068, 0.076, 0.032, steel, -1.043, py, side * 0.883);
      }
      disc(ext, 0.062, 1.236, hazard, 0, 0.777, side * 0.892);
    }
    for (const h of [0.741, 1.397])
      box(deck, 0.112, 0.107, 1.957, 0.032, hazard, -2.296, h);
    const gate = group(ext, 0, 1.4, -0.922);
    for (const h of [0, -0.64])
      box(gate, 0.087, 0.092, 1.847, 0.034, hazard, 0, h, 0.928);
    box(gate, 0.11, 0.851, 0.11, 0.035, hazard, 0, -0.34, 1.766);
    hit(deck, 0, 0.672, 0, 4.91, 1.746, 2.096, "xy");
    hit(ext, -0.45, 0.752, 0, 1.089, 1.488, 2.126, "x");
    hit(baseFrame, 0, 2.492, 0, 5.414, 5.83, 2.06, "y");
    return ({ x, y, active }) => {
      const lift = 0.526 + y * 0.00935;
      const angle = Math.asin(lift / 4.062);
      links.forEach(({ leg, i, d }) => {
        leg.rotation.z = d * angle;
        leg.position.y = 0.524 + lift * (i + 0.5);
      });
      deck.position.y = 0.675 + 3 * lift;
      ext.position.x = 2.311 + x * 0.0152;
      gate.rotation.y = active * 1.282;
    };
  },
);
export default function ScissorLift({
  finish = "vermilion",
  extension = 32,
  height = 66,
  gate = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "sky" | "juniper";
  extension?: number;
  height?: number;
  gate?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupScissorLift}
      settings={{ finish, extension, height, gate, sound }}
      description="Scissor Lift. Drag up to unfold the lift. Extend the platform sideways. Tap to unlatch the gate. Hold to preview the alternate state. Left and right adjust extension. Up and down adjust height. Space toggles gate. Home restores the starting position."
    />
  );
}
