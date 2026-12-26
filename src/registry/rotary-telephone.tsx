"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";

const dialStep = 0.493;
const round = Math.PI * 2;
const telephone = objectStage(11.86, 9.49, (s) => {
  const { add, group, box, plane, disc, artwork, values: v } = s;
  const canvas = s.renderer.domElement;
  const f = deskFeedback(canvas);
  const plastic = s.keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8c063,
      metalness: 0.15,
      roughness: 0.21,
      clearcoat: 0.88,
      clearcoatRoughness: 0.21,
    }),
  );
  const bevel = s.finish(0x8d8452, 0.6, 0.32);
  const dark = s.finish(0x191918, 0.52, 0.34);
  const metal = s.finish(0xe9d4a1, 0.89, 0.28);
  const rig = group(s.scene, 0, -0.292);
  rig.rotation.set(0.328, -0.306, -0.049);
  s.pool(s.scene, 11.894, 2.755, 0.124, -3.007, -1.978, "#2b1d0c", 0.41);
  const shadow = s.pool(
    rig,
    12.86,
    9.92,
    0.298,
    -2.579,
    0.405,
    "#160b01",
    0.58,
  );
  shadow.rotation.x = -Math.PI / 2;
  for (const x of [-2.671, 2.671])
    for (const z of [-1.857, 1.857])
      disc(rig, 0.362, 0.389, s.rubber, x, -2.343, z);
  box(rig, 7.132, 0.495, 5.51, 0.233, dark, 0, -2.017, 0, "body");
  box(rig, 7.266, 0.93, 5.66, 0.396, plastic, 0, -1.59, 0, "body");
  box(rig, 6.524, 3.203, 3.344, 0.677, plastic, 0, -0.167, -0.923, "body");
  const slope = group(rig, 0, -0.219, 1.075);
  slope.rotation.x = -0.633;
  box(slope, 6.444, 3.991, 1.565, 0.51, plastic, 0, -0.295, -0.349, "body");
  // Dial, legend and finger stop are mounted to the same inclined face.
  const dial = group(slope, 0, -0.168, 0.56);
  dial.scale.setScalar(0.89);
  const disk = (
    p: THREE.Group,
    r: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    part = "",
  ) => {
    const node = disc(p, r, h, m, x, y, z, part);
    node.rotation.x = Math.PI / 2;
    return node;
  };
  disk(dial, 2.035, 0.129, bevel, 0, 0, 0.045);
  disk(dial, 1.982, 0.11, s.chrome, 0, 0, 0.146);
  disk(dial, 1.944, 0.105, dark, 0, 0, 0.21);
  disk(dial, 1.881, 0.056, s.ink, 0, 0, 0.28);
  const plate = artwork(1024, 1024);
  const c = plate.ctx;
  c.translate(512, 512);
  c.textBaseline = "middle";
  c.textAlign = "center";
  const dialParts: number[] = [];
  const rot = group(dial, 0, 0, 0.316);
  const wheel = new THREE.Shape();
  wheel.absarc(0, 0, 1.494, 0, round, false);
  const word = [
    "",
    "ABC",
    "DEF",
    "GHI",
    "JKL",
    "MNO",
    "PRS",
    "TUV",
    "WXY",
    "OPR",
  ];
  for (let i = 0; i < 10; i++) {
    const a = 0.44 + i * dialStep;
    const x = Math.cos(a),
      y = Math.sin(a);
    dialParts.push(a);
    c.fillStyle = "#ffeec7";
    c.font = "bold 69px Arial";
    c.fillText(String((i + 1) % 10), x * 454, -y * 454);
    const label = artwork(116, 116);
    label.ctx.fillStyle = "#fbf0d4";
    label.ctx.beginPath();
    label.ctx.arc(58, 58, 56, 0, round);
    label.ctx.fill();
    label.ctx.fillStyle = "#211911";
    label.ctx.textAlign = "center";
    label.ctx.textBaseline = "middle";
    label.ctx.font = "bold 30px Arial";
    label.ctx.fillText(word[i] || "•", 58, 60);
    plane(dial, 0.45, 0.45, label.mat, x * 1.172, y * 1.172, 0.319);
    const hole = new THREE.Path();
    hole.absarc(x * 1.172, y * 1.172, 0.248, 0, round, true);
    wheel.holes.push(hole);
    disk(
      rot,
      0.353,
      0.35,
      s.hidden,
      x * 1.26,
      y * 1.26,
      0.193,
      String((i + 1) % 10),
    );
    disk(
      dial,
      0.407,
      0.165,
      s.hidden,
      x * 1.707,
      y * 1.707,
      0.418,
      String((i + 1) % 10),
    );
  }
  plane(dial, 3.79, 3.79, plate.mat, 0, 0, 0.316);
  add(
    rot,
    new THREE.ExtrudeGeometry(wheel, {
      depth: 0.123,
      bevelSize: 0.017,
      bevelThickness: 0.014,
      bevelSegments: 2,
      curveSegments: 17,
    }),
    metal,
    0,
    0,
    0.044,
  );
  disk(dial, 0.867, 0.19, dark, 0, 0, 0.473);
  disk(dial, 0.783, 0.13, s.chrome, 0, 0, 0.55);
  disk(dial, 0.72, 0.056, dark, 0, 0, 0.609, "ring");
  const card = artwork(394, 394);
  plane(dial, 1.41, 1.41, card.mat, 0, 0, 0.647);
  const stop = group(dial, 0, 0, 0.579);
  stop.rotation.z = -0.519;
  box(stop, 1.099, 0.147, 0.091, 0.044, s.chrome, 1.497, 0, 0);
  disk(stop, 0.127, 0.361, metal, 1.841, 0, -0.108);
  disk(stop, 0.084, 0.038, dark, 1.841, 0, 0.071);
  box(stop, 0.347, 0.19, 0.248, 0.088, s.chrome, 1.169, 0, -0.047);
  // Receiver supports, spring contacts and inset receiver caps.
  const plungers: THREE.Mesh[] = [];
  for (const sign of [-1, 1]) {
    const x = sign * 1.914;
    for (const z of [-1.67, -0.38]) {
      const arm = box(
        rig,
        0.787,
        0.998,
        0.487,
        0.237,
        plastic,
        x,
        1.592,
        z,
        "receiver",
      );
      arm.rotation.x = z > -1 ? 0.253 : -0.253;
    }
    disc(rig, 0.254, 0.244, dark, x, 1.446, -1.051);
    plungers.push(disc(rig, 0.194, 0.313, s.chrome, x, 1.589, -1.051));
  }
  const receiver = group(rig, 0, 1.959, -1.003);
  const path = new THREE.CatmullRomCurve3(
    [
      [-3, -0.114],
      [-2.373, 0.201],
      [-1.82, 0.442],
      [0, 0.551],
      [1.82, 0.442],
      [2.373, 0.201],
      [3, -0.114],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
  );
  const handle = add(
    receiver,
    new THREE.TubeGeometry(path, 68, 0.445, 24),
    plastic,
    0,
    0,
    0,
    "receiver",
  );
  handle.scale.z = 1.282;
  box(receiver, 5.31, 1.337, 1.211, 0, s.hidden, 0, 0.26, 0, "receiver");
  const cups = group(receiver);
  for (const sign of [-1, 1]) {
    const end = group(cups, sign * 3.449, -0.173);
    end.rotation.z = sign * 0.362;
    const contour = [
      [0, -0.537],
      [0.828, -0.537],
      [0.96, -0.458],
      [0.983, -0.351],
      [0.93, -0.247],
      [0.833, -0.142],
      [0.783, 0.081],
      [0.738, 0.266],
      [0.626, 0.421],
      [0.454, 0.544],
      [0.206, 0.593],
      [0, 0.599],
    ];
    add(
      end,
      new THREE.LatheGeometry(
        contour.map(([x, y]) => new THREE.Vector2(x, y)),
        72,
      ),
      plastic,
      0,
      0,
      0,
      "receiver",
    );
    disc(end, 0.984, 0.034, bevel, 0, -0.51);
    disc(end, 0.981, 0.134, plastic, 0, -0.588, 0, "receiver");
    disc(end, 0.851, 0.064, bevel, 0, -0.654);
    disc(end, 0.82, 0.054, plastic, 0, -0.695);
    for (let j = 0; j < 15; j++) {
      const a = (j * round) / 15;
      disc(
        end,
        0.041,
        0.022,
        dark,
        0.598 * Math.cos(a),
        -0.719,
        0.598 * Math.sin(a),
      );
    }
    disc(end, 0.432, 0.041, dark, 0, -0.71);
  }
  const cableStart = group(receiver, -3.815, 0.008, -0.092);
  disc(cableStart, 0.178, 0.454, dark, -0.081, 0.066, 0).rotation.z = 1.123;
  const cableStop = new THREE.Vector3(-3.047, -1.708, -0.886);
  const cableShape = new THREE.BufferGeometry();
  const cord = new THREE.BufferAttribute(new Float32Array(430 * 8 * 3), 3);
  const triangles: number[] = [];
  for (let i = 0; i < 429; i++)
    for (let k = 0; k < 8; k++) {
      const j = i * 8 + k,
        r = i * 8 + ((k + 1) % 8);
      triangles.push(j, j + 8, r, r, j + 8, r + 8);
    }
  cableShape.setAttribute("position", cord);
  cableShape.setIndex(triangles);
  const rubber = s.finish(0x181814, 0.33, 0.41);
  rubber.side = THREE.DoubleSide;
  const cordMesh = add(rig, cableShape, rubber);
  cordMesh.frustumCulled = false;
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(),
    new THREE.Vector3(-4.952, 1.555, -0.517),
    new THREE.Vector3(-5.173, -1.286, 0.365),
    new THREE.Vector3(-4.591, -2.231, 1.387),
    new THREE.Vector3(-3.731, -2.02, 0.351),
    cableStop,
  ]);
  function route() {
    const p = cableCurve.points[0];
    p.copy(cableStart.position)
      .applyQuaternion(receiver.quaternion)
      .add(receiver.position);
    cableCurve.points[1].y = p.y - 0.058;
    const tangent = new THREE.Vector3(),
      dir = new THREE.Vector3(),
      normal = new THREE.Vector3();
    const path: THREE.Vector3[] = [];
    for (let i = 0; i < 430; i++) {
      const t = i / 429,
        a = t * round * 24;
      const centre = cableCurve.getPoint(t);
      cableCurve.getTangent(t, tangent);
      normal.set(0, 0, 1).cross(tangent).normalize();
      dir.crossVectors(tangent, normal);
      const width = 0.141 * Math.min(1, t * 22, (1 - t) * 22);
      path.push(
        centre
          .addScaledVector(normal, Math.cos(a) * width)
          .addScaledVector(dir, Math.sin(a) * width),
      );
    }
    normal.set(0, 1, 0);
    for (let i = 0; i < 430; i++) {
      tangent
        .subVectors(path[Math.min(i + 1, 429)], path[Math.max(i - 1, 0)])
        .normalize();
      dir.crossVectors(tangent, normal).normalize();
      normal.crossVectors(dir, tangent).normalize();
      for (let j = 0; j < 8; j++) {
        const b = (j * round) / 8,
          x = 0.056 * Math.cos(b),
          y = 0.056 * Math.sin(b),
          pt = path[i];
        cord.setXYZ(
          i * 8 + j,
          pt.x + normal.x * x + dir.x * y,
          pt.y + normal.y * x + dir.y * y,
          pt.z + normal.z * x + dir.z * y,
        );
      }
    }
    cord.needsUpdate = true;
    cableShape.computeVertexNormals();
  }
  let lifted = false,
    number = "",
    pose = 0,
    previous = -10,
    rotation = 0,
    requested = 0,
    pending = "",
    ring = 0,
    hit = false;
  let distance = 0,
    lastAngle = 0;
  function paint() {
    const c = card.ctx;
    c.clearRect(0, 0, 394, 394);
    c.fillStyle = "#f9edd5";
    c.beginPath();
    c.arc(197, 197, 193, 0, round);
    c.fill();
    c.strokeStyle = "#866746";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(197, 197, 173, 0, round);
    c.stroke();
    c.fillStyle = "#221b14";
    c.textAlign = "center";
    c.font = "bold 31px Arial";
    c.fillText(String(v.caption).slice(0, 20), 197, 142, 259);
    c.fillRect(54, 164, 286, 4);
    c.font = "bold 62px monospace";
    c.fillText(number.slice(-10) || (lifted ? "– – –" : "RING"), 197, 236, 292);
    c.font = "bold 22px monospace";
    c.fillText("S W A Y K I T", 197, 286);
    card.texture.needsUpdate = true;
  }
  function sync() {
    plastic.color.set(
      v.finish === "ink"
        ? 0x111211
        : v.finish === "coral"
          ? 0xca2116
          : 0xcc8410,
    );
    paint();
  }
  function hook() {
    lifted = !lifted;
    number = "";
    pending = "";
    ring = 0;
    requested = 0;
    if (v.sound) f.strike("wood");
    f.say(lifted ? "Receiver lifted" : "Hung up");
    paint();
  }
  function dialNumber(digit: string) {
    lifted = true;
    ring = 0;
    number = (number + digit).slice(-10);
    requested = Math.max(requested, Math.max(0, distance - 0.17));
    f.say("Dialled " + number.split("").join(" "));
    if (v.sound) f.strike("tick");
    paint();
  }
  function chime() {
    if (v.sound) {
      f.unlock();
      f.strike("bell");
    }
    ring = 1.2;
    f.say("Ringing");
  }
  function type(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (/^[0-9]$/.test(e.key)) {
      if (v.sound) f.unlock();
      distance = dialParts[(Number(e.key) + 9) % 10] + 0.53;
      dialNumber(e.key);
      s.redraw();
    }
  }
  canvas.addEventListener("keydown", type);
  const anchor = new THREE.Vector3();
  function where(x: number, y: number) {
    anchor.set(0, 0, 0.433);
    dial.localToWorld(anchor);
    anchor.applyQuaternion(s.camera.quaternion.clone().invert());
    return Math.atan2(y - anchor.y, x - anchor.x);
  }
  sync();
  return {
    sync,
    press(e) {
      if (v.sound) f.unlock();
      hit = /^\d$/.test(e.part);
      if (hit) {
        pending = e.part;
        lastAngle = where(e.x, e.y);
        distance = dialParts[(Number(pending) + 9) % 10] + 0.53;
        requested = 0;
      }
    },
    drag(e) {
      if (hit) {
        const a = where(e.x, e.y);
        requested = THREE.MathUtils.clamp(
          requested +
            Math.atan2(Math.sin(lastAngle - a), Math.cos(lastAngle - a)),
          0,
          distance,
        );
        lastAngle = a;
      }
    },
    release(e, cancelled) {
      if (!cancelled) {
        if (hit && pending && (!e.moved || requested > 0.05))
          dialNumber(pending);
        else if (e.part === "receiver") hook();
        else if (e.part === "ring" || e.part === "body") chime();
      }
      hit = false;
      pending = "";
    },
    key(k) {
      if (v.sound) f.unlock();
      if (k === "Enter" || k === " ") hook();
      else if (k === "Home") {
        lifted = true;
        hook();
      } else if (k === "ArrowLeft") {
        number = number.slice(0, -1);
        paint();
        f.say(number || "Clear");
      } else if (k === "ArrowUp") chime();
    },
    draw(dt, press, reduced) {
      pose = reduced
        ? Number(lifted)
        : THREE.MathUtils.damp(pose, Number(lifted), 10, dt);
      if (Math.abs(pose - Number(lifted)) < 0.0007) pose = Number(lifted);
      ring = reduced ? 0 : Math.max(0, ring - dt);
      const buzz = ring * Math.sin(54 * ring);
      receiver.position.set(
        pose * 0.521,
        1.959 + pose * 1.236 + buzz * 0.048,
        -1.003 + pose * 0.612,
      );
      receiver.rotation.set(
        -pose * 0.42,
        pose * 0.13,
        pose * 0.083 + buzz * 0.017,
      );
      for (const p of plungers) p.position.y = 1.589 + pose * 0.166;
      if (previous !== pose || ring > 0) {
        route();
        previous = pose;
      }
      if (!hit) requested = Math.max(0, requested - dt * 4.7);
      rotation = reduced
        ? requested
        : THREE.MathUtils.damp(rotation, requested, 31, dt);
      if (rotation < 0.0004) rotation = 0;
      rot.rotation.z = -rotation;
      return pose !== Number(lifted) || rotation > 0 || ring > 0;
    },
    dispose() {
      canvas.removeEventListener("keydown", type);
      f.dispose();
    },
  };
});
export default function RotaryTelephone({
  finish = "butter",
  caption = "RECEPTION",
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "butter" | "coral" | "ink";
  caption?: string;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={telephone}
      settings={{ finish, caption, sound }}
      description="Rotary telephone. Tap the receiver or press Space to lift and hang up. Turn the dial, tap a number or type digits. Left deletes. Tap the centre or Up to ring. Home resets. This model places no calls."
    />
  );
}
