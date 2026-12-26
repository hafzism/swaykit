"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { deskFeedback } from "../lib/desk-feedback";

const setupSharpener = objectStage(14.72, 9.41, (s) => {
  const { group, box, disc, artwork, plane, add, values: v } = s;
  const f = deskFeedback(s.renderer.domElement);
  const lacquer = s.keep(
    new THREE.MeshPhysicalMaterial({
      color: 0x15745b,
      roughness: 0.31,
      clearcoat: 0.73,
      metalness: 0.31,
      clearcoatRoughness: 0.188,
    }),
  );
  const iron = s.finish(0x111314, 0.28, 0.45);
  const gold = s.finish(0xdaa551, 0.86, 0.264);
  const nickel = s.finish(0x9a9c9c, 0.891, 0.315);
  const cream = s.finish(0xf6deb2, 0.34, 0.43);
  const coat = s.finish(0xfcb919, 0.32, 0.344);
  const wood = s.finish(0xc5722c, 0.021, 0.762);
  const rig = group(s.scene, 0.699, -0.539, 0);
  rig.rotation.set(0.324, -0.417, -0.043);
  s.pool(s.scene, 11.32, 2.278, 0.973, -3.097, -2.088, "#29160d", 0.465);
  const contact = s.pool(
    rig,
    10.456,
    7.035,
    0.183,
    -2.78,
    0.198,
    "#1b0c03",
    0.528,
  );
  contact.rotation.x = -Math.PI / 2;
  function horizontal(
    parent: THREE.Group,
    r: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    hit = "",
  ) {
    const mesh = disc(parent, r, h, mat, x, y, z, hit);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  }
  function fastener(x: number, y: number, z: number) {
    disc(rig, 0.103, 0.066, nickel, x, y, z).rotation.x = Math.PI / 2;
    box(rig, 0.155, 0.026, 0.012, 0.004, iron, x, y, z + 0.034).rotation.z =
      x * 2;
  }
  for (const x of [-2.062, 2.062])
    for (const z of [-1.168, 1.168])
      disc(rig, 0.311, 0.244, s.rubber, x, -2.632, z);
  box(rig, 5.431, 0.468, 3.59, 0.214, iron, 0, -2.354);
  box(rig, 5.55, 0.48, 3.69, 0.223, lacquer, 0, -2.113, 0, "body");
  box(rig, 5.412, 0.072, 3.581, 0.034, nickel, 0, -2.296);
  box(rig, 4.999, 2.35, 2.414, 0.255, lacquer, 0, -0.866, -0.52, "body");
  box(rig, 4.626, 1.851, 0.172, 0.082, iron, 0, -0.956, 0.746);
  const drawer = group(rig, 0, -0.918, 0);
  for (const sign of [-1, 1])
    box(rig, 0.294, 1.962, 1.131, 0.137, lacquer, sign * 2.342, -0.888, 0.874);
  box(drawer, 4.456, 0.119, 2.787, 0.059, iron, 0, -0.782, 0.117);
  for (const sign of [-1, 1]) {
    box(
      drawer,
      0.142,
      0.531,
      2.783,
      0.062,
      nickel,
      sign * 2.144,
      -0.566,
      0.055,
    );
    box(drawer, 0.193, 1.614, 0.256, 0.09, lacquer, sign * 2.126, 0, 1.597);
    box(drawer, 4.424, 0.183, 0.255, 0.07, lacquer, 0, sign * 0.721, 1.597);
  }
  const glass = s.keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1c8af,
      transparent: true,
      opacity: 0.185,
      roughness: 0.142,
      depthWrite: false,
      clearcoat: 1,
    }),
  );
  box(drawer, 4.138, 1.324, 0.133, 0.055, glass, 0, 0, 1.609);
  box(drawer, 4.429, 1.841, 0.516, 0, s.hidden, 0, 0, 1.693, "drawer");
  box(drawer, 1.631, 0.342, 0.424, 0.145, iron, 0, 0.278, 1.741);
  box(drawer, 1.436, 0.105, 0.203, 0.048, gold, 0, 0.284, 1.917);
  const curls = new THREE.Group();
  drawer.add(curls);
  const path = new THREE.CatmullRomCurve3(
    Array.from({ length: 29 }, (_, i) => {
      const a = i * 0.438,
        r = 0.076 + i * 0.004;
      return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), i * 0.008);
    }),
  );
  const curlGeo = new THREE.TubeGeometry(path, 33, 0.039, 5);
  const shavings = Array.from({ length: 54 }, (_, i) => {
    const curl = add(
      curls,
      curlGeo,
      i % 4 === 0 ? coat : i % 3 === 0 ? wood : cream,
    );
    curl.rotation.set(i * 1.15, i * 2.07, i * 0.447);
    return curl;
  });
  // The hinged cylindrical cover is wound around the pencil's cutting axis.
  const shell = group(rig, 0, 1.363);
  horizontal(shell, 1.744, 4.456, lacquer, 0, 0, 0, "body");
  for (const sign of [-1, 1]) {
    horizontal(shell, 1.738, 0.174, nickel, sign * 2.167, 0, 0);
    horizontal(shell, 1.667, 0.299, lacquer, sign * 2.301, 0, 0, "body");
    horizontal(shell, 1.39, 0.101, iron, sign * 2.433, 0, 0);
    horizontal(shell, 1.301, 0.129, nickel, sign * 2.522, 0, 0);
    horizontal(shell, 1.095, 0.108, iron, sign * 2.606, 0, 0);
  }
  for (let i = 0; i < 3; i++) {
    box(
      shell,
      3.994,
      0.078,
      0.133,
      0.037,
      nickel,
      0,
      -0.357 - i * 0.173,
      1.679 - i * 0.053,
    );
  }
  const badge = group(shell, 0, 0.418, 1.693);
  badge.rotation.x = -0.272;
  box(badge, 3.198, 0.825, 0.153, 0.077, gold);
  box(badge, 3.111, 0.737, 0.079, 0.037, iron, 0, 0, 0.073);
  const label = artwork(631, 144),
    c = label.ctx;
  c.fillStyle = "#ffe59c";
  c.font = "italic 900 99px Georgia";
  c.textAlign = "center";
  c.fillText("SwayKit", 315, 107);
  for (const x of [43, 588]) {
    c.beginPath();
    c.arc(x, 72, 10, 0, Math.PI * 2);
    c.fill();
  }
  plane(badge, 2.909, 0.661, label.mat, 0, 0, 0.118);
  for (const x of [-2.377, 2.377]) fastener(x, -2.101, 1.832);
  const shaft = group(shell, 0);
  horizontal(shaft, 0.843, 0.467, iron, 2.826, 0, 0);
  horizontal(shaft, 0.633, 0.437, gold, 2.961, 0, 0);
  horizontal(shaft, 0.466, 0.557, nickel, 3.084, 0, 0);
  // Offset hand wheel, boss, and independently spinning grip.
  const crank = group(shaft, 3.423);
  box(crank, 0.295, 0.534, 2.18, 0.143, s.chrome, 0, 0, 0.91, "crank");
  box(crank, 0.316, 0.174, 1.714, 0.084, iron, 0.012, 0.008, 0.928);
  for (const z of [0, 1.901]) {
    horizontal(crank, 0.355, 0.368, nickel, 0, 0, z, "crank");
    horizontal(crank, 0.24, 0.175, gold, 0.198, 0, z);
  }
  horizontal(crank, 0.118, 1.19, s.chrome, 0.641, 0, 1.901);
  horizontal(crank, 0.396, 1.363, iron, 1.241, 0, 1.901, "crank");
  for (let i = 0; i < 11; i++)
    horizontal(crank, 0.411, 0.049, iron, 0.685 + i * 0.11, 0, 1.901);
  horizontal(crank, 0.267, 0.101, gold, 1.936, 0, 1.901);
  box(crank, 2.736, 1.311, 1.559, 0, s.hidden, 0.945, 0, 1.901, "crank");
  horizontal(crank, 0.986, 0.94, s.hidden, 0.28, 0, 0.117, "crank");
  const teeth = group(shell, -2.653);
  horizontal(teeth, 0.867, 0.374, iron, 0, 0, 0);
  horizontal(teeth, 0.802, 0.303, gold, -0.122, 0, 0);
  horizontal(teeth, 0.653, 0.415, nickel, -0.246, 0, 0);
  horizontal(teeth, 0.471, 0.337, iron, -0.405, 0, 0);
  const pencil = group(shell, -3.082);
  const shaftGeo = new THREE.CylinderGeometry(0.262, 0.262, 4.047, 6);
  const barrel = add(pencil, shaftGeo, coat, -1.932, 0, 0, "pencil");
  barrel.rotation.z = Math.PI / 2;
  box(pencil, 4.277, 1.025, 0.927, 0, s.hidden, -1.907, 0, 0, "pencil");
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 3 + 0.524;
    box(
      pencil,
      3.766,
      0.027,
      0.025,
      0,
      gold,
      -1.93,
      0.222 * Math.cos(a),
      0.222 * Math.sin(a),
    );
  }
  horizontal(pencil, 0.275, 0.63, nickel, -3.965, 0, 0);
  for (const x of [-3.719, -3.871, -4.015, -4.153])
    horizontal(pencil, 0.288, 0.035, gold, x, 0, 0);
  horizontal(
    pencil,
    0.251,
    0.414,
    s.finish(0xc86257, 0.031, 0.78),
    -4.427,
    0,
    0,
    "pencil",
  );
  const feature = artwork(453, 64);
  feature.ctx.fillStyle = "#251500";
  feature.ctx.font = "900 42px monospace";
  feature.ctx.fillText("N° 2    HB", 34, 51);
  plane(pencil, 1.757, 0.24, feature.mat, -2.452, 0, 0.269);
  let progress = 0.316,
    spin = -0.992,
    spring = 0,
    start = 0,
    previous = 0,
    motion = progress;
  let open = false,
    slide = 0,
    fromSlide = 0,
    empty = 0.02,
    feed = 0,
    dragging = false;
  const pivot = new THREE.Vector3();
  function angleAt(x: number, y: number) {
    pivot.set(3.424, 0, 0);
    shaft.localToWorld(pivot);
    pivot.applyQuaternion(s.camera.quaternion.clone().invert());
    return Math.atan2(y - pivot.y, x - pivot.x);
  }
  function wind(by: number) {
    if (!by || progress >= 1 || open) return;
    const step = THREE.MathUtils.clamp(Number(v.speed) || 1, 0.5, 2);
    const diff = Math.min(1 - progress, (Math.abs(by) * step) / 23);
    const next = progress + diff;
    if (Math.floor(progress * 54) !== Math.floor(next * 54) && v.sound)
      f.strike("tick");
    spin += by;
    progress = next;
    if (progress >= 1) f.say("Pencil sharpened. Tap the pencil for a new one.");
  }
  function insert() {
    feed = 0.98;
    progress = 0;
    empty = 0;
    open = false;
    spring = 0;
    f.say("New pencil");
    if (v.sound) f.strike("tick");
  }
  function drawerAction(next: boolean) {
    open = next;
    if (!open) empty = progress;
    f.say(open ? "Shavings drawer open" : "Drawer empty");
    if (v.sound) f.strike("wood");
  }
  function sync() {
    lacquer.color.set(
      v.finish === "midnight"
        ? 0x112343
        : v.finish === "brick"
          ? 0xab2b13
          : 0x0b6b53,
    );
    coat.color.set(
      v.pencil === "red" ? 0xe52113 : v.pencil === "blue" ? 0x1534ad : 0xffad02,
    );
  }
  sync();
  return {
    sync,
    press(e) {
      if (v.sound) f.unlock();
      dragging = false;
      start = spin;
      spring = 0;
      previous = angleAt(e.x, e.y);
      fromSlide = slide;
    },
    drag(e) {
      if (e.part === "crank") {
        const angle = angleAt(e.x, e.y);
        const diff = Math.atan2(
          Math.sin(angle - previous),
          Math.cos(angle - previous),
        );
        wind(diff);
        previous = angle;
      } else if (e.part === "drawer") {
        dragging = true;
        slide = THREE.MathUtils.clamp(
          fromSlide - e.dy * 0.51 - e.dx * 0.29,
          0,
          1,
        );
      }
    },
    release(e, cancelled) {
      dragging = false;
      if (cancelled) return;
      if (e.part === "pencil") insert();
      else if (e.part === "drawer") drawerAction(e.moved ? slide > 0.4 : !open);
      else if (!e.moved && e.age < 0.35) spring = Math.PI * 1.5;
      else if (e.part === "crank" && e.moved)
        spring = Math.min(1, Math.abs(spin - start) * 0.18);
    },
    key(k) {
      if (v.sound) f.unlock();
      if (k === "Enter" || k === " ") spring = Math.PI * 1.5;
      else if (k === "ArrowLeft" || k === "ArrowRight")
        wind(k === "ArrowRight" ? 0.45 : -0.45);
      else if (k === "ArrowDown" || k === "ArrowUp") drawerAction(!open);
      else if (k === "Home") insert();
    },
    draw(dt, press, reduced) {
      if (
        press &&
        !press.moved &&
        press.age > 0.35 &&
        (press.part === "crank" || press.part === "body")
      )
        wind(dt * 6.28);
      if (spring > 0) {
        const delta = reduced ? spring : Math.min(spring, dt * 12);
        wind(delta);
        spring -= delta;
      }
      crank.rotation.x = spin;
      teeth.rotation.x = -spin * 1.712;
      motion = THREE.MathUtils.damp(motion, progress, 24, dt);
      if (reduced || Math.abs(progress - motion) < 0.001) motion = progress;
      feed = Math.max(0, feed - 3.179 * dt);
      pencil.position.x =
        -3.082 +
        motion * 2.946 -
        (reduced ? 0 : Math.sin(feed * Math.PI) * 0.354);
      pencil.rotation.x = -motion * 2.15;
      if (!dragging) {
        slide = reduced
          ? Number(open)
          : THREE.MathUtils.damp(slide, Number(open), 17, dt);
        if (Math.abs(slide - Number(open)) < 0.001) slide = Number(open);
      }
      drawer.position.z = slide * 1.96;
      const level = (motion - empty) * shavings.length;
      shavings.forEach((node, i) => {
        node.visible = i < level;
        node.position.set(
          -1.866 + ((i * 1.762) % 3.714),
          -0.493 +
            Math.floor(i / 12) * 0.235 +
            Math.max(0, i + 1 - level) * Math.abs(progress - motion) * 1.7,
          1.038 + ((i * 0.374) % 0.211),
        );
      });
      return (
        feed > 0 || motion !== progress || spring > 0 || slide !== Number(open)
      );
    },
    dispose: f.dispose,
  };
});
export default function PencilSharpener({
  finish = "jade",
  pencil = "yellow",
  speed = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  finish?: "jade" | "brick" | "midnight";
  pencil?: "yellow" | "blue" | "red";
  speed?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupSharpener}
      settings={{ finish, pencil, speed, sound }}
      description="Pencil sharpener. Turn the crank, hold to grind, or use Space and the arrow keys. Tap the pencil or Home for a new one. Drag the drawer open and close to empty, or use Up."
    />
  );
}
