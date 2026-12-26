"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const pageWidth = 946;
const pageHeight = 574;
const sketchInks = { graphite: "#272622", blue: "#163d9b", red: "#a51e20" };
type Pencil = keyof typeof sketchInks;
type PathStep = { x: number; y: number };
type Stroke = { path: PathStep[]; colour: string; weight: number };

function startPage(c: CanvasRenderingContext2D, style: string) {
  function line(...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  function sun(x: number, y: number) {
    c.beginPath();
    c.arc(x, y, 48, 0, Math.PI * 2);
    c.stroke();
    for (let j = 0; j < 18; j++) {
      const dx = Math.cos((j * Math.PI) / 9),
        dy = Math.sin((j * Math.PI) / 9);
      line(x + dx * 61, y + dy * 61, x + dx * 80, y + dy * 80);
    }
  }
  if (style === "blank") return;
  if (style === "city") {
    sun(751, 94);
    const skyline = [
      163, 242, 144, 303, 217, 354, 406, 248, 305, 197, 121, 257,
    ];
    skyline.forEach((height, i) => {
      const x = 58 + i * 69,
        y = 454 - height;
      line(x, 454, x, y, x + 69, y, x + 69, 454);
      if (height > 320)
        line(
          x + 17,
          y,
          x + 17,
          y - 26,
          x + 49,
          y - 26,
          x + 49,
          y,
          x + 34,
          y,
          x + 34,
          y - 58,
        );
      for (let row = y + 22; row < 430; row += 36)
        for (let k = 0; k < 3; k++) {
          const dx = x + 11 + k * 18;
          if ((row * k + i) % 7)
            line(dx, row, dx + 9, row, dx + 9, row + 18, dx, row + 18, dx, row);
        }
    });
  } else {
    sun(648, 154);
    line(46, 399, 256, 168, 334, 261, 480, 80, 757, 404);
    line(200, 232, 239, 222, 254, 255, 280, 218, 301, 222);
    line(383, 201, 428, 184, 456, 244, 473, 192, 507, 217, 533, 168, 588, 206);
    line(227, 397, 335, 261);
    line(697, 335, 760, 246, 879, 395);
    for (let i = 0; i < 8; i++) {
      line(392 + i * 6, 215 + i * 5, 313 + i * 12, 320 + i * 2);
      line(213 + i * 5, 239 + i * 5, 126 + i * 13, 338 - i * 3);
    }
    for (const [x, y, h] of [
      [60, 434, 139],
      [146, 447, 81],
      [239, 437, 112],
      [750, 436, 97],
      [834, 451, 168],
      [891, 436, 101],
    ]) {
      line(x, y, x, y - h);
      for (let j = 0; j < 4; j++) {
        const r = (h * (j + 2)) / 15,
          t = y - h + h * j * 0.19;
        line(x - r, t + h * 0.255, x, t, x + r, t + h * 0.255);
      }
    }
    line(
      50,
      434,
      94,
      424,
      239,
      437,
      380,
      414,
      517,
      391,
      633,
      420,
      751,
      436,
      880,
      449,
    );
  }
  for (let i = 0; i < 29; i++) {
    const x = 102 + ((i * 171) % 700),
      y = 470 + ((i * 13) % 64);
    line(x, y, x + 21 + (i % 5) * 13, y);
  }
}

const setupDrawing = objectStage(11.28, 8.85, (s) => {
  const { group, artwork, plane, disc, box, values: v } = s;
  const casing = s.keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xde1807,
      metalness: 0.13,
      roughness: 0.38,
      clearcoat: 0.53,
      clearcoatRoughness: 0.24,
    }),
  );
  const graphite = s.finish(0x161719, 0.47, 0.38),
    ivory = s.finish(0xe2dbbd, 0.22, 0.35),
    gold = s.finish(0xffba40, 0.87, 0.26);
  const rig = group(s.scene, 0, 0.016, 0);
  rig.rotation.set(-0.376, -0.209, -0.124);
  const shadow = s.pool(rig, 14.14, 11.7, 0.39, -0.36, -0.561, "#200d04", 0.56);
  shadow.rotation.z = 0.022;
  s.pool(s.scene, 11, 1.59, 0.16, -3.689, -2.84, "#170c03", 0.33);
  box(rig, 9.89, 7.711, 0.726, 0.357, graphite, 0, 0, -0.088, "frame");
  box(rig, 9.966, 7.801, 0.72, 0.345, casing, 0, 0, 0.141, "frame");
  // Two recessed keys share the top rail, within reach of a thumb.
  const keys = [
    { name: "undo", x: -3.717 },
    { name: "clear", x: 3.717 },
  ].map(({ name, x }) => {
    box(rig, 1.432, 0.467, 0.108, 0.053, graphite, x, 3.306, 0.53);
    const button = group(rig, x, 3.306, 0.64);
    box(button, 1.342, 0.413, 0.229, 0.102, ivory);
    box(button, 1.863, 0.928, 0.512, 0, s.hidden, 0, 0, 0, name);
    const label = artwork(226, 62);
    label.ctx.fillStyle = "#282521";
    label.ctx.font = "800 43px Arial";
    label.ctx.textAlign = "center";
    label.ctx.fillText(name === "undo" ? "UNDO" : "ERASE", 113, 47);
    plane(button, 1.12, 0.306, label.mat, 0, 0, 0.119);
    return { button, name };
  });
  const title = artwork(928, 148);
  const t = title.ctx;
  t.font = "italic 900 122px Georgia, serif";
  t.textAlign = "center";
  t.fillStyle = "#4e2a13";
  t.fillText("Doodle", 464, 120);
  t.fillStyle = "#ffe9ac";
  t.fillText("Doodle", 464, 115);
  for (const x of [90, 838]) {
    t.translate(x, 78);
    t.beginPath();
    t.moveTo(-57, 0);
    t.lineTo(-11, -8);
    t.lineTo(0, -47);
    t.lineTo(11, -8);
    t.lineTo(57, 0);
    t.lineTo(11, 8);
    t.lineTo(0, 47);
    t.lineTo(-11, 8);
    t.fill();
    t.translate(-x, -78);
  }
  plane(rig, 4.429, 0.707, title.mat, 0, 3.304, 0.511);
  box(rig, 8.834, 5.602, 0.186, 0.093, graphite, 0, 0.079, 0.538);
  box(rig, 8.689, 5.463, 0.126, 0.062, s.chrome, 0, 0.079, 0.589);
  box(rig, 8.622, 5.366, 0.109, 0.049, graphite, 0, 0.079, 0.614);
  const paper = artwork(pageWidth, pageHeight),
    c = paper.ctx;
  const panel = plane(rig, 8.484, 5.14, paper.mat, 0, 0.079, 0.676, "draw");
  const grain = document.createElement("canvas");
  grain.width = pageWidth;
  grain.height = pageHeight;
  const base = grain.getContext("2d")!;
  const field = base.createLinearGradient(0, 0, pageWidth * 0.45, pageHeight);
  field.addColorStop(0, "#aeaea4");
  field.addColorStop(0.72, "#d4d2c8");
  field.addColorStop(1, "#bebbaf");
  base.fillStyle = field;
  base.fillRect(0, 0, pageWidth, pageHeight);
  for (let i = 0; i < 67172; i++) {
    base.fillStyle = i % 2 ? "#ffffff18" : "#1c141113";
    base.fillRect(
      (i * 463.843) % pageWidth,
      (i * i * 0.731) % pageHeight,
      1,
      1,
    );
  }
  base.strokeStyle = "#2f2920";
  base.lineWidth = 6;
  base.shadowBlur = 24;
  base.shadowColor = "#180e06aa";
  base.strokeRect(-3, -4, pageWidth + 6, pageHeight + 4);
  const cursor = group(rig, 0, 0, 0.697);
  const cross = artwork(72, 72);
  cross.ctx.strokeStyle = "#fffdf5";
  cross.ctx.lineWidth = 5;
  cross.ctx.beginPath();
  cross.ctx.arc(36, 36, 19, 0, Math.PI * 2);
  cross.ctx.stroke();
  cross.ctx.strokeStyle = "#19161a";
  cross.ctx.lineWidth = 4;
  cross.ctx.beginPath();
  cross.ctx.arc(36, 36, 25, 0, Math.PI * 2);
  cross.ctx.stroke();
  cross.ctx.fillStyle = "#171518";
  cross.ctx.fillRect(29, 29, 14, 14);
  plane(cursor, 0.285, 0.285, cross.mat);
  const gripShape = new THREE.Shape();
  for (let i = 0; i <= 160; i++) {
    const a = (i * Math.PI) / 80;
    const r = 0.528 + 0.022 * Math.cos(20 * a);
    gripShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const knobGeometry = new THREE.ExtrudeGeometry(gripShape, {
    depth: 0.246,
    bevelSize: 0.032,
    bevelThickness: 0.041,
    bevelSegments: 2,
  });
  const knobs = [-1, 1].map((sign, i) => {
    const x = sign * 3.871,
      y = -3.16;
    const base = group(rig, x, y, 0.584);
    const knob = group(base);
    disc(base, 0.649, 0.115, graphite).rotation.x = Math.PI / 2;
    s.add(knob, knobGeometry, ivory, 0, 0, 0.106);
    disc(knob, 0.46, 0.019, gold, 0, 0, 0.397).rotation.x = Math.PI / 2;
    disc(knob, 0.416, 0.103, ivory, 0, 0, 0.388).rotation.x = Math.PI / 2;
    box(knob, 0.047, 0.227, 0.027, 0.013, graphite, 0, 0.263, 0.439);
    disc(
      base,
      0.908,
      0.769,
      s.hidden,
      0,
      0,
      0.324,
      i ? "vertical" : "horizontal",
    ).rotation.x = Math.PI / 2;
    return knob;
  });
  const marks = artwork(968, 96),
    m = marks.ctx;
  m.fillStyle = "#fff5d9";
  m.textBaseline = "middle";
  m.textAlign = "center";
  m.font = "bold 44px Arial";
  m.fillText("◀   X   ▶", 122, 49);
  m.fillText("▲   Y   ▼", 846, 49);
  m.font = "bold 32px monospace";
  m.fillText("S W A Y K I T", 484, 49);
  plane(rig, 6.021, 0.587, marks.mat, 0, -3.226, 0.51);
  let centre: PathStep = { x: pageWidth / 2, y: pageHeight / 2 },
    batch: Stroke | undefined;
  let lastStyle = "",
    lastInk = "",
    showPreset = true,
    shake = 0;
  const history: Stroke[] = [];
  const scratch = document.createElement("canvas");
  scratch.width = pageWidth;
  scratch.height = pageHeight;
  const committed = scratch.getContext("2d")!;
  function ink() {
    return sketchInks[v.ink as Pencil] || sketchInks.graphite;
  }
  function line(ctx: CanvasRenderingContext2D, step: Stroke, latest = false) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = step.weight;
    ctx.strokeStyle = step.colour;
    ctx.beginPath();
    for (
      let i = latest ? Math.max(0, step.path.length - 2) : 0;
      i < step.path.length;
      i++
    ) {
      const p = step.path[i];
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  function redraw() {
    c.drawImage(grain, 0, 0);
    c.strokeStyle = ink();
    c.lineWidth = 3.4;
    c.lineJoin = "round";
    c.lineCap = "round";
    if (showPreset) startPage(c, String(v.sketch));
    c.drawImage(scratch, 0, 0);
    for (const step of history) line(c, step);
    paper.texture.needsUpdate = true;
  }
  const feedback = document.createElement("span");
  feedback.setAttribute("role", "status");
  feedback.style.cssText =
    "position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden";
  s.renderer.domElement.parentElement!.appendChild(feedback);
  function sync() {
    casing.color.set(
      v.finish === "azure"
        ? 0x0058ba
        : v.finish === "lemon"
          ? 0xf0a009
          : 0xa9090c,
    );
    if (lastInk !== ink() || lastStyle !== v.sketch) {
      if (lastStyle !== v.sketch) showPreset = true;
      lastStyle = String(v.sketch);
      lastInk = ink();
      redraw();
    }
  }
  function erase() {
    batch = undefined;
    history.length = 0;
    showPreset = false;
    committed.clearRect(0, 0, pageWidth, pageHeight);
    shake = 1;
    redraw();
    feedback.textContent = "Erased";
  }
  function undo() {
    const previous = history.pop();
    if (!previous) return;
    centre = previous.path[0];
    redraw();
    feedback.textContent = "Last stroke removed";
  }
  function stroke(to: PathStep) {
    if (!batch) {
      if (history.length === 32) line(committed, history.shift()!);
      batch = {
        path: [centre],
        weight: THREE.MathUtils.clamp(Number(v.thickness) || 2, 1, 8) * 1.6,
        colour: ink(),
      };
      history.push(batch);
    }
    to.x = THREE.MathUtils.clamp(to.x, 0, pageWidth);
    to.y = THREE.MathUtils.clamp(to.y, 0, pageHeight);
    batch.path.push(to);
    line(c, batch, true);
    centre = to;
    if (batch.path.length >= 4096) batch = undefined;
    paper.texture.needsUpdate = true;
  }
  const p = new THREE.Vector3(),
    d = new THREE.Vector3();
  function local(x: number, y: number) {
    p.set(x, y, 0).applyQuaternion(s.camera.quaternion);
    s.camera.getWorldDirection(d);
    d.add(p);
    panel.worldToLocal(p);
    panel.worldToLocal(d);
    d.sub(p);
    if (Math.abs(d.z) > 1e-5) p.addScaledVector(d, -p.z / d.z);
    return {
      x: (0.5 + p.x / 8.484) * pageWidth,
      y: (0.5 - p.y / 5.14) * pageHeight,
    };
  }
  let angle = 0;
  function knobAngle(part: string, x: number, y: number) {
    const pos = local(x, y);
    return Math.atan2(pos.y - 646, pos.x - (part === "horizontal" ? 42 : 905));
  }
  sync();
  return {
    sync,
    press(e) {
      batch = undefined;
      if (e.part === "draw") {
        centre = local(e.x, e.y);
        stroke({ x: centre.x + 0.1, y: centre.y });
      } else angle = knobAngle(e.part, e.x, e.y);
    },
    drag(e) {
      if (e.part === "draw") stroke(local(e.x, e.y));
      else if (e.part === "horizontal" || e.part === "vertical") {
        const next = knobAngle(e.part, e.x, e.y);
        const delta =
          Math.atan2(Math.sin(next - angle), Math.cos(next - angle)) * 66;
        angle = next;
        stroke(
          e.part === "horizontal"
            ? { ...centre, x: centre.x + delta }
            : { ...centre, y: centre.y + delta },
        );
      }
    },
    release(e, cancelled) {
      batch = undefined;
      if (cancelled || e.moved) return;
      if (e.part === "undo") undo();
      else if (e.part === "clear") erase();
    },
    key(k) {
      if (k === "Home") erase();
      else if (k === "Enter") undo();
      else if (k.startsWith("Arrow")) {
        stroke({
          x: centre.x + (k === "ArrowRight" ? 12 : k === "ArrowLeft" ? -12 : 0),
          y: centre.y + (k === "ArrowUp" ? -12 : k === "ArrowDown" ? 12 : 0),
        });
        batch = undefined;
      }
    },
    draw(dt, press, reduced) {
      cursor.position.set(
        (centre.x / pageWidth - 0.5) * 8.484,
        0.079 + (0.5 - centre.y / pageHeight) * 5.14,
        0.697,
      );
      knobs[0].rotation.z = -centre.x / 66;
      knobs[1].rotation.z = -centre.y / 66;
      shake = Math.max(0, shake - 2.63 * dt);
      rig.position.x = reduced ? 0 : Math.sin(shake * 17) * 0.134 * shake;
      for (const { button, name } of keys)
        button.position.z = press?.part === name ? 0.546 : 0.64;
      return !reduced && shake > 0;
    },
    dispose() {
      feedback.remove();
    },
  };
});
export default function DrawingTablet({
  finish = "cherry",
  ink = "graphite",
  thickness = 2,
  sketch = "mountains",
  ...events
}: InstrumentProps & {
  finish?: "cherry" | "azure" | "lemon";
  ink?: Pencil;
  thickness?: number;
  sketch?: "mountains" | "city" | "blank";
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupDrawing}
      settings={{ finish, ink, thickness, sketch }}
      description="Drawing tablet. Drag on the screen or turn a dial to sketch. Arrow keys draw in small steps. Enter undoes a stroke. Home erases."
    />
  );
}
