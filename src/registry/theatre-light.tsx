"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupTheatreLight = benchStage(
  8.3,
  7.1,
  -3.04,
  0.14,
  -0.42,
  (
    {
      v,
      n,
      change,
      ink,
      steel,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      face,
      ring,
      click,
    },
    r,
    s,
  ) => {
    disc(r, 1.82, 0.26, ink, 0, -2.67);
    disc(r, 1.64, 0.2, enamel, 0, -2.53);
    disc(r, 0.25, 0.64, steel, 0, -2.19);
    const body = group(r, 0, 0.73, -0.45);
    box(r, 4.27, 0.25, 0.66, 0.09, dark, 0, -1.85);
    for (const sign of [-1, 1]) {
      box(r, 0.21, 2.97, 0.63, 0.08, dark, sign * 2.11, -0.47);
      disc(body, 0.39, 0.89, brass, sign * 2.07).rotation.z = Math.PI / 2;
      disc(body, 0.27, 0.15, ink, sign * 2.52).rotation.z = Math.PI / 2;
    }
    face(body, 1.58, 2.6, enamel, 0, 0, -0.25);
    face(body, 1.23, 0.48, dark, 0, 0, -1.61);
    for (let j = 0; j < 7; j++)
      ring(body, 1.57, 0.064, ink, 0, 0, -1.44 + j * 0.14);
    face(body, 1.7, 0.51, dark, 0, 0, 1.14);
    ring(body, 1.61, 0.12, enamel, 0, 0, 1.43);
    const lens = s.finish(0xffffff, 0.12, 0.22);
    face(body, 1.44, 0.17, lens, 0, 0, 1.4, "gel");
    for (let i = 1; i <= 9; i++)
      ring(body, i * 0.15, 0.016, ivory, 0, 0, 1.508);
    const leaves: THREE.Group[] = [];
    for (let i = 0; i < 4; i++) {
      const g = group(body);
      g.rotation.z = (i * Math.PI) / 2;
      const petal = group(g, 0, 1.71, 1.51);
      leaves.push(petal);
      box(petal, 2.57, 1.19, 0.095, 0.046, dark, 0, 0.61);
      box(petal, 2.47, 0.049, 0.16, 0.02, steel, 0, 1.16);
      disc(petal, 0.099, 2.66, steel).rotation.z = 1.57;
      hit(petal, 0, 0.61, 0, 2.86, 1.56, 0.42, "doors");
    }
    const colors = [0xffb54a, 0xff5030, 0x6ccaff];
    const idx = () => ["amber", "coral", "frost"].indexOf(String(v.gel));
    const beam = s.pool(body, 5.8, 5.8, 0, 0, 2.03, "#ffffff", 0.38);
    let start = 0,
      opening = n("beam");
    function next() {
      click();
      s.set({ gel: ["coral", "frost", "amber"][idx()] });
    }
    return {
      press() {
        start = n("beam");
      },
      drag(e) {
        change("beam", start + (e.dx + e.dy) * 28, 10, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "gel") next();
          else change("beam", start > 50 ? 20 : 96, 10, 100);
        }
      },
      key(k) {
        if (k === " " || k === "Enter") next();
        else change("beam", n("beam") + (k === "ArrowLeft" ? -7 : 7), 10, 100);
      },
      draw(dt, _, reduced) {
        opening = reduced
          ? n("beam")
          : THREE.MathUtils.damp(opening, n("beam"), 15, dt);
        for (const leaf of leaves) leaf.rotation.x = 2.83 - opening * 0.021;
        lens.color.setHex(colors[idx()]);
        lens.emissive.copy(lens.color);
        lens.emissiveIntensity = opening * 0.021;
        const mat = beam.material as THREE.MeshBasicMaterial;
        mat.color.copy(lens.color);
        mat.opacity = opening * 0.006;
        return Math.abs(opening - n("beam")) > 0.05;
      },
    };
  },
);

export default function TheatreLight({
  finish = "coal",
  beam = 72,
  gel = "amber",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "coal" | "vermilion" | "mustard";
  beam?: number;
  gel?: "amber" | "coral" | "frost";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTheatreLight}
      settings={{ finish, beam, gel, sound }}
      description="Theatre Light. Slide the barn doors to shape the light · Tap the lens to switch gels. Arrows set the beam and Space switches gel colour."
    />
  );
}
