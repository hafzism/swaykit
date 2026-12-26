"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeDigits, gameStatus } from "../lib/pocket-arcade";
import { arcadeSound } from "../lib/arcade-sound";

const hamsterStage = objectStage(12.45, 10.95, (s) => {
  const {
    scene,
    group,
    box,
    disc,
    add,
    plane,
    artwork,
    finish,
    ink,
    hidden,
    values: v,
  } = s;
  const game = group(scene, 0, -0.677);
  game.rotation.set(-0.694, 0.137, -0.049, "YXZ");
  const status = gameStatus(s.renderer.domElement);
  const sound = arcadeSound();
  const lemon = finish(0xf29e00, 0.19, 0.316),
    shell = finish(0x004544, 0.21, 0.36);
  const blush = finish(0xf3645c, 0.03, 0.47);
  const cream = finish(0xffedcb, 0.16, 0.47),
    chestnut = finish(0x9f3a14, 0.035, 0.51);
  const dark = finish(0x210704, 0.04, 0.213),
    toast = finish(0x652408, 0.13, 0.368);
  const amber = finish(0xfe8c0b, 0.786, 0.189);
  const sunshine = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xffb600, toneMapped: false }),
  );
  const shadow = s.keep(
    new THREE.MeshBasicMaterial({ color: 0x250d0c, toneMapped: false }),
  );
  const paint = finish(0xc22911, 0.165, 0.224);
  s.pool(game, 14.41, 11.5, 0.16, -0.435, -1.42, "#300f04", 0.58);
  box(game, 9.83, 7.53, 0.86, 0.428, shell, 0, 0, -0.695);
  box(game, 9.86, 7.56, 0.264, 0.125, cream, 0, 0, -0.53);
  box(game, 9.92, 7.61, 0.79, 0.381, lemon, 0, 0, -0.191);
  box(game, 9.72, 7.37, 0.77, 0.363, lemon, 0, 0, -0.015);
  const top = group(game, 0, 3.624, 1.941);
  top.rotation.x = 0.595;
  box(top, 8.12, 2.14, 0.889, 0.398, shell);
  box(top, 7.84, 1.912, 0.55, 0.223, lemon, 0, 0, 0.232);
  box(top, 5.91, 1.416, 0.31, 0.151, ink, 0, 0, 0.428);
  const counter = artwork(856, 194);
  plane(top, 5.676, 1.277, counter.mat, 0, 0, 0.588);
  box(top, 8.19, 2.168, 0.94, 0, hidden, 0, 0, 0.095, "board");
  const front = artwork(934, 108);
  const c = front.ctx;
  c.fillStyle = "#fff1d9";
  c.textAlign = "center";
  c.font = "italic 1000 96px Arial";
  c.fillText("HAMSTER POP!", 467, 87);
  box(game, 5.754, 0.154, 0.673, 0.071, paint, 0, -3.811, -0.377);
  plane(game, 5.41, 0.59, front.mat, 0, -3.897, -0.363).rotation.x =
    Math.PI / 2;
  const sphere = new THREE.SphereGeometry(1, 28, 20);
  function oval(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
  ) {
    const o = add(parent, sphere, mat, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  for (const side of [-1, 1]) {
    oval(top, side * 3.51, 0.84, -0.049, 0.716, 0.716, 0.344, paint);
    oval(top, side * 3.51, 0.84, 0.015, 0.543, 0.543, 0.352, blush);
    for (let j = 0; j < 3; j++) {
      oval(top, side * 3.356, (j - 1) * 0.4, 0.487, 0.135, 0.135, 0.095, cream);
      box(
        game,
        0.126,
        0.154,
        0.45,
        0.058,
        cream,
        side * (3.484 + j * 0.237),
        -3.739,
        -0.347,
      ).rotation.y = 0.304;
    }
    for (const y of [-3.03, 3.03]) {
      disc(game, 0.428, 0.532, shell, side * 4.19, y, -1.073).rotation.x =
        Math.PI / 2;
      disc(game, 0.409, 0.143, ink, side * 4.19, y, -1.324).rotation.x =
        Math.PI / 2;
    }
    for (const y of [-2.97, -2.625, -2.28])
      box(
        game,
        0.149,
        0.252,
        0.062,
        0.028,
        paint,
        side * 4.245,
        y,
        0.389,
      ).rotation.z = 0.393;
  }
  const slots = Array.from({ length: 9 }, (_, i) => {
    const x = ((i % 3) - 1) * 2.822,
      y = (1 - Math.floor(i / 3)) * 2.283 - 0.207;
    const slot = group(game, x, y, 0.392);
    const border = add(
      slot,
      new THREE.TorusGeometry(1.024, 0.13, 10, 42),
      shell,
    );
    add(
      slot,
      new THREE.TorusGeometry(0.937, 0.055, 10, 42),
      cream,
      0,
      0,
      0.107,
    );
    disc(slot, 0.944, 0.049, shadow, 0, 0, 0.055).rotation.x = Math.PI / 2;
    box(slot, 2.608, 2.275, 0.063, 0, hidden, 0, 0, 0.061, "" + i);
    const hero = group(slot);
    const fur = i % 3 === 0 ? toast : chestnut;
    const head = group(hero, 0, 0.005, 0.741);
    head.rotation.x = 0.635;
    box(hero, 1.68, 1.543, 1.347, 0, hidden, 0, 0, 0.823, "" + i);
    oval(hero, 0, -0.03, 0.381, 0.706, 0.688, 0.738, fur);
    oval(head, 0, 0, 0, 0.839, 0.762, 0.741, fur);
    const ears: THREE.Mesh[] = [];
    const eyes: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      ears.push(
        oval(head, 0.537 * side, 0.526, -0.018, 0.332, 0.338, 0.226, fur),
      );
      oval(head, 0.537 * side, 0.529, 0.089, 0.236, 0.225, 0.166, blush);
      oval(head, 0.368 * side, -0.234, 0.439, 0.395, 0.343, 0.248, cream);
      oval(head, side * 0.532, -0.105, 0.555, 0.135, 0.074, 0.082, blush);
      const eye = group(head, 0.311 * side, 0.127, 0.675);
      eyes.push(oval(eye, 0, 0, 0, 0.095, 0.118, 0.087, dark));
      oval(eye, -0.029, 0.027, 0.076, 0.025, 0.032, 0.021, cream);
      oval(head, 0.081 * side, -0.199, 0.712, 0.116, 0.085, 0.054, dark);
      oval(head, 0.084 * side, -0.154, 0.723, 0.119, 0.107, 0.073, cream);
      oval(hero, 0.478 * side, -0.719, 0.202, 0.264, 0.183, 0.163, cream);
    }
    oval(head, 0, -0.179, 0.659, 0.309, 0.259, 0.096, cream);
    oval(head, 0, -0.079, 0.804, 0.132, 0.088, 0.066, dark);
    box(head, 0.184, 0.15, 0.072, 0.031, cream, 0, -0.314, 0.717);
    return { slot, hero, border, ears, eyes, fur, level: 0 };
  });
  let target = 4,
    points = 0,
    round = 0,
    hot = false,
    running = false,
    settle = -1;
  let selection = -1,
    finished = false,
    turn = 0,
    hit = -1;
  const rounds = () =>
    THREE.MathUtils.clamp(Math.round(Number(v.rounds)), 6, 24);
  const pace = () =>
    v.pace === "quick" ? 0.935 : v.pace === "calm" ? 2.44 : 1.423;
  let previous = v.rounds;
  function refresh() {
    const c = counter.ctx;
    c.fillStyle = "#192023";
    c.fillRect(0, 0, 856, 194);
    arcadeDigits(c, 132, 98, 114, String(points).padStart(2, "0"), "#ffc535");
    arcadeDigits(
      c,
      724,
      98,
      114,
      String(rounds() - round).padStart(2, "0"),
      "#8dffd9",
    );
    c.fillStyle = "#fff4ce";
    c.font = "900 41px Arial";
    c.textAlign = "center";
    c.fillText(finished ? "AGAIN?" : running ? "POP!" : "READY", 428, 92);
    c.font = "bold 27px Arial";
    c.fillText("PTS      LEFT", 428, 149);
    counter.texture.needsUpdate = true;
  }
  function reset() {
    finished = running = hot = false;
    target = 4;
    round = points = turn = 0;
    selection = settle = hit = -1;
    slots.forEach((m, i) => {
      m.level = i === target ? 1 : i === 0 || i === 8 ? 0.54 : 0;
    });
    refresh();
    status.say("Ready. " + rounds() + " rounds.");
  }
  function sync() {
    const mint = v.finish === "mint",
      berry = v.finish === "berry";
    lemon.color.setHex(mint ? 0x42b899 : berry ? 0xcf3872 : 0xffab07);
    shell.color.setHex(mint ? 0x131d2d : berry ? 0x3c1459 : 0x005855);
    paint.color.setHex(mint ? 0x09524d : berry ? 0x76093b : 0xb61504);
    if (previous !== v.rounds) {
      previous = v.rounds;
      reset();
    }
  }
  function advance() {
    hit = -1;
    turn = 0;
    settle = -1;
    if (round === rounds()) {
      running = false;
      finished = true;
      target = -1;
      refresh();
      status.say("Game over. " + points + " points. Press Space to restart.");
      return;
    }
    running = true;
    target = (target + 1 + Math.floor(Math.random() * 8)) % 9;
    hot = (round + 1) % 4 === 0;
    status.say(
      points +
        (points === 1 ? " point. Row " : " points. Row ") +
        (1 + Math.floor(target / 3)) +
        ", column " +
        ((target % 3) + 1) +
        (hot ? ". Gold ears." : "."),
    );
    refresh();
  }
  function pop(i: number) {
    if (finished) {
      reset();
      return;
    }
    if (settle >= 0) return;
    if (!running && i !== 0 && i !== 4 && i !== 8) {
      advance();
      return;
    }
    const score = !running || target === i;
    running = true;
    if (score) {
      hit = i;
      points += hot ? 2 : 1;
      if (v.sound) sound.play([hot ? 1147 : 867], 0.066);
    } else if (v.sound) sound.play([150], 0.077);
    round++;
    settle = 0.298;
    refresh();
  }
  sync();
  reset();
  return {
    sync,
    press(e) {
      sound.start(!!v.sound);
      if (e.part === "board") reset();
      else {
        selection = -1;
        pop(Number(e.part));
      }
    },
    key(k) {
      sound.start(!!v.sound);
      if (k === "Home" || k === "restart") {
        reset();
        return;
      }
      if (k === " " || k === "Enter") {
        pop(selection < 0 ? 4 : selection);
        return;
      }
      if (selection < 0) selection = 4;
      const dx = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0;
      const dy = k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0;
      selection =
        (((selection % 3) + dx + 3) % 3) +
        3 * ((Math.floor(selection / 3) + dy + 3) % 3);
    },
    draw(dt, _press, reduced) {
      if (running) {
        if (settle >= 0) {
          settle -= dt;
          if (settle <= 0) advance();
        } else {
          turn += dt;
          if (turn >= pace()) pop(-1);
        }
      }
      let moving = false;
      slots.forEach((m, i) => {
        const show =
          !running && !finished
            ? i === 4
              ? 1
              : i === 0 || i === 8
                ? 0.54
                : 0
            : i === target && settle < 0
              ? 1
              : 0;
        const delta = show - m.level;
        m.level +=
          reduced || Math.abs(delta) < 0.009
            ? delta
            : delta * (1 - Math.exp(-dt * 16));
        m.hero.visible = m.level > 0.014;
        m.hero.scale.set(1, 1, Math.max(0.001, m.level));
        m.hero.position.z = 0.087;
        m.hero.rotation.z =
          running && show && !reduced ? 0.073 * Math.sin(turn * 6.314) : 0;
        m.ears.forEach(
          (ear) => (ear.material = hot && i === target ? amber : m.fur),
        );
        m.eyes.forEach(
          (eye) =>
            (eye.scale.y =
              running && show && turn > 0.563 && turn < 0.66 && !reduced
                ? 0.024
                : 0.118),
        );
        m.border.material =
          i === selection ? paint : i === hit ? sunshine : shell;
        if (Math.abs(delta) > 0.009) moving = true;
      });
      return moving || running;
    },
    dispose() {
      sound.close();
      status.dispose();
    },
  };
});

export default function HamsterPop({
  finish = "lemon",
  pace = "normal",
  rounds = 12,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "lemon" | "mint" | "berry";
  pace?: "calm" | "normal" | "quick";
  rounds?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={hamsterStage}
      settings={{ finish, pace, rounds, sound }}
      description="Hamster Pop. Tap a hamster before it hides. Gold ears count twice. Arrows move from the centre, Space pops and Home restarts."
    />
  );
}
