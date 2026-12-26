"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupJetTurbofan = motionStage(
  8.75,
  7.87,
  -3.216,
  0.159,
  -0.503,
  [["thrust", 5, 100, 23], ["cowl", 0, 100, 12], "running", false],
  (
    {
      box,
      group,
      face,
      ring,
      ball,
      stamp,
      hit,
      ink,
      chrome,
      steel,
      ivory,
      dark,
      enamel,
    },
    root,
    s,
  ) => {
    const shell = group(root);
    const titanium = s.finish(0x86949d, 0.86, 0.354);
    const outer = group(shell);
    const liner = ink.clone();
    liner.side = THREE.DoubleSide;
    const paint = enamel.clone();
    paint.side = THREE.DoubleSide;
    const cone = (
      p: THREE.Group,
      r: number,
      r2: number,
      h: number,
      z: number,
      m: THREE.Material,
    ) => {
      const pipe = s.add(
        p,
        new THREE.CylinderGeometry(r, r2, h, 72, 1, true),
        m,
        0,
        0,
        z,
      );
      pipe.rotation.x = Math.PI / 2;
      return pipe;
    };
    cone(outer, 2.788, 2.123, 3.53, -0.37, paint);
    cone(outer, 2.481, 1.953, 3.527, -0.37, liner);
    ring(outer, 2.625, 0.177, chrome, 0, 0, 1.38);
    ring(outer, 2.105, 0.087, steel, 0, 0, -2.123);
    ring(outer, 2.599, 0.041, steel, 0, 0, 0.359);
    box(outer, 0.766, 0.493, 2.21, 0.173, enamel, 0, 2.568, -0.632);
    hit(outer, 0, 0, -0.61, 5.443, 5.425, 3.361, "y");
    for (let i = 0; i < 5; i++) {
      face(
        shell,
        1.81 - 0.139 * i,
        0.57,
        i % 2 ? dark : steel,
        0,
        0,
        -2.256 - i * 0.276,
      );
      ring(shell, 1.796 - i * 0.131, 0.052, chrome, 0, 0, -2.183 - i * 0.276);
    }
    face(shell, 2.46, 0.229, ink, 0, 0, 0.372);
    const rotor = group(shell, 0, 0, 0.493);
    const blades = new THREE.Shape();
    blades.moveTo(0.34, -0.06);
    blades.quadraticCurveTo(1.643, -0.16, 2.238, 0.592);
    blades.lineTo(2.058, 1.125);
    blades.quadraticCurveTo(1.503, 0.049, 0.35, 0.128);
    blades.lineTo(0.34, -0.06);
    const blade = new THREE.ExtrudeGeometry(blades, {
      depth: 0.1,
      bevelThickness: 0.031,
      bevelSize: 0.039,
      bevelSegments: 2,
    });
    for (let i = 0; i < 19; i++) {
      const stage = group(rotor);
      stage.rotation.z = (i * 2 * Math.PI) / 19;
      const foil = s.add(
        stage,
        blade,
        i % 2 ? titanium : steel,
        0,
        0,
        0.133,
        "x",
      );
      foil.rotation.x = 0.497;
    }
    face(rotor, 0.668, 0.73, ink, 0, 0, 0.34);
    ring(rotor, 0.647, 0.026, steel, 0, 0, 0.691);
    ball(rotor, 0.612, dark, 0, 0, 0.721).scale.z = 1.093;
    s.line(
      rotor,
      Array.from({ length: 42 }, (_, i) => {
        const r = 0.013 * i;
        return [
          Math.cos(i * 0.158) * r,
          Math.sin(i * 0.158) * r,
          0.726 + 1.1 * Math.sqrt(0.382 - r * r),
        ];
      }),
      0.047,
      ivory,
    );
    hit(shell, 0, 0, 1.273, 3.54, 3.54, 0.455, "x");
    box(root, 3.93, 0.33, 2.944, 0.094, dark, 0, -3.076);
    box(root, 1.453, 0.799, 1.111, 0.078, steel, 0, -2.652);
    const dial = stamp(root, 2.711, 0.277, 0, -3.079, 1.477, "");
    return ({ x, y, dt, reduced, active }) => {
      paint.color.copy(enamel.color);
      outer.position.z = -y * 0.018;
      rotor.rotation.z -= dt * active * (x * 0.277 + 1.452) * (reduced ? 0 : 1);
      dial.print(
        "N1  /  " +
          Math.round(active * x * 66)
            .toString()
            .padStart(4, "0") +
          " RPM",
      );
      return active > 0.001 && !reduced;
    };
  },
);
export default function JetTurbofan({
  finish = "marine",
  thrust = 23,
  cowl = 12,
  running = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "coal" | "vermilion";
  thrust?: number;
  cowl?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupJetTurbofan}
      settings={{ finish, thrust, cowl, running, sound }}
      description="Jet Turbofan. Tap the spinner to spool up. Drag sideways for thrust and up to retract the nacelle. Hold to preview the alternate state. Left and right adjust thrust. Up and down adjust cowl. Space toggles running. Home restores the starting position."
    />
  );
}
