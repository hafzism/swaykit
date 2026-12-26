"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const sweep = Math.PI * 2;
const radiusLimit = 3.08;
const limb = 3.69;
const steps = 240;
const inkTints = {
  cobalt: [0x1242ae, 0x1241ad],
  carmine: [0xb23022, 0xc42916],
  graphite: [0x2c333a, 0x191c21],
};
type Tint = keyof typeof inkTints;
function penColour(name: string): Tint {
  return name === "graphite" || name === "carmine" ? name : "cobalt";
}

const setupCompass = objectStage(12.39, 10.12, (s) => {
  const { group, box, plane, disc, artwork, add, values: v } = s;
  const lacquer = s.finish(0x164aac, 0.47, 0.24);
  const brass = s.finish(0xefba60, 0.91, 0.25);
  const steel = s.finish(0xb4b9bf, 0.79, 0.36);
  const paper = s.finish(0xb7ad9a, 0.01, 0.94);
  const book = group(s.scene, 0, -0.93, 0);
  book.rotation.set(-0.79, -0.12, -0.134, "ZYX");
  s.pool(s.scene, 12.8, 3.91, 0.5, -2.57, -5.43, "#201607", 0.25);
  const ghost = s.pool(book, 15.4, 12.1, 0.04, -0.11, -0.51, "#241905", 0.52);
  ghost.rotation.z = 0.031;
  box(book, 9.93, 8.24, 0.15, 0.07, lacquer, 0, 0, -0.378, "paper");
  box(book, 9.75, 8.1, 0.23, 0.049, paper, 0, 0.02, -0.189, "paper");
  for (let i = 0; i < 3; i++) {
    box(
      book,
      9.72,
      8.09,
      0.017,
      0.008,
      s.white,
      0.01 + i * 0.011,
      0,
      -0.244 + i * 0.063,
    );
  }
  box(book, 9.7, 8.03, 0.079, 0.032, paper, 0, 0, -0.039, "paper");
  const grid = artwork(1520, 1260);
  const c = grid.ctx;
  c.fillStyle = "#faf7ec";
  c.fillRect(0, 0, 1520, 1260);
  c.translate(760, 630);
  for (let i = -27; i <= 27; i++) {
    const primary = i % 5 === 0;
    c.fillStyle = primary ? "#52758da0" : "#54788d53";
    const w = primary ? 2 : 1;
    c.fillRect(i * 25, -525, w, 1050);
    if (Math.abs(i) <= 21) c.fillRect(-675, i * 25, 1350, w);
  }
  c.strokeStyle = "#273b4b";
  c.lineWidth = 2;
  c.strokeRect(-675, -525, 1350, 1050);
  c.font = "bold 23px monospace";
  c.fillStyle = "#273b4b";
  c.fillText("S W A Y K I T", -675, -558);
  c.textAlign = "right";
  c.fillText("Nº 01", 675, -558);
  c.textAlign = "left";
  c.font = "18px monospace";
  c.fillText("DRAWING STUDY", -675, 584);
  c.fillRect(555, 565, 117, 15);
  c.fillStyle = "#faf7ec";
  for (let j = 0; j < 3; j++) c.fillRect(556 + 39 * j, 566, 18, 13);
  for (let i = 0; i < 7; i++) {
    const x = -637 + i * 40;
    c.fillStyle = "#273b4b";
    c.fillRect(x, 501, 2, 24);
  }
  // Reproducible paper tooth keeps captured previews consistent.
  c.fillStyle = "#96774012";
  for (let i = 0; i < 33000; i++)
    c.fillRect(
      ((i * 433.371) % 1520) - 760,
      ((i * i * 149.717) % 1260) - 630,
      2,
      2,
    );
  const stock = s.finish(0xaca9a0, 0.14, 0.91);
  stock.map = grid.texture;
  const leaf = plane(book, 9.67, 8.014, stock, 0, 0, 0.011);
  leaf.castShadow = false;
  // Instancing keeps the binding a single metal draw call.
  const spring = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.314, 0.03, 10, 40),
    s.ink,
    24,
  );
  const holes = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.077, 14),
    s.ink,
    24,
  );
  const mat = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const y = (Math.floor(i / 2) - 5.5) * 0.641 + ((i % 2) - 0.5) * 0.177;
    spring.setMatrixAt(
      i,
      mat.makeRotationX(Math.PI / 2).setPosition(-4.788, y, -0.121),
    );
    holes.setMatrixAt(i, mat.identity().setPosition(-4.503, y, 0.023));
  }
  spring.castShadow = true;
  book.add(spring, holes);
  const pencil = group(book, 3.955, 0.07, 0.18);
  pencil.rotation.z = -0.083;
  const wood = s.finish(0xe9b97c, 0.04, 0.71);
  const pink = s.finish(0xcf6c56, 0.05, 0.86);
  add(
    pencil,
    new THREE.CylinderGeometry(0.162, 0.162, 5.84, 6),
    lacquer,
    0,
    0.052,
    0,
  );
  add(
    pencil,
    new THREE.CylinderGeometry(0.159, 0.042, 0.56, 6),
    wood,
    0,
    -3.148,
    0,
  );
  add(
    pencil,
    new THREE.CylinderGeometry(0.043, 0, 0.204, 12),
    s.ink,
    0,
    -3.53,
    0,
  );
  disc(pencil, 0.169, 0.419, brass, 0, 2.889);
  for (const y of [2.726, 2.808, 3.011, 3.065])
    disc(pencil, 0.178, 0.026, steel, 0, y);
  disc(pencil, 0.147, 0.295, pink, 0, 3.229);
  box(pencil, 0.836, 7.09, 0.48, 0, s.hidden, 0, 0, 0, "pencil");
  box(pencil, 0.034, 4.62, 0.044, 0.014, brass, 0, -0.086, 0.127);
  // A single indexed strip per orbit. Only the drawn length changes between frames.
  const lines = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(
    new Float32Array(32 * (steps + 1) * 2 * 3),
    3,
  );
  const indices: number[] = [];
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < steps; j++) {
      const a = (i * (steps + 1) + j) * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  lines.setAttribute("position", positions);
  lines.setIndex(indices);
  const ink = s.keep(
    new THREE.MeshBasicMaterial({
      color: 0x144ba0,
      transparent: true,
      opacity: 0.77,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  const drawing = add(book, lines, ink, 0, 0, 0.021);
  drawing.frustumCulled = false;
  const tool = group(book);
  const frame = group(tool);
  const leg1 = group(frame),
    leg2 = group(frame);
  function axial(
    parent: THREE.Group,
    r: number,
    h: number,
    m: THREE.Material,
    x: number,
    z: number,
    part = "compass",
  ) {
    const mesh = disc(parent, r, h, m, x, 0, z, part);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  for (const [i, leg] of [leg1, leg2].entries()) {
    const sign = i ? 1 : -1;
    box(leg, 0.207, 0.189, 2.641, 0.05, steel, 0, 0, -1.581);
    box(leg, 0.216, 0.2, 1.461, 0.066, lacquer, 0, 0, -1.604);
    box(leg, 0.039, 0.216, 1.331, 0.015, brass, 0, 0, -1.604);
    box(leg, 0.282, 0.233, 0.59, 0.055, steel, 0, 0, -0.395);
    box(leg, 0.241, 0.227, 0.483, 0.067, brass, 0, 0, -2.733);
    disc(
      leg,
      0.136,
      0.129,
      s.chrome,
      sign * 0.124,
      0,
      -2.764,
      "compass",
    ).rotation.z = Math.PI / 2;
    axial(leg, i ? 0.097 : 0.049, 0.443, i ? lacquer : s.chrome, 0, -3.115);
    const tip = add(
      leg,
      new THREE.CylinderGeometry(0.005, i ? 0.097 : 0.049, 0.361, 24),
      i ? s.ink : s.chrome,
      0,
      0,
      -3.515,
    );
    tip.rotation.x = -Math.PI / 2;
    box(leg, 0.657, 0.79, 3.44, 0, s.hidden, 0, 0, -1.69, "compass");
  }
  const handle = group(frame);
  // A horizontal pivot bolt with a fluted drive knob above the hinge.
  disc(handle, 0.326, 0.379, steel, 0, 0, 0, "compass");
  for (const y of [-0.203, 0.203]) {
    disc(handle, 0.267, 0.114, lacquer, 0, y, 0, "compass");
    disc(handle, 0.192, 0.126, brass, 0, y * 1.26, 0, "compass");
    box(handle, 0.248, 0.017, 0.044, 0.006, s.ink, 0, y * 1.59, 0).rotation.y =
      0.41;
  }
  axial(handle, 0.116, 0.582, s.chrome, 0, 0.395);
  axial(handle, 0.19, 0.674, s.ink, 0, 0.899);
  for (const z of [0.605, 1.177]) axial(handle, 0.203, 0.057, brass, 0, z);
  for (let j = 0; j < 8; j++) {
    const a = (j * sweep) / 8;
    const stripe = box(
      handle,
      0.043,
      0.048,
      0.527,
      0.012,
      steel,
      0.179 * Math.cos(a),
      0.179 * Math.sin(a),
      0.892,
    );
    stripe.rotation.z = a;
  }
  box(handle, 1.18, 1.18, 1.72, 0, s.hidden, 0, 0, 0.634, "compass");
  const screw = group(frame, 0, 0, -1.145);
  const rail = disc(screw, 0.042, 1, s.chrome);
  rail.rotation.z = Math.PI / 2;
  const adjuster = group(screw);
  disc(adjuster, 0.306, 0.132, brass, 0, 0, 0, "compass").rotation.z =
    Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * sweep) / 12;
    box(
      adjuster,
      0.156,
      0.062,
      0.036,
      0.008,
      steel,
      0,
      0.296 * Math.cos(a),
      0.296 * Math.sin(a),
    ).rotation.x = a;
  }
  let count = 0,
    radius = 0,
    spread = 0,
    progress = 0,
    arcStart = 0,
    oldAngle = 0;
  let speed = 0,
    pausedByMotion = true,
    reducedMotion = false,
    previousRunning = !!v.running,
    winding = false,
    flourish = 0;
  const centre = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const point = new THREE.Vector3();
  const live = document.createElement("span");
  live.setAttribute("role", "status");
  live.style.cssText =
    "position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden";
  s.renderer.domElement.parentElement!.appendChild(live);
  function configure() {
    const n = THREE.MathUtils.clamp(Math.round(Number(v.petals)) || 12, 3, 32);
    const r =
      (radiusLimit * THREE.MathUtils.clamp(Number(v.radius) || 52, 25, 75)) /
      100;
    const [paint, colour] = inkTints[penColour(String(v.finish))];
    lacquer.color.set(paint);
    ink.color.set(colour);
    if (n === count && r === radius) return;
    count = n;
    radius = r;
    spread = radiusLimit - r;
    const angle = Math.asin(radius / (2 * limb));
    leg1.rotation.y = angle;
    leg2.rotation.y = -angle;
    frame.position.set(radius / 2, 0, Math.cos(angle) * limb);
    rail.scale.y = 2 * Math.tan(angle) * 1.145 + 0.856;
    // Leave a recognisable first impression, including when animation is disabled.
    progress = Math.floor(count * 0.81) + 0.383;
    for (let i = 0; i < n; i++) {
      const a = (sweep * i) / n;
      const cx = spread * Math.cos(a),
        cy = spread * Math.sin(a);
      for (let j = 0; j <= steps; j++) {
        const theta = a + (sweep * j) / steps;
        const p = 2 * (i * (steps + 1) + j);
        for (let k = 0; k < 2; k++) {
          const b = r + (k ? 0.018 : -0.018);
          positions.setXYZ(
            p + k,
            cx + b * Math.cos(theta),
            cy + b * Math.sin(theta),
            0,
          );
        }
      }
    }
    positions.needsUpdate = true;
  }
  configure();
  function angleAt(x: number, y: number) {
    point.set(x, y, 0).applyQuaternion(s.camera.quaternion);
    s.camera.getWorldDirection(normal);
    normal.add(point);
    book.worldToLocal(point);
    book.worldToLocal(normal);
    normal.sub(point);
    if (Math.abs(normal.z) > 1e-4)
      point.addScaledVector(normal, -point.z / normal.z);
    return Math.atan2(point.y - centre.y, point.x - centre.x);
  }
  function play(active: boolean) {
    s.set({ running: active });
    previousRunning = active;
    pausedByMotion = false;
    live.textContent = active ? "Drawing" : "Paused";
  }
  function isPlaying() {
    return !!v.running && (!reducedMotion || !pausedByMotion);
  }
  function recolour() {
    const finish =
      v.finish === "cobalt"
        ? "carmine"
        : v.finish === "carmine"
          ? "graphite"
          : "cobalt";
    s.set({ finish });
    configure();
    flourish = 1;
    live.textContent = finish + " ink";
  }
  function reset() {
    progress = speed = 0;
    live.textContent = "Paper cleared";
  }
  function changeRadius(delta: number) {
    s.set({
      radius: THREE.MathUtils.clamp(
        Math.round(Number(v.radius)) + delta,
        25,
        75,
      ),
    });
    configure();
    live.textContent = "Radius " + v.radius + " percent";
  }
  return {
    sync() {
      // Respect reduced motion on load, but honour an explicit restart.
      if (!!v.running !== previousRunning) {
        if (v.running) pausedByMotion = false;
        previousRunning = !!v.running;
        live.textContent = isPlaying() ? "Drawing" : "Paused";
      }
      configure();
    },
    press(e) {
      winding = false;
      centre.copy(tool.position);
      speed = 0;
      arcStart = progress;
      oldAngle = angleAt(e.x, e.y);
    },
    drag(e) {
      if (e.part === "pencil") return;
      const angle = angleAt(e.x, e.y);
      const delta = Math.atan2(
        Math.sin(angle - oldAngle),
        Math.cos(angle - oldAngle),
      );
      progress = THREE.MathUtils.clamp(
        progress + delta / sweep,
        0,
        count - 0.001,
      );
      oldAngle = angle;
      winding = true;
    },
    release(e, cancelled) {
      if (cancelled) {
        progress = arcStart;
        return;
      }
      if (winding) {
        play(false);
        return;
      }
      if (e.moved) return;
      if (e.part === "pencil") recolour();
      else if (e.part === "paper") reset();
      else play(!isPlaying());
    },
    key(k) {
      if (k === " ") play(!isPlaying());
      else if (k === "Enter") recolour();
      else if (k === "Home") reset();
      else if (k === "ArrowUp" || k === "ArrowDown")
        changeRadius(k === "ArrowUp" ? 2 : -2);
      else if (k === "ArrowLeft" || k === "ArrowRight") {
        play(false);
        progress = THREE.MathUtils.clamp(
          progress + (k === "ArrowLeft" ? -0.125 : 0.125),
          0,
          count - 0.001,
        );
      }
    },
    draw(dt, press, reduced) {
      reducedMotion = reduced;
      const run = isPlaying() && !press;
      const target = run
        ? THREE.MathUtils.clamp(Number(v.speed) || 1, 0.25, 3) * 0.594
        : 0;
      speed =
        run && !reduced ? THREE.MathUtils.damp(speed, target, 7, dt) : target;
      progress = (progress + speed * dt) % count;
      const current = Math.floor(progress),
        f = progress - current;
      const u = Math.min(1, f / 0.88);
      const t = THREE.MathUtils.smoothstep(f, 0.88, 1);
      const phi = ((current + t) * sweep) / count;
      const lift = Math.sin(Math.PI * t) * 0.294;
      tool.position.set(
        spread * Math.cos(phi),
        spread * Math.sin(phi),
        0.035 + lift,
      );
      tool.rotation.z = phi + u * sweep;
      adjuster.rotation.x = progress * sweep;
      lines.setDrawRange(0, 6 * (current * steps + Math.floor(steps * u)));
      flourish = Math.max(0, flourish - 3 * dt);
      pencil.position.z =
        0.18 + (reduced ? 0 : 0.19 * Math.sin(Math.PI * flourish));
      return run || flourish > 0;
    },
    dispose() {
      spring.dispose();
      holes.dispose();
      live.remove();
    },
  };
});

export default function DraftingCompass({
  finish = "cobalt",
  petals = 12,
  radius = 52,
  speed = 1,
  running = true,
  ...events
}: InstrumentProps & {
  finish?: Tint;
  petals?: number;
  radius?: number;
  speed?: number;
  running?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupCompass}
      settings={{ finish, petals, radius, speed, running }}
      description="Drafting compass. Tap the handle or press Space to pause. Drag to draw. Left and right wind the compass. Up and down change radius. Tap the pencil or Enter to change ink. Tap the paper or Home to clear."
    />
  );
}
