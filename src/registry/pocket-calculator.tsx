"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";
import {
  calculatorState,
  calculatorKeys,
  type CalculatorKey,
} from "../lib/calculator-engine";

const keypad: Record<string, CalculatorKey> = {
  "/": "÷",
  "*": "×",
  "-": "−",
  "+": "+",
  "%": "%",
  "=": "=",
  ".": ".",
  ",": ".",
  Backspace: "←",
  Escape: "AC",
  Delete: "AC",
  F9: "±",
  c: "AC",
  r: "MR",
  m: "M+",
};
const bars: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
  E: "adefg",
  r: "eg",
  o: "cdeg",
};
const pocketStage = objectStage(8, 10.23, (s) => {
  const { group, box, plane, disc, artwork, values: v } = s;
  const canvas = s.renderer.domElement;
  const feedback = deskFeedback(canvas);
  const body = group(),
    colour = s.finish(0xef6206, 0.17, 0.4);
  const dark = s.finish(0x191a1c, 0.32, 0.47);
  const warm = s.finish(0xe7deca, 0.26, 0.35);
  const grey = s.finish(0x66625f, 0.32, 0.52);
  const accent = s.finish(0xff4016, 0.12, 0.37);
  const chrome = s.finish(0xaaa492, 0.94, 0.29);
  const { input, screen } = calculatorState();
  s.pool(s.scene, 9, 4.6, 0.54, -3.38, -2, "#241809", 0.49);
  const pad = s.pool(body, 10.25, 13.36, 0.36, -0.32, -0.66, "#221305", 0.64);
  pad.rotation.z = -0.05;
  box(body, 6.42, 8.79, 0.69, 0.317, s.rubber, 0, 0, -0.218, "case");
  box(body, 6.457, 8.808, 0.15, 0.07, dark, 0, 0, -0.053);
  box(body, 6.55, 8.9, 0.686, 0.331, colour, 0, 0, 0.22, "case");
  box(body, 6.21, 8.49, 0.033, 0.016, colour, 0, 0, 0.548);
  // Shielded readout with a deep smoked bezel.
  box(body, 5.82, 1.787, 0.27, 0.132, dark, 0, 2.693, 0.586, "case");
  box(body, 5.38, 1.439, 0.105, 0.053, s.rubber, 0, 2.689, 0.689);
  const glass = artwork(1140, 288);
  plane(body, 5.26, 1.348, glass.mat, 0, 2.69, 0.748);
  const logo = artwork(1100, 120),
    name = logo.ctx;
  name.fillStyle = "#16161b";
  name.font = "900 83px Arial";
  name.fillText("swaykit", 6, 88);
  name.font = "bold 30px monospace";
  name.fillText("P O C K E T     1 0", 367, 79);
  plane(body, 5.69, 0.612, logo.mat, 0, 3.964, 0.57);
  box(body, 1.703, 0.401, 0.088, 0.041, dark, 1.942, 3.94, 0.573);
  const cell = s.finish(0x2b1814, 0.49, 0.18);
  for (let i = 0; i < 4; i++) {
    box(body, 0.36, 0.293, 0.032, 0.015, cell, 1.36 + i * 0.387, 3.946, 0.612);
  }
  for (const side of [-1, 1]) {
    for (const y of [-3.982, 3.966]) {
      disc(body, 0.119, 0.069, chrome, 2.743 * side, y, -0.585).rotation.x =
        Math.PI / 2;
      box(
        body,
        0.158,
        0.022,
        0.018,
        0,
        s.ink,
        2.743 * side,
        y,
        -0.621,
      ).rotation.z = y * 1.17;
    }
    box(body, 0.59, 0.312, 0.114, 0.055, s.rubber, 2.65 * side, 3.32, -0.611);
  }
  box(body, 4.715, 1.863, 0.085, 0.041, s.ink, 0, 2.271, -0.56);
  for (let i = 0; i < 8; i++)
    box(
      body,
      0.043,
      0.621,
      0.047,
      0.015,
      grey,
      0.106 * (i - 3.5),
      2.416,
      -0.591,
    );
  const tilted = group(body, 0, -1.208, 0.531);
  const switches = new Map<CalculatorKey, THREE.Group>();
  const pressMap = new Set<CalculatorKey>();
  const flashes = new Map<CalculatorKey, number>();
  const pressed = new Map<string, CalculatorKey>();
  const selected = box(tilted, 1.107, 1.049, 0.088, 0.039, accent, 0, 0, 0.138);
  selected.visible = false;
  let row = 0,
    col = 0;
  calculatorKeys.forEach((line, j) => {
    line.forEach((key, i) => {
      const span = key === "=" ? 2 : 1;
      const x = (i - 2 + (span - 1) * 0.5) * 1.155,
        y = (2 - j) * 1.146;
      const width = 1.155 * span - 0.134;
      const stem = group(tilted, x, y, 0);
      const cap = group(stem);
      switches.set(key, cap);
      const numeric = /^[0-9.]$/.test(key);
      const shell =
        key === "AC" ? accent : key === "=" ? warm : numeric ? dark : grey;
      box(stem, width + 0.072, 1.042, 0.178, 0.086, s.rubber, 0, 0, 0.066);
      box(cap, width, 0.959, 0.357, 0.155, shell, 0, 0, 0.291);
      box(cap, width - 0.054, 0.906, 0.205, 0.099, shell, 0, 0.01, 0.39);
      const label = artwork(148 * span, 144),
        g = label.ctx;
      g.fillStyle = !numeric ? "#121117" : "#fff6e7";
      g.font =
        "bold " +
        ((j === 0 && i !== 4) || key === "AC" ? 54 : numeric ? 81 : 86) +
        "px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(key, 74 * span, 73);
      plane(cap, 0.862 * span, 0.852, label.mat, 0, 0.01, 0.499);
      box(stem, 1.145 * span, 1.135, 0.503, 0, s.hidden, 0, 0, 0.291, key);
    });
  });
  function display() {
    const lcd = v.display === "lcd";
    const colourCode = lcd
      ? "#181d12"
      : v.display === "jade"
        ? "#64f6c0"
        : "#ffb04a";
    const c = glass.ctx;
    const fill = c.createLinearGradient(0, 0, 0, 288);
    fill.addColorStop(0, lcd ? "#777d62" : "#15191c");
    fill.addColorStop(0.14, lcd ? "#a8ae95" : "#1f2424");
    fill.addColorStop(0.87, lcd ? "#c7cdb5" : "#1f2223");
    fill.addColorStop(1, lcd ? "#8c947b" : "#0c0c0e");
    c.fillStyle = fill;
    c.fillRect(0, 0, 1140, 288);
    c.fillStyle = colourCode;
    c.font = "bold 39px monospace";
    c.fillText(screen.memory !== 0 ? "M" : "", 40, 52);
    c.fillText(screen.operation ?? "", 1044, 52);
    const entry = screen.entry.replace(".", "").padStart(11);
    const segments = [
      [9, 0, 49, 0],
      [56, 7, 56, 62],
      [56, 76, 56, 131],
      [49, 138, 9, 138],
      [2, 131, 2, 76],
      [2, 62, 2, 7],
      [9, 69, 49, 69],
    ];
    c.save();
    c.translate(65, 87);
    c.transform(1.129, 0, -0.082, 1.13, 0, 0);
    c.strokeStyle = colourCode;
    c.lineWidth = 11;
    c.lineCap = "square";
    if (!lcd) {
      c.shadowBlur = 10;
      c.shadowColor = colourCode;
    }
    for (let i = 0; i < 11; i++) {
      segments.forEach(([x, y, a, b], j) => {
        c.globalAlpha = bars[entry[i]]?.includes("abcdefg"[j]) ? 1 : 0.038;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      });
      c.globalAlpha =
        screen.entry.includes(".") &&
        i === 10 - screen.entry.split(".")[1]?.length
          ? 1
          : 0.038;
      c.fillRect(68, 126, 14, 14);
      c.translate(84, 0);
    }
    c.restore();
    c.fillStyle = "#ffffff0a";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(740, 0);
    c.lineTo(218, 288);
    c.lineTo(0, 288);
    c.fill();
    glass.texture.needsUpdate = true;
  }
  function sync() {
    colour.color.set(
      v.finish === "carbon"
        ? 0x141419
        : v.finish === "denim"
          ? 0x2563a2
          : 0xe95a07,
    );
    name.fillStyle = v.finish === "tangerine" ? "#16161b" : "#fffdf4";
    name.globalCompositeOperation = "source-in";
    name.fillRect(0, 0, 1100, 120);
    logo.texture.needsUpdate = true;
    display();
  }
  function trigger(key: CalculatorKey) {
    if (v.sound) {
      feedback.unlock();
      feedback.strike("tick");
    }
    flashes.set(key, 0.113);
    input(key);
    display();
    feedback.say(
      (key[0] === "M" ? "Memory " + screen.memory + " · " : "") +
        screen.entry +
        " " +
        (screen.operation ?? ""),
    );
    s.redraw();
  }
  function keydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const key = /^[0-9]$/.test(e.key)
      ? (e.key as CalculatorKey)
      : keypad[e.key];
    if (!key || !switches.has(key)) return;
    e.preventDefault();
    if (e.repeat && key !== "←") return;
    pressed.set(e.code, key);
    selected.visible = false;
    trigger(key);
  }
  function keyup(e: KeyboardEvent) {
    pressed.delete(e.code);
    s.redraw();
  }
  function blur() {
    pressed.clear();
    selected.visible = false;
    s.redraw();
  }
  canvas.addEventListener("keydown", keydown);
  canvas.addEventListener("keyup", keyup);
  canvas.addEventListener("blur", blur);
  let tilt = 0,
    yaw = 0,
    baseTilt = 0,
    baseYaw = 0;
  sync();
  return {
    sync,
    press(e) {
      selected.visible = false;
      baseTilt = tilt;
      baseYaw = yaw;
      const key = e.part as CalculatorKey;
      if (switches.has(key)) {
        pressMap.add(key);
        trigger(key);
      }
    },
    drag(e) {
      if (e.part !== "case") return;
      tilt = THREE.MathUtils.clamp(baseTilt - e.dy * 0.129, -0.4, 0.64);
      yaw = THREE.MathUtils.clamp(baseYaw + e.dx * 0.152, -0.62, 0.875);
    },
    release() {
      pressMap.clear();
    },
    key(k) {
      if (k === "Home") {
        tilt = yaw = 0;
        selected.visible = false;
        trigger("AC");
      } else if (k === "Enter" || k === " ") {
        trigger(selected.visible ? calculatorKeys[row][col] : "=");
      } else if (k.startsWith("Arrow")) {
        row = THREE.MathUtils.clamp(
          row + (k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0),
          0,
          4,
        );
        col = THREE.MathUtils.clamp(
          col + (k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0),
          0,
          calculatorKeys[row].length - 1,
        );
        const key = calculatorKeys[row][col];
        const p = switches.get(key)!.parent!.position;
        selected.position.set(p.x, p.y, 0.171);
        selected.scale.x = key === "=" ? 2.044 : 1;
        selected.visible = true;
        feedback.say(key);
      }
    },
    draw(dt, press, reduced) {
      body.rotation.set(-0.37 + tilt, -0.32 + yaw, -0.091);
      let moving = false;
      for (const [key, cap] of switches) {
        const age = (flashes.get(key) || 0) - dt;
        if (age <= 0) flashes.delete(key);
        else flashes.set(key, age);
        const target =
          age > 0 ||
          pressMap.has(key) ||
          Array.from(pressed.values()).includes(key)
            ? -0.128
            : 0;
        cap.position.z = reduced
          ? target
          : THREE.MathUtils.damp(cap.position.z, target, 34, dt);
        if (Math.abs(cap.position.z - target) > 0.0005 || age > 0)
          moving = true;
      }
      return moving;
    },
    deactivate() {
      pressed.clear();
      pressMap.clear();
      flashes.clear();
    },
    dispose() {
      canvas.removeEventListener("keydown", keydown);
      canvas.removeEventListener("keyup", keyup);
      canvas.removeEventListener("blur", blur);
      feedback.dispose();
    },
  };
});

export default function PocketCalculator({
  finish = "tangerine",
  display = "lcd",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "tangerine" | "carbon" | "denim";
  display?: "lcd" | "amber" | "jade";
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={pocketStage}
      settings={{ finish, display, sound }}
      description="Pocket calculator. Press a key or type an expression. Enter equals, Escape clears, F9 changes sign. Use arrows and Space to operate memory and other keys. Drag the edge to tilt."
    />
  );
}
