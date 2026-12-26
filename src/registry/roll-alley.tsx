"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeDigits, gameStatus, playSurface } from "../lib/pocket-arcade";
import {
  alleyCups,
  alleyShot,
  ballRadius,
  bank,
  laneHeight,
  lip,
  startLine,
} from "../lib/alley-roll";
import { arcadeSound } from "../lib/arcade-sound";

const rollStage = objectStage(8.88, 13.63, (s) => {
  const {
    group,
    scene,
    plane,
    finish,
    ink,
    chrome,
    artwork,
    rubber,
    box,
    add,
    hidden,
    values: v,
  } = s;
  const sound = arcadeSound();
  const status = gameStatus(s.renderer.domElement);
  const clamp = THREE.MathUtils.clamp;
  const cabinet = group(scene, 0, -1.14, 0);
  cabinet.rotation.set(-0.898, -0.214, 0.052, "YXZ");
  const grid = group(cabinet, 0, 0.34, 0.56);
  grid.rotation.x = bank;
  const top = group(grid, 0, 5.61);
  const surface = playSurface(s.camera, grid, 0.08);
  const lane = playSurface(s.camera, cabinet, ballRadius);
  const body = finish(0xb41105, 0.31, 0.27);
  const inside = finish(0xd94a1c, 0.27, 0.5);
  const gild = finish(0xfcb544, 0.72, 0.214);
  const ivory = finish(0xffebc9, 0.1, 0.31);

  const neon = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xffcf5f, toneMapped: false }),
  );
  const bright = s.keep(
    new THREE.MeshBasicMaterial({ color: 0xfffbde, toneMapped: false }),
  );
  s.pool(cabinet, 12.4, 16.4, 0.4, -0.65, -1.52, "#221510", 0.52);
  for (const x of [-2.54, 2.54])
    for (const y of [-5.25, 3.32]) {
      s.disc(cabinet, 0.275, 0.52, rubber, x, y, -1.21).rotation.x =
        Math.PI / 2;
      s.disc(cabinet, 0.291, 0.19, chrome, x, y, -1.16).rotation.x =
        Math.PI / 2;
    }
  box(cabinet, 6.37, 9.95, 1.02, 0.18, body, 0, -0.86, -0.539);
  box(cabinet, 6.28, 9.86, 0.16, 0.078, gild, 0, -0.86, -0.989);
  box(cabinet, 6.18, 9.76, 0.15, 0.07, rubber, 0, -0.86, -1.09);
  box(cabinet, 5.42, 4.31, 0.8, 0.086, ink, 0, 1.889, 0.224);
  box(cabinet, 5.4, 0.99, 0.39, 0.06, rubber, 0, -0.47, 0.068);
  const leftRight = [-1, 1];
  for (const side of leftRight) {
    const x = side * 2.966;
    box(cabinet, 0.56, 6.74, 0.71, 0.102, body, x, -2.47, 0.229);
    box(cabinet, 0.6, 6.8, 0.15, 0.072, chrome, x, -2.47, 0.582);
    box(cabinet, 0.438, 6.45, 0.06, 0.02, ink, x, -2.47, 0.677);
    box(cabinet, 0.102, 6.2, 0.055, 0.019, neon, x, -2.47, 0.703);
    const profile = new THREE.Shape();
    profile.moveTo(0, 0);
    profile.lineTo(0, 2.31);
    profile.lineTo(2.2, 5.28);
    profile.lineTo(4.29, 5.28);
    profile.lineTo(4.29, 0);
    profile.closePath();
    const cheek = add(
      cabinet,
      new THREE.ExtrudeGeometry(profile, {
        depth: 0.402,
        bevelSegments: 3,
        bevelSize: 0.072,
        bevelThickness: 0.054,
      }),
      body,
      x - 0.201,
      -0.22,
      0,
    );
    cheek.rotation.set(Math.PI / 2, Math.PI / 2, 0, "XYZ");
    s.line(
      cabinet,
      [
        [x, -0.23, 2.28],
        [x, 0.7, 3.56],
        [x, 1.99, 5.283],
        [x, 2.2, 5.302],
        [x, 4.02, 5.302],
      ],
      0.068,
      chrome,
    );
    box(cabinet, 0.292, 0.237, 2.08, 0.1, chrome, x, -0.22, 1.36);
    box(cabinet, 0.59, 0.36, 0.18, 0.07, gild, x, -5.59, 0.648);
    box(cabinet, 0.09, 0.13, 2.22, 0.042, neon, x, -0.334, 1.43);
    for (let i = 0; i < 3; i++) {
      const y = 0.08 + 0.25 * i;
      box(
        cabinet,
        0.11,
        0.096,
        1.31,
        0.034,
        ivory,
        side * 3.179,
        y,
        1.2,
      ).rotation.x = -0.33;
    }
  }
  // Machined rings, white ceramic rims, dark wells and individual point values.
  box(grid, 5.51, 5.06, 0.25, 0.115, inside, 0, 2.428, -0.134);
  const stripes = artwork(792, 720);
  const field = stripes.ctx;
  for (let i = 0; i < 21; i++) {
    const a = ((i - 0.5) * 2 * Math.PI) / 21;
    field.beginPath();
    field.moveTo(396, 372);
    field.lineTo(396 + 663 * Math.cos(a), 372 + 663 * Math.sin(a));
    field.lineTo(
      396 + 663 * Math.cos(a + 0.126),
      372 + 663 * Math.sin(a + 0.126),
    );
    field.closePath();
    field.fillStyle = "#ffe8ad28";
    field.fill();
  }
  for (let i = 0; i < 4; i++) {
    field.beginPath();
    field.lineWidth = i === 1 ? 8 : 2;
    field.strokeStyle = "#fff5d5ca";
    field.arc(396, 368, 257 + i * 19, 0, Math.PI * 2);
    field.stroke();
  }
  plane(grid, 5.37, 4.89, stripes.mat, 0, 2.363, -0.003);
  function ring(
    host: THREE.Group,
    r: number,
    t: number,
    z: number,
    m: THREE.Material,
  ) {
    return add(host, new THREE.TorusGeometry(r, t, 10, 52), m, 0, 0, z);
  }
  const pit = s.keep(
    new THREE.MeshBasicMaterial({ color: 0x1b1112, toneMapped: false }),
  );
  const cups = alleyCups.map(([x, y, r, points]) => {
    const well = group(grid, x, y);
    const dark = s.disc(well, r, 0.018, pit, 0, 0, 0.014);
    dark.rotation.x = Math.PI / 2;
    const jewel = ring(well, r - 0.09, 0.022, 0.048, gild);
    const wall = add(
      well,
      new THREE.CylinderGeometry(r, r, 0.179, 56, 1, true),
      ivory,
      0,
      0,
      0.094,
    );
    wall.rotation.x = Math.PI / 2;
    wall.material.side = THREE.DoubleSide;
    ring(well, r + 0.036, 0.049, 0.065, gild);
    ring(well, r, 0.054, 0.184, ivory);
    const label = artwork(216, 104);
    label.ctx.fillStyle = "#fff6d8";
    label.ctx.textAlign = "center";
    label.ctx.textBaseline = "middle";
    label.ctx.font = "900 99px Arial";
    label.ctx.fillText(String(points), 108, 56, 202);
    plane(well, 1.5 * r, r * 0.765, label.mat, 0, 0, 0.043);
    return jewel;
  });
  for (const x of [-2.6, 2.6]) {
    box(grid, 0.09, 4.72, 0.19, 0.044, gild, x, 2.436, 0.045);
    for (let i = 0; i < 8; i++)
      add(
        grid,
        new THREE.SphereGeometry(0.085, 12, 8),
        bright,
        x,
        0.385 + i * 0.584,
        0.162,
      );
  }
  box(top, 6.46, 1.84, 0.81, 0.21, body, 0, 0, -0.1);
  box(top, 6.31, 1.7, 0.2, 0.095, gild, 0, 0, 0.286);
  box(top, 6.11, 1.48, 0.19, 0.094, ink, 0, 0, 0.36);
  const scoreboard = artwork(1080, 244);
  plane(top, 5.97, 1.36, scoreboard.mat, 0, 0, 0.46);
  box(top, 6.45, 1.83, 0.54, 0, hidden, 0, 0, 0.282, "score");
  for (const sign of leftRight) {
    box(top, 0.118, 1.49, 0.137, 0.045, neon, 3.108 * sign, 0, 0.42);
    box(top, 6, 0.076, 0.082, 0.027, gild, 0, 0.831 * sign, 0.314);
  }
  const shield = artwork(850, 150);
  shield.ctx.textAlign = "center";
  shield.ctx.font = "italic 1000 108px Arial";
  shield.ctx.fillStyle = "#30150a";
  shield.ctx.fillText("ROLL ALLEY", 425, 133);
  shield.ctx.fillStyle = "#fff4ca";
  shield.ctx.fillText("ROLL ALLEY", 425, 121);
  box(cabinet, 6.44, 0.33, 1.046, 0.144, body, 0, -5.759, -0.04);
  box(cabinet, 6.24, 0.088, 0.94, 0.043, gild, 0, -5.917, -0.04);
  box(cabinet, 6.1, 0.087, 0.82, 0.042, inside, 0, -5.973, -0.04);
  plane(cabinet, 4.1, 0.78, shield.mat, 0, -6.025, -0.05).rotation.x =
    Math.PI / 2;
  for (const x of [-2.6, 2.6]) {
    const lamp = group(cabinet, x, -6.014, -0.05);
    lamp.rotation.x = Math.PI / 2;
    ring(lamp, 0.235, 0.058, 0, gild);
    add(lamp, new THREE.SphereGeometry(0.178, 18, 12), bright).scale.z = 0.6;
  }
  const lacquer = artwork(830, 753);
  const wood = lacquer.ctx;
  for (let i = 0; i < 16; i++) {
    wood.fillStyle = ["#ce8e4c", "#d59954", "#e9b368", "#daa35e", "#dc9c5a"][
      i % 5
    ];
    wood.fillRect(i * 52, 0, 52, 754);
    wood.fillStyle = "#73461a50";
    wood.fillRect(i * 52, 0, 1, 754);
    wood.fillStyle = "#fff1b850";
    wood.fillRect(i * 52 + 1, 0, 1, 754);
  }
  for (let i = 0; i < 6; i++) {
    wood.fillStyle = "#58300474";
    wood.beginPath();
    const x = 415 + (i - 2.5) * 92,
      y = 355 + Math.abs(i - 2.5) * 40;
    wood.moveTo(x, y);
    wood.lineTo(x + 12, y + 33);
    wood.lineTo(x - 12, y + 33);
    wood.fill();
  }
  const runway = s.keep(
    new THREE.MeshStandardMaterial({
      map: lacquer.texture,
      color: 0x94703d,
      roughness: 0.55,
      metalness: 0.17,
    }),
  );
  const track = new THREE.PlaneGeometry(5.36, lip + 5.62, 1, 68);
  const vt = track.getAttribute("position");
  for (let i = 0; i < vt.count; i++) {
    const y = vt.getY(i) + (lip - 5.62) * 0.5;
    vt.setXYZ(i, vt.getX(i), y, laneHeight(y));
  }
  track.computeVertexNormals();
  add(cabinet, track, runway);
  const topLine = group(cabinet, 0, -5.171, 0.036);
  const meters = Array.from({ length: 20 }, (_, i) =>
    box(topLine, 0.199, 0.149, 0.028, 0.013, ink, (i - 9.5) * 0.23),
  );
  for (const side of leftRight) {
    box(cabinet, 0.07, 4.32, 0.04, 0.017, gild, 2.578 * side, -3.36, 0.056);
    box(cabinet, 0.098, 4.16, 0.038, 0.015, body, 2.42 * side, -3.394, 0.055);
  }
  const ball = group(cabinet);
  add(ball, new THREE.SphereGeometry(ballRadius, 32, 22), body);
  ring(ball, ballRadius * 0.988, 0.016, 0, ivory).rotation.y = 0.72;
  const guide = group(grid);
  ring(guide, 0.498, 0.035, 0, neon);
  const dots = Array.from({ length: 15 }, () =>
    add(cabinet, new THREE.SphereGeometry(0.052, 8, 6), bright),
  );
  const shade = s.pool(
    cabinet,
    1.35,
    1.25,
    0,
    startLine,
    0.014,
    "#261107",
    0.6,
  );
  box(cabinet, 6.1, 5.58, 1, 0, hidden, 0, -2.959, 0.16, "lane");
  box(grid, 5.9, 5.04, 0.28, 0, hidden, 0, 2.35, 0.062, "cups");

  const count = () => clamp(Math.round(Number(v.balls)), 3, 9);
  let power = 0.42,
    aim = 0,
    elapsed = 0,
    points = 0,
    rolls = 0,
    best = 0;
  let dragging = false,
    holding = false,
    finished = false,
    lastBalls = v.balls,
    mark = -1;
  let origin = 0,
    originAim = 0,
    originPower = 0;
  let shot: ReturnType<typeof alleyShot> | null = null;
  function score() {
    const ctx = scoreboard.ctx;
    ctx.fillStyle = "#141219";
    ctx.fillRect(0, 0, 1080, 244);
    ctx.fillStyle = "#ffdeb0";
    ctx.textAlign = "center";
    ctx.font = "900 34px Arial";
    ctx.fillText("BEST", 173, 58);
    ctx.fillText("BALLS", 907, 58);
    arcadeDigits(ctx, 173, 146, 92, String(best).padStart(3, "0"), "#ff7f30");
    arcadeDigits(ctx, 907, 146, 92, String(count() - rolls), "#ff7f30");
    if (finished) {
      ctx.fillStyle = "#ffc957";
      ctx.font = "900 39px Arial";
      ctx.fillText("PLAY AGAIN", 540, 55);
    }
    arcadeDigits(
      ctx,
      540,
      finished ? 155 : 120,
      finished ? 108 : 164,
      String(points).padStart(3, "0"),
      "#fffec9",
    );
    scoreboard.texture.needsUpdate = true;
  }
  function sync() {
    const teal = v.finish === "lagoon",
      dark = v.finish === "midnight";
    body.color.setHex(teal ? 0x015966 : dark ? 0x241448 : 0x970e02);
    inside.color.setHex(teal ? 0x13848c : dark ? 0x35188d : 0x8f1706);
    gild.color.setHex(teal ? 0xbde9ec : dark ? 0xedd7f9 : 0xffb73c);
    neon.color.setHex(teal ? 0x65fff2 : dark ? 0xf279ff : 0xffd04f);
    if (lastBalls !== v.balls) {
      lastBalls = v.balls;
      reset();
    }
  }
  function reset() {
    aim = elapsed = points = rolls = 0;
    power = 0.42;
    mark = -1;
    dragging = holding = finished = false;
    shot = null;
    score();
    status.say("New round. " + count() + " balls.");
  }
  function launch() {
    if (shot || finished) return;
    shot = alleyShot(aim, power);
    elapsed = 0;
    mark = -1;
    holding = false;
    if (v.sound) sound.play([153], 0.07);
  }
  function setPower(t: number) {
    // A tap uses the previewed target. A longer press sweeps the meter
    // continuously between both ends, starting from its current level.
    const phase = (originPower + Math.max(0, t - 0.2) * 0.79) % 2;
    power = 1 - Math.abs(1 - phase);
  }
  function showAim() {
    for (const dot of dots) dot.visible = !!v.guide && !shot && !finished;
    guide.visible = !!v.guide && !shot && !finished;
    if (!guide.visible) return;
    const path = alleyShot(aim, power);
    guide.position.set(aim, 0.44 + 4.08 * power, 0.27);
    dots.forEach((d, i) =>
      d.position.set(
        ...path.position((path.duration * (i + 1)) / (dots.length + 2.5)),
      ),
    );
  }
  sync();
  score();
  return {
    sync,
    press(e) {
      sound.start(!!v.sound);
      if (finished || shot || e.part === "score") return;
      holding = true;
      dragging = false;
      if (e.part === "cups") {
        const hit = surface(e);
        aim = clamp(hit.x, -2.23, 2.23);
        power = clamp((hit.y - 0.44) / 4.08, 0, 1);
      }
      origin = lane(e).x;
      originAim = aim;
      originPower = power;
    },
    drag(e) {
      if (!holding) return;
      aim = clamp(originAim + lane(e).x - origin, -2.23, 2.23);
      if (Math.abs(e.dy) > 0.29) {
        dragging = true;
        power = clamp(originPower + e.dy * 0.255, 0, 1);
      }
    },
    release(e, cancelled) {
      if (cancelled) {
        holding = false;
        return;
      }
      if (e.part === "score" || finished) {
        reset();
        return;
      }
      if (!holding) return;
      if (!dragging) setPower(e.age);
      launch();
    },
    key(k) {
      sound.start(!!v.sound);
      if (k === "Home" || k === "restart" || finished) {
        reset();
        return;
      }
      if (shot || holding) return;
      if (k === " " || k === "Enter") {
        launch();
        return;
      }
      aim = clamp(
        aim + (k === "ArrowRight" ? 0.18 : k === "ArrowLeft" ? -0.18 : 0),
        -2.23,
        2.23,
      );
      power = clamp(
        power + (k === "ArrowUp" ? 0.05 : k === "ArrowDown" ? -0.05 : 0),
        0,
        1,
      );
    },
    draw(dt, press) {
      if (holding && press && !dragging) {
        setPower(press.age);
      }
      showAim();
      meters.forEach(
        (m, i) =>
          (m.material = i <= power * 19 ? (i > 15 ? bright : neon) : ink),
      );
      if (shot) {
        const prev = elapsed;
        elapsed += dt;
        if (prev < shot.duration && elapsed >= shot.duration) {
          points += shot.score;
          rolls += 1;
          best = Math.max(points, best);
          mark = shot.index;
          score();
          if (v.sound)
            sound.play([shot.score ? 740 + shot.score * 4 : 177], 0.098);
          status.say(
            (shot.score ? shot.score + " points. " : "Miss. ") +
              "Score " +
              points +
              ". " +
              (rolls === count()
                ? "Round complete."
                : count() - rolls + " balls remaining."),
          );
        }
        if (elapsed >= shot.duration + (shot.score ? 0.455 : 0.782)) {
          shot = null;
          finished = rolls >= count();
          mark = -1;
          score();
        }
      }
      cups.forEach((c, i) => (c.material = i === mark ? bright : gild));
      ball.visible = !finished;
      if (shot) {
        const [x, y, z] = shot.position(elapsed);
        ball.position.set(x, y, z);
        ball.rotation.x = (-elapsed * shot.speed) / ballRadius;
        const t = Math.max(0, elapsed - shot.duration);
        ball.scale.setScalar(clamp(1 - t * (shot.score ? 5 : 1.65), 0, 1));
      } else {
        ball.position.set(0, startLine, ballRadius);
        ball.scale.setScalar(1);
      }
      shade.visible = ball.visible && ball.position.y < lip;
      shade.position.set(
        ball.position.x + 0.036,
        ball.position.y - 0.06,
        0.021,
      );
      return !!shot;
    },
    dispose() {
      sound.close();
      status.dispose();
    },
  };
});

export default function RollAlley({
  finish = "cherry",
  balls = 5,
  guide = true,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "cherry" | "lagoon" | "midnight";
  balls?: number;
  guide?: boolean;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={rollStage}
      settings={{ finish, balls, guide, sound }}
      description="Roll Alley. Tap a target, or hold to charge, drag to aim then release. Arrows adjust aim and power. Space rolls. Home or the scoreboard starts a new round."
    />
  );
}
