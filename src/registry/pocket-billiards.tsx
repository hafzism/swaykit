"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import {
  BilliardRack,
  railX,
  railY,
  ballR,
  pockets,
  mouth,
} from "../lib/billiard-rack";
import { playSurface, gameStatus } from "../lib/pocket-arcade";
import { tableFelt } from "../lib/table-felt";
import { arcadeSound } from "../lib/arcade-sound";

const pocketStage = objectStage(13.558, 8.97, (s) => {
  const {
    group,
    scene,
    add,
    box,
    ink,
    rubber,
    finish,
    artwork,
    plane,
    disc,
    hidden,
    values: v,
  } = s;
  const table = group(scene, 0, 0.24);
  table.rotation.set(-0.546, 0.224, -0.111, "YXZ");
  const brass = finish(0xe0a95f, 0.834, 0.211),
    wood = finish(0x3d1307, 0.15, 0.357);
  const ivory = finish(0xffefd1, 0.11, 0.32),
    baize = finish(0x025352, 0.07, 0.79);
  const tex = artwork(1200, 600);
  tableFelt(tex.texture, tex.ctx);
  const felt = s.keep(
    new THREE.MeshStandardMaterial({ map: tex.texture, roughness: 0.956 }),
  );
  const counter = artwork(812, 96),
    line = artwork(1024, 512);
  const point = playSurface(s.camera, table, ballR + 0.19);
  const status = gameStatus(s.renderer.domElement);
  const sound = arcadeSound();
  const rack = new BilliardRack();
  s.pool(table, 17.385, 11.5, 0.216, -0.355, -1.55, "#20140c", 0.56);
  box(table, 10.944, 6.18, 0.391, 0.181, rubber, 0, 0, -0.908);
  box(table, 11.257, 6.351, 0.18, 0.079, brass, 0, 0, -0.77);
  box(table, 11.503, 6.574, 0.82, 0.304, wood, 0, 0, -0.324);
  box(table, 10.963, 5.879, 0.143, 0.067, ink, 0, 0, 0.103);
  plane(table, 10.462, 5.433, felt, 0, 0, 0.183);
  const grid = line.ctx;
  grid.strokeStyle = "#dadaad70";
  grid.lineWidth = 2;
  grid.beginPath();
  grid.moveTo(255, 0);
  grid.lineTo(255, 512);
  grid.moveTo(255, 154);
  grid.arc(255, 256, 102, -Math.PI / 2, Math.PI / 2, true);
  grid.stroke();
  grid.fillStyle = "#f0e3cf66";
  for (const x of [255, 768]) {
    grid.beginPath();
    grid.arc(x, 256, 7, 0, Math.PI * 2);
    grid.fill();
  }
  plane(table, 10.462, 5.433, line.mat, 0, 0, 0.189);
  const gloss = finish(0x231107, 0.311, 0.26);
  for (const i of [-1, 1]) {
    box(table, 0.493, 4.731, 0.519, 0.105, wood, i * 5.489, 0, 0.242);
    box(table, 0.294, 4.29, 0.324, 0.102, baize, i * (railX + 0.131), 0, 0.254);
    box(table, 0.039, 4.515, 0.038, 0.015, brass, i * 5.32, 0, 0.506);
    box(table, 0.487, 4.68, 0.049, 0.022, gloss, i * 5.47, 0, 0.476);
    for (const k of [-1, 0, 1]) {
      box(
        table,
        0.115,
        0.115,
        0.026,
        0.011,
        ivory,
        i * 5.525,
        k * 1.218,
        0.512,
      ).rotation.z = 0.785;
    }
    for (const j of [-1, 1]) {
      box(table, 4.523, 0.5, 0.49, 0.106, wood, i * 2.446, j * 3.014, 0.234);
      box(
        table,
        4.302,
        0.262,
        0.34,
        0.103,
        baize,
        i * 2.484,
        j * (railY + 0.123),
        0.261,
      );
      box(table, 4.49, 0.439, 0.054, 0.024, gloss, i * 2.487, j * 3.014, 0.473);
      box(
        table,
        4.504,
        0.039,
        0.039,
        0.017,
        brass,
        i * 2.488,
        j * 2.864,
        0.493,
      );
      for (const k of [1, 2, 3])
        box(
          table,
          0.109,
          0.109,
          0.034,
          0.016,
          ivory,
          i * k * 1.25,
          j * 3.079,
          0.506,
        ).rotation.z = 0.785;
      disc(table, 0.433, 0.546, wood, i * 4.845, j * 2.561, -1.089).rotation.x =
        Math.PI / 2;
      disc(table, 0.46, 0.162, brass, i * 4.845, j * 2.561, -1.312).rotation.x =
        Math.PI / 2;
      disc(table, 0.458, 0.17, ink, i * 4.845, j * 2.561, -1.461).rotation.x =
        Math.PI / 2;
    }
  }
  const dark = s.keep(new THREE.MeshBasicMaterial({ color: 0x050505 }));
  for (const { x, y } of pockets) {
    box(
      table,
      x ? 1.117 : 0.816,
      1.065,
      0.713,
      0.185,
      brass,
      x * 1.043,
      y * 1.099,
      0.152,
    );
    box(
      table,
      x ? 1.068 : 0.776,
      1.003,
      0.062,
      0.03,
      ink,
      x * 1.041,
      y * 1.098,
      0.497,
    );
    add(
      table,
      new THREE.TorusGeometry(mouth + 0.009, 0.064, 12, 36),
      rubber,
      x,
      y,
      0.544,
    );
    disc(table, mouth, 0.054, dark, x, y, 0.505).rotation.x = Math.PI / 2;
  }
  box(table, 11.9, 6.736, 0.62, 0, hidden, 0, 0, 0.103, "bed");
  box(table, 4.06, 0.12, 0.56, 0.054, brass, 0, -3.309, -0.313);
  box(table, 3.875, 0.14, 0.45, 0.048, ink, 0, -3.32, -0.313);
  plane(table, 3.79, 0.445, counter.mat, 0, -3.397, -0.313).rotation.x =
    Math.PI / 2;
  const balls = [
    0xfff5db, 0xdb9d00, 0x1323c0, 0xbe0c08, 0x56248b, 0x0e0d0c, 0xd94b01,
    0x045933, 0x540908, 0xdda201, 0x102484,
  ].map((color, i) => {
    const carrier = group(table);
    const ball = group(carrier);
    const material = finish(color, 0.167, 0.157);
    add(ball, new THREE.SphereGeometry(ballR, 32, 20), material);
    if (i) {
      const mark = artwork(82, 82);
      mark.ctx.beginPath();
      mark.ctx.arc(41, 41, 40, 0, Math.PI * 2);
      mark.ctx.fillStyle = "#fff4d4";
      mark.ctx.fill();
      mark.ctx.font = "bold 63px Arial";
      mark.ctx.textAlign = "center";
      mark.ctx.fillStyle = "#141310";
      mark.ctx.fillText(String(i === 5 ? 8 : i === 8 ? 5 : i), 41, 63, 68);
      plane(ball, 0.241, 0.241, mark.mat, 0, 0, 0.247);
      if (i > 8)
        for (const sign of [-1, 1]) {
          const cap = add(
            ball,
            new THREE.SphereGeometry(
              ballR + 0.002,
              22,
              12,
              0,
              Math.PI * 2,
              0,
              0.951,
            ),
            ivory,
          );
          if (sign < 0) cap.rotation.x = Math.PI;
        }
    }
    return {
      carrier,
      ball,
      shade: s.pool(table, 0.856, 0.837, 0, 0, 0.203, "#01100c", 0.879),
    };
  });
  const cue = group(table);
  const tip = group(cue);
  add(
    tip,
    new THREE.CylinderGeometry(0.054, 0.091, 1.45, 16),
    ivory,
    -0.74,
  ).rotation.z = -Math.PI / 2;
  add(
    tip,
    new THREE.CylinderGeometry(0.089, 0.103, 0.846, 16),
    wood,
    -1.877,
  ).rotation.z = -Math.PI / 2;
  for (const x of [-1.513, -1.612, -2.24])
    disc(tip, 0.11, 0.063, brass, x).rotation.z = Math.PI / 2;
  disc(tip, 0.055, 0.066, ink, -0.028).rotation.z = Math.PI / 2;
  const guide = group(table);
  for (let i = 1; i <= 24; i++)
    add(guide, new THREE.SphereGeometry(0.031, 8, 6), ivory, i * 0.298, 0);
  const clamp = THREE.MathUtils.clamp;
  const ball = rack.balls[0];
  let cooldown = 0,
    angle = 0,
    power = 0.898,
    aiming = false,
    dx = 0,
    dy = 0;
  function sync() {
    const shade =
      v.finish === "plum"
        ? 0x6e164f
        : v.finish === "forest"
          ? 0x055b25
          : 0x015356;
    felt.color.setHex(shade);
    baize.color.setHex(shade).multiplyScalar(0.671);
    wood.color.setHex(v.finish === "plum" ? 0x18121d : 0x451908);
  }
  function update() {
    const c = counter.ctx;
    c.clearRect(0, 0, 812, 96);
    c.fillStyle = "#ffdb9e";
    c.textAlign = "center";
    c.font = "bold 70px monospace";
    c.fillText(
      (rack.scored === 10 ? "CLEAR  " : "") +
        rack.scored +
        "/10   •   " +
        rack.strikes +
        " SHOTS",
      406,
      73,
      780,
    );
    counter.texture.needsUpdate = true;
  }
  function reset() {
    aiming = false;
    angle = 0;
    power = 0.898;
    rack.restart();
    update();
    status.say("New rack.");
  }
  function shoot() {
    if (rack.moving) return;
    if (rack.scored === 10) {
      reset();
      return;
    }
    if (v.sound) sound.play([430], 0.053);
    rack.shoot(angle, power);
    update();
  }
  sync();
  update();
  return {
    sync,
    press(e) {
      sound.start(!!v.sound);
      if (rack.moving) return;
      const p = point(e);
      dx = p.x;
      dy = p.y;
      if (Math.hypot(dx - ball.x, dy - ball.y) > 0.468)
        angle = Math.atan2(dy - ball.y, dx - ball.x);
      aiming = true;
    },
    drag(e) {
      if (!aiming) return;
      const p = point(e);
      angle = Math.atan2(dy - p.y, dx - p.x);
      power = clamp(Math.hypot(dy - p.y, dx - p.x) * 0.39, 0.064, 1);
    },
    release(e, cancelled) {
      if (!aiming) return;
      aiming = false;
      if (!cancelled) shoot();
    },
    key(k) {
      sound.start(!!v.sound);
      if (k === "Home" || k === "restart") {
        reset();
        return;
      }
      if (rack.moving || aiming) return;
      if (k === " " || k === "Enter") {
        shoot();
        return;
      }
      angle += k === "ArrowLeft" ? 0.071 : k === "ArrowRight" ? -0.071 : 0;
      power = clamp(
        power + (k === "ArrowUp" ? 0.108 : k === "ArrowDown" ? -0.108 : 0),
        0.064,
        1,
      );
    },
    draw(dt, press, reduced) {
      if (rack.moving) {
        const prev = rack.scored;
        cooldown -= dt;
        const hit = rack.step(dt, clamp(Number(v.friction), 20, 85));
        if (prev !== rack.scored) {
          update();
          if (v.sound) sound.play([254], 0.086);
          status.say(
            rack.scored === 10
              ? "Clear in " + rack.strikes + " shots."
              : rack.scored + " of ten pocketed.",
          );
        } else if (hit > 1.32 && cooldown <= 0 && v.sound) {
          sound.play([605 + hit * 24], 0.04);
          cooldown = 0.058;
        }
      }
      balls.forEach(({ carrier, ball, shade }, i) => {
        const b = rack.balls[i];
        carrier.position.set(b.x, b.y, 0.19 + ballR - b.sink * 0.24);
        carrier.visible = b.sink < 1;
        carrier.scale.setScalar(1 - b.sink);
        shade.position.set(b.x + 0.022, b.y - 0.046, 0.202);
        shade.visible = !b.sink;
        ball.rotation.x = reduced
          ? 0
          : Math.cos(b.spin) * Math.min(0.11, Math.hypot(b.vx, b.vy) * 0.05);
        ball.rotation.z = reduced ? 0 : b.spin * 0.255;
      });
      cue.visible = !rack.moving && rack.scored < 10;
      cue.position.set(ball.x, ball.y, 0.587);
      cue.rotation.z = angle;
      tip.position.x = -0.301 - power * 0.423;
      guide.visible = cue.visible && !!v.guide;
      guide.position.set(ball.x, ball.y, 0.232);
      guide.rotation.z = angle;
      guide.children.forEach((dot) => {
        const x = ball.x + dot.position.x * Math.cos(angle),
          y = ball.y + dot.position.x * Math.sin(angle);
        dot.visible =
          Math.abs(x) < railX &&
          Math.abs(y) < railY &&
          dot.position.x < 0.7 + power * 4.3;
      });
      return rack.moving;
    },
    dispose() {
      status.dispose();
      sound.close();
    },
  };
});

export default function PocketBilliards({
  finish = "teal",
  friction = 45,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "teal" | "forest" | "plum";
  friction?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={pocketStage}
      settings={{ finish, friction, guide, sound }}
      description="Billiards. Tap a target to shoot or pull back and release the white ball. Left and right aim, up and down set power, Space strikes and Home racks a new game."
    />
  );
}
