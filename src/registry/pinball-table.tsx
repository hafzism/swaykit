"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";
import {
  pinRadius,
  bumperRadius,
  pinBumpers,
  guideRails,
  bladeLength,
  pinballPlay,
} from "../lib/pinball-play";

const pinPalettes = {
  rally: ["#142836", "#e02215", "#ffb513", "#f7ead0"],
  reef: ["#003e45", "#008e9a", "#91dfa1", "#fff1dc"],
  night: ["#201734", "#a028dd", "#ff457b", "#ffeed1"],
};
const setupPinball = objectStage(8.06, 10.198, (s) => {
  const { values: v, group, box, plane, disc, artwork, add } = s;
  const canvas = s.renderer.domElement;
  const sound = deskFeedback(canvas);
  const cabinet = s.finish(0xbe2413, 0.34, 0.39);
  const dark = s.finish(0x19191c, 0.49, 0.39);
  const mustard = s.finish(0xd99212, 0.51, 0.24);
  const white = s.finish(0xece4cf, 0.26, 0.3);
  const table = group(s.scene, 0, -0.49);
  table.rotation.set(-0.493, -0.066, -0.044);
  s.pool(s.scene, 9.76, 4.43, 0.159, -3.32, -2.211, "#201304", 0.34);
  s.pool(table, 10.65, 13.63, 0.41, -0.318, -1.04, "#250f08", 0.47);
  function post(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    material: THREE.Material,
  ) {
    const m = disc(parent, r, h, material, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  for (const x of [-2.59, 2.59]) {
    for (const y of [-3.33, 3.33]) {
      post(table, x, y, -0.86, 0.182, 0.609, s.chrome);
      post(table, x, y, -1.13, 0.206, 0.192, s.ink);
    }
    box(table, 0.265, 8.37, 0.954, 0.091, dark, x * 1.179, 0, -0.289);
    box(table, 0.147, 8.18, 0.24, 0.057, s.chrome, x * 1.188, 0, 0.208);
  }
  box(table, 6.02, 8.37, 0.683, 0.165, cabinet, 0, 0, -0.391);
  box(table, 6.19, 8.118, 0.066, 0.022, s.ink, 0, 0, -0.674);
  box(table, 5.97, 8.055, 0.102, 0.049, dark, 0, 0, -0.042);
  const scoreboard = group(table, 0, 3.758, 0.066);
  scoreboard.rotation.x = 1.111;
  box(scoreboard, 6.411, 1.882, 0.537, 0.133, cabinet, 0, 0.758, -0.166);
  box(scoreboard, 6.28, 1.757, 0.146, 0.067, mustard, 0, 0.758, 0.084);
  box(scoreboard, 6.159, 1.661, 0.118, 0.049, dark, 0, 0.758, 0.144);
  const score = artwork(928, 223);
  plane(scoreboard, 5.952, 1.456, score.mat, 0, 0.758, 0.214);
  const mat = artwork(900, 1200);
  mat.mat.transparent = false;
  mat.mat.depthWrite = true;
  const field = plane(table, 5.93, 8.024, mat.mat, 0, 0, 0.021);
  field.castShadow = false;
  const bezels = artwork(864, 92);
  box(table, 6.078, 0.694, 0.349, 0.092, cabinet, 0, -3.855, 0.084);
  plane(table, 5.928, 0.631, bezels.mat, 0, -3.855, 0.266);
  const playArea = group(table);
  box(playArea, 3.441, 8.078, 0.874, 0, s.hidden, -1.914, 0, 0.327, "left");
  box(playArea, 3.854, 8.078, 0.874, 0, s.hidden, 1.734, 0, 0.327, "right");
  const plunger = group(table, 2.434, -3.23, 0.214);
  box(
    plunger,
    0.461,
    0.283,
    0.237,
    0.065,
    s.finish(0x807c74, 0.67, 0.34),
    0,
    0.004,
  );
  disc(plunger, 0.093, 1.608, s.chrome, 0, -0.861);
  disc(plunger, 0.308, 0.279, mustard, 0, -1.279);
  disc(plunger, 0.324, 0.186, dark, 0, -1.44);
  box(table, 1.182, 3.126, 1.22, 0, s.hidden, 2.533, -3.244, 0.367, "launch");
  for (const [i, [x, y, a, b]] of guideRails.entries()) {
    const w = Math.hypot(a - x, b - y);
    const centerX = (a + x) / 2,
      centerY = (b + y) / 2;
    const rail = box(
      table,
      w + 0.118,
      0.12,
      0.23,
      0.051,
      i >= 10 && i <= 15 ? mustard : s.chrome,
      centerX,
      centerY,
      0.151,
    );
    rail.rotation.z = Math.atan2(b - y, a - x);
    if (i < 8 || i > 9) post(table, x, y, 0.174, 0.084, 0.304, s.chrome);
  }
  const lamps = pinBumpers.map(([x, y]) => {
    const m = s.finish(0xbe2e0f, 0.14, 0.26);
    const ring = group(table, x, y, 0.042);
    post(ring, 0, 0, 0.137, bumperRadius, 0.268, dark);
    post(ring, 0, 0, 0.25, bumperRadius + 0.023, 0.075, s.chrome);
    post(ring, 0, 0, 0.314, bumperRadius - 0.021, 0.097, m);
    post(ring, 0, 0, 0.375, 0.265, 0.091, white);
    post(ring, 0, 0, 0.431, 0.162, 0.08, m);
    const light = s.pool(table, 1.92, 1.92, x, y, 0.524, "#fff0a8", 0);
    return { m, light, ring, time: 0 };
  });
  const marble = add(
    table,
    new THREE.SphereGeometry(pinRadius, 38, 24),
    s.chrome,
  );
  const shade = s.pool(table, 0.806, 0.739, 0, 0, 0.043, "#100905", 0.94);
  const game = pinballPlay((i) => {
    lamps[i].time = 0.271;
    if (v.sound) sound.strike("tick");
  });
  const flippers = game.paddles.map(({ x, y, sign }) => {
    const pivot = group(table, x, y, 0.215);
    box(
      pivot,
      bladeLength + 0.287,
      0.298,
      0.256,
      0.128,
      cabinet,
      sign * bladeLength * 0.5,
    );
    box(
      pivot,
      bladeLength + 0.229,
      0.207,
      0.056,
      0.026,
      white,
      sign * bladeLength * 0.5,
      0,
      0.134,
    );
    post(pivot, 0, 0, 0.149, 0.123, 0.16, s.chrome);
    post(pivot, 0, 0, 0.227, 0.059, 0.025, dark);
    const button = group(table, sign * -3.211, -2.976, -0.115);
    disc(button, 0.249, 0.18, s.ink).rotation.z = Math.PI / 2;
    disc(button, 0.197, 0.233, mustard, -sign * 0.063).rotation.z = Math.PI / 2;
    return { button, pivot };
  });
  function palette() {
    const style =
      v.finish === "night" || v.finish === "reef" ? v.finish : "rally";
    return pinPalettes[style];
  }
  function art() {
    const [base, red, amber, cream] = palette();
    cabinet.color.set(red);
    mustard.color.set(amber);
    for (const { m } of lamps) m.color.set(red);
    const b = bezels.ctx;
    b.clearRect(0, 0, 864, 92);
    b.fillStyle = cream;
    b.font = "900 46px Arial";
    b.textAlign = "center";
    b.fillText("◀     FLIP", 151, 61);
    b.fillText("FLIP     ▶", 608, 61);
    b.font = "bold 31px monospace";
    b.fillText("PULL", 784, 54);
    bezels.texture.needsUpdate = true;
    const c = mat.ctx;
    c.fillStyle = base;
    c.fillRect(0, 0, 900, 1200);
    c.save();
    c.translate(396, 609);
    const line = (colour: string, width: number, ...coords: number[]) => {
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.beginPath();
      for (let i = 0; i < coords.length; i += 2)
        c.lineTo(coords[i], coords[i + 1]);
      c.stroke();
    };
    for (let i = 0; i < 26; i++) {
      const a = (2 * Math.PI * i) / 26;
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(-62, -592);
      c.lineTo(61, -592);
      c.lineTo(0, 0);
      c.fillStyle = i % 2 ? "#ffffff11" : "#ffffff06";
      c.fill();
      c.restore();
    }
    c.fillStyle = base;
    c.fillRect(362, -583, 149, 1150);
    for (let i = 0; i < 9; i++)
      line(
        i % 2 ? amber : cream,
        12,
        398,
        349 - i * 80,
        422,
        323 - i * 80,
        444,
        349 - i * 80,
      );
    for (let j = 0; j < 3; j++) {
      const col = [cream, red, amber][j];
      c.beginPath();
      c.arc(0, 0, 159 + j * 22, 0, Math.PI * 2);
      c.strokeStyle = col;
      c.lineWidth = 16;
      c.stroke();
      for (const side of [-1, 1])
        line(
          col,
          12,
          side * (98 + j * 23),
          193,
          side * (98 + j * 23),
          245,
          side * (221 + j * 23),
          352,
          side * (221 + j * 23),
          420,
        );
    }
    c.beginPath();
    c.arc(0, 0, 149, 0, Math.PI * 2);
    c.fillStyle = base;
    c.fill();
    c.save();
    c.rotate(-0.158);
    c.fillStyle = amber;
    c.beginPath();
    c.moveTo(45, -143);
    c.lineTo(-83, 5);
    c.lineTo(-15, 6);
    c.lineTo(-41, 144);
    c.lineTo(75, -5);
    c.lineTo(8, -5);
    c.closePath();
    c.fill();
    c.strokeStyle = base;
    c.lineWidth = 28;
    c.font = "italic 900 96px Arial";
    c.textAlign = "center";
    c.strokeText("RALLY", 0, 39);
    c.fillStyle = cream;
    c.fillText("RALLY", 0, 39);
    c.restore();
    for (const [x, y] of pinBumpers) {
      const a = x * 151 + 54,
        b = -y * 149 - 9;
      for (const [i, col] of [red, amber, cream].entries()) {
        c.beginPath();
        c.arc(a, b, 66 + i * 8, 0, Math.PI * 2);
        c.lineWidth = 5;
        c.strokeStyle = col;
        c.stroke();
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(side * 303, -343 + i * 118, 15, 0, Math.PI * 2);
        c.fillStyle = i % 2 ? red : cream;
        c.fill();
      }
      line(red, 13, side * 208, -450, side * 246, -474, side * 283, -450);
    }
    c.textAlign = "center";
    c.fillStyle = cream;
    c.font = "800 31px monospace";
    c.fillText("100", 0, -454);
    c.fillText("P T S", 0, -422);
    c.fillText("S W A Y K I T", 0, 310);
    c.restore();
    mat.texture.needsUpdate = true;
  }
  let prev = "";
  function updateScore() {
    const { score: total, active, over, balls } = game.stats;
    const summary = [total, active, over, balls, v.finish].join(".");
    if (summary === prev) return;
    prev = summary;
    const c = score.ctx;
    c.fillStyle = "#140f13";
    c.fillRect(0, 0, 928, 223);
    c.fillStyle = "#ffffff17";
    for (let y = 10; y < 223; y += 12)
      for (let x = 8; x < 928; x += 12) c.fillRect(x, y, 3, 3);
    c.shadowColor = "#ff5104";
    c.shadowBlur = 16;
    c.fillStyle = "#ffbb55";
    c.font = "bold 164px monospace";
    c.textAlign = "left";
    c.fillText(String(total).padStart(6, "0"), 21, 164);
    c.font = "bold 42px monospace";
    c.fillText(over ? "NEW GAME" : active ? "IN PLAY" : "LAUNCH", 664, 92, 243);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(692 + i * 72, 151, 23, 0, Math.PI * 2);
      c.fillStyle = i < balls ? "#ffbe6a" : "#352628";
      c.fill();
    }
    c.shadowBlur = 0;
    score.texture.needsUpdate = true;
    sound.say(
      (over ? "Game over. " : active ? "" : "Launch. ") +
        total +
        " points. " +
        balls +
        " balls left.",
    );
  }
  const held = [false, false];
  // The stage owns the first drag. Keep the other flipper available to a second thumb.
  const extra = new Map<number, number>();
  const frame = canvas.parentElement!;
  let pull = 0,
    side = -1,
    launching = false;
  function launch(amount = 0.5) {
    if (v.sound) {
      sound.unlock();
      sound.strike("wood");
    }
    game.launch(amount);
  }
  function bind(i: number, on: boolean) {
    if (on && v.sound) {
      sound.unlock();
      sound.strike("tick");
    }
    game.flip(i, on || [...extra.values()].includes(i));
    s.redraw();
  }
  function thumb(e: PointerEvent) {
    if (
      e.pointerType !== "touch" ||
      e.isPrimary ||
      !game.stats.active ||
      e.target === canvas
    )
      return;
    const rect = canvas.getBoundingClientRect();
    const i = e.clientX - rect.left < rect.width / 2 ? 0 : 1;
    extra.set(e.pointerId, i);
    frame.setPointerCapture(e.pointerId);
    bind(i, true);
  }
  function thumbRelease(e: PointerEvent) {
    const i = extra.get(e.pointerId);
    if (i === undefined) return;
    extra.delete(e.pointerId);
    bind(i, held[i] || side === i);
  }
  function arrows(e: KeyboardEvent) {
    const i = e.key === "ArrowLeft" ? 0 : e.key === "ArrowRight" ? 1 : -1;
    if (
      i === -1 ||
      e.repeat ||
      (e.type === "keydown" && (e.altKey || e.ctrlKey || e.metaKey))
    )
      return;
    held[i] = e.type === "keydown";
    bind(i, held[i] || side === i);
  }
  function clear() {
    held.fill(false);
    extra.clear();
    side = -1;
    launching = false;
    game.flip(0, false);
    game.flip(1, false);
    s.redraw();
  }
  canvas.addEventListener("keydown", arrows);
  canvas.addEventListener("keyup", arrows);
  canvas.addEventListener("blur", clear);
  frame.addEventListener("pointerdown", thumb);
  frame.addEventListener("pointerup", thumbRelease);
  frame.addEventListener("pointercancel", thumbRelease);
  frame.addEventListener("lostpointercapture", thumbRelease);
  art();
  return {
    sync: art,
    press(e) {
      if (v.sound) sound.unlock();
      launching = !game.stats.active;
      if (!launching) {
        side = e.part === "left" ? 0 : 1;
        bind(side, true);
      }
    },
    release(e, cancelled) {
      if (launching && !cancelled) launch(e.moved ? pull : 0.5);
      launching = false;
      if (side !== -1) bind(side, held[side]);
      side = -1;
    },
    key(k) {
      if (k === "Home") {
        clear();
        game.reset();
      }
      if (
        (k === "Enter" || k === " " || k === "ArrowDown") &&
        !game.stats.active
      )
        launch();
      else if (k === " " || k === "ArrowUp") {
        bind(0, true);
        bind(1, true);
        bind(0, held[0]);
        bind(1, held[1]);
      }
    },
    draw(dt, press, reduced) {
      const moving = game.update(
        dt,
        THREE.MathUtils.clamp(Number(v.gravity) || 1, 0.65, 1.5),
        THREE.MathUtils.clamp(Number(v.bumperPower) || 1, 0.5, 1.5),
      );
      if (press && launching)
        pull = THREE.MathUtils.clamp(
          Math.max(-press.dy * 0.927, press.age * 0.7),
          0,
          1,
        );
      else pull = Math.max(0, pull - 16 * dt);
      plunger.position.y = -3.23 - pull * 0.556;
      marble.position.set(
        game.ball.x,
        game.ball.y - pull * (launching ? 0.436 : 0),
        0.218,
      );
      shade.position.set(
        marble.position.x + 0.048,
        marble.position.y - 0.046,
        0.048,
      );
      for (const [i, { pivot, button }] of flippers.entries()) {
        const f = game.paddles[i];
        pivot.rotation.z = f.angle * f.sign;
        button.position.x = -f.sign * (f.held || f.time > 0 ? 3.119 : 3.19);
      }
      for (const lamp of lamps) {
        lamp.time = reduced ? 0 : Math.max(0, lamp.time - dt);
        const glow = lamp.time / 0.271;
        lamp.m.emissive.setRGB(glow * 1.6, glow * 0.54, glow * 0.1);
        lamp.light.material.opacity = glow * 0.456;
        lamp.ring.position.z = 0.042 - Math.sin(glow * Math.PI) * 0.083;
      }
      updateScore();
      return moving || pull > 0 || lamps.some((l) => l.time > 0);
    },
    deactivate: clear,
    dispose() {
      canvas.removeEventListener("keydown", arrows);
      canvas.removeEventListener("keyup", arrows);
      canvas.removeEventListener("blur", clear);
      frame.removeEventListener("pointerdown", thumb);
      frame.removeEventListener("pointerup", thumbRelease);
      frame.removeEventListener("pointercancel", thumbRelease);
      frame.removeEventListener("lostpointercapture", thumbRelease);
      sound.dispose();
    },
  };
});
export default function PinballTable({
  finish = "rally",
  gravity = 1,
  bumperPower = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "rally" | "reef" | "night";
  gravity?: number;
  bumperPower?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupPinball}
      settings={{ finish, gravity, bumperPower, sound }}
      description="Pinball table. Pull the launcher or press Space to launch. Tap or hold either side, or use left and right to control flippers. Space flips both. Home restarts."
    />
  );
}
