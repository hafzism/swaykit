"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupTapeMeasure = benchStage(
  10.8,
  6.45,
  -2,
  0.33,
  -0.31,
  (
    {
      v,
      n,
      group,
      box,
      face,
      ring,
      stamp,
      chrome,
      enamel,
      ink,
      dark,
      ivory,
      orange,
      screw,
      change,
      click,
      hit,
    },
    r,
    s,
  ) => {
    const body = group(r, 2.61);
    box(body, 3.89, 3.71, 1.93, 0.7, ink, 0, 0, 0, "case");
    box(body, 3.76, 3.4, 2, 0.58, enamel, 0, 0.06);
    for (let i = 0; i < 5; i++)
      box(body, 0.62, 0.07, 1.58, 0.03, dark, 1.65, 0.49 - i * 0.24);
    face(body, 1.25, 0.14, dark, 0, 0.03, 1.016, "case");
    ring(body, 1.212, 0.032, chrome, 0, 0.03, 1.1);
    const read = stamp(body, 2, 0.7, 0, 0.08, 1.115, "");
    stamp(body, 1.56, 0.28, 0, -0.53, 1.115, "S W A Y  •  cm", "#ffad32");
    for (const sign of [-1, 1]) screw(body, 1.4 * sign, 0.98, 1);
    const brake = box(
      body,
      0.92,
      0.44,
      1.09,
      0.12,
      orange,
      -0.5,
      1.7,
      0,
      "lock",
    );
    hit(body, -0.5, 1.89, 0, 1.51, 1, 1.75, "lock");
    const tape = group(r, 0.8, -1.29);
    const blade = box(tape, 5.56, 0.082, 1.06, 0.035, ivory, -2.78, 0);
    const top = group(tape, -2.78, 0.044);
    top.rotation.x = -Math.PI / 2;
    const { ctx: c, mat } = s.artwork(1024, 192);
    for (let i = 0; i <= 100; i++) {
      c.fillStyle = i % 25 ? "#161929" : "#dd2711";
      c.fillRect(i * 10.24, 0, i % 5 ? 2 : 4, i % 5 ? 39 : 78);
      if (!(i % 5)) {
        c.font = "bold 37px monospace";
        c.fillText(String(i / 5), i * 10.24 - 12, 134);
      }
    }
    const scale = s.plane(top, 5.56, 1.06, mat);
    const uv = scale.geometry.getAttribute("uv");
    box(tape, 0.147, 0.7, 1.18, 0.024, chrome, -5.51, -0.23);
    const region = hit(tape, -2.83, 0, 0, 5.98, 1.12, 1.36, "pull");
    let extent = n("length"),
      start = 0,
      rewind = false;
    function release() {
      s.set({ length: 0, locked: false });
      rewind = true;
      click("wood");
    }
    function brakeTap() {
      if (v.locked) {
        release();
        return;
      }
      s.set({ locked: true });
      click();
    }
    return {
      press(e) {
        start = extent;
        rewind = false;
        if (e.part === "pull" && v.locked) s.set({ locked: false });
      },
      drag(e) {
        if (e.part === "pull") change("length", start - e.dx * 3.75, 0, 20);
      },
      release(e, c) {
        if (e.part === "pull") {
          if (!v.locked && !e.moved && !c) change("length", 20, 0, 20);
          brakeTap();
        } else if (!c) {
          if (e.part === "lock") brakeTap();
          else release();
        }
      },
      key(k) {
        if (k === " ") brakeTap();
        else if (k === "Enter") release();
        else
          change("length", n("length") + (k === "ArrowLeft" ? 1 : -1), 0, 20);
      },
      draw(dt) {
        const d = n("length");
        extent = THREE.MathUtils.damp(extent, d, rewind ? 9 : 35, dt);
        const ratio = Math.max(0.005, extent / 20);
        tape.position.x = 0.61 + (1 - ratio) * 5.56;
        blade.position.x = top.position.x = -5.56 + ratio * 2.78;
        blade.scale.x = top.scale.x = ratio;
        uv.setX(1, ratio);
        uv.setX(3, ratio);
        uv.needsUpdate = true;
        region.scale.x = ratio * 0.9 + 0.1;
        region.position.x = blade.position.x;

        brake.position.y = v.locked ? 1.72 : 1.91;
        read.print(Math.round(extent) + "");
        return Math.abs(d - extent) > 0.005;
      },
    };
  },
);

export default function TapeMeasure({
  finish = "saffron",
  length = 18,
  locked = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "saffron" | "rose" | "marine";
  length?: number;
  locked?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupTapeMeasure}
      settings={{ finish, length, locked, sound }}
      description="Tape Measure. Drag the tape or use arrows to measure. Space toggles the brake. Enter rewinds."
    />
  );
}
