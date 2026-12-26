"use client";

import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { CradleMotion } from "../lib/cradle-motion";
import { arcadeSound } from "../lib/arcade-sound";

const cradleStage = objectStage(14.25, 8.22, (s) => {
  const {
    scene,
    group,
    box,
    disc,
    add,
    plane,
    finish,
    ink,
    rubber,
    hidden,
    values: v,
  } = s;
  const stand = group(scene, 0, 0.14);
  stand.rotation.set(0.235, -0.29, 0, "XYZ");
  const metal = finish(0xd1a365, 0.91, 0.19);
  const foot = finish(0x432017, 0.03, 0.42);
  const frame = finish(0x2f3334, 0.82, 0.28);
  const mirror = finish(0xe2e0dc, 0.998, 0.073);
  const cord = finish(0x30251d, 0.4, 0.33);
  const inlay = finish(0x0e1014, 0.35, 0.35);
  const sound = arcadeSound();
  const motion = new CradleMotion();
  const shade = s.pool(stand, 14.8, 7.3, 0.1, -3.15, 0, "#170e09", 0.46);
  shade.rotation.x = -Math.PI / 2;
  const backdrop = s.pool(scene, 14, 2, 0.16, -3.04, -5, "#1b110c", 0.27);

  // Grain along the cut ends of the laminated timber plinth.
  const wood = s.artwork(1024, 256);
  const paper = wood.ctx;
  paper.fillStyle = "#c69265";
  paper.fillRect(0, 0, 1024, 256);
  let seed = 42;
  function noise() {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 610; i++) {
    const y = noise() * 266 - 5;
    paper.strokeStyle = noise() > 0.4 ? "#52220e55" : "#ffffff4b";
    paper.lineWidth = noise() ** 3 * 2.25;
    paper.beginPath();
    paper.moveTo(0, y);
    for (let x = 10; x <= 1040; x += 10)
      paper.lineTo(
        x,
        y +
          noise() +
          Math.sin(x * 0.01 + y * 0.04) * 2 +
          Math.sin(x * 0.004 - y * 0.06) * 5,
      );
    paper.stroke();
  }
  const veneer = s.keep(
    new THREE.MeshStandardMaterial({
      map: wood.texture,
      color: 0x885738,
      roughness: 0.45,
    }),
  );
  const base = box(stand, 9.88, 0.66, 3.85, 0.16, veneer, 0, -2.57, 0, "base");
  box(stand, 9.81, 0.048, 3.79, 0.02, metal, 0, -2.78, 0);
  box(stand, 9.45, 0.18, 3.42, 0.082, foot, 0, -2.94, 0);
  box(stand, 8.03, 0.04, 2.4, 0.016, metal, 0, -2.225);
  box(stand, 7.92, 0.064, 2.28, 0.024, inlay, 0, -2.216);
  box(stand, 3.7, 0.42, 0.055, 0.025, metal, 0, -2.529, 1.935);
  const plaque = s.artwork(768, 96);
  plaque.ctx.fillStyle = "#181310";
  plaque.ctx.textAlign = "center";
  plaque.ctx.font = "bold 46px monospace";
  plaque.ctx.fillText("S W A Y K I T    /    0 5", 384, 66);
  plane(stand, 3.14, 0.39, plaque.mat, 0, -2.529, 1.965);
  for (const i of [-1, 1]) {
    disc(stand, 0.05, 0.015, frame, 1.67 * i, -2.529, 1.974).rotation.x =
      Math.PI / 2;
    box(
      stand,
      0.069,
      0.012,
      0.012,
      0,
      metal,
      1.67 * i,
      -2.529,
      1.982,
    ).rotation.z = i * 0.4;
  }
  const pivot = 2.78;
  const length = 3.9;
  const beam = 1.43;
  const pos = (i: number) => (i - 2) * 1.38;
  for (const z of [-beam, beam]) {
    for (const x of [-4.42, 4.42]) {
      disc(stand, 0.32, 0.1, rubber, x, -3.06, z);
      disc(stand, 0.33, 0.1, frame, x, -2.17, z);
      disc(stand, 0.29, 0.16, metal, x, -2.08, z);
      disc(stand, 0.21, 0.27, frame, x, -1.96, z);
      disc(stand, 0.215, 0.04, metal, x, -1.89, z);
      disc(stand, 0.144, pivot + 1.46, frame, x, (pivot - 2.26) / 2, z);
      disc(stand, 0.151, 0.064, metal, x, pivot - 0.53, z);
      const sign = Math.sign(x);
      const bend = Array.from({ length: 11 }, (_, i) => {
        const rad = (i * Math.PI) / 20;
        return [
          x + sign * 0.4 * (Math.cos(rad) - 1),
          pivot - 0.4 + 0.4 * Math.sin(rad),
          z,
        ];
      });
      s.line(stand, bend, 0.144, frame);
      disc(stand, 0.16, 0.11, metal, x - sign * 0.48, pivot, z).rotation.z =
        Math.PI / 2;
    }
    disc(stand, 0.144, 8.045, frame, 0, pivot, z).rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const x = pos(i);
      disc(stand, 0.192, 0.27, metal, x, pivot, z).rotation.z = Math.PI / 2;
      disc(stand, 0.204, 0.056, frame, x, pivot, z).rotation.z = Math.PI / 2;
      disc(stand, 0.078, 0.36, metal, x, pivot, z).rotation.x = Math.PI / 2;
      disc(stand, 0.041, 0.375, ink, x, pivot, z).rotation.x = Math.PI / 2;
    }
  }

  const balls = Array.from({ length: 5 }, (_, i) => {
    const x = pos(i);
    const bob = group(stand, x, pivot, 0);
    add(
      bob,
      new THREE.SphereGeometry(0.69, 48, 36),
      mirror,
      0,
      -length,
      0,
      String(i),
    );
    // Extend the hit area up the cords, particularly on compact screens.
    box(bob, 1.35, 2.36, 1.45, 0, hidden, 0, -length + 0.37, 0, String(i));
    disc(bob, 0.14, 0.095, metal, 0, -length + 0.704);
    disc(bob, 0.085, 0.12, frame, 0, -length + 0.775);
    for (const z of [beam, -beam]) {
      const dy = length - 0.82;
      const thread = add(
        bob,
        new THREE.CylinderGeometry(0.017, 0.017, Math.hypot(dy, z), 8),
        cord,
        0,
        -dy / 2,
        z / 2,
      );
      thread.rotation.x = Math.atan2(z, dy);
      thread.castShadow = false;
    }
    const spot = s.pool(stand, 2.36, 2.2, x, -2.177, 0.08, "#000000", 0.92);
    spot.rotation.x = -Math.PI / 2;
    return { bob, spot, x };
  });
  const clampAngle = (x: number) => THREE.MathUtils.clamp(x, -1.135, 1.135);
  const angle = () => clampAngle((Math.abs(Number(v.angle)) * Math.PI) / 180);
  const count = () => THREE.MathUtils.clamp(Math.round(Number(v.count)), 1, 3);
  let start = 0,
    selected = 0,
    paused = false,
    touched = false,
    sinceHit = 1;
  let lastCount = v.count,
    lastAngle = v.angle;
  function finishStand() {
    const ice = v.finish === "glacier",
      dark = v.finish === "obsidian";
    base.material = ice || dark ? foot : veneer;
    foot.color.setHex(ice ? 0xd6dce2 : dark ? 0x131417 : 0x321909);
    inlay.color.setHex(ice ? 0x535d73 : 0x060608);
    frame.color.setHex(ice ? 0x838994 : dark ? 0x2f3032 : 0x474a50);
    metal.color.setHex(ice ? 0xe9f7ff : dark ? 0xf78841 : 0xf8c477);
    mirror.color.setHex(ice ? 0xa7c4fa : dark ? 0xffb071 : 0xeeeeec);
    backdrop.material.opacity = ice ? 0.19 : 0.27;
  }
  function reset(side = -1) {
    paused = false;
    motion.lift(side * angle(), count());
  }
  function hold(delta: number) {
    const a = clampAngle(start + delta / length);
    const count = a < 0 ? selected + 1 : 5 - selected;
    motion.lift(a, count);
  }
  function pause() {
    if (!motion.moving) reset();
    else paused = !paused;
  }
  finishStand();
  reset();
  return {
    sync() {
      finishStand();
      if (lastCount !== v.count || lastAngle !== v.angle) reset();
      lastCount = v.count;
      lastAngle = v.angle;
    },
    press(e) {
      touched = true;
      sound.start(!!v.sound);
      if (e.part === "base") return;
      selected = Number(e.part);
      start = motion.angle[selected];
      paused = true;
    },
    drag(e) {
      if (e.part !== "base") hold(e.dx);
    },
    release(e, cancelled) {
      if (e.part === "base") {
        if (!cancelled) pause();
        return;
      }
      if (!e.moved && !cancelled) {
        const sign = selected <= 2 ? -1 : 1;
        motion.lift(sign * angle(), 1 + Math.min(selected, 4 - selected));
      }
      paused = false;
    },
    key(key) {
      touched = true;
      sound.start(!!v.sound);
      if (key === " " || key === "Enter") pause();
      else if (key === "ArrowUp" || key === "ArrowDown") {
        s.set({
          count: THREE.MathUtils.clamp(
            count() + (key === "ArrowUp" ? 1 : -1),
            1,
            3,
          ),
        });
        lastCount = v.count;
        reset();
      } else reset(key === "ArrowRight" ? 1 : -1);
    },
    draw(dt, press, reduced) {
      const swinging =
        !paused &&
        (touched || !reduced) &&
        motion.moving &&
        (!press || press.part === "base");
      if (swinging) {
        sinceHit += dt;
        const impact = motion.step(
          dt,
          THREE.MathUtils.clamp(Number(v.damping), 0, 100),
        );
        if (impact > 0.4 && sinceHit > 0.09 && v.sound) {
          sound.play([1950], 0.036, "triangle");
          sinceHit = 0;
        }
        if (!motion.moving) motion.lift(0, 0);
      }
      balls.forEach(({ bob, spot, x }, i) => {
        const a = motion.angle[i];
        bob.rotation.z = a;
        const offset = length * Math.sin(a);
        spot.position.x = x + offset;
        spot.material.opacity =
          0.86 *
          Math.exp(-3 * (1 - Math.cos(a))) *
          THREE.MathUtils.clamp(4.2 - Math.abs(x + offset), 0, 1);
      });
      return swinging;
    },
    dispose: sound.close,
  };
});

export default function NewtonCradle({
  finish = "walnut",
  count = 1,
  angle = 52,
  damping = 20,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "walnut" | "glacier" | "obsidian";
  count?: number;
  angle?: number;
  damping?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={cradleStage}
      settings={{ finish, count, angle, damping, sound }}
      description="Newton’s cradle. Pull a ball and release. Tap the plinth or press Space to pause. Left and right launch. Up and down change the number released. Home restarts."
    />
  );
}
