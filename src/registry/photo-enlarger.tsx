"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";
import { scenicPrint } from "../lib/atelier-graphics";

const setupPhotoEnlarger = benchStage(
  9.1,
  8.5,
  -3.49,
  0.36,
  -0.38,
  (
    {
      v,
      n,
      change,
      chrome,
      ink,
      white,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      stamp,
      knob,
      base,
    },
    r,
    s,
  ) => {
    r.position.y = -0.25;

    base(r, 6.02, 0.42, 4.58, -2.19, ivory);
    box(r, 1.64, 0.32, 0.98, 0.1, enamel, 0, -1.9, -1.73);
    box(r, 0.83, 5.37, 0.71, 0.09, dark, 0, 0.68, -1.76);
    for (const d of [-1, 1])
      disc(r, 0.106, 5.52, chrome, d * 0.38, 0.68, -1.52);
    for (let i = 0; i < 39; i++)
      box(
        r,
        i % 5 ? 0.14 : 0.29,
        0.036,
        0.045,
        0,
        white,
        0.09,
        -1.48 + i * 0.116,
        -1.38,
      );
    const head = group(r);
    box(head, 1.66, 0.7, 2.51, 0.11, dark, 0, 0.07, -0.88);
    disc(head, 1.39, 1.01, enamel, 0, 0.16, 0.37);
    disc(head, 1.28, 0.11, brass, 0, 0.69, 0.37);
    disc(head, 0.95, 0.24, ink, 0, 0.79, 0.37);
    for (let i = 0; i < 5; i++)
      disc(head, 0.78, 0.081, ink, 0, -0.42 - i * 0.116, 0.37);
    disc(head, 0.61, 0.72, steel, 0, -0.74, 0.37);
    disc(head, 0.69, 0.28, dark, 0, -1.03, 0.37);
    stamp(head, 1.35, 0.28, 0, 0.2, 1.771, "35 / LAB");
    knob(head, 0.37, 1.37, 0.03, 0.41, "head", brass);
    hit(head, 0, 0, 0.29, 3.53, 2.47, 2.89, "head");
    const board = group(r, 0, -1.95, 0.38);
    board.rotation.x = -Math.PI / 2;
    box(board, 4.29, 3.04, 0.1, 0.05, white, 0, 0, 0, "paper");
    const a = s.artwork(600, 420),
      c = a.ctx,
      photo = s.plane(board, 3.95, 2.72, a.mat, 0, 0, 0.061, "paper");
    const yellow = s.keep(
      new THREE.MeshBasicMaterial({
        color: 0xffc563,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    );
    const cone = s.add(
      r,
      new THREE.CylinderGeometry(0.38, 1, 1, 48, 1, true),
      yellow,
    );
    const swap = () => s.set({ negative: !v.negative });
    let start = 0,
      previous = "",
      h = n("enlarge");
    return {
      press() {
        start = n("enlarge");
      },
      drag(e) {
        change("enlarge", start + e.dy * 34, 0, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved)
          if (e.part === "paper") swap();
          else s.set({ enlarge: start > 50 ? 12 : 92 });
      },
      key(k) {
        if (k === " " || k === "Enter") swap();
        else
          change(
            "enlarge",
            n("enlarge") + (k === "ArrowDown" || k === "ArrowLeft" ? -5 : 5),
            0,
            100,
          );
      },
      draw(dt, _, reduced) {
        h = reduced
          ? n("enlarge")
          : THREE.MathUtils.damp(h, n("enlarge"), 14, dt);
        head.position.y = 0.63 + h * 0.016;
        const scale = 0.46 + h * 0.0054;
        photo.scale.setScalar(scale);
        cone.scale.set(1.83 * scale, head.position.y + 0.71, 1.21 * scale);
        cone.position.set(0, -1.89 + cone.scale.y / 2, 0.37);
        if (previous !== String(v.negative)) {
          previous = String(v.negative);
          scenicPrint(c, 3);
          if (v.negative) {
            c.fillStyle = "#fff";
            c.globalCompositeOperation = "difference";
            c.fillRect(0, 0, 600, 420);
            c.globalCompositeOperation = "source-over";
          }
          a.texture.needsUpdate = true;
        }
        return Math.abs(n("enlarge") - h) > 0.05;
      },
    };
  },
);

export default function PhotoEnlarger({
  finish = "juniper",
  enlarge = 31,
  negative = false,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "vermilion" | "coal";
  enlarge?: number;
  negative?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPhotoEnlarger}
      settings={{ finish, enlarge, negative }}
      description="Photo Enlarger. Slide the head up to enlarge the image · Tap the paper to invert tones. Arrows move the head and Space inverts the print."
    />
  );
}
