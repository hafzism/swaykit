"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupCoastalBeacon = motionStage(
  9.161,
  8.83,
  -3.167,
  0.194,
  -0.363,
  [["bearing", -145, 145, 51], ["range", 25, 100, 82], "sweep", true],
  (
    {
      box,
      group,
      disc,
      face,
      ring,
      ball,
      hit,
      ink,
      chrome,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      tube,
      windowGlass,
      light,
      sea,
    },
    root,
    s,
  ) => {
    const ripples = sea(root, 7.659, 4.441, -2.988);
    const pier = group(root, -0.677, -2.829);
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349;
      const m = s.add(
        pier,
        new THREE.DodecahedronGeometry(0.581),
        i % 2 ? dark : steel,
        2.017 * Math.cos(a),
        0.004,
        1.257 * Math.sin(a),
      );
      m.rotation.set(i * 0.231, i * 1.11, 0);
      m.scale.set(1, 0.733, 0.824);
    }
    disc(pier, 1.537, 0.272, dark, 0, 0.422);
    for (let i = 0; i < 5; i++) {
      const r = 1.25 - i * 0.093;
      tube(
        pier,
        r - 0.093,
        r,
        0.808,
        i % 2 ? enamel : ivory,
        0,
        0.914 + i * 0.803,
      );
    }
    box(pier, 0.494, 0.776, 0.15, 0.057, dark, 0.117, 0.942, 1.186);
    for (let i = 0; i < 3; i++)
      face(
        pier,
        0.139,
        0.156,
        windowGlass,
        0.02,
        2.614 + i * 0.751,
        1.047 - i * 0.079,
      );
    disc(pier, 1.159, 0.192, ink, 0, 4.577);
    const railing = ring(pier, 1.099, 0.052, ink, 0, 5.158);
    railing.rotation.x = Math.PI / 2;
    for (let i = 0; i < 13; i++)
      disc(
        pier,
        0.034,
        0.536,
        ink,
        1.098 * Math.cos(i * 0.4833),
        4.92,
        1.098 * Math.sin(i * 0.4833),
      );
    disc(pier, 0.727, 1.053, light, 0, 5.178);
    for (let i = 0; i < 8; i++)
      disc(
        pier,
        0.051,
        1.062,
        ink,
        0.729 * Math.cos(i * 0.785),
        5.178,
        0.729 * Math.sin(i * 0.785),
      );
    tube(pier, 0.124, 0.984, 0.641, enamel, 0, 6.023);
    disc(pier, 0.078, 0.428, chrome, 0, 6.456);
    ball(pier, 0.122, brass, 0, 6.692, 0);
    const lantern = group(pier, 0, 5.224);
    const glow = new THREE.MeshBasicMaterial({
      color: 0xffb72c,
      transparent: true,
      opacity: 0.37,
      depthWrite: false,
    });
    const beamLight = tube(lantern, 0.812, 0.182, 1, glow, 0, 0, 0.79);
    beamLight.rotation.x = Math.PI / 2;
    face(lantern, 0.311, 0.186, brass, 0, 0, 0.738);
    face(lantern, 0.24, 0.092, light, 0, 0, 0.859);
    hit(pier, 0, 4.98, 0, 2.66, 2.451, 2.318, "xy");
    hit(pier, 0, 2.414, 0, 2.836, 4.223, 2.684, "xy");
    hit(root, 0, -2.668, 0, 7.557, 0.711, 4.456, "switch");
    let phase = 0;
    return ({ x, y, dt, active, reduced }) => {
      if (!reduced) phase += dt * 0.948 * active;
      lantern.rotation.y = x * 0.01745 + phase;
      beamLight.scale.y = y * 0.027;
      beamLight.position.z = 0.864 + y * 0.0135;
      glow.opacity = 0.161 + 0.19 * active;
      ripples(phase);
      return active > 0.001 && !reduced;
    };
  },
);
export default function CoastalBeacon({
  finish = "vermilion",
  bearing = 51,
  range = 82,
  sweep = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "marine" | "juniper";
  bearing?: number;
  range?: number;
  sweep?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupCoastalBeacon}
      settings={{ finish, bearing, range, sweep, sound }}
      description="Coastal Beacon. Drag the lantern to aim. Slide up for a longer beam. Tap to sweep the coast. Hold to preview the alternate state. Left and right adjust bearing. Up and down adjust range. Space toggles sweep. Home restores the starting position."
    />
  );
}
