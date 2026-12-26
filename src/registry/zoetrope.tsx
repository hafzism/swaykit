"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupZoetrope = benchStage(
  8.5,
  7.4,
  -3.03,
  0.35,
  -0.21,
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
      ring,
      stamp,
      click,
    },
    r,
    s,
  ) => {
    r.position.y = 0.28;
    disc(r, 2.43, 0.47, enamel, 0, -2.19);
    disc(r, 2.27, 0.11, dark, 0, -2.47);
    disc(r, 2.18, 0.14, brass, 0, -1.89);
    disc(r, 0.51, 1.43, ink, 0, -1.31);
    disc(r, 0.74, 0.31, steel, 0, -1.16);
    const band = stamp(r, 2.29, 0.34, 0, -2.14, 2.47, "");
    hit(r, 0, -2.16, 0, 4.96, 1.02, 5.12, "brake");
    const drum = group(r);
    disc(drum, 3.11, 0.25, enamel, 0, -0.69);
    ring(drum, 3.09, 0.081, brass, 0, -0.77).rotation.x = 1.57;
    ring(drum, 3.1, 0.071, brass, 0, 1.91).rotation.x = 1.57;
    disc(drum, 0.49, 0.41, dark, 0, -0.44);
    disc(drum, 0.37, 0.37, brass, 0, -0.23);
    for (let i = 0; i < 12; i++) {
      const g = group(drum);
      g.rotation.y = (i * Math.PI) / 6;
      const panel = s.add(
        g,
        new THREE.CylinderGeometry(3.1, 3.1, 2.54, 8, 1, true, -0.225, 0.45),
        dark,
        0,
        0.59,
      );
      const front = panel.material as THREE.MeshStandardMaterial;
      front.side = THREE.DoubleSide;
      const a = s.artwork(232, 285),
        c = a.ctx;
      c.fillStyle = "#f3dfb4";
      c.fillRect(0, 0, 232, 285);
      c.fillStyle = "#493a2a";
      c.fillRect(8, 229, 216, 5);
      c.font = "bold 22px monospace";
      c.fillText(String(i + 1).padStart(2, "0"), 153, 261);
      const t = i / 12;
      c.fillStyle = "#ed612b";
      c.beginPath();
      c.ellipse(
        113,
        202 - t * (1 - t) * 609,
        28 + 12 * Math.exp(-4 * t),
        t === 0 ? 23 : 32,
        0,
        0,
        2 * Math.PI,
      );
      c.fill();
      c.fillStyle = "#ffd779";
      c.beginPath();
      c.arc(104, 192 - t * (1 - t) * 609, 7, 0, 2 * Math.PI);
      c.fill();
      s.plane(g, 1.16, 1.32, a.mat, 0, 0.179, 3.128);
      box(g, 1.26, 0.061, 0.12, 0.024, brass, 0, 0.935, 3.084);
      box(g, 0.17, 0.066, 0.12, 0.024, ivory, 0, 1.69, 3.084);
    }
    hit(r, 0, 0.58, 0, 6.49, 2.49, 6.25, "drum");
    let velocity = 0,
      start = 0;
    const toggle = () => {
      click();
      s.set({ running: !v.running });
    };
    return {
      press(e) {
        if (e.part === "drum") {
          start = drum.rotation.y;
          velocity = 0;
        }
      },
      drag(e) {
        if (e.part === "drum") {
          drum.rotation.y = start + e.dx * 0.48;
          velocity = THREE.MathUtils.clamp(e.dx * 2, -8, 8);
          s.set({ running: false });
        }
      },
      release(e, cancel) {
        if (cancel) velocity = 0;
        else if (!e.moved) {
          if (e.part === "brake" && Math.abs(velocity) > 0.09) {
            s.set({ running: false });
            velocity = 0;
          } else toggle();
        }
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else if (k === "Home") {
          s.set({ running: false });
          velocity = 0;
        } else
          change("tempo", n("tempo") + (k === "ArrowLeft" ? -5 : 5), 12, 90);
      },
      draw(dt, held, reduced) {
        if (held?.part === "drum") return false;
        const goal = v.running ? (n("tempo") * Math.PI) / 30 : 0;
        velocity = THREE.MathUtils.damp(
          velocity,
          goal,
          reduced ? 8 : v.running ? 4 : 0.95,
          dt,
        );
        drum.rotation.y = (drum.rotation.y + velocity * dt) % (Math.PI * 2);
        band.print(n("tempo") + " RPM");
        return Math.abs(velocity) > 0.01 || Boolean(v.running);
      },
    };
  },
);

export default function Zoetrope({
  finish = "marine",
  tempo = 42,
  running = false,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "oxblood" | "juniper";
  tempo?: number;
  running?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupZoetrope}
      settings={{ finish, tempo, running, sound }}
      description="Zoetrope. Spin the slotted drum to animate a bouncing ball · Tap the base to brake. Arrows change speed, Space toggles rotation and Home stops."
    />
  );
}
