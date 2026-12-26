"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupPotteryWheel = benchStage(
  7.1,
  7.25,
  -3.03,
  0.24,
  -0.32,
  (
    {
      n,
      change,
      ink,
      steel,
      brass,
      ivory,
      enamel,
      group,
      box,
      disc,
      hit,
      ring,
      stamp,
    },
    r,
    s,
  ) => {
    r.position.y = 0.29;
    disc(r, 2.08, 0.85, enamel, 0, -2.37);
    disc(r, 1.94, 0.11, ink, 0, -2.81);
    ring(r, 2.04, 0.047, brass, 0, -2.53).rotation.x = 1.57;
    stamp(r, 1.16, 0.31, 0, -2.31, 2.102, "V / 08");
    const tray = group(r, 0, -1.86);
    disc(tray, 2.26, 0.24, steel, 0, 0, 0, "spin");
    disc(tray, 2.02, 0.05, ivory, 0, 0.14, 0, "spin");
    for (let i = 0; i < 3; i++)
      ring(tray, 1.59 + i * 0.19, 0.013, brass, 0, 0.18).rotation.x = 1.57;
    for (let i = 0; i < 36; i++) {
      const notch = group(tray);
      notch.rotation.y = (Math.PI * i) / 18;
      box(notch, 0.036, 0.13, 0.02, 0, ink, 0, 0, 2.26);
    }
    hit(r, 0, -2.36, 0, 4.53, 0.99, 4.45, "spin");
    const vase = group(tray, 0, 0.17);
    // Revolve a double wall and keep the same topology as the user shapes it.
    const count = 48,
      segments = 64;
    const profile = Array.from(
      { length: count * 2 + 2 },
      (_, i) => new THREE.Vector2(0.5, Math.min(i, count * 2 + 1 - i)),
    );
    const geo = new THREE.LatheGeometry(profile, segments);
    const art = s.artwork(768, 640),
      c = art.ctx;
    c.fillStyle = "#b94627";
    c.fillRect(0, 0, 768, 640);
    for (let i = 0; i < 640; i += 2) {
      c.fillStyle = i % 3 ? "#6018040a" : "#ffd0632b";
      c.fillRect(0, i, 768, 1);
    }
    c.fillStyle = "#f6dbbd";
    c.fillRect(0, 416, 768, 105);
    c.fillRect(0, 393, 768, 9);
    c.fillRect(0, 534, 768, 10);
    c.strokeStyle = "#5d3124";
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i <= 32; i++) c.lineTo(i * 24, i % 2 ? 431 : 506);
    c.stroke();
    for (let i = 0; i < 16; i++) {
      c.fillStyle = "#3b4a4d";
      c.beginPath();
      c.arc(i * 48 + 24, 481, 9, 0, Math.PI * 2);
      c.fill();
    }
    const terracotta = s.finish(0xffffff, 0.035, 0.55);
    terracotta.map = art.texture;
    terracotta.side = THREE.DoubleSide;
    const body = s.add(vase, geo, terracotta);
    body.frustumCulled = false;
    const lip = ring(vase, 0.94, 0.086, brass, 0, 3.99);
    lip.rotation.x = 1.57;
    disc(vase, 0.81, 0.11, s.finish(0x633221), 0, 0.04);
    hit(vase, 0, 3.24, 0, 2.78, 1.6, 2.78, "neck");
    hit(vase, 0, 1.17, 0, 3.27, 2.42, 3.27, "belly");
    let spin = 0,
      offset = 0,
      origin = 0,
      last = -1;
    function sculpt() {
      const neck = 0.25 + n("neck") * 0.01;
      const belly = 0.82 + n("belly") * 0.01;
      const pos = geo.attributes.position,
        uv = geo.attributes.uv;
      lip.scale.setScalar(neck / 0.94);
      for (let a = 0; a <= segments; a++) {
        const theta = (2 * Math.PI * a) / segments;
        for (let i = 0; i < profile.length; i++) {
          const t = Math.min(i, count * 2 + 1 - i) / count;
          const waist = THREE.MathUtils.smoothstep(t, 0.41, 0.86);
          const bulge = THREE.MathUtils.smootherstep(t, 0, 0.39);
          const radius =
            THREE.MathUtils.lerp(
              0.78 + (belly - 0.78) * bulge,
              neck * (0.84 + 0.16 * THREE.MathUtils.smoothstep(t, 0.88, 1)),
              waist,
            ) - (i > count ? 0.11 : 0);
          const index = a * profile.length + i;
          pos.setXYZ(
            index,
            radius * Math.sin(theta),
            4 * t,
            radius * Math.cos(theta),
          );
          uv.setXY(index, a / segments, t);
        }
      }
      pos.needsUpdate = true;
      uv.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
    }
    return {
      press(e) {
        offset = n(e.part);
        origin = tray.rotation.y;
        spin = 0;
      },
      drag(e) {
        if (e.part === "spin") {
          tray.rotation.y = origin + e.dx;
          spin = e.dx * 1.9;
        } else
          change(e.part, offset + e.dx * 28, e.part === "neck" ? 10 : 30, 100);
      },
      release(e, cancel) {
        if (cancel) spin = 0;
        else if (!e.moved) spin = 5.5;
      },
      key(k) {
        if (k === " " || k === "Enter") spin = 6;
        else if (k === "ArrowUp" || k === "ArrowDown")
          change("neck", n("neck") + (k === "ArrowUp" ? 5 : -5), 10, 100);
        else
          change("belly", n("belly") + (k === "ArrowLeft" ? -5 : 5), 30, 100);
      },
      draw(dt, held, reduced) {
        const shape = n("neck") * 1000 + n("belly");
        if (last !== shape) {
          last = shape;
          sculpt();
        }
        if (!held || held.part !== "spin") {
          tray.rotation.y += dt * spin;
          spin *= Math.exp(-dt * (reduced ? 9 : 1.14));
        }
        return Math.abs(spin) > 0.016;
      },
    };
  },
);

export default function PotteryWheel({
  finish = "juniper",
  neck = 46,
  belly = 68,
  ...events
}: InstrumentProps & {
  finish?: "juniper" | "marine" | "oxblood";
  neck?: number;
  belly?: number;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPotteryWheel}
      settings={{ finish, neck, belly }}
      description="Pottery Wheel. Shape the clay by pulling its lip or belly · Flick the platter to spin. Left and right shape the belly, up and down shape the neck, Space spins."
    />
  );
}
