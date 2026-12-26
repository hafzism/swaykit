"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupPrismOptics = benchStage(
  9.92,
  5.58,
  -2.25,
  0.22,
  -0.08,
  (
    {
      group,
      base,
      disc,
      face,
      box,
      steel,
      dark,
      chrome,
      stamp,
      hit,
      enamel,
      change,
      n,
      v,
    },
    r,
    s,
  ) => {
    base(r, 8.7, 0.52, 2.44, -1.79);
    stamp(r, 3, 0.24, 0, -1.79, 1.235, "OPTICS    /    07");
    disc(r, 1.13, 0.16, dark, 0, -1.44);
    disc(r, 0.2, 2, steel, 0, -0.46, -0.49);
    const bulb = group(r, -3.57, 0.54);
    disc(bulb, 0.13, 2, chrome, 0, -1.03);
    disc(bulb, 0.48, 0.16, dark, 0, -1.98);
    for (const x of [-0.61, -0.38, -0.15, 0.08])
      disc(bulb, 0.518, 0.18, dark, x, 0, 0).rotation.z = Math.PI / 2;
    disc(bulb, 0.45, 1.46, enamel).rotation.z = Math.PI / 2;
    disc(bulb, 0.33, 0.18, chrome, 0.76).rotation.z = Math.PI / 2;
    hit(bulb, 0, 0, 0, 2.04, 1.92, 1.32, "power");
    const prism = group(r, 0, 0.54);
    const glass = s.keep(
      new THREE.MeshPhysicalMaterial({
        color: 0x95c6ff,
        metalness: 0.15,
        roughness: 0.09,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const crystal = s.add(
      prism,
      new THREE.CylinderGeometry(1.34, 1.34, 0.94, 3),
      glass,
    );
    face(prism, 0.147, 0.12, chrome, 0, 0, 0.5);
    crystal.rotation.x = Math.PI / 2;
    crystal.rotation.y = Math.PI / 3;
    const corners = [0, 1, 2].map((i) => [
      1.34 * Math.sin((i * 2 * Math.PI) / 3),
      1.34 * Math.cos((i * 2 * Math.PI) / 3),
    ]);
    for (const z of [-0.47, 0.47])
      for (let i = 0; i < 3; i++) {
        const [x, y] = corners[i],
          [tx, ty] = corners[(i + 1) % 3];
        box(
          prism,
          2.32,
          0.034,
          0.03,
          0.009,
          steel,
          (x + tx) / 2,
          (y + ty) / 2,
          z,
        ).rotation.z = Math.atan2(ty - y, tx - x);
      }
    hit(prism, 0, 0, 0, 3.31, 2.93, 1.23, "turn");
    hit(r, 0, -1.71, 0, 8.7, 1, 2.44, "spread");
    function light(color: number) {
      return s.keep(new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    }
    const beam = group(r, 0, 0.54);
    box(beam, 2.79, 0.14, 0.12, 0.045, light(0xffffff), -1.36);
    const rays = [
      0xe33545, 0xf9790b, 0xffbe11, 0x2cbb74, 0x169ee4, 0x4e4be6, 0x993acf,
    ].map((color) => {
      const ray = group(beam);
      box(ray, 4.21, 0.117, 0.109, 0.042, light(color), 2.12);
      return ray;
    });
    hit(beam, 2.64, 0, 0, 3.87, 3.1, 1, "spread");
    let from = 0;
    function toggle() {
      s.set({ power: !v.power });
    }
    return {
      press(e) {
        from = n(e.part === "spread" ? "spread" : "angle");
      },
      drag(e) {
        if (e.part === "spread") change("spread", from + e.dy * 35, 20, 100);
        else change("angle", from + e.dx * 17, -35, 35);
      },
      release(e, c) {
        if (!e.moved && !c) toggle();
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else if (k === "ArrowUp" || k === "ArrowDown")
          change("spread", n("spread") + (k === "ArrowUp" ? 5 : -5), 20, 100);
        else
          change("angle", n("angle") + (k === "ArrowLeft" ? -3 : 3), -35, 35);
      },
      draw() {
        beam.visible = !!v.power;
        prism.rotation.z = n("angle") * 0.01745;
        rays.forEach(
          (ray, i) =>
            (ray.rotation.z =
              (3 - i) * n("spread") * 0.00114 - 0.006 * n("angle")),
        );
        return false;
      },
    };
  },
);

export default function PrismOptics({
  finish = "coal",
  angle = 12,
  spread = 54,
  power = true,
  ...events
}: InstrumentProps & {
  finish?: "coal" | "sky" | "oxblood";
  angle?: number;
  spread?: number;
  power?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPrismOptics}
      settings={{ finish, angle, spread, power }}
      description="Prism Optics. Drag the prism or use the arrow keys to rotate the beam. Space toggles the projector."
    />
  );
}
