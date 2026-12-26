"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupRubberStamp = benchStage(
  8.25,
  8.42,
  -3.29,
  0.64,
  -0.22,
  (
    {
      group,
      box,
      disc,
      hit,
      stamp,
      base,
      enamel,
      ink,
      dark,
      steel,
      brass,
      ivory,
      v,
      click,
      feedback,
    },
    r,
    s,
  ) => {
    base(r, 7.04, 0.28, 5.65, -1.85, dark);
    const pad = group(r, 0, -1.63, 0.09);
    box(pad, 6.69, 0.13, 5.04, 0.055, ivory, 0, 0, 0, "clear");
    for (let i = -1; i <= 1; i += 2)
      box(pad, 6.21, 0.011, 0.02, 0, steel, 0, 0.07, 2.23 * i);
    stamp(
      pad,
      2.04,
      0.28,
      -1.96,
      0.08,
      1.972,
      "RECORD   /   04",
      "#2e2e2e",
    ).item.rotation.x = -Math.PI / 2;
    const item = group(r, 0, 0.08, -1.26);
    box(item, 4.17, 0.15, 1.47, 0.035, ink, 0, 0.085);
    box(item, 4.29, 0.54, 1.61, 0.087, enamel, 0, 0.427);
    box(item, 3.91, 0.42, 0.047, 0.017, brass, 0, 0.426, 0.823);
    const badge = stamp(
      item,
      3.58,
      0.34,
      0,
      0.426,
      0.858,
      String(v.label),
      "#261608",
    );
    const profile = [
      [0.002, 0.67],
      [0.83, 0.67],
      [0.89, 0.78],
      [0.86, 0.93],
      [0.69, 0.98],
      [0.52, 1.1],
      [0.39, 1.37],
      [0.33, 1.71],
      [0.38, 1.94],
      [0.69, 2.36],
      [0.83, 2.59],
      [0.87, 2.78],
      [0.82, 2.97],
      [0.68, 3.14],
      [0.53, 3.22],
      [0.002, 3.22],
    ];
    s.add(
      item,
      new THREE.LatheGeometry(
        profile.map(([x, y]) => new THREE.Vector2(x, y)),
        64,
      ),
      enamel,
    );
    disc(item, 0.545, 0.033, brass, 0, 3.22);
    disc(item, 0.412, 0.052, ink, 0, 3.23);
    disc(item, 0.904, 0.113, brass, 0, 0.803);
    disc(item, 0.427, 0.088, brass, 0, 1.98);
    hit(item, 0, 2, 0, 2.02, 2.68, 1.96, "handle");
    hit(item, 0, 0.355, 0, 4.48, 0.83, 1.89, "handle");
    const a = s.artwork(768, 256),
      c = a.ctx;
    const print = s.plane(pad, 4.01, 1.34, a.mat, 0, 0.086, 1.01, "clear");
    print.rotation.x = -Math.PI / 2;
    let x = 0,
      z = 1.02,
      ox = 0,
      oz = 0,
      holding = false,
      waiting = 0;
    function redraw() {
      const word = String(v.label).trim().toUpperCase();
      const color =
        v.inkColor === "red"
          ? "#c81f14"
          : v.inkColor === "blue"
            ? "#2249aa"
            : "#231a20";
      c.clearRect(0, 0, 768, 256);
      c.strokeStyle = c.fillStyle = color;
      c.lineWidth = 12;
      c.strokeRect(14, 14, 740, 228);
      c.lineWidth = 3;
      c.strokeRect(31, 31, 706, 194);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "900 143px monospace";
      c.fillText(word, 384, 133, 666);
      for (let i = 0; i < 2150; i++)
        c.clearRect(
          (Math.sin(i * 32.66) * 0.5 + 0.5) * 768,
          (Math.sin(i * 6.91) * 0.5 + 0.5) * 256,
          1.91,
          2.1,
        );
      a.texture.needsUpdate = true;
      badge.print(word);
    }
    function setPoint(nx: number, nz: number) {
      x = THREE.MathUtils.clamp(nx, -1.11, 1.11);
      z = THREE.MathUtils.clamp(nz, -0.92, 1.19);
    }
    function stampNow() {
      print.position.x = x;
      print.position.z = z;
      print.visible = true;
      waiting = 0.09;
      feedback.say(String(v.label));
      click("wood");
    }
    function clear() {
      print.visible = false;
      feedback.say("Blank paper");
    }
    function shift() {
      item.position.x = x;
      item.position.z = z + 0.09;
    }
    return {
      sync: redraw,
      press(e) {
        if (e.part === "handle") {
          ox = x;
          oz = z;
          holding = true;
          shift();
        }
      },
      drag(e) {
        if (holding) {
          setPoint(ox + e.dx, oz - 1.5 * e.dy);
          shift();
        }
      },
      release(e, c) {
        holding = false;
        if (c) return;
        if (e.part === "clear") clear();
        else stampNow();
      },
      key(k) {
        if (k === "Home") clear();
        else if (k === " " || k === "Enter") {
          shift();
          stampNow();
        } else {
          setPoint(
            x + (k === "ArrowLeft" ? -0.37 : k === "ArrowRight" ? 0.37 : 0),
            z + (k === "ArrowUp" ? -0.34 : k === "ArrowDown" ? 0.34 : 0),
          );
          shift();
          waiting = 0.42;
        }
      },
      draw(dt, _e, reduced) {
        const held = holding || waiting > 0;
        waiting -= dt;
        const y = held ? -1.56 : 0.02;
        item.position.y = reduced
          ? y
          : THREE.MathUtils.damp(item.position.y, y, held ? 44 : 16, dt);
        const target = held ? z + 0.09 : -1.24;
        item.position.z = reduced
          ? target
          : THREE.MathUtils.damp(item.position.z, target, 13, dt);
        return (
          held ||
          Math.abs(item.position.y - y) + Math.abs(item.position.z - target) >
            0.002
        );
      },
    };
  },
);

export default function RubberStamp({
  finish = "vermilion",
  label = "APPROVED",
  inkColor = "red",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "marine" | "coal";
  label?: string;
  inkColor?: "red" | "blue" | "black";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupRubberStamp}
      settings={{ finish, label, inkColor, sound }}
      description="Rubber Stamp. Press or drag the handle and release to print. Use the arrows to position, Space to stamp and Home to clear."
    />
  );
}
