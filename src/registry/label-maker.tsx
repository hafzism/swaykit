"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";

const dies = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/. ";
const pitch = (Math.PI * 2) / dies.length;
const letterIndex = (n: number) =>
  ((Math.round(n) % dies.length) + dies.length) % dies.length;
const setupLabelMaker = objectStage(12.478, 9.63, (s) => {
  const { group, box, plane, artwork, disc, add, values: v } = s;
  const canvas = s.renderer.domElement;
  const feedback = deskFeedback(canvas);
  const shell = s.keep(
    new THREE.MeshPhysicalMaterial({
      metalness: 0.204,
      roughness: 0.303,
      clearcoat: 0.53,
      clearcoatRoughness: 0.183,
    }),
  );
  const black = s.finish(0x141415, 0.71, 0.529);
  const ivory = s.finish(0xf2e9ce, 0.287, 0.366);
  const orange = s.finish(0xe33608, 0.556, 0.383);
  const silver = s.finish(0xbfc2c3, 0.94, 0.292);
  const rig = group(s.scene, -0.858, -0.357);
  rig.rotation.set(-0.269, -0.284, -0.217);
  s.pool(s.scene, 11.764, 2.78, -0.454, -3.48, -2.454, "#150b00", 0.43);
  const handle = group(rig, -1.46, -0.212, -0.219);
  handle.rotation.z = -0.429;
  const shade = s.pool(
    handle,
    5.25,
    10.324,
    0.448,
    -1.485,
    -0.919,
    "#2b1c0d",
    0.64,
  );
  shade.rotation.z = 0.174;
  box(handle, 2.731, 6.259, 1.421, 0.622, shell, 0, -0.671, 0, "case");
  box(handle, 2.758, 4.951, 0.247, 0.119, black, 0, -1.322, -0.093);
  box(handle, 2.158, 3.727, 0.411, 0.204, black, 0, -1.542, 0.59);
  box(handle, 1.983, 3.572, 0.235, 0.116, shell, 0, -1.546, 0.701);
  for (let i = 0; i < 7; i++)
    box(
      handle,
      1.508,
      0.052,
      0.048,
      0.023,
      black,
      0,
      -1.724 - i * 0.203,
      0.826,
    );
  const brand = artwork(396, 133),
    brandInk = brand.ctx;
  brandInk.fillStyle = "#ffe9a0";
  brandInk.font = "italic 900 88px Arial";
  brandInk.textAlign = "center";
  brandInk.fillText("swaykit", 198, 92);
  plane(handle, 1.718, 0.562, brand.mat, 0, -1.086, 0.829);
  const body = group(rig, -0.523, 1.266, 0.012);
  function rotor(
    parent: THREE.Group,
    r: number,
    d: number,
    m: THREE.Material,
    z: number,
    id = "",
  ) {
    const node = disc(parent, r, d, m, 0, 0, z, id);
    node.rotation.x = Math.PI / 2;
    return node;
  }
  rotor(body, 3.08, 1.055, black, -0.161, "case");
  rotor(body, 3.115, 0.363, shell, 0.283, "case");
  rotor(body, 3.038, 0.104, silver, 0.467);
  rotor(body, 2.97, 0.158, shell, 0.576);
  box(body, 3.368, 1.32, 1.41, 0.338, shell, 2.335, 0, -0.019, "case");
  box(body, 0.38, 1.225, 1.278, 0.172, black, 3.976, 0, -0.013);
  box(body, 0.147, 1.013, 1.287, 0.069, silver, 4.151, 0, -0.013);
  const emboss = group(rig, 1.192, -1.786, 0.419);
  emboss.rotation.z = -0.156;
  box(emboss, 3.587, 1.283, 0.924, 0.359, black, 0, 0.112, -0.267);
  box(emboss, 3.227, 1.148, 0.848, 0.377, orange, 0, 0, 0, "emboss");
  box(emboss, 3.279, 1.322, 0.716, 0, s.hidden, 0, 0, 0.363, "emboss");
  const press = artwork(464, 122);
  press.ctx.fillStyle = "#fffbed";
  press.ctx.font = "bold 61px Arial";
  press.ctx.textAlign = "center";
  press.ctx.fillText("EMBOSS", 232, 82);
  plane(emboss, 2.277, 0.592, press.mat, 0, 0, 0.427);
  const cutter = group(body, 3.366, -0.174, 0.879);
  box(cutter, 1.085, 0.928, 0.44, 0.184, ivory, 0, 0, 0, "cut");
  box(cutter, 1.225, 1.204, 0.763, 0, s.hidden, 0, 0, 0.18, "cut");
  const cutText = artwork(245, 85);
  cutText.ctx.fillStyle = "#130f0e";
  cutText.ctx.font = "900 72px Arial";
  cutText.ctx.textAlign = "center";
  cutText.ctx.fillText("CUT", 122, 71);
  plane(cutter, 0.899, 0.314, cutText.mat, 0, 0, 0.232);
  const wheel = group(body, 0, 0, 0.772);
  rotor(wheel, 2.765, 0.313, black, 0, "dial");
  rotor(wheel, 2.583, 0.117, silver, 0.126);
  rotor(wheel, 2.451, 0.145, black, 0.154);
  rotor(wheel, 2.007, 0.129, ivory, 0.219);
  const ribs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.065, 0.111, 0.226),
    silver,
    120,
  );
  for (let i = 0; i < 120; i++) {
    const a = (i * pitch) / 3;
    ribs.setMatrixAt(
      i,
      new THREE.Matrix4()
        .makeRotationZ(a)
        .setPosition(2.744 * Math.cos(a), 2.744 * Math.sin(a), 0.022),
    );
  }
  wheel.add(ribs);
  const dial = artwork(1504, 1504),
    c = dial.ctx;
  c.translate(752, 752);
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = 0; i < dies.length; i++) {
    c.save();
    c.rotate(pitch * i);
    c.fillStyle = "#fffcdf";
    c.font = "bold 69px monospace";
    c.fillText(dies[i] === " " ? "␣" : dies[i], 0, -613);
    c.fillStyle = "#252325";
    c.font = "bold 68px monospace";
    c.fillText(dies[i] === " " ? "_" : dies[i], 0, -491);
    c.fillStyle = "#999998";
    c.fillRect(-1, -557, 3, 16);
    c.strokeStyle = "#fcf5ce82";
    c.rotate(pitch * 0.5);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -661);
    c.lineTo(0, -562);
    c.stroke();
    c.restore();
  }
  plane(wheel, 5.49, 5.49, dial.mat, 0, 0, 0.296);
  rotor(body, 1.604, 0.257, silver, 1.038, "dial");
  rotor(body, 1.554, 0.22, shell, 1.087, "dial");
  rotor(body, 1.333, 0.151, black, 1.167, "emboss");
  const fixed = group(body, 0, 0, 1.297);
  const hub = artwork(544, 544),
    d = hub.ctx;
  plane(fixed, 2.579, 2.579, hub.mat);
  // The fixed window and red pointer always indicate the selected die.
  const pointerShape = new THREE.Shape();
  pointerShape.moveTo(-0.2, 0);
  pointerShape.lineTo(0.2, 0);
  pointerShape.lineTo(0, -0.282);
  pointerShape.closePath();
  add(
    fixed,
    new THREE.ExtrudeGeometry(pointerShape, {
      depth: 0.074,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
    orange,
    0,
    2.823,
    -0.081,
  );
  for (const sign of [-1, 1]) {
    const edge = box(
      fixed,
      0.056,
      1.034,
      0.098,
      0.026,
      orange,
      sign * 0.201,
      2.149,
      -0.083,
    );
    edge.rotation.z = -sign * 0.074;
  }
  box(fixed, 0.369, 0.049, 0.084, 0.022, orange, 0, 1.661, -0.072);
  const tape = group(rig, 3.579, 1.331, 0.093);
  tape.rotation.z = 0.308;
  const strip = artwork(1032, 123);
  const print = plane(tape, 1, 1, strip.mat, 0.5, 0, 0, "cut");
  const loose = artwork(1032, 123);
  const spare = plane(tape, 1, 1, loose.mat);
  spare.visible = false;
  let paper = "",
    lastLabel = "",
    position = 0,
    goal = 0,
    slip = 0,
    key = 0,
    width = 0,
    fall = 0,
    droppedWidth = 0;
  let prev = 0,
    dialStart = 0,
    dragging = false;
  function show() {
    const i = letterIndex(goal);
    d.clearRect(0, 0, 544, 544);
    d.fillStyle = "#fbf0ba";
    d.textAlign = "center";
    d.font = "bold 31px monospace";
    d.fillText("S W A Y K I T", 272, 134);
    d.font = "900 164px Arial";
    d.fillText(dies[i] === " " ? "_" : dies[i], 272, 335);
    d.font = "bold 32px monospace";
    d.fillText(String(paper.length).padStart(2, "0") + " / 16", 272, 413);
    hub.texture.needsUpdate = true;
    const c = strip.ctx;
    const shade =
      v.tape === "ruby" ? "#b10d27" : v.tape === "blue" ? "#1947ab" : "#201f1e";
    c.fillStyle = shade;
    c.fillRect(0, 0, 1032, 123);
    c.fillStyle = "#ffffff38";
    c.fillRect(0, 0, 1032, 9);
    c.fillRect(0, 113, 1032, 4);
    c.textAlign = "center";
    c.font = "900 85px monospace";
    c.fillStyle = "#0008";
    c.fillText(paper, 518, 97, 972);
    c.fillStyle = "#f6f0de";
    c.fillText(paper, 516, 92, 972);
    strip.texture.needsUpdate = true;
    width = Math.min(0.634 + paper.length * 0.331, 3.072);
  }
  function setGoal(n: number) {
    if (letterIndex(n) !== letterIndex(goal) && v.sound)
      feedback.strike("tick");
    goal = n;
    show();
  }
  function sync() {
    shell.color.set(
      v.finish === "orange"
        ? 0xe44a0a
        : v.finish === "linen"
          ? 0xbdac85
          : 0x005979,
    );
    if (lastLabel !== v.label) {
      lastLabel = String(v.label);
      paper = lastLabel.slice(0, 16);
    }
    show();
  }
  function embossNow() {
    if (paper.length >= 16) {
      feedback.say("Tape full. Cut to start a new label.");
      return;
    }
    paper += dies[letterIndex(goal)];
    key = 1;
    slip = 1;
    if (v.sound) feedback.strike("wood");
    show();
    feedback.say("Label " + paper);
  }
  function cut() {
    if (!paper) return;
    droppedWidth = width;
    fall = 1;
    loose.ctx.drawImage(strip.ctx.canvas, 0, 0);
    loose.texture.needsUpdate = true;
    paper = "";
    show();
    if (v.sound) feedback.strike("wood");
    feedback.say("Tape cut");
  }
  function input(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      paper = paper.slice(0, -1);
      show();
      feedback.say(paper || "Empty tape");
      s.redraw();
      return;
    }
    if (e.key === " " || e.key.length !== 1) return;
    const index = dies.indexOf(e.key.toUpperCase());
    if (index < 0) return;
    e.preventDefault();
    if (v.sound) feedback.unlock();
    const count = dies.length;
    setGoal(index + Math.round((goal - index) / count) * count);
    embossNow();
    s.redraw();
  }
  canvas.addEventListener("keydown", input);
  const local = new THREE.Vector3(),
    normal = new THREE.Vector3();
  function angleAt(x: number, y: number) {
    local.set(x, y, 0).applyQuaternion(s.camera.quaternion);
    s.camera.getWorldDirection(normal);
    normal.add(local);
    fixed.worldToLocal(local);
    fixed.worldToLocal(normal);
    normal.sub(local);
    if (Math.abs(normal.z) > 1e-5)
      local.addScaledVector(normal, -local.z / normal.z);
    return Math.atan2(local.x, local.y);
  }
  sync();
  return {
    sync,
    press(e) {
      if (v.sound) feedback.unlock();
      prev = angleAt(e.x, e.y);
      dialStart = goal;
    },
    drag(e) {
      if (e.part !== "dial") return;
      dragging = true;
      const a = angleAt(e.x, e.y);
      position -= Math.atan2(Math.sin(a - prev), Math.cos(a - prev)) / pitch;
      prev = a;
      if (Math.round(position) !== goal) setGoal(Math.round(position));
    },
    release(e, cancelled) {
      dragging = false;
      if (cancelled) {
        setGoal(dialStart);
        return;
      }
      if (e.part === "dial") {
        if (!e.moved) setGoal(Math.round(position + prev / pitch));
        feedback.say(
          "Selected " +
            (dies[letterIndex(goal)] === " "
              ? "space"
              : dies[letterIndex(goal)]),
        );
      } else if (!e.moved) {
        if (e.part === "cut") cut();
        else if (e.part === "emboss") embossNow();
      }
    },
    key(k) {
      if (v.sound) feedback.unlock();
      if (k === " " || k === "Enter") embossNow();
      else if (k === "Home") {
        paper = String(v.label).slice(0, 16);
        setGoal(0);
        fall = 0;
      } else if (k === "ArrowDown") cut();
      else if (k === "ArrowUp") {
        paper = paper.slice(0, -1);
        show();
      } else if (k === "ArrowLeft" || k === "ArrowRight") {
        setGoal(goal + (k === "ArrowLeft" ? -1 : 1));
        feedback.say(
          "Selected " +
            (dies[letterIndex(goal)] === " "
              ? "space"
              : dies[letterIndex(goal)]),
        );
      }
    },
    draw(dt, press, reduced) {
      if (!dragging)
        position = reduced
          ? goal
          : THREE.MathUtils.damp(position, goal, 17, dt);
      if (Math.abs(position - goal) < 0.001) position = goal;
      wheel.rotation.z = position * pitch;
      slip = Math.max(0, slip - dt * 5.7);
      key = Math.max(0, key - dt * 4.5);
      fall = Math.max(0, fall - dt * 1.38);
      const pushed = press?.part === "emboss" ? 1 : key;
      emboss.position.z = 0.419 - pushed * 0.22;
      cutter.position.z = 0.879 - (press?.part === "cut" ? 0.236 : 0);
      print.scale.set(
        Math.max(0.5, width - 0.244 * (reduced ? 0 : slip)),
        0.469,
        1,
      );
      print.position.x = print.scale.x / 2;
      spare.visible = fall > 0 && !reduced;
      if (spare.visible) {
        const u = 1 - fall;
        spare.scale.set(droppedWidth, 0.469, 1);
        spare.position.set(droppedWidth / 2 + 0.331 * u, -4.839 * u * u, 0.02);
        spare.rotation.z = -u * 2.11;
        loose.mat.opacity = Math.min(1, fall * 3.161);
      }
      return position !== goal || slip > 0 || key > 0 || fall > 0;
    },
    dispose() {
      canvas.removeEventListener("keydown", input);
      feedback.dispose();
      ribs.dispose();
    },
  };
});
export default function LabelMaker({
  finish = "marine",
  tape = "black",
  label = "STUDIO",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "marine" | "orange" | "linen";
  tape?: "black" | "ruby" | "blue";
  label?: string;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLabelMaker}
      settings={{ finish, tape, label, sound }}
      description="Label maker. Turn the wheel or press left and right to pick a letter. Press Space or the trigger to stamp. Type letters or numbers, use Backspace to remove and Down to cut."
    />
  );
}
