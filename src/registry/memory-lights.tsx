"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { toyStage, limit, TAU } from "../lib/toy-shop";
import { toyGrid } from "../lib/toy-grid";
const createMemoryLights = toyStage(
  9.81,
  8.94,
  0.473,
  0.126,
  0.015,
  (s, kit) => {
    const { group, add, ink, chrome, finish, values: v } = s;
    const { root, tint, brass, puck, rim, plaque, panel, shade, hit } = kit;
    puck(root, 4.35, 0.639, tint, 0, 0, -0.31, "base");
    rim(root, 4.103, 0.067, chrome);
    shade(12, 6, -2.67);
    const pads = [0xe22210, 0xfdb600, 0x0a9681, 0x0546cf].map(
      (shadeColor, i) => {
        const g = group(root);
        const mat = finish(shadeColor, 0.13, 0.236);
        const a = (i * TAU) / 4;
        const shape = new THREE.Shape();
        shape.absarc(0, 0, 3.897, 0.043, TAU / 4 - 0.043, false);
        shape.absarc(0, 0, 1.51, TAU / 4 - 0.087, 0.087, true);
        shape.closePath();
        add(
          g,
          new THREE.ExtrudeGeometry(shape, {
            depth: 0.236,
            bevelSegments: 4,
            bevelSize: 0.061,
            bevelThickness: 0.086,
            curveSegments: 24,
          }),
          mat,
          0,
          0,
          0.104,
          "pad" + i,
        );
        g.rotation.z = a;
        const legend = plaque(
          root,
          0.656,
          0.67,
          1.924 * Math.cos(a + 0.785),
          1.924 * Math.sin(a + 0.785),
          0.441,
        );
        legend(String(i + 1));
        return { g, mat, legend };
      },
    );
    puck(root, 1.373, 0.486, ink, 0, 0, 0.186, "start");
    rim(root, 1.271, 0.036, brass, 0, 0, 0.44);
    const show = panel(root, 2.245, 0.662, 0, 0, 0.47);
    const seq: number[] = [];
    let idx = 0,
      t = 0,
      watch = false,
      flash = -1,
      reading = false;
    const duration = () => limit(Number(v.tempo), 360, 900) / 1000;
    function reset() {
      idx = t = 0;
      watch = reading = false;
      flash = -1;
      seq.length = 0;
      show("PLAY");
    }
    function next() {
      seq.push(Math.floor(Math.random() * 4));
      idx = 0;
      flash = -1;
      watch = true;
      reading = false;
      t = 0.4;
      show("SEE " + seq.length);
    }
    function choose(i: number) {
      if (!seq.length) {
        next();
        return;
      }
      if (!reading || i < 0) return;
      flash = i;
      t = 0.197;
      hit(220 + i * 96);
      if (seq[idx++] !== i) {
        show("END " + (seq.length - 1));
        reading = false;
        seq.length = 0;
        return;
      }
      if (idx === seq.length) {
        reading = false;
        show("GOOD");
      }
    }
    const grid = toyGrid(
      s,
      group(root, 0, 0, -0.816),
      2,
      2,
      3.76,
      (i) => choose([1, 0, 2, 3][i]),
      1.47,
    );
    reset();
    return {
      reset,
      key: grid.key,
      press(e) {
        choose(e.part.startsWith("pad") ? Number(e.part.slice(3)) : -1);
      },
      draw(dt) {
        t -= dt;
        if (t <= 0) {
          if (watch) {
            if (flash >= 0) {
              flash = -1;
              t = 0.227;
            } else if (idx < seq.length) {
              flash = seq[idx++];
              hit(220 + flash * 96);
              t = duration();
            } else {
              reading = true;
              watch = false;
              idx = 0;
              show("YOUR GO");
            }
          } else {
            flash = -1;
            if (!reading && seq.length) next();
          }
        }
        pads.forEach(({ g, legend, mat }, i) => {
          const on = i === flash;
          mat.emissive.copy(mat.color).multiplyScalar(on ? 2.166 : 0);
          g.position.z = on ? -0.072 : 0;
          legend.mesh.position.z = 0.441 + g.position.z;
        });
        return t > 0 || watch;
      },
    };
  },
);
export default function MemoryLights({
  finish = "graphite",
  tempo = 620,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "graphite" | "ocean" | "paprika";
  tempo?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={createMemoryLights}
      settings={{ finish, tempo, sound }}
      description="Memory Lights. Tap to begin, then repeat the sequence by tapping pads. Arrow keys choose a pad, Space presses it. Home resets."
    />
  );
}
