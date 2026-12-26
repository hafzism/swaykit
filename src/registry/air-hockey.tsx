"use client";

import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeSound } from "../lib/arcade-sound";
import { arcadeDigits, gameStatus, playSurface } from "../lib/pocket-arcade";
import { HockeyMatch } from "../lib/hockey-match";

const hockeyStage = objectStage(13.27, 8.2, (s) => {
  const {
    group,
    scene,
    box,
    ink,
    chrome,
    hidden,
    rubber,
    finish,
    plane,
    artwork,
    values: v,
  } = s;
  const board = group(scene, 0, -0.23, 0);
  board.rotation.set(-0.69, 0.197, -0.105, "YXZ");
  const target = playSurface(s.camera, board, 0.21);
  const match = new HockeyMatch();
  const status = gameStatus(s.renderer.domElement);
  const sound = arcadeSound();
  const enamel = finish(0xc31e16, 0.4, 0.23);
  const red = finish(0xc50d05, 0.22, 0.21),
    blue = finish(0x023cae, 0.26, 0.19);
  const cream = finish(0xfff6df, 0.17, 0.38);
  const edge = finish(0x3a4044, 0.71, 0.27);
  const chromeTrim = finish(0xe5e6e9, 0.91, 0.22);
  const pad = s.pool(board, 15.9, 10.1, 0.18, -0.35, -1.74, "#100e12", 0.42);
  pad.rotation.z = 0.018;
  box(board, 10.97, 6.24, 0.31, 0.15, rubber, 0, 0, -0.966);
  box(board, 11.23, 6.52, 0.21, 0.097, chromeTrim, 0, 0, -0.856);
  box(board, 11.3, 6.54, 0.84, 0.34, enamel, 0, 0, -0.464);
  box(board, 11.23, 6.49, 0.14, 0.06, edge, 0, 0, -0.081);
  box(board, 10.13, 5.38, 0.09, 0.038, cream, 0, 0, -0.045);
  const surface = artwork(1542, 810);
  plane(board, 9.64, 5.06, surface.mat, 0, 0, 0.009);
  const arena = surface.ctx;
  arena.translate(771, 405);
  arena.fillStyle = "#57637990";
  for (let x = -753; x <= 753; x += 20)
    for (let y = -390; y <= 390; y += 20) {
      arena.beginPath();
      arena.arc(x, y, 1.44, 0, Math.PI * 2);
      arena.fill();
    }
  function ring(
    x: number,
    y: number,
    r: number,
    stroke: string,
    width: number,
  ) {
    arena.lineWidth = width;
    arena.strokeStyle = stroke;
    arena.beginPath();
    arena.arc(x, y, r, 0, Math.PI * 2);
    arena.stroke();
  }
  arena.fillStyle = "#dd381c";
  arena.fillRect(-5, -410, 10, 820);
  for (const side of [-1, 1]) {
    const team = side < 0 ? "#cc2814" : "#1366cb";
    arena.fillStyle = team;
    arena.fillRect(side * 308 - 5, -407, 10, 814);
    arena.save();
    arena.translate(side * 767, 0);
    arena.beginPath();
    arena.arc(0, 0, 184, 0, Math.PI * 2);
    arena.fillStyle = team + "22";
    arena.fill();
    ring(0, 0, 184, team, 9);
    ring(0, 0, 158, team, 4);
    arena.restore();
    for (const i of [-1, 1]) {
      ring(side * 493, 226 * i, 94, team, 6);
      ring(side * 493, 226 * i, 20, team, 4);
      ring(side * 493, 226 * i, 7, team, 11);
      arena.fillStyle = team;
      for (let k = 0; k < 3; k++)
        arena.fillRect(side * 493 - 31 + k * 27, 226 * i + 88, 7, 16);
    }
  }
  arena.clearRect(-7, -150, 15, 300);
  ring(0, 0, 150, "#29476c", 8);
  ring(0, 0, 134, "#29476c", 3);
  arena.save();
  arena.transform(1, 0, -0.2, 1, 0, 0);
  for (let i = -1; i <= 1; i++) {
    arena.fillStyle = i === 0 ? "#e83719" : "#1c4068";
    arena.fillRect(-57 + 38 * (i + 1), -62, 26, 124);
  }
  arena.restore();
  arena.font = "italic 900 29px Arial";
  arena.textAlign = "center";
  arena.fillStyle = "#304e6a";
  arena.fillText("SWAYKIT", 0, -281);
  arena.fillText("AIR  •  05", 0, 300);

  function cap(
    parent: THREE.Object3D,
    r: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const part = s.disc(parent, r, h, mat, x, y, z);
    part.rotation.x = Math.PI / 2;
    return part;
  }
  function rim(
    parent: THREE.Object3D,
    r: number,
    thickness: number,
    z: number,
    mat: THREE.Material,
  ) {
    s.add(parent, new THREE.TorusGeometry(r, thickness, 10, 48), mat, 0, 0, z);
  }
  // Wraparound collision rails and two recessed goal mouths.
  const goalLamps: THREE.MeshBasicMaterial[] = [];
  for (const side of [-1, 1]) {
    box(board, 10.15, 0.54, 0.38, 0.1, enamel, 0, side * 2.8, 0.134);
    box(board, 10.1, 0.12, 0.042, 0.02, cream, 0, side * 2.865, 0.322);
    box(board, 9.72, 0.045, 0.248, 0.018, chrome, 0, side * 2.536, 0.134);
    box(board, 10.66, 0.1, 0.104, 0.045, chrome, 0, side * 3.157, 0.039);
    for (const y of [-1, 1]) {
      const x = side * 5.169;
      box(board, 0.7, 1.79, 0.464, 0.155, enamel, x, y * 2.181, 0.148);
      box(board, 0.56, 0.63, 0.49, 0.118, chrome, x, y * 2.846, 0.164);
      cap(board, 0.103, 0.042, edge, x, y * 2.846, 0.421);
      box(
        board,
        0.135,
        0.023,
        0.013,
        0,
        rubber,
        x,
        y * 2.846,
        0.447,
      ).rotation.z = side * y * 0.49;
      cap(board, 0.345, 0.58, rubber, side * 4.87, y * 2.68, -1.357);
      cap(board, 0.356, 0.21, chrome, side * 4.87, y * 2.68, -1.25);
      box(board, 0.071, 1.28, 0.28, 0.025, edge, side * 4.82, y * 1.925, 0.13);
      box(
        board,
        0.38,
        0.23,
        0.52,
        0.093,
        cream,
        side * 5.035,
        y * 1.281,
        0.181,
      );
      box(
        board,
        0.85,
        0.046,
        0.065,
        0.022,
        cream,
        side * 4.62,
        y * 3.263,
        -0.394,
      );
      box(
        board,
        0.85,
        0.046,
        0.033,
        0.013,
        cream,
        side * 4.62,
        y * 3.263,
        -0.495,
      );
    }
    box(board, 0.72, 2.54, 0.14, 0.045, rubber, side * 5.203, 0, 0.019);
    box(board, 0.315, 2.59, 0.594, 0.11, ink, side * 5.371, 0, 0.244);
    const lamp = s.keep(
      new THREE.MeshBasicMaterial({
        color: side > 0 ? 0x468dff : 0xff4424,
        toneMapped: false,
      }),
    );
    goalLamps.push(lamp);
    box(board, 0.108, 2.3, 0.06, 0.026, lamp, side * 5.39, 0, 0.53);
    box(board, 0.07, 2, 0.15, 0.032, chrome, side * 5.568, 0, 0.2);
    for (let i = 0; i < 3; i++) {
      const x = side * (0.32 + i * 0.235);
      box(
        board,
        0.123,
        0.061,
        0.48,
        0.025,
        cream,
        x,
        -3.26,
        -0.443,
      ).rotation.y = -0.34;
    }
  }
  const logo = artwork(700, 100);
  logo.ctx.fillStyle = "#201f20";
  logo.ctx.font = "900 italic 72px Arial";
  logo.ctx.textAlign = "center";
  logo.ctx.fillText("AIR HOCKEY", 350, 77);
  box(board, 3.36, 0.08, 0.52, 0.039, cream, -2.61, -3.252, -0.428);
  plane(board, 3.16, 0.45, logo.mat, -2.61, -3.295, -0.427).rotation.x =
    Math.PI / 2;
  box(board, 2.2, 0.08, 0.48, 0.038, ink, 2.48, -3.255, -0.42);
  for (let i = 0; i < 14; i++)
    box(
      board,
      0.048,
      0.015,
      0.357,
      0.006,
      edge,
      1.54 + 0.145 * i,
      -3.301,
      -0.42,
    ).rotation.y = 0.22;

  const top = group(board, 0, 2.823, 1.109);
  top.rotation.x = 0.307;
  for (const x of [-1.6, 1.6]) {
    box(board, 0.262, 0.282, 0.654, 0.071, ink, x, 2.84, 0.533);
    box(board, 0.38, 0.4, 0.119, 0.048, chrome, x, 2.84, 0.379);
  }
  box(top, 4.338, 1.37, 0.54, 0.19, ink);
  box(top, 4.276, 1.301, 0.232, 0.102, chrome, 0, 0, 0.189);
  box(top, 4.135, 1.163, 0.16, 0.067, rubber, 0, 0, 0.252);
  const score = artwork(800, 212);
  plane(top, 4.052, 1.075, score.mat, 0, 0, 0.343);
  box(top, 4.32, 1.408, 0.61, 0, hidden, 0, 0, 0, "score");
  function display() {
    const c = score.ctx;
    c.fillStyle = "#101117";
    c.fillRect(0, 0, 800, 212);
    c.textAlign = "center";
    c.font = "bold 27px monospace";
    c.fillStyle = match.over ? "#ffd085" : "#c6dce5";
    c.fillText(match.over ? "FINAL" : "FIRST TO 5", 400, 47);
    c.font = "bold 41px monospace";
    c.fillText(
      match.over
        ? match.lastGoal === 0
          ? "YOU WON"
          : "CPU WON"
        : match.cooldown
          ? "GOAL"
          : match.waiting
            ? "READY"
            : "PLAY",
      400,
      118,
    );
    c.fillStyle = "#f27051";
    c.font = "900 25px Arial";
    c.fillText("YOU", 303, 181);
    c.fillStyle = "#649ff5";
    c.fillText("CPU", 497, 181);
    arcadeDigits(c, 105, 104, 142, String(match.goals[0]), "#ff5533");
    arcadeDigits(c, 695, 104, 142, String(match.goals[1]), "#459bff");
    score.texture.needsUpdate = true;
  }
  function mallet(mat: THREE.Material) {
    const body = group(board);
    const spot = s.pool(
      body,
      1.806,
      1.806,
      0.035,
      -0.048,
      0.017,
      "#090b12",
      0.77,
    );
    cap(body, 0.571, 0.106, rubber, 0, 0, 0.09);
    cap(body, 0.618, 0.19, mat, 0, 0, 0.224);
    rim(body, 0.57, 0.053, 0.303, mat);
    cap(body, 0.477, 0.064, mat, 0, 0, 0.327);
    rim(body, 0.407, 0.022, 0.36, cream);
    s.add(
      body,
      new THREE.CylinderGeometry(0.195, 0.31, 0.28, 32),
      mat,
      0,
      0,
      0.478,
    ).rotation.x = Math.PI / 2;
    cap(body, 0.203, 0.17, mat, 0, 0, 0.663);
    rim(body, 0.209, 0.031, 0.609, mat);
    s.add(
      body,
      new THREE.SphereGeometry(0.261, 32, 18),
      mat,
      0,
      0,
      0.809,
    ).scale.z = 0.89;
    spot.renderOrder = 2;
    return body;
  }
  const player = mallet(red),
    robot = mallet(blue);
  const puck = group(board);
  cap(puck, 0.34, 0.161, rubber, 0, 0, 0.119);
  rim(puck, 0.294, 0.034, 0.193, ink);
  cap(puck, 0.247, 0.016, ink, 0, 0, 0.201);
  rim(puck, 0.21, 0.011, 0.212, chrome);
  box(puck, 0.201, 0.047, 0.025, 0.01, cream, 0, 0.023, 0.214).rotation.z =
    0.26;
  box(puck, 0.137, 0.03, 0.025, 0.01, cream, 0, -0.048, 0.214).rotation.z =
    0.26;
  s.pool(puck, 1.1, 1.1, 0.03, -0.035, 0.015, "#0a0c10", 0.78);
  box(board, 11.49, 6.81, 1.02, 0, hidden, 0, 0, 0.15, "rink");
  let flash = 0,
    sinceImpact = 0;
  const clamp = THREE.MathUtils.clamp;
  function sync() {
    enamel.color.setHex(
      v.finish === "marine"
        ? 0x046a85
        : v.finish === "carbon"
          ? 0x11151a
          : 0xa60903,
    );
  }
  function restart() {
    match.restart();
    flash = 0;
    display();
    status.say("New match. Press Space to serve.");
  }
  function drag(e: { x: number; y: number }) {
    const local = target(e);
    match.target(local.x, local.y);
  }
  function start() {
    sound.start(!!v.sound);
  }
  display();
  sync();
  return {
    sync,
    press(e) {
      start();
      if (e.part === "rink" && !match.over) drag(e);
    },
    drag(e) {
      if (e.part === "rink") drag(e);
    },
    release(e, cancelled) {
      if (cancelled || e.moved) return;
      if (e.part === "score" || match.over) restart();
      else match.strike();
    },
    key(k) {
      start();
      if (k === "Home" || k === "restart" || match.over) {
        restart();
        return;
      }
      if (k === " " || k === "Enter") {
        match.strike();
        return;
      }
      const m = match.player;
      match.target(
        m.toX + (k === "ArrowRight" ? 0.74 : k === "ArrowLeft" ? -0.74 : 0),
        m.toY + (k === "ArrowUp" ? 0.55 : k === "ArrowDown" ? -0.55 : 0),
      );
    },
    draw(dt, press, reduced) {
      const { player: a, robot: b, puck: p } = match;
      const waiting = match.waiting,
        cooldown = match.cooldown;
      const hit = match.step(
        (dt * clamp(Number(v.speed), 60, 140)) / 100,
        String(v.difficulty),
      );
      sinceImpact += dt;
      if (!cooldown && match.cooldown) {
        flash = 1;
        if (v.sound) sound.play([740], 0.176);
        const message =
          match.lastGoal === 0 ? "You scored." : "Computer scored.";
        status.say(
          message +
            " " +
            match.goals.join(" to ") +
            (match.over ? ". Game over. Press Space for a new match." : ""),
        );
      } else if (hit > 1.7 && sinceImpact > 0.043) {
        if (v.sound) sound.play([546 + hit * 23], 0.038);
        sinceImpact = 0;
      }
      if (waiting !== match.waiting || !!cooldown !== !!match.cooldown)
        display();
      flash = Math.max(0, flash - dt * 1.12);
      goalLamps.forEach((lamp, i) => {
        lamp.color.setHex(
          flash > 0 && i !== match.lastGoal
            ? 0xffed90
            : i === 0
              ? 0xff4424
              : 0x468dff,
        );
      });
      player.position.set(a.x, a.y, 0);
      robot.position.set(b.x, b.y, 0);
      player.scale.z = !reduced && press?.part === "rink" ? 0.91 : 1;
      puck.position.set(p.x, p.y, 0);
      puck.rotation.z = p.direction;
      puck.visible = !match.cooldown;
      return match.moving || flash > 0;
    },
    dispose() {
      sound.close();
      status.dispose();
    },
  };
});

export default function AirHockey({
  finish = "racing",
  speed = 100,
  difficulty = "club",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "racing" | "marine" | "carbon";
  speed?: number;
  difficulty?: "rookie" | "club" | "pro";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={hockeyStage}
      settings={{ finish, speed, difficulty, sound }}
      description="Air hockey. You play red on the left. Drag or use the arrow keys to move. Tap or press Space to strike. First to five goals wins. Tap the scoreboard or press Home to restart."
    />
  );
}
