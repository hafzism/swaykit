"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupLabMicroscope = benchStage(
  8.61,
  7.8,
  -3.17,
  0.145,
  -0.205,
  (
    {
      v,
      n,
      group,
      box,
      base,
      disc,
      chrome,
      brass,
      ink,
      enamel,
      dark,
      face,
      knob,
      stamp,
      change,
      hit,
    },
    r,
    s,
  ) => {
    const scope = group(r, -1.69, -0.08);
    base(scope, 3.43, 0.58, 2.61, -2.64);
    disc(scope, 0.57, 0.4, dark, 0, -2.26);
    box(scope, 0.73, 4.15, 0.92, 0.32, enamel, -1.1, -0.44, -0.35);
    box(scope, 1.92, 0.76, 0.92, 0.27, enamel, -0.65, 1.26, -0.35);
    box(scope, 2.62, 0.23, 1.74, 0.05, ink, 0, -1.48);
    box(scope, 1.88, 0.064, 0.59, 0.03, s.finish(0x81aeae), 0.16, -1.32);
    hit(scope, 0, -1.52, 0, 3, 1.66, 2.12, "slide");
    const dial = knob(scope, 0.58, -1.11, 0.1, 0.11, "focus", dark);
    const optics = group(scope);
    disc(optics, 0.58, 1.52, enamel, 0, 1.55);
    disc(optics, 0.52, 0.16, brass, 0, 1);
    disc(optics, 0.72, 0.29, ink, 0, 0.64);
    disc(optics, 0.319, 1.23, ink, 0, 2.63);
    disc(optics, 0.46, 0.28, dark, 0, 3.13);
    for (const j of [-1, 0, 1]) {
      const lens = group(optics, 0, 0.59);
      lens.rotation.z = j * 0.64;
      disc(lens, 0.21, 0.78, chrome, 0, -0.67);
      disc(lens, 0.16, 0.22, ink, 0, -1.13);
      disc(lens, 0.218, 0.085, j ? brass : enamel, 0, -0.93);
    }
    hit(scope, 0.21, 1.48, 0, 2.33, 3.69, 2.05, "focus");
    const lens = group(r, 1.91, 0.35);
    face(lens, 2.04, 0.29, dark, 0, 0, 0, "focus");
    face(lens, 1.89, 0.11, chrome, 0, 0, 0.19);
    const art = s.artwork(420, 420),
      c = art.ctx;
    s.plane(lens, 3.73, 3.73, art.mat, 0, 0, 0.255);
    const caption = stamp(lens, 2.63, 0.42, 0, -2.39, 0, "", "#22303c");
    const types = ["cells", "pollen", "crystals"],
      depths = [56, 38, 72];
    let start = 0;
    function index() {
      return Math.max(0, types.indexOf(String(v.specimen)));
    }
    function next() {
      s.set({ specimen: types[(index() + 1) % 3] });
      repaint();
    }
    function repaint() {
      const i = index(),
        amount = n("focus");
      c.clearRect(0, 0, 420, 420);
      c.save();
      c.beginPath();
      c.arc(210, 210, 208, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = ["#0a2630", "#240a29", "#071638"][i];
      c.fillRect(0, 0, 420, 420);
      c.strokeStyle = ["#70ffec", "#ffbe64", "#a4dcff"][i];
      c.fillStyle = ["#16fcca33", "#ff8f3033", "#5aa9ff44"][i];
      c.lineWidth = 3;
      for (let j = 0; j < 34; j++) {
        c.save();
        c.translate((j * 163) % 420, (j * 53 + j * j * 11) % 420);
        c.rotate(j * 2);
        const sides = [30, 32, 6][i];
        c.scale(i === 0 ? 1.39 : 1, 1);
        c.beginPath();
        for (let t = 0; t <= sides; t++) {
          const a = (t / sides) * Math.PI * 2,
            m =
              21 +
              (j % 5) * 3 +
              (i === 1 ? (t % 2) * 11 : 3 * Math.sin(a * 3 + j));
          c.lineTo(Math.cos(a) * m, Math.sin(a) * m);
        }
        c.fill();
        c.stroke();
        c.beginPath();
        c.arc(-7, 2, 6 + (j % 6), 0, Math.PI * 2);
        c.stroke();
        c.fill();
        c.restore();
      }
      c.filter = "blur(" + Math.abs(amount - depths[i]) * 0.21 + "px)";
      c.drawImage(c.canvas, 0, 0);
      c.restore();
      art.texture.needsUpdate = true;
      caption.print(types[i].toUpperCase() + "   × 400");
      dial.rotation.z = amount * -0.054;
      optics.position.y = (amount - 49) * 0.008;
    }
    return {
      sync: repaint,
      press() {
        start = n("focus");
      },
      drag(e) {
        change("focus", start + e.dy * 24 + e.dx * 17, 0, 100);
        repaint();
      },
      release(e, c) {
        if (c || e.moved) return;
        if (e.part === "slide") next();
        else {
          change("focus", depths[index()], 0, 100);
          repaint();
        }
      },
      key(k) {
        if (k === " ") next();
        else
          change(
            "focus",
            k === "Enter"
              ? depths[index()]
              : n("focus") + (k === "ArrowDown" ? -2 : 2),
            0,
            100,
          );
        repaint();
      },
      draw() {
        return false;
      },
    };
  },
);

export default function LabMicroscope({
  finish = "milk",
  specimen = "cells",
  focus = 48,
  ...events
}: InstrumentProps & {
  finish?: "milk" | "marine" | "coal";
  specimen?: "cells" | "pollen" | "crystals";
  focus?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLabMicroscope}
      settings={{ finish, specimen, focus }}
      description="Lab Microscope. Drag the focus dial vertically or use the arrows. Tap the slide or Space for the next specimen. Enter brings it into focus."
    />
  );
}
