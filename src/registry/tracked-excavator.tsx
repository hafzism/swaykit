"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { motionStage } from "../lib/motion-stage";
const setupTrackedExcavator = motionStage(
  10.77,
  7.91,
  -2.756,
  0.247,
  -0.433,
  [["reach", 0, 100, 44], ["boom", 0, 100, 45], "curl", false],
  (
    {
      box,
      group,
      disc,
      face,
      stamp,
      hit,
      ink,
      chrome,
      rubber,
      steel,
      brass,
      dark,
      enamel,
      beam,
      cab,
      stripes,
    },
    root,
    s,
  ) => {
    const frame = group(root, -1.417, -1.647);
    for (const d of [-1, 1]) {
      const track = group(frame, 0, -0.258, d * 0.898);
      box(track, 5.603, 1.257, 0.893, 0.431, rubber);
      box(track, 5.415, 1.092, 0.921, 0.434, ink);
      for (let i = 0; i < 6; i++) {
        face(track, 0.403, 0.978, steel, i * 0.857 - 2.14);
        face(track, 0.304, 1.026, dark, i * 0.857 - 2.14);
        face(track, 0.118, 1.078, brass, i * 0.857 - 2.14);
      }
      for (let i = 0; i < 15; i++)
        for (const v of [-1, 1])
          box(
            track,
            0.238,
            0.127,
            0.957,
            0,
            dark,
            -2.269 + i * 0.323,
            v * 0.619,
          );
    }
    disc(frame, 1.356, 0.338, dark, 0, 0.614);
    box(frame, 4.789, 0.801, 2.445, 0.214, enamel, -0.073, 1.069);
    box(frame, 2.231, 0.752, 2.18, 0.177, enamel, -1.228, 1.736);
    for (let i = 0; i < 7; i++)
      box(frame, 0.09, 0.513, 0.039, 0, dark, -2 + i * 0.236, 1.761, 1.098);
    cab(frame, 0.468, 2.289, 0.444, 1.84, 1.798, 1.426);
    stripes(frame, 1.696, 0.256, -1.286, 1.079, 1.233);
    stamp(frame, 0.988, 0.398, 0.528, 1.09, 1.228, "LX 29", "#141b19");
    const pivot = group(frame, 1.693, 1.448, -0.625);
    const humerus = group(pivot);
    beam(humerus, 0, 0, 2.296, 0.374, 0, 0.596, enamel, 0.681);
    beam(humerus, 2.22, 0.369, 3.612, 0, 0, 0.541, enamel, 0.668);
    beam(humerus, 0.323, -0.304, 2.391, 0.017, 0.2, 0.148, steel);
    beam(humerus, 0.323, -0.304, 1.691, -0.131, 0.203, 0.225, dark);
    face(humerus, 0.391, 0.901, steel);
    face(humerus, 0.235, 0.926, dark);
    const wrist = group(humerus, 3.534, 0.052);
    box(wrist, 2.765, 0.486, 0.582, 0.118, enamel, 1.017);
    face(wrist, 0.382, 0.902, dark);
    face(wrist, 0.244, 0.946, chrome);
    beam(wrist, 0.113, 0.389, 2.082, 0.333, 0.052, 0.181, dark);
    beam(wrist, 0.117, 0.384, 1.012, 0.364, 0.057, 0.217, steel);
    const bucket = group(wrist, 2.31);
    face(bucket, 0.251, 0.867, steel);
    const edge = new THREE.Shape();
    edge.moveTo(0.02, 0.24);
    edge.quadraticCurveTo(1.299, 0.408, 1.053, -0.743);
    edge.lineTo(0.655, -1.379);
    edge.lineTo(0.565, -0.751);
    edge.lineTo(-0.216, -0.213);
    const geo = new THREE.ExtrudeGeometry(edge, {
      depth: 1.297,
      bevelSegments: 3,
      bevelThickness: 0.029,
      bevelSize: 0.04,
    });
    s.add(bucket, geo, dark, 0, 0, -0.661);
    for (let i = 0; i < 5; i++)
      box(
        bucket,
        0.211,
        0.381,
        0.131,
        0.031,
        steel,
        0.672,
        -1.31,
        i * 0.263 - 0.522,
      ).rotation.z = -0.16;
    hit(humerus, 1.67, 0.147, 0, 3.657, 1.176, 1.031, "y");
    hit(wrist, 1.09, 0, 0, 2.756, 1.083, 0.815, "xy");
    hit(bucket, 0.585, -0.557, 0, 1.549, 1.995, 1.57, "xy");
    hit(frame, -0.178, 1.013, 0, 5.42, 3.878, 2.487, "xy");
    return ({ x, y, active }) => {
      humerus.rotation.z = 0.435 + y * 0.0061;
      wrist.rotation.z = -1.932 + x * 0.0081 - humerus.rotation.z;
      bucket.rotation.z = -0.245 - active * 1.492;
    };
  },
);
export default function TrackedExcavator({
  finish = "saffron",
  reach = 44,
  boom = 45,
  curl = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "vermilion" | "marine";
  reach?: number;
  boom?: number;
  curl?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTrackedExcavator}
      settings={{ finish, reach, boom, curl, sound }}
      description="Tracked Excavator. Drag the arm to dig or reach. Tap the bucket to curl it. Hold to preview the alternate state. Left and right adjust reach. Up and down adjust boom. Space toggles curl. Home restores the starting position."
    />
  );
}
