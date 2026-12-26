"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { benchStage } from "../lib/bench-stage";

const setupOilLantern = benchStage(
  6.5,
  8,
  -3.38,
  0.13,
  -0.38,
  (
    {
      v,
      n,
      change,
      chrome,
      ink,
      steel,
      brass,
      dark,
      enamel,
      group,
      box,
      disc,
      hit,
      face,
      ring,
      screw,
      knob,
      click,
    },
    r,
    s,
  ) => {
    r.position.y = -0.29;
    disc(r, 1.72, 0.46, enamel, 0, -2.42);
    disc(r, 1.77, 0.13, dark, 0, -2.67);
    disc(r, 1.53, 0.49, enamel, 0, -2.07);
    disc(r, 1.24, 0.16, brass, 0, -1.8);
    ring(r, 1.72, 0.046, brass, 0, -2.33).rotation.x = 1.57;
    for (const d of [-1, 1]) {
      s.line(
        r,
        [
          [d * 1.14, -2.11, 0],
          [d * 1.76, -1.62, 0],
          [d * 1.86, 0.21, 0],
          [d * 1.66, 1.49, 0],
          [d * 0.94, 1.85, 0],
        ],
        0.19,
        enamel,
      );
      face(r, 0.16, 0.41, brass, d * 1.83, 0.71);
      screw(r, d * 1.83, 0.71, 0.22, 0.099);
    }
    const arc = Array.from({ length: 22 }, (_, i) => {
      const angle = (Math.PI * i) / 21;
      return [1.86 * Math.cos(angle), 0.71 + 2.95 * Math.sin(angle), -0.09];
    });
    s.line(r, arc, 0.051, chrome);
    disc(r, 1.43, 0.26, enamel, 0, 1.77);
    disc(r, 1.11, 0.76, dark, 0, 2.09);
    disc(r, 1.21, 0.19, enamel, 0, 2.48);
    disc(r, 0.71, 0.16, brass, 0, 2.64);
    for (let j = 0; j < 16; j++) {
      const g = group(r);
      g.rotation.y = (j * Math.PI) / 8;
      box(g, 0.14, 0.42, 0.041, 0.019, ink, 0, 2.13, 1.112);
    }
    const glass = s.keep(
      new THREE.MeshStandardMaterial({
        color: 0xffe2c2,
        metalness: 0.76,
        roughness: 0.14,
        transparent: true,
        opacity: 0.23,
        depthWrite: false,
      }),
    );
    const shade = [
      [1.09, -1.76],
      [1.22, -1.47],
      [1.33, -1.05],
      [1.3, -0.32],
      [1.13, 1.17],
      [1.02, 1.72],
    ];
    s.add(
      r,
      new THREE.LatheGeometry(
        shade.map(([x, y]) => new THREE.Vector2(x, y)),
        64,
      ),
      glass,
    );
    for (const d of [-1, 1])
      s.line(
        r,
        [
          [d * 1.19, -1.76, 0.32],
          [d * 1.14, -0.72, 0.99],
          [d * 0.55, 0.12, 1.29],
          [d * -0.85, 1.25, 0.84],
          [d * -1.07, 1.73, 0.13],
        ],
        0.038,
        steel,
      );
    disc(r, 0.84, 0.28, brass, 0, -1.62);
    disc(r, 0.52, 0.34, dark, 0, -1.38);
    disc(r, 0.225, 0.27, ink, 0, -1.19);
    const flame = group(r, 0, -1.07),
      fire = s.finish(0xff8928, 0.02, 0.47);
    fire.emissive.setHex(0xff730a);
    fire.emissiveIntensity = 1.78;
    const profile = [
      [0, 0],
      [0.28, 0.14],
      [0.42, 0.56],
      [0.37, 0.96],
      [0.22, 1.35],
      [0.11, 1.71],
      [0, 2.04],
    ];
    s.add(
      flame,
      new THREE.LatheGeometry(
        profile.map(([x, y]) => new THREE.Vector2(x, y)),
        41,
      ),
      fire,
    );
    s.pool(flame, 5.73, 5.73, 0, 0.96, 0.51, "#ff9238", 0.68);
    const glow = new THREE.PointLight(0xff953d, 2.9, 5.13);
    glow.position.set(0, -0.31, 0);
    r.add(glow);
    const wheel = knob(r, 0.351, 0, -2.18, 1.75, "wick", brass);
    hit(r, 0, -2.23, 1.3, 3.32, 1.18, 1.34, "wick");
    hit(r, 0, 0.36, 0, 3.21, 4.31, 2.99, "toggle");
    let start = 0,
      t = 0;
    function toggle() {
      click();
      s.set({ lit: !v.lit });
    }
    return {
      press() {
        start = n("flame");
      },
      drag(e) {
        change("flame", start + e.dy * 29 + e.dx * 18, 10, 100);
      },
      release(e, cancel) {
        if (!cancel && !e.moved) toggle();
      },
      key(k) {
        if (k === " " || k === "Enter") toggle();
        else
          change(
            "flame",
            n("flame") + (k === "ArrowLeft" || k === "ArrowDown" ? -8 : 8),
            10,
            100,
          );
      },
      draw(dt, _, reduced) {
        t += dt;
        const strength = 0.29 + n("flame") * 0.009;
        const wave = reduced
          ? 0
          : 0.5 * Math.sin(8 * t) +
            0.34 * Math.sin(12.7 * t) +
            0.2 * Math.cos(16 * t);
        flame.visible = Boolean(v.lit);
        flame.scale.set(1, strength * (1 + wave * 0.12), 1);
        flame.rotation.z = wave * 0.11;
        glow.intensity = v.lit ? (6.7 + wave) * strength : 0;
        wheel.rotation.z = 2.1 - strength * 4;
        return Boolean(v.lit) && !reduced;
      },
    };
  },
);

export default function OilLantern({
  finish = "vermilion",
  flame = 67,
  lit = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "vermilion" | "juniper" | "coal";
  flame?: number;
  lit?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupOilLantern}
      settings={{ finish, flame, lit, sound }}
      description="Oil Lantern. Drag the wick wheel to adjust the flame · Tap the glass to light it. Arrows set the wick and Space switches the flame."
    />
  );
}
