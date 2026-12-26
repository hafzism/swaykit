"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupPaperFan = benchStage(
  10.45,
  6.5,
  -2.45,
  0.09,
  -0.22,
  (
    { v, n, change, brass, enamel, group, box, hit, face, screw, click },
    r,
    s,
  ) => {
    r.position.y = -2.14;
    const bamboo = s.finish(0xbb7b37, 0.21, 0.4),
      material = s.artwork(1040, 368),
      c = material.ctx;
    material.mat.side = THREE.DoubleSide;
    material.mat.transparent = false;
    material.mat.depthWrite = true;
    const count = 32;
    const folds = Array.from({ length: count }, (_, i) => {
      const g = group(r);
      const mesh = new THREE.BufferGeometry();
      mesh.setIndex([0, 1, 2, 1, 3, 2]);
      mesh.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(new Float32Array(12), 3),
      );
      const a = i / count,
        b = (i + 1) / count;
      mesh.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute([a, 0, b, 0, a, 1, b, 1], 2),
      );
      const sheet = s.add(g, mesh, material.mat, 0, 0, 0, "paper");
      sheet.frustumCulled = false;
      if (i % 2 === 0) box(g, 0.094, 3.99, 0.076, 0.035, bamboo, 0, 2, -0.11);
      return g;
    });
    const end = group(r);
    for (const g of [folds[0], end]) {
      box(g, 0.194, 4.99, 0.17, 0.073, enamel, 0, 2.43, 0.16, "paper");
      box(g, 0.052, 3.41, 0.026, 0.012, brass, 0, 2.91, 0.25);
      hit(g, 0, 2.47, 0.19, 0.73, 4.92, 0.47, "paper");
    }
    face(r, 0.33, 0.56, brass, 0, 0, 0.17, "pin");
    screw(r, 0, 0, 0.49, 0.19);
    hit(r, 0, 0, 0.1, 1.35, 1.19, 1.24, "pin");
    const theta = Math.PI / count;
    let prev = "",
      origin = 0,
      open = n("opening");
    function paint() {
      const colors =
        v.pattern === "sun"
          ? ["#eb4b2a", "#fcc766", "#fff5cb"]
          : v.pattern === "blossom"
            ? ["#8a3157", "#e98589", "#feeac6"]
            : ["#225390", "#54afaf", "#f6deb0"];
      c.fillStyle = colors[2];
      c.fillRect(0, 0, 1040, 368);
      c.fillStyle = colors[0];
      c.beginPath();
      c.arc(690, 132, 95, 0, 2 * Math.PI);
      c.fill();
      if (v.pattern === "blossom") {
        for (let i = 0; i < 26; i++) {
          c.save();
          c.translate((i * 257) % 1040, 32 + ((i * i * 17) % 258));
          c.rotate(i);
          for (let j = 0; j < 5; j++) {
            c.fillStyle = colors[i % 2];
            c.rotate((2 * Math.PI) / 5);
            c.beginPath();
            c.ellipse(0, 16, 8, 18, 0, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
      } else {
        for (let j = 0; j < 6; j++) {
          c.fillStyle = colors[j % 3];
          c.beginPath();
          c.moveTo(0, 368);
          for (let x = 0; x <= 1040; x += 4)
            c.lineTo(
              x,
              160 +
                j * 34 +
                Math.sin(x / (v.pattern === "sun" ? 130 : 33) + j) * 41,
            );
          c.lineTo(1040, 368);
          c.fill();
        }
      }
      c.fillStyle = "#c29142";
      c.fillRect(0, 4, 1040, 11);
      for (let i = 0; i < count; i++) {
        c.fillStyle = i % 2 ? "#32130d33" : "#ffebdd22";
        c.fillRect((1040 * i) / count, 0, 1040 / count, 368);
      }
      material.texture.needsUpdate = true;
    }
    function next() {
      click("wood");
      s.set({
        pattern:
          v.pattern === "sun"
            ? "blossom"
            : v.pattern === "blossom"
              ? "waves"
              : "sun",
      });
    }
    function toggle() {
      s.set({ opening: n("opening") > 22 ? 3 : 96 });
    }
    return {
      press() {
        origin = n("opening");
      },
      drag(e) {
        change(
          "opening",
          origin + (e.x - e.dx < 0 ? -1 : 1) * e.dx * 21,
          0,
          100,
        );
      },
      release(e, cancel) {
        if (!cancel && !e.moved) {
          if (e.part === "pin") next();
          else toggle();
        }
      },
      key(k) {
        if (k === "Enter") next();
        else if (k === " ") toggle();
        else
          change(
            "opening",
            n("opening") + (k === "ArrowLeft" ? -7 : 7),
            0,
            100,
          );
      },
      draw(dt, _, reduced) {
        if (prev !== v.pattern) {
          prev = String(v.pattern);
          paint();
        }
        open = reduced
          ? n("opening")
          : THREE.MathUtils.damp(open, n("opening"), 14, dt);
        const step = theta * (0.065 + open * 0.00825);
        folds.forEach((g, i) => {
          g.rotation.z = (count * 0.5 - i) * step;
          const panel = g.children[0] as THREE.Mesh;
          const pos = panel.geometry.attributes.position;
          const z = i % 2 ? 0.095 : 0;
          for (let j = 0; j < 2; j++) {
            const d = j ? 4.96 : 1.66;
            pos.setXYZ(j * 2, 0, d, z);
            pos.setXYZ(
              j * 2 + 1,
              Math.sin(step) * d,
              Math.cos(step) * d,
              0.095 - z,
            );
          }
          pos.needsUpdate = true;
          panel.geometry.computeBoundingSphere();
        });
        end.rotation.z = (-step * count) / 2;
        return Math.abs(open - n("opening")) > 0.03;
      },
    };
  },
);

export default function PaperFan({
  finish = "vermilion",
  opening = 77,
  pattern = "sun",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "marine" | "juniper";
  opening?: number;
  pattern?: "sun" | "blossom" | "waves";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPaperFan}
      settings={{ finish, opening, pattern, sound }}
      description="Paper Fan. Pull a rib sideways to unfold the fan · Tap the pivot to switch prints. Arrows spread the fan, Space folds it and Enter changes the pattern."
    />
  );
}
