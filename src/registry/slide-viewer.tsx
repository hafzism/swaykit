"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";
import { scenicPrint } from "../lib/atelier-graphics";

const setupSlideViewer = benchStage(
  8.7,
  6.45,
  -2.62,
  0.23,
  -0.16,
  (
    {
      v,
      n,
      chrome,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      hit,
      face,
      ring,
      screw,
      stamp,
      base,
      click,
    },
    r,
    s,
  ) => {
    base(r, 7.2, 0.7, 3, -2.05);
    const reel = group(r, -1.81, 0.16, -0.46);
    face(reel, 1.97, 0.25, dark);
    ring(reel, 1.94, 0.09, chrome);
    face(reel, 0.53, 0.48, steel);
    face(reel, 0.34, 0.63, brass);
    screw(reel, 0, 0, 0.33, 0.15);
    for (let i = 0; i < 6; i++) {
      const g = group(reel);
      g.rotation.z = (i * Math.PI) / 3;
      box(g, 1.17, 1.02, 0.11, 0.06, ivory, 0, 1.25, 0.17);
      const a = s.artwork(240, 168);
      scenicPrint(a.ctx, i);
      s.plane(g, 1, 0.7, a.mat, 0, 1.29, 0.231);
      stamp(g, 1, 0.13, 0, 0.86, 0.235, "0" + (i + 1), "#312926");
    }
    hit(r, -1.9, 0.14, 0, 3.48, 4, 0.91, "spin");
    const viewer = group(r, 1.63, 0.02, 0.18);
    box(viewer, 4.18, 3.62, 1.82, 0.28, enamel);
    box(viewer, 3.78, 2.71, 0.32, 0.15, dark, 0, 0.15, 0.91);
    box(viewer, 3.49, 2.45, 0.11, 0.06, steel, 0, 0.15, 1.095);
    const a = s.artwork(600, 420);
    s.plane(viewer, 3.39, 2.37, a.mat, 0, 0.15, 1.156, "spin");
    const count = stamp(viewer, 1.32, 0.27, 0, -1.41, 0.93, "");
    face(viewer, 0.24, 0.16, brass, -1.55, -1.41, 0.92);
    const sw = face(viewer, 0.21, 0.19, ivory, 1.55, -1.41, 0.96);
    hit(viewer, 1.5, -1.4, 1, 1.1, 1.1, 0.68, "lamp");
    hit(viewer, 0, 0, 0.71, 4.29, 3.72, 0.34, "spin");
    let prior = -1,
      position = n("slide") - 1,
      aim = position,
      begin = 0;
    function step(i: number) {
      s.set({ slide: ((((i - 1) % 6) + 6) % 6) + 1 });
    }
    function lamp() {
      click();
      s.set({ lamp: !v.lamp });
    }
    return {
      press() {
        begin = n("slide");
      },
      drag(e) {
        if (e.part === "spin") step(begin + Math.round((-e.dx + e.dy) / 1.15));
      },
      release(e, cancel) {
        if (cancel || e.moved) return;
        if (e.part === "lamp") lamp();
        else step(begin + 1);
      },
      key(k) {
        if (k === " " || k === "Enter") lamp();
        else step(n("slide") + (k === "ArrowLeft" ? -1 : 1));
      },
      draw(dt, _, reduced) {
        const i = n("slide") - 1;
        if (i !== prior) {
          if (prior >= 0) click();
          prior = i;
          aim += ((((i - aim) % 6) + 9) % 6) - 3;
          scenicPrint(a.ctx, i);
          a.texture.needsUpdate = true;
          count.print("0" + (i + 1) + " / 06");
        }
        position = reduced ? aim : THREE.MathUtils.damp(position, aim, 14, dt);
        reel.rotation.z = (-position * Math.PI) / 3;
        a.mat.color.setScalar(v.lamp ? 1 : 0.075);
        sw.position.z = v.lamp ? 0.96 : 0.9;
        return Math.abs(position - aim) > 0.002;
      },
    };
  },
);

export default function SlideViewer({
  finish = "vermilion",
  slide = 2,
  lamp = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "juniper" | "coal";
  slide?: number;
  lamp?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSlideViewer}
      settings={{ finish, slide, lamp, sound }}
      description="Slide Viewer. Swipe the reel to change transparencies · Tap the lamp to dim. Arrows change the slide and Space toggles the lamp."
    />
  );
}
