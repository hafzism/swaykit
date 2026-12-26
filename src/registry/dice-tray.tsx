"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { playSurface, gameStatus } from "../lib/pocket-arcade";
import { TrayDie, dieFace, trayStep } from "../lib/tray-physics";
import { tableFelt } from "../lib/table-felt";
import { arcadeSound } from "../lib/arcade-sound";

const diceStage = objectStage(13.45, 8.44, (s) => {
  const {
    group,
    scene,
    add,
    box,
    plane,
    finish,
    hidden,
    ink,
    rubber,
    artwork,
    values: v,
  } = s;
  const tray = group(scene, 0, -0.08);
  tray.rotation.set(-0.619, 0.181, -0.118, "YXZ");
  const diceSound = arcadeSound();
  const status = gameStatus(s.renderer.domElement);
  const gold = finish(0xecbb6c, 0.89, 0.212),
    rim = finish(0x3f1609, 0.25, 0.298);
  const red = finish(0xaf0f05, 0.21, 0.26),
    ivory = finish(0xfff2d4, 0.14, 0.318);
  const feltTex = artwork(1024, 640);
  tableFelt(feltTex.texture, feltTex.ctx);
  const felt = s.keep(
    new THREE.MeshStandardMaterial({
      map: feltTex.texture,
      roughness: 0.9,
      color: 0x026644,
    }),
  );
  const cursor = playSurface(s.camera, tray, 0.53);
  const highlight = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xfbba42, toneMapped: false }),
  );
  const dye = finish(0x0a0604, 0.45, 0.38);
  s.pool(tray, 15.6, 10.4, 0, -0.36, -1.07, "#130902", 0.54);
  box(tray, 10.69, 7.15, 0.31, 0.147, rubber, 0, 0, -0.729);
  box(tray, 10.96, 7.42, 0.282, 0.14, gold, 0, 0, -0.577);
  box(tray, 11, 7.49, 0.516, 0.241, rim, 0, 0, -0.269);
  box(tray, 9.34, 5.83, 0.14, 0.061, ink, 0, 0, -0.04);
  plane(tray, 9.18, 5.66, felt, 0, 0, 0.038);
  box(tray, 11, 7.53, 0.79, 0, hidden, 0, 0, -0.357, "felt");
  const stitch = artwork(1200, 732);
  const c = stitch.ctx;
  c.strokeStyle = "#fcf6d667";
  c.lineWidth = 2;
  c.setLineDash([11, 4]);
  c.beginPath();
  c.roundRect(26, 26, 1148, 680, 60);
  c.stroke();
  c.fillStyle = "#fcf6d677";
  c.font = "900 24px monospace";
  c.textAlign = "center";
  c.fillText("S W A Y K I T", 600, 86);
  for (const x of [383, 817]) {
    c.save();
    c.translate(x, 76);
    c.rotate(Math.PI / 4);
    c.fillRect(-7, -7, 14, 14);
    c.restore();
  }
  plane(tray, 9.1, 5.62, stitch.mat, 0, 0, 0.044);
  for (const i of [-1, 1]) {
    box(tray, 10.92, 0.93, 0.849, 0.196, rim, 0, i * 3.256, 0.254);
    box(tray, 10.36, 0.042, 0.039, 0.017, gold, 0, i * 3.015, 0.677);
    box(tray, 10.36, 0.023, 0.031, 0.013, gold, 0, i * 3.109, 0.677);
    box(tray, 0.93, 6.92, 0.849, 0.193, rim, i * 5.01, 0, 0.254);
    box(tray, 0.044, 6.065, 0.039, 0.017, gold, i * 4.74, 0, 0.677);
    box(tray, 0.024, 6.194, 0.032, 0.014, gold, i * 4.84, 0, 0.677);
    for (const j of [-1, 1]) {
      const corner = group(tray, i * 5.017, j * 3.24);
      box(corner, 0.943, 0.98, 1.285, 0.134, gold, 0, 0, 0.066);
      box(corner, 0.672, 0.69, 0.04, 0.016, ink, 0, 0, 0.705);
      const coin = s.disc(corner, 0.271, 0.038, gold, 0, 0, 0.737);
      coin.rotation.x = Math.PI / 2;
      box(corner, 0.236, 0.053, 0.022, 0.01, rim, 0, 0, 0.764).rotation.z =
        i * j * 0.57;
      for (const n of [-1, 1])
        box(
          corner,
          0.073,
          0.68,
          0.06,
          0.027,
          gold,
          -i * (0.24 + n * 0.09),
          -j * 0.582,
          0.663,
        );
    }
  }
  const result = artwork(620, 110);
  box(tray, 4.34, 0.716, 0.098, 0.046, gold, 0, -3.244, 0.701);
  box(tray, 4.17, 0.575, 0.055, 0.022, ink, 0, -3.244, 0.752);
  plane(tray, 4.02, 0.55, result.mat, 0, -3.244, 0.788);
  const spots = [
    [[0, 0]],
    [
      [-1, 1],
      [1, -1],
    ],
    [
      [-1, 1],
      [0, 0],
      [1, -1],
    ],
    [
      [-1, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
    ],
    [
      [-1, 1],
      [-1, -1],
      [0, 0],
      [1, -1],
      [1, 1],
    ],
    [
      [-1, 1],
      [-1, 0],
      [-1, -1],
      [1, -1],
      [1, 0],
      [1, 1],
    ],
  ];
  const disks = new THREE.SphereGeometry(0.108, 16, 8);
  const models = Array.from({ length: 6 }, (_, i) => {
    const die = new TrayDie();
    const anchor = group(tray);
    const cube = group(anchor);
    box(cube, 1.286, 1.286, 1.286, 0.169, ivory);
    box(cube, 1.675, 1.675, 1.424, 0, hidden, 0, 0, 0, "die" + i);
    for (let n = 1; n <= 6; n++) {
      const face = group(cube);
      face.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        dieFace(n),
      );
      for (const [x, y] of spots[n - 1]) {
        const pip = add(
          face,
          disks,
          n === 1 ? red : dye,
          0.316 * x,
          0.316 * y,
          0.644,
        );
        pip.castShadow = false;
        pip.receiveShadow = false;
        pip.scale.set(n === 1 ? 1.64 : 1, n === 1 ? 1.64 : 1, 0.205);
      }
    }
    const shade = s.pool(tray, 2.54, 2.54, 0, 0, 0.05, "#020403", 0.8);
    const halo = add(
      tray,
      new THREE.TorusGeometry(0.89, 0.045, 8, 44),
      highlight,
      0,
      0,
      0.078,
    );
    return { anchor, cube, die, shade, halo };
  });
  const clamp = THREE.MathUtils.clamp;
  const count = () => clamp(Math.round(Number(v.count)), 1, 6);
  let dice: TrayDie[] = [],
    chosen = -1,
    rolling = false,
    cooldown = 0,
    total = 0;
  let originX = 0,
    originY = 0;
  function display() {
    const r = result.ctx;
    const held = dice.filter((d) => d.held).length;
    total = dice.reduce((sum, d) => sum + d.value, 0);
    r.clearRect(0, 0, 620, 110);
    r.fillStyle = "#ffe2a0";
    r.font = "bold 69px monospace";
    r.textAlign = "center";
    r.fillText(
      rolling
        ? "ROLLING"
        : held === dice.length
          ? "ALL HELD"
          : "TOTAL " +
            String(total).padStart(2, "0") +
            (held ? " · " + held + " HELD" : ""),
      310,
      81,
      576,
    );
    result.texture.needsUpdate = true;
    if (!rolling)
      status.say(
        "Total " +
          total +
          ". " +
          dice
            .map(
              (d, i) =>
                "Die " + (i + 1) + ", " + d.value + (d.held ? ", held" : ""),
            )
            .join(". "),
      );
  }
  function reset() {
    dice = models.slice(0, count()).map(({ die }, i) => {
      die.arrange(i, count());
      return die;
    });
    chosen = -1;
    rolling = false;
    display();
  }
  function sync() {
    felt.color.setHex(
      v.finish === "rouge"
        ? 0x800f1e
        : v.finish === "royal"
          ? 0x1c3961
          : 0x07523a,
    );
    rim.color.setHex(
      v.finish === "rouge"
        ? 0x230f07
        : v.finish === "royal"
          ? 0x171719
          : 0x40170a,
    );
    if (dice.length !== count()) reset();
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function roll(dx = 0, dy = 0) {
    if (rolling) return;
    if (dice.every((d) => d.held)) {
      dice.forEach((d) => {
        d.held = false;
      });
      display();
      return;
    }
    chosen = -1;
    for (const d of dice) {
      d.toss(
        clamp(Number(v.strength), 30, 100) * 0.01,
        clamp(dx, -8, 8),
        clamp(dy, -8, 8),
      );
    }
    rolling = true;
    if (reduced.matches) {
      for (let i = 0; i < 54; i++) trayStep(dice, 0.05);
      rolling = false;
    }
    if (v.sound) diceSound.play([384], 0.048);
    display();
  }
  function hold(i: number) {
    dice[i].held = !dice[i].held;
    if (v.sound) diceSound.play([731], 0.034);
    display();
  }
  sync();
  return {
    sync,
    press(e) {
      diceSound.start(!!v.sound);
      const p = cursor(e);
      originX = p.x;
      originY = p.y;
    },
    release(e, cancelled) {
      if (cancelled || rolling) return;
      const i = Number(e.part.slice(3));
      if (!e.moved && e.part.startsWith("die") && dice[i]) {
        hold(i);
        return;
      }
      const p = cursor(e),
        duration = Math.max(e.age, 0.13);
      roll((p.x - originX) / duration, (p.y - originY) / duration);
    },
    key(k) {
      diceSound.start(!!v.sound);
      if (k === "restart" || k === "Home") {
        reset();
        return;
      }
      if (rolling) return;
      if (k === "ArrowLeft" || k === "ArrowRight") {
        const delta = k === "ArrowLeft" ? -1 : 1;
        chosen =
          chosen === -1
            ? delta > 0
              ? 0
              : dice.length - 1
            : (chosen + delta + dice.length) % dice.length;
        status.say(
          "Die " +
            (chosen + 1) +
            ", " +
            dice[chosen].value +
            (dice[chosen].held ? ", held." : ", free."),
        );
      } else if (k === "Enter" && chosen >= 0) hold(chosen);
      else if (k === " " || k === "Enter") roll();
    },
    draw(dt, press) {
      if (rolling) {
        cooldown -= dt;
        const hit = trayStep(dice, dt);
        if (hit > 2.2 && cooldown <= 0 && v.sound) {
          diceSound.play([320 + hit * 28], 0.034);
          cooldown = 0.079;
        }
        if (dice.every((d) => d.held || d.age >= 2.5)) {
          rolling = false;
          display();
        }
      }
      models.forEach(({ anchor, cube, die: d, shade, halo }, i) => {
        const visible = i < dice.length;
        anchor.visible = shade.visible = visible;
        halo.visible = visible && d.held;
        halo.position.set(d.x, d.y, 0.078);
        const pressed = press?.part === "die" + i;
        const lift =
          d.z + (pressed ? 0.19 : chosen === i ? 0.32 : d.held ? 0.12 : 0);
        anchor.position.set(d.x, d.y, 0.691 + lift);
        cube.quaternion.copy(d.orientation);
        shade.position.set(d.x + 0.056, d.y - 0.1, 0.055);
        shade.material.opacity = 0.8 / (1 + lift * 1.6);
      });
      return rolling;
    },
    dispose() {
      status.dispose();
      diceSound.close();
    },
  };
});

export default function DiceTray({
  finish = "emerald",
  count = 5,
  strength = 78,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "emerald" | "rouge" | "royal";
  count?: number;
  strength?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={diceStage}
      settings={{ finish, count, strength, sound }}
      description="Dice tray. Tap or flick the felt to roll, tap dice to hold them. Left and right choose a die, Enter toggles hold, Space rolls and Home resets."
    />
  );
}
