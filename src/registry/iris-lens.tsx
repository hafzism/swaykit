"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupIrisLens = benchStage(
  7.15,
  6.9,
  -2.92,
  0.15,
  -0.2,
  (
    {
      n,
      change,
      chrome,
      ink,
      rubber,
      steel,
      ivory,
      dark,
      enamel,
      group,
      box,
      face,
      ring,
      stamp,
      click,
    },
    r,
    s,
  ) => {
    r.position.z = -0.65;
    face(r, 1.94, 0.56, chrome, 0, 0, -1.21);
    face(r, 2.18, 0.59, ink, 0, 0, -0.73);
    face(r, 2.26, 0.13, enamel, 0, 0, -0.37);
    face(r, 2.41, 1.27, dark, 0, 0, 0.34);
    const barrel = group(r);
    for (let i = 0; i < 72; i++) {
      const a = (Math.PI * 2 * i) / 72;
      const g = group(barrel);
      g.rotation.z = a;
      box(g, 0.112, 0.13, 1.26, 0, rubber, 0, 2.4, 0.31);
      if (i % 3 === 0)
        box(g, 0.034, i % 9 ? 0.13 : 0.26, 0.03, 0, ivory, 0, 2.22, 1.005);
    }
    face(barrel, 2.41, 0.08, ink, 0, 0, 0.95, "ring");
    ring(barrel, 2.41, 0.041, steel, 0, 0, 1);
    ring(barrel, 1.94, 0.048, enamel, 0, 0, 1.03);
    const numbers = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"];
    for (let i = 0; i < 8; i++) {
      const g = group(barrel);
      g.rotation.z = (i * Math.PI) / 4 + 0.12;
      stamp(g, 0.52, 0.23, 0, 2.13, 1.02, numbers[i]);
    }
    const barrelInner = group(r);
    face(barrelInner, 1.89, 0.52, ink, 0, 0, 0.85, "focus");
    face(barrelInner, 1.73, 0.05, s.finish(0x0e2b45, 0.83, 0.13), 0, 0, 1.13);
    ring(barrelInner, 1.76, 0.023, chrome, 0, 0, 1.19);
    const a = s.artwork(600, 600),
      c = a.ctx;
    s.plane(barrelInner, 3.45, 3.45, a.mat, 0, 0, 1.17);
    const marker = group(r, 0, -2.54, 0.66);
    box(marker, 1.73, 0.59, 0.78, 0.15, enamel);
    const label = stamp(marker, 1.41, 0.32, 0, 0, 0.41, "");
    let aperture = n("aperture"),
      last = -1,
      start = 0,
      blink = 0;
    function paint() {
      const close = 150 - aperture * 1.39;
      c.clearRect(0, 0, 600, 600);
      c.save();
      c.translate(300, 300);
      c.beginPath();
      c.arc(0, 0, 299, 0, 2 * Math.PI);
      c.clip();
      const grad = c.createRadialGradient(-35, -57, 7, 0, 0, 320);
      grad.addColorStop(0, "#0b1019");
      grad.addColorStop(0.5, "#004876");
      grad.addColorStop(1, "#8a5480");
      c.fillStyle = grad;
      c.fillRect(-300, -300, 600, 600);
      const radius = Math.max(0, 213 - close * 1.42);
      c.rotate(aperture * 0.005);
      for (let i = 0; i < 9; i++) {
        const q = Math.PI / 9;
        c.rotate(2 * q);
        c.beginPath();
        c.moveTo(radius, -radius * Math.tan(q));
        c.lineTo(radius, radius * Math.tan(q));
        c.lineTo(367 * Math.cos(2 * q), 367 * Math.sin(2 * q));
        c.lineTo(367, 0);
        c.closePath();
        c.fillStyle = i % 2 ? "#2b3039" : "#38404b";
        c.fill();
        c.strokeStyle = "#10131b";
        c.lineWidth = 3;
        c.stroke();
      }
      c.restore();
      c.fillStyle = "#acf3ff77";
      c.beginPath();
      c.ellipse(215, 210, 66, 26, -0.62, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#dc97ff55";
      c.beginPath();
      c.ellipse(415, 420, 45, 19, -0.66, 0, Math.PI * 2);
      c.fill();
      a.texture.needsUpdate = true;
    }
    function fire() {
      click();
      blink = 0.23;
    }
    return {
      press(e) {
        start = n(e.part === "ring" ? "aperture" : "focal");
      },
      drag(e) {
        if (e.part === "ring")
          change("aperture", start + (e.dx + e.dy) * 24, 0, 100);
        else change("focal", start + e.dy * 20, 24, 90);
      },
      release(e, cancel) {
        if (cancel || e.moved) return;
        if (e.part === "ring") change("aperture", (start + 20) % 101, 0, 100);
        else fire();
      },
      key(k) {
        if (k === " ") fire();
        else if (k === "Enter")
          change("focal", n("focal") >= 80 ? 24 : n("focal") + 15, 24, 90);
        else
          change(
            "aperture",
            n("aperture") + (k === "ArrowLeft" ? -6 : 6),
            0,
            100,
          );
      },
      draw(dt, held, reduced) {
        blink = Math.max(0, blink - dt);
        const target =
          blink > 0 || (held?.part === "focus" && !held.moved)
            ? 0
            : n("aperture");
        aperture = reduced
          ? target
          : THREE.MathUtils.damp(aperture, target, 27, dt);
        barrel.rotation.z = aperture * 0.031;
        barrelInner.position.z = n("focal") * 0.008;
        label.print(n("focal") + " mm");
        if (last !== Math.round(aperture * 2)) {
          paint();
          last = Math.round(aperture * 2);
        }
        return Math.abs(target - aperture) > 0.12 || blink > 0;
      },
    };
  },
);

export default function IrisLens({
  finish = "coal",
  aperture = 38,
  focal = 55,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "coal" | "marine" | "vermilion";
  aperture?: number;
  focal?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupIrisLens}
      settings={{ finish, aperture, focal, sound }}
      description="Iris Lens. Drag the barrel to set the iris · Hold the centre to fire the shutter. Arrows adjust the iris, Enter changes focal length and Space fires."
    />
  );
}
