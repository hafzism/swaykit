"use client";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupKaleidoscope = benchStage(
  7.4,
  7.2,
  -3.06,
  0.075,
  -0.12,
  (
    {
      n,
      change,
      ink,
      rubber,
      brass,
      ivory,
      dark,
      enamel,
      group,
      box,
      face,
      ring,
      ball,
      click,
    },
    r,
    s,
  ) => {
    face(r, 2.86, 1.46, enamel);
    ring(r, 2.83, 0.14, brass, 0, 0, 0.68);
    ring(r, 2.38, 0.16, ink, 0, 0, 0.81);
    ring(r, 2.31, 0.038, brass, 0, 0, 0.97);
    const rim = group(r);
    for (let j = 0; j < 48; j++) {
      const g = group(rim);
      g.rotation.z = (j * Math.PI) / 24;
      box(g, 0.043, j % 4 ? 0.17 : 0.31, 0.05, 0, ivory, 0, 2.64, 0.746);
      if (j % 4 === 0) ball(g, 0.075, brass, 0, 2.9, 0.77);
    }
    face(r, 2.83, 0.05, dark, 0, 0, 0.61, "twist");
    face(r, 2.29, 0.08, rubber, 0, 0, 0.83, "glass");
    const a = s.artwork(640, 640),
      c = a.ctx;
    s.plane(r, 4.55, 4.55, a.mat, 0, 0, 0.94);
    const colours = [
      "#ed4c48",
      "#ffb837",
      "#655ba9",
      "#f38778",
      "#30979a",
      "#fbe4b3",
      "#70dae2",
    ];
    function paint(t: number) {
      c.clearRect(0, 0, 640, 640);
      c.save();
      c.translate(320, 320);
      c.beginPath();
      c.arc(0, 0, 318, 0, 2 * Math.PI);
      c.clip();
      const alpha = Math.PI / n("mirrors");
      for (let j = 0; j < 2 * n("mirrors"); j++) {
        c.rotate(alpha);
        c.save();
        if (j % 2) {
          c.rotate(alpha);
          c.scale(1, -1);
        }
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(420, -1);
        c.lineTo(Math.cos(alpha) * 420, Math.sin(alpha) * 420 + 1);
        c.clip();
        c.fillStyle = "#0c2540";
        c.fillRect(-2, -2, 425, 425);
        for (let i = 0; i < 23; i++) {
          c.save();
          c.translate(
            11 + i * 14 + Math.sin(t * 2 + i) * 22,
            32 + 56 * Math.cos(t * 1.2 + i * 9),
          );
          c.rotate(t + i);
          c.fillStyle = colours[(i * 5) % 7];
          c.beginPath();
          c.moveTo(-38, -14);
          c.lineTo(4, -46);
          c.lineTo(45, 4);
          c.lineTo(3, 47);
          c.closePath();
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = "#fff5d7";
          c.stroke();
          c.restore();
        }
        c.restore();
      }
      c.restore();
      a.texture.needsUpdate = true;
    }
    let start = 0,
      prev = -1,
      mirrors = -1;
    function count() {
      click();
      s.set({ mirrors: n("mirrors") >= 12 ? 4 : n("mirrors") + 1 });
    }
    return {
      press() {
        start = n("angle");
      },
      drag(e) {
        change(
          "angle",
          (((start + (e.dx + e.dy) * 45) % 360) + 360) % 360,
          0,
          360,
        );
      },
      release(e, cancel) {
        if (!cancel && !e.moved)
          if (e.part === "glass") count();
          else s.set({ angle: (start + 15) % 360 });
      },
      key(k) {
        if (k === " " || k === "Enter") count();
        else
          s.set({ angle: (n("angle") + (k === "ArrowLeft" ? 350 : 10)) % 360 });
      },
      draw() {
        if (prev !== n("angle") || mirrors !== n("mirrors")) {
          prev = n("angle");
          mirrors = n("mirrors");
          rim.rotation.z = (prev * Math.PI) / 180;
          paint(rim.rotation.z);
        }
        return false;
      },
    };
  },
);

export default function Kaleidoscope({
  finish = "juniper",
  mirrors = 8,
  angle = 18,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "oxblood" | "marine";
  mirrors?: number;
  angle?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupKaleidoscope}
      settings={{ finish, mirrors, angle, sound }}
      description="Kaleidoscope. Twist the outer ring · Tap the glass to change the mirror count. Arrows rotate the image and Space changes the mirrors."
    />
  );
}
