"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupHarborTug = motionStage(
  10.3,
  7,
  -2.18,
  0.26,
  -0.35,
  [["heading", -28, 28, 0], ["swell", 0, 100, 40], "sailing", false],
  (
    {
      box,
      group,
      disc,
      face,
      ring,
      stamp,
      hit,
      ink,
      chrome,
      rubber,
      white,
      steel,
      brass,
      ivory,
      enamel,
      windowGlass,
      light,
      sea,
    },
    root,
    s,
  ) => {
    const shimmer = sea(root, 8.55, 4.7, -1.76);
    const hull = group(root, 0, -1.3);
    // A swept bow and square transom share the same deck profile.
    const outline = new THREE.Shape();
    outline.moveTo(-2.82, -1.14);
    outline.lineTo(0.9, -1.14);
    outline.quadraticCurveTo(2.54, -1.1, 3.45, 0);
    outline.quadraticCurveTo(2.54, 1.1, 0.9, 1.14);
    outline.lineTo(-2.82, 1.14);
    outline.quadraticCurveTo(-3.38, 0, -2.82, -1.14);
    for (const [y, h, m] of [
      [-0.5, 0.82, enamel],
      [0.33, 0.18, ink],
      [0.52, 0.07, ivory],
    ] as const) {
      const slab = s.add(
        hull,
        new THREE.ExtrudeGeometry(outline, {
          depth: h,
          bevelThickness: 0.04,
          bevelSize: 0.06,
          bevelSegments: 3,
        }),
        m,
        0,
        y,
        0,
        "xy",
      );
      slab.rotation.x = -Math.PI / 2;
    }
    const bridge = group(hull, 0.27, 0.64);
    box(bridge, 2.6, 1.13, 1.68, 0.13, ivory, 0, 0.54);
    box(bridge, 2.29, 0.81, 1.85, 0.13, enamel, 0.31, 1.45);
    box(bridge, 2.37, 0.58, 1.89, 0.105, windowGlass, 0.31, 1.5);
    for (let i = 0; i < 5; i++)
      box(bridge, 0.066, 0.72, 1.904, 0.019, ivory, -0.73 + i * 0.52, 1.5);
    box(bridge, 2.62, 0.14, 2.14, 0.051, ivory, 0.31, 1.91);
    for (let i = 0; i < 3; i++) {
      face(bridge, 0.195, 0.054, brass, -0.75 + i * 0.75, 0.58, 0.841);
      face(bridge, 0.139, 0.057, windowGlass, -0.75 + i * 0.75, 0.58, 0.85);
    }
    hit(bridge, 0.25, 1, 0, 2.8, 2.22, 2, "xy");
    const mast = group(hull, -1.68, 1.27);
    disc(mast, 0.43, 1.58, enamel);
    disc(mast, 0.465, 0.47, ink, 0, 0.68);
    disc(mast, 0.455, 0.12, ivory, 0, 0.47);
    disc(bridge, 0.052, 1.22, chrome, 0.24, 2.53);
    box(bridge, 0.96, 0.054, 0.13, 0.021, steel, 0.24, 2.46);
    const radar = box(bridge, 0.85, 0.125, 0.21, 0.043, white, 0.24, 3.1);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const px = -2.56 + i * 1.14;
        ring(hull, 0.302, 0.11, rubber, px, 0.14, d * 1.205);
        box(hull, 0.038, 0.36, 0.048, 0, chrome, px, 0.47, d * 1.23);
      }
      disc(hull, 0.085, 0.19, light, 0.3, 2.7, d * 0.89);
      s.line(
        hull,
        [
          [1.54, 0.66, d * 0.99],
          [1.65, 1.05, d * 0.97],
          [2.4, 1.05, d * 0.65],
          [3.17, 1.05, 0],
        ],
        0.042,
        brass,
      );
    }
    stamp(hull, 0.64, 0.215, -1.925, -0.16, 1.202, "HT  12");
    const wake = Array.from({ length: 14 }, (_, i) =>
      box(
        root,
        0.32,
        0.045,
        0.075,
        0.02,
        white,
        0,
        -1.716,
        (i % 2 ? 1 : -1) * 1.34,
      ),
    );
    let t = 0;
    return ({ x, y, active, dt, reduced }) => {
      if (!reduced) t += dt * active;
      shimmer(t);
      hull.rotation.y = x * 0.01745;
      hull.rotation.z = 0.036 + y * 0.00127 * Math.sin(2.3 * t);
      hull.position.y = -1.3 + active * y * 0.0017 * Math.sin(t * 3);
      radar.rotation.y = t * 2;
      wake.forEach((b, i) => {
        const u = (t * 0.82 + i * 0.237) % 1;
        b.position.x = 2.2 - 6 * u;
        b.scale.x = active * (0.5 + Math.sin(u * Math.PI));
        b.visible = active > 0.015;
        b.position.z = (i % 2 ? 1 : -1) * (1.28 + u * 0.58);
      });
      return active > 0.001 && !reduced;
    };
  },
);
export default function HarborTug({
  finish = "vermilion",
  heading = 0,
  swell = 40,
  sailing = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "juniper" | "marine";
  heading?: number;
  swell?: number;
  sailing?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupHarborTug}
      settings={{ finish, heading, swell, sailing, sound }}
      description="Harbor Tug. Drag to steer and set the swell. Tap the hull to cruise. Hold to preview the alternate state. Left and right adjust heading. Up and down adjust swell. Space toggles sailing. Home restores the starting position."
    />
  );
}
