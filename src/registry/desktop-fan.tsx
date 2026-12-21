"use client";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

// A swept, pitched airfoil. Each section turns toward the oncoming air at the root.
function fanBlade() {
  const geo = new THREE.PlaneGeometry(1, 1, 24, 32);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2,
      v = p.getY(i) + 0.5;
    const chord =
      (0.108 + 0.766 * Math.sin(v * 2.08) ** 1.18) * Math.sqrt(1 - v ** 12);
    const sweep = v * v * 0.46,
      pitch = 0.62 - v * 0.38;
    const x = chord * u * Math.cos(pitch),
      y = 0.27 + v * 2.145;
    p.setXYZ(
      i,
      Math.cos(sweep) * x - Math.sin(sweep) * y,
      Math.sin(sweep) * x + Math.cos(sweep) * y,
      chord * (u * Math.sin(pitch) + (1 - u * u) * 0.11),
    );
  }
  geo.computeVertexNormals();
  return geo;
}

const setupFan = objectStage(9.62, 8.72, (s) => {
  const { group, disc, box, add, chrome, rubber, ink, values: v } = s;
  const enamel = s.finish(0x508e80, 0.31, 0.235);
  const blades = s.finish(0x24564f, 0.48, 0.27);
  blades.side = THREE.DoubleSide;
  const brass = s.finish(0xb79662, 0.85, 0.27);
  const wire = s.finish(0xb5b7af, 0.86, 0.245);
  const fire = s.finish(0xe43512, 0.19, 0.31);
  const ivory = s.finish(0xece3ce, 0.13, 0.36);
  const rig = group(s.scene);
  rig.rotation.x = 0.219;
  const base = group(rig, 0, -3.62, -0.2);
  base.rotation.y = 0.165;
  s.pool(base, 7.8, 6.5, 0, -0.01, 0, "#121616", 0.49).rotation.x =
    -Math.PI / 2;
  function turned(
    parent: THREE.Group,
    profile: number[][],
    mat: THREE.Material,
  ) {
    const geo = new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      80,
    );
    return add(parent, geo, mat);
  }
  disc(base, 1.82, 0.105, rubber, 0, 0.052);
  disc(base, 1.86, 0.074, brass, 0, 0.129);
  turned(
    base,
    [
      [1.82, 0.15],
      [1.89, 0.19],
      [1.88, 0.26],
      [1.8, 0.39],
      [1.65, 0.45],
      [1.56, 0.47],
      [0, 0.47],
    ],
    enamel,
  );
  turned(
    base,
    [
      [1.26, 0.47],
      [1.06, 0.51],
      [0.74, 0.64],
      [0.51, 0.92],
      [0.43, 1.22],
      [0.39, 1.95],
      [0.39, 2.08],
      [0, 2.08],
    ],
    enamel,
  ).position.z = -0.44;
  disc(base, 0.4, 0.113, brass, 0, 2.046, -0.44);
  disc(base, 0.355, 0.21, ink, 0, 2.17, -0.44);
  disc(base, 0.332, 0.59, chrome, 0, 2.4, -0.44);
  s.line(
    base,
    [
      [-1.25, 0.18, -1.16],
      [-1.75, 0.07, -1.46],
      [-2.48, 0.053, -1.56],
      [-3.2, 0.053, -2.78],
      [-2.75, 0.053, -3.22],
      [-1.92, 0.053, -3.62],
    ],
    0.053,
    rubber,
  );
  const keys = group(base, 0, 0.561, 1.12);
  keys.rotation.x = 0.45;
  box(keys, 2.21, 0.211, 0.662, 0.081, ink);
  const buttons = Array.from({ length: 4 }, (_, i) => {
    const button = group(keys, (i - 1.5) * 0.524, 0.21);
    box(button, 0.477, 0.238, 0.54, 0.061, i === 0 ? fire : ivory);
    const label = s.artwork(96, 96);
    label.ctx.fillStyle = i === 0 ? "#fef7e6" : "#1e2122";
    label.ctx.textAlign = "center";
    label.ctx.font = "bold 54px sans-serif";
    label.ctx.fillText(String(i), 48, 66);
    s.plane(button, 0.355, 0.355, label.mat, 0, 0.122).rotation.x =
      -Math.PI / 2;
    box(button, 0.514, 0.39, 0.745, 0, s.hidden, 0, 0, 0, "speed" + i);
    return button;
  });
  // Main spindle rotates over a fixed neck. The cage pivots independently on its trunnions.
  const yoke = group(rig, 0, 1.03, -0.614);
  const head = group(yoke);
  s.line(
    yoke,
    [
      [-1.185, 0, 0],
      [-1.162, -0.69, 0],
      [-0.9, -1.53, 0],
      [-0.513, -1.95, 0],
      [0, -2.03, 0],
      [0.513, -1.95, 0],
      [0.9, -1.53, 0],
      [1.162, -0.69, 0],
      [1.185, 0, 0],
    ],
    0.126,
    enamel,
  );
  disc(yoke, 0.401, 0.322, enamel, 0, -2.015);
  for (const sign of [-1, 1]) {
    disc(yoke, 0.257, 0.251, brass, sign * 1.158, 0).rotation.z = Math.PI / 2;
    disc(yoke, 0.148, 0.083, chrome, sign * 1.309, 0).rotation.z = Math.PI / 2;
    box(yoke, 0.012, 0.045, 0.194, 0.005, ink, sign * 1.353).rotation.x = 0.74;
  }
  const motor = turned(
    head,
    [
      [0, -1.46],
      [0.45, -1.43],
      [0.76, -1.31],
      [0.97, -1.07],
      [1.065, -0.74],
      [1.069, 0.42],
      [1.03, 0.53],
      [0, 0.53],
    ],
    enamel,
  );
  motor.rotation.x = Math.PI / 2;
  for (const z of [-0.73, 0.25])
    disc(head, 1.08, 0.065, brass, 0, 0, z).rotation.x = Math.PI / 2;
  const pin = group(head, 0, 1.14, -0.86);
  disc(pin, 0.065, 0.546, chrome);
  disc(pin, 0.166, 0.144, fire, 0, 0.26);
  disc(pin, 0.33, 0.73, s.hidden, 0, 0.144, 0, "swing");
  const cage = group(head, 0, 0, 1.106);
  const barrel = group(cage);
  const blade = fanBlade();
  for (let i = 0; i < 5; i++)
    add(barrel, blade, blades).rotation.z = (i * 2 * Math.PI) / 5;
  disc(barrel, 0.52, 0.63, enamel, 0, 0, -0.077).rotation.x = Math.PI / 2;
  disc(cage, 2.7, 1.25, s.hidden, 0, 0, 0, "cage").rotation.x = Math.PI / 2;
  // Merge the wire grille once, keeping its full rounded profile in a single draw.
  const wires: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (const r of [1.24, 1.97, 2.49, 2.626]) {
      const z = r > 2.6 ? 0.17 : r > 2.4 ? 0.426 : 0.627 - (r - 1.24) * 0.093;
      wires.push(
        new THREE.TorusGeometry(r, r > 2.6 ? 0.059 : 0.025, 8, 96).translate(
          0,
          0,
          z * side,
        ),
      );
    }
    const spokes = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.498, 0, 0.691 * side),
      new THREE.Vector3(1.24, 0.01, 0.642 * side),
      new THREE.Vector3(1.96, 0.058, 0.58 * side),
      new THREE.Vector3(2.485, 0.13, 0.446 * side),
      new THREE.Vector3(2.596, 0.167, 0.34 * side),
      new THREE.Vector3(2.629, 0.172, 0.16 * side),
    ]);
    for (let i = 0; i < 36; i++) {
      wires.push(
        new THREE.TubeGeometry(spokes, 16, 0.0195, 6, false).rotateZ(
          (i * Math.PI) / 18,
        ),
      );
    }
  }
  const grille = add(cage, mergeGeometries(wires), wire);
  grille.castShadow = false;
  wires.forEach((g) => g.dispose());
  add(cage, new THREE.TorusGeometry(2.63, 0.055, 12, 112), enamel);
  for (let i = 0; i < 6; i++) {
    const clasp = group(cage);
    clasp.rotation.z = ((i + 0.5) * Math.PI) / 3;
    box(clasp, 0.148, 0.148, 0.474, 0.041, brass, 0, 2.633);
  }
  const badge = group(cage, 0, 0, 0.677);
  disc(badge, 0.624, 0.128, brass).rotation.x = Math.PI / 2;
  disc(badge, 0.557, 0.137, enamel, 0, 0, 0.038).rotation.x = Math.PI / 2;
  const script = s.artwork(256, 256);
  script.ctx.fillStyle = "#fbebc8";
  script.ctx.textAlign = "center";
  script.ctx.font = "bold italic 87px serif";
  script.ctx.fillText("Air", 128, 140);
  script.ctx.font = "bold 20px monospace";
  script.ctx.fillText("S W A Y K I T", 128, 185);
  s.plane(badge, 1.061, 1.061, script.mat, 0, 0, 0.112);
  // The button on the grille gives touch users a large oscillation switch.
  disc(badge, 0.671, 0.407, s.hidden, 0, 0, 0, "swing").rotation.x =
    Math.PI / 2;

  const cloth = [
    s.finish(0xf3c874, 0.05, 0.61),
    s.finish(0xef6e47, 0.045, 0.63),
  ];
  const ribbons = cloth.map((mat, i) => {
    mat.side = THREE.DoubleSide;
    const strip = add(
      cage,
      new THREE.PlaneGeometry(0.136, 2, 1, 30),
      mat,
      1.865,
      0.645 - i * 0.28,
      0.624,
    );
    strip.frustumCulled = false;
    strip.castShadow = false;
    return strip;
  });
  let speed = Number(v.speed),
    remembered = speed || 2,
    turn = Number(v.turn),
    tilt = Number(v.tilt),
    startTilt = tilt,
    startTurn = turn,
    wind = speed / 3,
    phase = 0,
    clock = 0,
    boost = false;
  function sync() {
    const [body, rotor] =
      v.finish === "ivory"
        ? [0xe7d6b8, 0xcd6b34]
        : v.finish === "graphite"
          ? [0x323538, 0x171b1c]
          : v.finish === "cherry"
            ? [0xbd3027, 0x711e1b]
            : [0x508e80, 0x24564f];
    enamel.color.set(body);
    blades.color.set(rotor);
    if (v.speed) remembered = Number(v.speed);
  }
  sync();
  function change(n: number) {
    const value = THREE.MathUtils.clamp(n, 0, 3);
    if (value) remembered = value;
    s.set({ speed: value });
  }
  function swing() {
    s.set({ oscillate: !v.oscillate });
  }
  function aim(horizontal: number, vertical: number) {
    s.set({
      turn: Math.round(THREE.MathUtils.clamp(horizontal, -55, 55)),
      tilt: Math.round(THREE.MathUtils.clamp(vertical, -18, 30)),
      oscillate: false,
    });
  }
  function flutter() {
    // Integrate the local tangent to preserve each strip's length as the gust lifts it.
    for (const [i, strip] of ribbons.entries()) {
      const geo = strip.geometry,
        p = geo.attributes.position;
      let x = 0,
        y = 0,
        z = 0;
      for (let j = 0; j <= 30; j++) {
        const t = j / 30,
          a = clock * (6.6 + i) - t * 9 + i * 3;
        const twist = Math.sin(a) * wind * 1.18;
        const pitch =
          -1.57 +
          (1 - Math.exp(-wind * 3.8)) *
            (1.52 + 0.29 * Math.sin(a) + 0.124 * Math.sin(a * 1.65));
        const w = 0.079 * Math.cos(twist),
          h = 0.079 * Math.sin(twist);
        p.setXYZ(j * 2, x - w, y - h, z);
        p.setXYZ(j * 2 + 1, x + w, y + h, z);
        const yaw = wind * (0.08 + 0.21 * Math.sin(a * 0.67));
        const length = i === 0 ? 0.073 : 0.057;
        x += Math.sin(yaw) * length;
        y += Math.cos(yaw) * Math.sin(pitch) * length;
        z += Math.cos(yaw) * Math.cos(pitch) * length + 0.002;
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    }
  }
  return {
    sync,
    press() {
      startTilt = tilt;
      startTurn = turn;
      boost = false;
    },
    drag(e) {
      if (e.part === "cage" || e.part === "swing")
        aim(startTurn + e.dx * 18, startTilt + e.dy * 14);
    },
    release(e, cancelled) {
      if (!cancelled && !e.moved && !boost) {
        if (e.part === "cage") change(v.speed ? 0 : remembered);
        if (e.part === "swing") swing();
        if (e.part.startsWith("speed")) change(Number(e.part.slice(5)));
      }
      boost = false;
    },
    key(k) {
      if (k === " ") change(v.speed ? 0 : remembered);
      if (k === "Enter") swing();
      if (k === "ArrowUp" || k === "ArrowDown")
        change(Number(v.speed) + (k === "ArrowUp" ? 1 : -1));
      if (k === "ArrowLeft" || k === "ArrowRight")
        aim(turn + (k === "ArrowLeft" ? -5 : 5), tilt);
      if (k === "Home") aim(0, 0);
    },
    draw(dt, press, reduced) {
      boost =
        !!press && !press.moved && press.part === "cage" && press.age >= 0.32;
      const target = boost ? 4 : Number(v.speed);
      const k = reduced ? 1 : 1 - Math.exp(-dt * 13);
      speed +=
        (target - speed) *
        (reduced ? 1 : 1 - Math.exp(-dt * (target > speed ? 3.6 : 1.95)));
      if (Math.abs(target - speed) < 0.004) speed = target;
      if (!reduced) {
        clock += dt * (0.35 + speed * 0.48);
        if (v.oscillate) phase += dt * speed * 0.51;
        barrel.rotation.z =
          (barrel.rotation.z - speed * dt * 4.4) % (2 * Math.PI);
      }
      const yaw =
        Number(v.turn) + (v.oscillate && !reduced ? Math.sin(phase) * 25 : 0);
      turn += (yaw - turn) * k;
      tilt += (Number(v.tilt) - tilt) * k;
      yoke.rotation.y = THREE.MathUtils.degToRad(turn);
      head.rotation.x = -THREE.MathUtils.degToRad(tilt);
      const height = v.oscillate ? 1.035 : 1.23;
      pin.position.y += (height - pin.position.y) * k;
      let delta = Math.abs(height - pin.position.y);
      buttons.forEach((button, i) => {
        const h =
          press?.part === "speed" + i ? 0.078 : v.speed === i ? 0.119 : 0.198;
        button.position.y += (h - button.position.y) * k;
        delta += Math.abs(button.position.y - h);
      });
      wind += (speed / 3 - wind) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
      ribbons.forEach((strip) => (strip.visible = !!v.ribbons));
      if (v.ribbons) flutter();
      return (
        (!reduced && speed > 0) ||
        delta +
          Math.abs(yaw - turn) +
          Math.abs(Number(v.tilt) - tilt) +
          Math.abs(speed / 3 - wind) >
          0.002
      );
    },
  };
});
export default function DesktopFan({
  speed = 2,
  finish = "seafoam",
  tilt = 6,
  turn = 23,
  oscillate = true,
  ribbons = true,
  ...events
}: InstrumentProps & {
  speed?: number;
  finish?: "seafoam" | "ivory" | "graphite" | "cherry";
  tilt?: number;
  turn?: number;
  oscillate?: boolean;
  ribbons?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupFan}
      settings={{ speed, finish, tilt, turn, oscillate, ribbons }}
      description="Desktop fan. Tap grille or Space for power. Hold grille for a gust. Drag to aim. Tap center badge or Enter for oscillation. Up and down set speed, left and right turn, Home centers."
    />
  );
}
