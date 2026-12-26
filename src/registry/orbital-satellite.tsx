"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupOrbitalSatellite = motionStage(
  10.1,
  7.8,
  -3,
  0.29,
  -0.51,
  [["azimuth", -65, 65, -15], ["elevation", -20, 63, 15], "deployed", true],
  (
    {
      box,
      group,
      disc,
      face,
      ring,
      stamp,
      hit,
      chrome,
      white,
      steel,
      brass,
      dark,
      enamel,
      tube,
    },
    root,
    s,
  ) => {
    const bus = group(root, 0, -0.13);
    const cells = s.finish(0x113990, 0.45, 0.19);
    const foil = s.finish(0xb67d20, 0.64, 0.27);
    box(bus, 2.25, 2.55, 1.96, 0.115, foil);
    for (const d of [-1, 1]) {
      box(bus, 0.069, 2.61, 2.01, 0.024, chrome, d * 1.09);
      box(bus, 2.28, 0.067, 2.03, 0.017, steel, 0, d * 1.245);
      for (let i = 0; i < 3; i++) {
        const m = tube(
          bus,
          0.105,
          0.204,
          0.349,
          dark,
          d * 0.604,
          -1.48,
          i * 0.57 - 0.57,
        );
        disc(m, 0.205, 0.034, steel, 0, -0.154);
      }
      const coupling = disc(bus, 0.206, 1.15, steel, d * 1.26);
      coupling.rotation.z = Math.PI / 2;
    }
    const panels = [-1, 1].map((d) => {
      const hinge = group(bus, d * 1.67, 0.06);
      const far = group(hinge, d * 1.647, 0);
      for (const mount of [hinge, far]) {
        box(mount, 1.568, 2.53, 0.11, 0.043, enamel, d * 0.816);
        box(mount, 1.47, 2.411, 0.135, 0.021, cells, d * 0.816);
        for (let i = 1; i < 4; i++)
          box(mount, 0.019, 2.415, 0.141, 0, steel, d * (0.081 + i * 0.367));
        for (let i = 1; i < 7; i++)
          box(
            mount,
            1.47,
            0.019,
            0.145,
            0,
            i % 2 ? steel : brass,
            d * 0.816,
            -1.21 + i * 0.344,
          );
        disc(mount, 0.077, 0.49, chrome);
        hit(mount, d * 0.826, 0, 0, 1.61, 2.58, 0.24, "switch");
      }
      return { d, hinge, far };
    });
    box(bus, 1.93, 0.59, 0.085, 0.03, enamel, 0, -0.889, 1.001);
    stamp(bus, 1.77, 0.34, 0, -0.868, 1.067, "O R B I T   1 6");
    for (let i = 0; i < 6; i++)
      box(bus, 1.66, 0.05, 0.11, 0.014, dark, 0, 0.266 + i * 0.154, 0.962);
    disc(bus, 0.34, 0.82, chrome, 0, 1.62);
    const mount = group(bus, 0, 1.985);
    const dish = group(mount);
    const profile = Array.from(
      { length: 21 },
      (_, i) => new THREE.Vector2(i * 0.067, i * i * 0.00143),
    );
    const reflector = white.clone();
    reflector.side = THREE.DoubleSide;
    const bowl = s.add(dish, new THREE.LatheGeometry(profile, 56), reflector);
    bowl.rotation.x = Math.PI / 2;
    ring(dish, 1.331, 0.043, brass, 0, 0, 0.57);
    for (let j = 0; j < 3; j++) {
      const rib = group(dish);
      rib.rotation.z = j * 2.094;
      const arm = box(rib, 0.04, 1.18, 0.041, 0, dark, 0, 0.54, 0.866);
      arm.rotation.x = -0.493;
    }
    face(dish, 0.187, 0.442, brass, 0, 0, 1.24);
    hit(dish, 0, 0, 0.56, 2.72, 2.72, 1.15, "xy");
    hit(bus, 0, 0, 0, 2.3, 2.67, 2.05, "xy");
    return ({ x, y, active }) => {
      mount.rotation.y = x * 0.01745;
      dish.rotation.x = -y * 0.01745;
      panels.forEach(({ d, hinge, far }) => {
        hinge.rotation.y = -d * (1 - active) * 1.475;
        far.rotation.y = d * (1 - active) * 2.945;
      });
    };
  },
);
export default function OrbitalSatellite({
  finish = "marine",
  azimuth = -15,
  elevation = 15,
  deployed = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "coal" | "violet";
  azimuth?: number;
  elevation?: number;
  deployed?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupOrbitalSatellite}
      settings={{ finish, azimuth, elevation, deployed, sound }}
      description="Orbital Satellite. Drag the antenna to aim. Tap either solar wing to fold it for storage. Hold to preview the alternate state. Left and right adjust azimuth. Up and down adjust elevation. Space toggles deployed. Home restores the starting position."
    />
  );
}
