"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";

const setupSlate = objectStage(9.96, 9.72, (s) => {
  const { group, box, artwork, plane, disc, values: v } = s;
  const feedback = deskFeedback(s.renderer.domElement);
  const black = s.finish(0x101013, 0.65, 0.46),
    enamel = s.finish(0x1d1c1c, 0.84, 0.61),
    hinge = s.finish(0x484a50, 0.91, 0.27);
  const board = group(s.scene, 0, -1.38, 0);
  const cast = s.pool(s.scene, 10.1, 1.05, 0, -3.9, -0.55, "#231b0c", 0.34);
  cast.rotation.z = 0.012;
  box(board, 8, 4.72, 0.27, 0.11, enamel, 0, 0, 0, "board");
  box(board, 7.94, 4.7, 0.12, 0.06, black, 0, 0, -0.116);
  const face = artwork(1600, 944);
  plane(board, 7.97, 4.69, face.mat, 0, 0, 0.141);
  function number() {
    return THREE.MathUtils.clamp(Math.round(Number(v.take)) || 1, 1, 99);
  }
  function paint() {
    const c = face.ctx;
    c.clearRect(0, 0, 1600, 944);
    const paper = v.finish === "ivory";
    enamel.color.set(
      paper ? 0xe6e1cf : v.finish === "navy" ? 0x0e2341 : 0x151617,
    );
    const chalk = paper ? "#161820" : "#f7f5e8";
    const accent = paper ? "#ce341b" : "#ffb42d";
    const rule = (x: number, y: number, w: number, h: number) => {
      c.fillStyle = chalk;
      c.fillRect(x, y, w, h);
    };
    function type(
      t: string,
      x: number,
      y: number,
      sz: number,
      max: number,
      align: CanvasTextAlign = "left",
      color = chalk,
    ) {
      c.font = "800 " + sz + "px Arial, sans-serif";
      c.fillStyle = color;
      c.textAlign = align;
      c.fillText(t, x, y, max);
    }
    function marker(
      t: string,
      x: number,
      y: number,
      sz: number,
      max: number,
      skew: number,
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(skew);
      c.font = "italic bold " + sz + "px 'Trebuchet MS', sans-serif";
      c.textAlign = "center";
      c.fillStyle = chalk;
      c.fillText(t, 0, 0, max);
      c.restore();
    }
    rule(52, 229, 1496, 6);
    rule(52, 625, 1496, 6);
    rule(52, 790, 1496, 6);
    rule(492, 232, 6, 393);
    rule(1092, 232, 6, 393);
    type("PROD.", 56, 158, 56, 234);
    marker(String(v.title).slice(0, 30), 895, 176, 132, 1100, -0.025);
    type("ROLL", 273, 306, 50, 390, "center");
    type("SCENE", 795, 306, 50, 490, "center");
    type("TAKE", 1323, 306, 50, 390, "center");
    marker("A1", 266, 553, 235, 405, -0.058);
    marker(String(v.scene).slice(0, 6), 792, 553, 235, 525, 0.028);
    marker(String(number()).padStart(2, "0"), 1311, 553, 235, 390, -0.046);
    type("CAM", 58, 734, 46, 175);
    type("35 MM", 299, 737, 57, 350);
    type("FPS", 658, 734, 46, 140);
    type("24", 829, 737, 57, 150);
    for (const x of [588, 998]) rule(x, 625, 6, 170);
    for (const [i, letter] of ["D", "N", "I", "E"].entries()) {
      const x = 1088 + i * 128;
      type(letter, x, 734, 55, 64, "center");
      if (i === 0 || i === 3) {
        c.beginPath();
        c.ellipse(x, 712, 54, 52, -0.21, 0, Math.PI * 2);
        c.lineWidth = 7;
        c.strokeStyle = accent;
        c.stroke();
      }
    }
    type("SWAYKIT", 56, 890, 58, 332);
    type("S O U N D    •    S Y N C", 787, 883, 32, 486, "center");
    type("S L A T E    0 1", 1542, 883, 32, 375, "right");
    // Tiny nicks break up the chalk without shipping a bitmap.
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#0006";
    for (let i = 0; i < 12000; i++)
      c.fillRect((i * 441.51) % 1600, (i * i * 183.73) % 944, 1 + (i % 4), 1);
    c.restore();
    face.texture.needsUpdate = true;
  }
  // The two striped wooden bars have opposing mitres.
  const lower = group(board, 0, 2.625, 0);
  const pivot = group(board, -3.665, 3.165, 0);
  const upper = group(pivot, 3.665);
  const patterns = [artwork(1600, 110), artwork(1600, 110)];
  [lower, upper].forEach((bar, i) => {
    box(bar, 8.1, 0.532, 0.57, 0.051, black, 0, 0, 0, i ? "arm" : "board");
    plane(bar, 8.03, 0.511, patterns[i].mat, 0, 0, 0.29);
    const back = plane(bar, 8.03, 0.511, patterns[i].mat, 0, 0, -0.29);
    back.rotation.y = Math.PI;
  });
  box(upper, 7.45, 1.01, 0.58, 0, s.hidden, 0.335, 0, 0, "arm");
  function stripes() {
    const colours = [
      "#f2f2e8",
      "#f3bf18",
      "#ee3726",
      "#22af75",
      "#4180d7",
      "#f2f2e8",
      "#f2f2e8",
    ];
    patterns.forEach(({ ctx: c, texture }, i) => {
      c.clearRect(0, 0, 1600, 110);
      for (let n = 0; n < 7; n++) {
        const start = 130 + n * 211;
        const slant = i ? 100 : -100;
        const x = start - (i ? 100 : 0);
        c.fillStyle = i && v.colourBars ? colours[n] : "#f5f3e9";
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 112, 0);
        c.lineTo(x + 112 + slant, 110);
        c.lineTo(x + slant, 110);
        c.closePath();
        c.fill();
      }
      texture.needsUpdate = true;
    });
  }
  function pivotBolt(
    parent: THREE.Group,
    x: number,
    y: number,
    r: number,
    z: number,
  ) {
    disc(parent, r * 1.18, 0.035, black, x, y, z).rotation.x = Math.PI / 2;
    disc(parent, r, 0.057, s.chrome, x, y, z + 0.028).rotation.x = Math.PI / 2;
    box(
      parent,
      r * 1.38,
      r * 0.21,
      0.012,
      0.005,
      black,
      x,
      y,
      z + 0.058,
    ).rotation.z = x * 3 + y;
  }
  for (const side of [-1, 1]) {
    box(board, 0.664, 1.096, 0.096, 0.047, hinge, -3.665, 2.87, side * 0.345);
    box(board, 1.205, 0.486, 0.096, 0.04, hinge, -3.375, 2.59, side * 0.345);
    disc(board, 0.332, 0.097, hinge, -3.665, 3.165, side * 0.345).rotation.x =
      Math.PI / 2;
  }
  pivotBolt(board, -3.665, 3.165, 0.182, 0.406);
  pivotBolt(board, -3.665, 2.59, 0.108, 0.406);
  pivotBolt(board, -3.025, 2.59, 0.108, 0.406);
  for (const x of [-2.57, 3.73]) {
    pivotBolt(lower, x, 0, 0.069, 0.312);
    pivotBolt(upper, x, 0, 0.069, 0.312);
  }
  const open = 0.231;
  let angle = open,
    mode: "rest" | "held" | "fall" | "return" = "rest",
    speed = 0,
    bounce = 0;
  let start = 0,
    tilt = 0,
    yaw = 0,
    startTilt = 0,
    startYaw = 0;
  function update(take: number) {
    s.set({ take: Math.max(1, Math.min(take, 99)) });
    paint();
    feedback.say("Take " + number());
  }
  function drop() {
    mode = "fall";
    speed = -0.58;
  }
  function reset() {
    tilt = yaw = 0;
    angle = open;
    mode = "rest";
    bounce = 0;
    update(1);
  }
  function sync() {
    paint();
    stripes();
  }
  sync();
  return {
    sync,
    press(e) {
      if (v.sound) feedback.unlock();
      startTilt = tilt;
      startYaw = yaw;
      if (e.part === "arm") {
        mode = "held";
        start = angle;
      }
    },
    drag(e) {
      if (e.part === "arm") {
        angle = THREE.MathUtils.clamp(
          start + e.dy / Math.max(2, e.x - e.dx + 3.68),
          0.004,
          0.304,
        );
      } else {
        tilt = THREE.MathUtils.clamp(startTilt - e.dy * 0.15, -0.34, 0.45);
        yaw = THREE.MathUtils.clamp(startYaw + e.dx * 0.22, -0.59, 0.86);
      }
    },
    release(e, cancelled) {
      if (cancelled) {
        if (mode === "held") mode = "return";
        return;
      }
      if (e.part === "arm" || !e.moved) drop();
    },
    key(k) {
      if (k === " " || k === "Enter") {
        if (v.sound) feedback.unlock();
        drop();
      } else if (k === "Home") reset();
      else if (k === "ArrowRight" || k === "ArrowLeft")
        update(number() + (k === "ArrowLeft" ? -1 : 1));
      else if (k === "ArrowUp" || k === "ArrowDown") {
        mode = "rest";
        angle = k === "ArrowUp" ? 0.304 : open;
      }
    },
    draw(dt, press, reduced) {
      if (mode === "fall") {
        speed -= 15 * dt;
        angle = reduced ? 0 : angle + speed * dt;
        if (angle <= 0) {
          angle = 0;
          bounce = 0.42;
          mode = "return";
          if (v.sound) feedback.strike("wood");
          update((number() % 99) + 1);
        }
      } else if (mode === "return") {
        bounce = Math.max(0, bounce - dt);
        angle = reduced
          ? open
          : bounce > 0.23
            ? 0.017 * Math.sin((0.42 - bounce) * 32) ** 2
            : THREE.MathUtils.damp(angle, open, 18, dt);
        if (Math.abs(angle - open) < 0.0005) {
          angle = open;
          mode = "rest";
          bounce = 0;
        }
      }
      const shock = reduced ? 0 : bounce * bounce * Math.sin(bounce * 54);
      pivot.rotation.z = angle;
      board.rotation.set(
        -0.101 + tilt + shock * 0.18,
        -0.237 + yaw,
        0.058 - shock * 0.087,
      );
      board.position.y = -1.38 + shock * 0.31;
      return mode === "return" || mode === "fall";
    },
    dispose: feedback.dispose,
  };
});

export default function FilmSlate({
  title = "After Hours",
  scene = "28B",
  take = 4,
  finish = "noir",
  colourBars = true,
  sound = true,
  ...events
}: InstrumentProps & {
  title?: string;
  scene?: string;
  take?: number;
  finish?: "noir" | "ivory" | "navy";
  colourBars?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSlate}
      settings={{ title, scene, take, finish, colourBars, sound }}
      description="Film slate. Raise the arm and release or press Space to clap. Drag the board to tilt. Left and right adjust the take. Up raises the arm. Home resets to take one."
    />
  );
}
