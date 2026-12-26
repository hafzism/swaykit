"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { playSurface, gameStatus, arcadeDigits } from "../lib/pocket-arcade";
import {
  FallingMarble,
  lanes,
  pinRadius,
  marbleRadius,
  boardPins,
} from "../lib/peg-physics";
import { arcadeSound } from "../lib/arcade-sound";

const dropStage = objectStage(10.5, 12.824, (s) => {
  const {
    scene,
    group,
    box,
    disc,
    add,
    plane,
    artwork,
    ink,
    chrome,
    hidden,
    finish,
    values: v,
  } = s;
  const game = group(scene, 0, -0.121);
  game.rotation.set(-0.237, -0.255, 0.06, "YXZ");
  const touch = playSurface(s.camera, game, 0.46);
  const status = gameStatus(s.renderer.domElement);
  const sound = arcadeSound();
  const frame = finish(0x1d1e53, 0.326, 0.248),
    back = finish(0x0a0c2c, 0.199, 0.625);
  const gold = finish(0xffc36a, 0.881, 0.213);
  const coral = finish(0xe63209, 0.239, 0.218);
  const cream = finish(0xffeccb, 0.16, 0.37);
  const bright = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xffdf90, toneMapped: false }),
  );
  const clamp = THREE.MathUtils.clamp;
  s.pool(scene, 11.91, 1.681, 0.211, -5.41, -3, "#0e0d12", 0.52);
  s.pool(scene, 12.4, 11.97, 0.629, -1.017, -3, "#100d18", 0.26);
  box(game, 8.58, 10.889, 1.272, 0.461, frame, 0, 0.254, -0.34);
  box(game, 8.45, 10.81, 0.196, 0.084, gold, 0, 0.254, 0.268);
  box(game, 8.267, 10.65, 0.195, 0.077, frame, 0, 0.255, 0.333);
  box(game, 7.378, 9.02, 0.142, 0.063, ink, 0, -0.172, 0.392);
  box(game, 7.04, 8.715, 0.113, 0.054, back, 0, -0.175, 0.423);
  box(game, 8.52, 9.86, 0.537, 0, hidden, 0, -0.216, 0.544, "board");
  const stars = artwork(840, 1040);
  const sky = stars.ctx;
  sky.fillStyle = "#fffad462";
  for (let i = 0; i < 245; i++) {
    const x = (i * 43739) % 830;
    const y = (i * 26873) % 1032;
    if (i % 12 === 0) {
      sky.fillRect(x - 6, y - 1, 12, 2);
      sky.fillRect(x - 1, y - 6, 2, 12);
    } else sky.fillRect(x, y, 2, 2);
  }
  sky.strokeStyle = "#fff4d313";
  sky.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    sky.beginPath();
    sky.moveTo(420, 951);
    sky.lineTo((i - 5.5) * 127 + 420, 154);
    sky.stroke();
  }
  plane(game, 6.966, 8.549, stars.mat, 0, -0.206, 0.493);
  function cap(
    parent: THREE.Object3D,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    m: THREE.Material,
  ) {
    const cylinder = disc(parent, r, h, m, x, y, z);
    cylinder.rotation.x = Math.PI / 2;
    return cylinder;
  }
  const display = artwork(927, 136);
  box(game, 7.36, 1.269, 0.246, 0.119, gold, 0, 4.939, 0.456);
  box(game, 7.229, 1.146, 0.2, 0.093, ink, 0, 4.939, 0.519);
  plane(game, 7.1, 1.036, display.mat, 0, 4.939, 0.625);
  box(game, 7.52, 1.34, 0.46, 0, hidden, 0, 4.929, 0.578, "reset");
  const leftRight = [-1, 1];
  const lights: THREE.Mesh[] = [];
  const pearl = new THREE.SphereGeometry(0.081, 12, 12);
  for (const i of leftRight) {
    cap(game, 0.188, 0.091, i * 3.901, 4.968, 0.464, chrome);
    box(
      game,
      0.263,
      0.039,
      0.023,
      0.011,
      ink,
      i * 3.901,
      4.968,
      0.519,
    ).rotation.z = 0.34 * i;
    box(game, 0.272, 8.671, 0.396, 0.089, gold, i * 3.579, -0.172, 0.642);
    box(game, 0.298, 8.733, 0.219, 0.097, frame, i * 3.579, -0.172, 0.781);
    box(game, 0.076, 8.602, 0.065, 0.028, cream, i * 3.604, -0.172, 0.869);
    for (let j = 0; j < 17; j++)
      lights.push(
        add(game, pearl, bright, i * 3.902, j * 0.528 - 4.443, 0.449),
      );
    box(game, 1.31, 1.7, 2.168, 0.23, ink, i * 2.851, -4.501, -0.836);
    box(game, 1.383, 0.297, 2.043, 0.14, gold, i * 2.851, -5.155, -0.854);
    box(game, 1.396, 0.166, 2.046, 0.078, s.rubber, i * 2.851, -5.319, -0.85);
  }
  const posts = boardPins.map(({ x, y }) => {
    cap(game, pinRadius, 0.448, x, y, 0.711, gold);
    cap(game, pinRadius + 0.019, 0.072, x, y, 0.519, ink);
    return cap(game, pinRadius, 0.049, x, y, 0.938, cream);
  });
  const bins = lanes.map((score, i) => {
    const x = i - 3;
    const color = score > 20 ? coral : score > 5 ? frame : ink;
    box(game, 0.976, 0.84, 0.244, 0.076, color, x, -4.154, 0.614);
    box(game, 0.969, 0.033, 0.085, 0.012, gold, x, -3.74, 0.721);
    if (i !== 0)
      box(game, 0.08, 0.705, 0.367, 0.039, chrome, x - 0.5, -3.362, 0.669);
    const label = artwork(172, 126);
    label.ctx.textAlign = "center";
    label.ctx.font = "900 97px Arial";
    label.ctx.fillStyle = "#fffbd6";
    label.ctx.fillText(String(score), 86, 103);
    plane(game, 0.928, 0.652, label.mat, x, -4.17, 0.749);
    return box(game, 0.422, 0.06, 0.047, 0.02, cream, x, -4.447, 0.747);
  });
  const rail = group(game, 0, 3.967, 0.694);
  box(rail, 6.792, 0.109, 0.1, 0.048, chrome);
  const carriage = group(game, 0, 3.721, 0.821);
  box(carriage, 1.08, 0.456, 0.294, 0.141, coral, 0, 0.244, 0);
  box(carriage, 0.693, 0.148, 0.068, 0.033, gold, 0, 0.286, 0.151);
  for (const i of leftRight)
    box(carriage, 0.104, 0.622, 0.241, 0.05, chrome, i * 0.324, -0.126, 0);
  const sphere = new THREE.SphereGeometry(marbleRadius, 32, 20);
  const polished = finish(0xeff4ff, 0.942, 0.094);
  const glass = add(game, sphere, polished, 0, 3.36, 0.776);
  const shade = s.pool(game, 0.91, 0.91, 0.035, 3.32, 0.51, "#000000", 0.86);
  const balls = () => clamp(Math.round(Number(v.balls)), 4, 14);
  let aim = 0.21,
    current: FallingMarble | null = null,
    respite = 0,
    total = 0,
    remaining = balls(),
    pin = -1,
    glow = 0;
  let previous = v.balls;
  function displayScore() {
    const c = display.ctx;
    c.fillStyle = "#151320";
    c.fillRect(0, 0, 927, 136);
    c.fillStyle = "#fff3c9";
    c.textAlign = "center";
    c.font = "900 48px Arial";
    c.fillText(!remaining && !current ? "AGAIN?" : "PEG DROP", 160, 84);
    arcadeDigits(c, 472, 69, 88, String(total).padStart(3, "0"), "#ffad4b");
    c.font = "bold 29px Arial";
    c.fillText("LEFT", 692, 79);
    arcadeDigits(c, 824, 67, 81, String(remaining).padStart(2, "0"), "#ffebcd");
    display.texture.needsUpdate = true;
  }
  function reset() {
    remaining = balls();
    current = null;
    aim = 0.21;
    respite = total = glow = 0;
    pin = -1;
    displayScore();
    status.say(remaining + " balls.");
  }
  function sync() {
    frame.color.setHex(
      v.finish === "coral"
        ? 0xb52916
        : v.finish === "pepper"
          ? 0x211d19
          : 0x16176a,
    );
    back.color.setHex(
      v.finish === "coral"
        ? 0x492034
        : v.finish === "pepper"
          ? 0x17372c
          : 0x060d26,
    );
    if (previous !== v.balls) {
      previous = v.balls;
      reset();
    }
  }
  function shoot() {
    if (current) return;
    if (!remaining) {
      reset();
      return;
    }
    current = new FallingMarble(aim);
    remaining--;
    displayScore();
    if (v.sound) sound.play([424], 0.061);
  }
  function align(e: { x: number; y: number }) {
    aim = clamp(touch(e).x, -3.094, 3.094);
  }
  sync();
  displayScore();
  return {
    sync,
    press(e) {
      sound.start(!!v.sound);
      if (e.part === "board" && !current) align(e);
    },
    drag(e) {
      if (e.part === "board" && !current) align(e);
    },
    release(e, cancelled) {
      if (!cancelled) {
        if (e.part === "reset") reset();
        else shoot();
      }
    },
    key(k) {
      sound.start(!!v.sound);
      if (k === "Home" || k === "restart") {
        reset();
        return;
      }
      if (current) return;
      if (k === "Enter" || k === " ") {
        shoot();
        return;
      }
      aim = clamp(
        aim + (k === "ArrowLeft" ? -0.187 : k === "ArrowRight" ? 0.187 : 0),
        -3.094,
        3.094,
      );
    },
    draw(dt, _press, reduced) {
      if (current) {
        const ball = current;
        if (ball.slot < 0) {
          const hit = ball.step(dt, clamp(Number(v.bounce), 30, 90) / 100);
          if (hit > 1.1) {
            if (v.sound) sound.play([563 + ball.lastPin * 7], 0.049);
            glow = 0.126;
            pin = ball.lastPin;
          }
          if (ball.slot >= 0) {
            total += lanes[ball.slot];
            if (v.sound) sound.play([374], 0.105);
            respite = 0.58;
            displayScore();
            status.say(
              lanes[ball.slot] +
                " points. Total " +
                total +
                ". " +
                remaining +
                " left.",
            );
          }
        } else {
          respite -= dt;
          if (respite <= 0) {
            current = null;
            displayScore();
          }
        }
      }
      glow = Math.max(0, glow - dt);
      carriage.position.x = aim;
      glass.visible = remaining > 0 || !!current;
      glass.position.set(current?.x ?? aim, current?.y ?? 3.36, 0.762);
      shade.visible = glass.visible;
      shade.position.set(
        glass.position.x + 0.06,
        glass.position.y - 0.088,
        0.513,
      );
      posts.forEach(
        (p, i) => (p.material = i === pin && glow > 0 ? coral : cream),
      );
      bins.forEach(
        (bin, i) => (bin.material = current?.slot === i ? bright : gold),
      );
      lights.forEach(
        (lamp, i) =>
          (lamp.material =
            !reduced && current && Math.floor(current.age * 10 + i) % 4 === 0
              ? coral
              : bright),
      );
      return !!current;
    },
    dispose() {
      status.dispose();
      sound.close();
    },
  };
});
export default function PegDrop({
  finish = "indigo",
  bounce = 57,
  balls = 8,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "indigo" | "coral" | "pepper";
  bounce?: number;
  balls?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={dropStage}
      settings={{ finish, bounce, balls, sound }}
      description="Peg Drop. Drag the carriage to aim, release to drop a marble. Use left and right arrows, Space to release and Home to restart."
    />
  );
}
