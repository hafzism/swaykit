"use client";
import * as THREE from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";

const worlds = [
  // The model compresses distances and orbital periods to fit the clockwork.
  {
    name: "mercury",
    orbit: 1.19,
    radius: 0.19,
    phase: -2.21,
    rate: 1,
    colors: [0x403937, 0x85746a, 0xcbbb9c, 0xffebca],
  },
  {
    name: "venus",
    orbit: 1.68,
    radius: 0.275,
    phase: 2.88,
    rate: 0.66,
    colors: [0x98441c, 0xe78f42, 0xffd896, 0xffeddc],
  },
  {
    name: "earth",
    orbit: 2.17,
    radius: 0.36,
    phase: -0.78,
    rate: 0.45,
    colors: [0x0d286a, 0x0859b3, 0x26a1b1, 0x85e5dc],
  },
  {
    name: "mars",
    orbit: 2.76,
    radius: 0.285,
    phase: 0.57,
    rate: 0.31,
    colors: [0x4c201c, 0xac3416, 0xef6734, 0xffb785],
  },
  {
    name: "jupiter",
    orbit: 4.03,
    radius: 0.655,
    phase: 3.04,
    rate: 0.165,
    colors: [0x73351c, 0xb46440, 0xefe0c5, 0xffebce],
  },
  {
    name: "saturn",
    orbit: 5.37,
    radius: 0.54,
    phase: 0.405,
    rate: 0.09,
    colors: [0x80613b, 0xdcad69, 0xf0d496, 0xfff1cc],
  },
] as const;
type World = (typeof worlds)[number]["name"];
const tau = Math.PI * 2;

// Sample on a sphere, so the veins of stone and gas bands wrap without a seam.
function paintGlobe(
  ctx: CanvasRenderingContext2D,
  name: World | "sun",
  palette: readonly number[],
) {
  const noise = new ImprovedNoise();
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.createImageData(w, h),
    pixels = image.data;
  const colors = palette.map((c) => new THREE.Color(c).convertLinearToSRGB());
  const col = new THREE.Color(),
    cloud = new THREE.Color(1, 0.99, 0.95);
  for (let j = 0; j < h; j++) {
    const latitude = (0.5 - j / h) * Math.PI,
      y = Math.sin(latitude),
      breadth = Math.cos(latitude);
    for (let i = 0; i < w; i++) {
      const angle = (i / w) * tau,
        x = breadth * Math.cos(angle),
        z = breadth * Math.sin(angle);
      const vein = (n: number) => noise.noise(x * n + 5, y * n, z * n);
      const a = vein(3),
        b = vein(8),
        c = vein(23),
        fine = vein(57);
      let t = 0.51 + a * 0.53 + b * 0.32 + c * 0.22 + fine * 0.13;
      if (name === "jupiter" || name === "saturn" || name === "venus") {
        const band =
          latitude +
          a * (name === "venus" ? 0.16 : 0.037) +
          b * 0.016 +
          c * 0.005;
        const stripes =
          Math.sin(band * 25) * 0.24 +
          Math.sin(band * 74) * 0.1 +
          Math.sin(band * 150) * 0.049;
        t =
          0.5 +
          stripes * 0.73 +
          0.092 * Math.sin(9 * band - 0.4) +
          b * 0.21 +
          fine * 0.105;
        if (name === "jupiter") {
          const storm = Math.hypot((i / w - 0.307) * 25, (j / h - 0.605) * 34);
          if (storm < 1.1) t = storm < 0.78 ? 0.17 + b * 0.09 : 0.83;
        }
      }
      const blend = THREE.MathUtils.clamp(t, 0, 0.999) * (colors.length - 1),
        idx = Math.floor(blend);
      col.copy(colors[idx]).lerp(colors[idx + 1], blend - idx);
      if (name === "earth") {
        // Enamel land, shallow water, ice and cloud streaks.
        const land = vein(1.78) + a * 0.47 + c * 0.12 + fine * 0.08;
        if (land > 0.12)
          col.setRGB(0.16 + t * 0.39, 0.36 + t * 0.42, 0.2 + t * 0.11);
        else if (land > 0.07) col.setRGB(0.17, 0.71, 0.69);
        col.lerp(
          cloud,
          THREE.MathUtils.smoothstep(Math.abs(y) + b * 0.05, 0.9, 0.983),
        );
        col.lerp(
          cloud,
          THREE.MathUtils.smoothstep(b + 0.42 * c + 0.25 * fine, 0.16, 0.48) *
            0.87,
        );
      }
      const p = (i + j * w) * 4;
      pixels[p] = col.r * 255;
      pixels[p + 1] = col.g * 255;
      pixels[p + 2] = col.b * 255;
      pixels[p + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

const setupOrrery = objectStage(13.65, 8.52, (s) => {
  const { group, add, disc, plane, artwork, box, finish, values: v } = s;
  const rig = group(s.scene, -0.21, -0.04);
  rig.rotation.x = 0.403;
  const gold = finish(0xe9b264, 0.93, 0.205),
    bronze = finish(0x956039, 0.85, 0.26),
    bright = finish(0xffda92, 0.89, 0.22),
    enamel = finish(0x122943, 0.31, 0.206),
    dark = finish(0x0d1823, 0.32, 0.26);
  const sync = () => {
    enamel.color.set(
      v.finish === "ivory"
        ? 0xe9d5b0
        : v.finish === "pine"
          ? 0x104236
          : v.finish === "oxblood"
            ? 0x651c21
            : 0x122943,
    );
  };
  sync();
  const ring = (
    parent: THREE.Object3D,
    r: number,
    y: number,
    t: number,
    mat: THREE.Material = gold,
  ) => {
    const torus = add(parent, new THREE.TorusGeometry(r, t, 8, 112), mat, 0, y);
    torus.rotation.x = -Math.PI / 2;
    return torus;
  };
  function teeth(
    parent: THREE.Group,
    count: number,
    r: number,
    height: number,
    width: number,
    depth: number,
    mat: THREE.Material,
  ) {
    const parts = Array.from({ length: count }, (_, i) =>
      new THREE.BoxGeometry(width, height, depth)
        .translate(0, 0, r)
        .rotateY((i * tau) / count),
    );
    const mesh = add(parent, mergeGeometries(parts), mat);
    parts.forEach((g) => g.dispose());
    return mesh;
  }
  const base = group(rig, 0, -1.44);
  s.pool(base, 10.4, 9.5, 0, -0.908, 0, "#21160c", 0.44).rotation.x =
    -Math.PI / 2;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      disc(base, 0.29, 0.23, bronze, x * 1.91, -0.755, z * 1.91);
      disc(base, 0.32, 0.084, gold, x * 1.91, -0.826, z * 1.91);
      disc(base, 0.29, 0.04, s.rubber, x * 1.91, -0.887, z * 1.91);
    }
  // Turned case with a grooved edge, gilt piping and recessed chapter ring.
  const profile = [
    [0, -0.667],
    [3.15, -0.667],
    [3.24, -0.622],
    [3.38, -0.535],
    [3.38, -0.456],
    [3.21, -0.335],
    [3.22, 0.015],
    [3.35, 0.105],
    [3.42, 0.205],
    [3.42, 0.365],
    [3.35, 0.412],
    [0, 0.412],
  ];
  add(
    base,
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      112,
    ),
    enamel,
  );
  disc(base, 3.4, 1.12, s.hidden, 0, -0.13, 0, "wind");
  ring(base, 3.358, -0.555, 0.046);
  ring(base, 3.223, -0.338, 0.019);
  ring(base, 3.226, 0.025, 0.021);
  disc(base, 3.434, 0.147, bronze, 0, 0.282);
  teeth(group(base, 0, 0.282), 224, 3.442, 0.134, 0.038, 0.044, gold);
  ring(base, 3.416, 0.378, 0.038, bright);
  ring(base, 3.39, 0.182, 0.043);
  disc(base, 3.297, 0.035, dark, 0, 0.422);
  ring(base, 3.292, 0.445, 0.031);
  ring(base, 2.623, 0.446, 0.024);
  const chapter = artwork(1024, 1024);
  const ctx = chapter.ctx;
  ctx.translate(512, 512);
  ctx.strokeStyle = ctx.fillStyle = "#f0ce8c";
  ctx.textAlign = "center";
  ctx.font = "bold 24px Georgia, serif";
  const months = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");
  for (let j = 0; j < 180; j++) {
    ctx.fillRect(
      j % 5 === 0 ? -2 : -1,
      -495,
      j % 5 === 0 ? 4 : 2,
      j % 5 === 0 ? 23 : 12,
    );
    if (j % 15 === 0) ctx.fillText(months[j / 15], 0, -428);
    ctx.rotate(tau / 180);
  }
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 163 + i * 42, 0, tau);
    ctx.lineWidth = i === 5 ? 2 : 1;
    ctx.stroke();
  }
  for (let j = 0; j < 24; j++) {
    ctx.beginPath();
    ctx.moveTo(0, 163);
    ctx.lineTo(0, 372);
    ctx.stroke();
    ctx.rotate(tau / 24);
  }
  plane(base, 6.58, 6.58, chapter.mat, 0, 0.448).rotation.x = -Math.PI / 2;
  const plaque = group(base, 0, -0.152, 3.223);
  box(plaque, 1.656, 0.343, 0.08, 0.04, gold);
  const mark = artwork(512, 96);
  mark.ctx.fillStyle = "#241607";
  mark.ctx.textAlign = "center";
  mark.ctx.font = "bold 47px Georgia, serif";
  mark.ctx.fillText("O R R E R Y", 256, 65);
  plane(plaque, 1.52, 0.282, mark.mat, 0, 0, 0.041);
  for (const side of [-1, 1])
    disc(plaque, 0.045, 0.034, bronze, side * 0.73, 0, 0.04).rotation.x =
      Math.PI / 2;
  // Meshed brass wheels with cut-outs. Both gears have the same tooth pitch.
  function wheel(
    x: number,
    z: number,
    count: number,
    material: THREE.Material,
  ) {
    const hub = group(base, x, 0.575, z),
      r = count * 0.022;
    const outer = new THREE.Shape();
    outer.absarc(0, 0, r - 0.043, 0, tau, false);
    for (let j = 0; j < 6; j++) {
      const hole = new THREE.Path();
      hole.absarc(
        r * 0.567 * Math.cos((tau * j) / 6),
        r * 0.567 * Math.sin((tau * j) / 6),
        r * 0.226,
        0,
        tau,
        true,
      );
      outer.holes.push(hole);
    }
    const rim = add(
      hub,
      new THREE.ExtrudeGeometry(outer, {
        depth: 0.087,
        bevelSize: 0.008,
        bevelThickness: 0.008,
        bevelSegments: 1,
        curveSegments: 16,
      }),
      material,
      0,
      -0.043,
    );
    rim.rotation.x = -Math.PI / 2;
    teeth(hub, count, r - 0.002, 0.08, 0.068, 0.112, material);
    disc(hub, r * 0.253, 0.16, bronze);
    disc(hub, 0.107, 0.19, bright);
    box(hub, 0.12, 0.009, 0.021, 0, s.ink, 0, 0.097);
    return hub;
  }
  const drive = wheel(0, 0, 52, gold);
  const satellites = Array.from({ length: 3 }, (_, j) => {
    const a = (j * tau) / 3 + 0.24,
      d = (52 + 28) * 0.022;
    return wheel(
      Math.sin(a) * d,
      Math.cos(a) * d,
      28,
      j === 1 ? bronze : bright,
    );
  });
  const crown = group(base, 3.32, -0.067, 0.45);
  crown.rotation.z = -Math.PI / 2;
  disc(crown, 0.14, 0.52, bronze, 0, 0.18);
  const rotor = group(crown, 0, 0.529);
  disc(rotor, 0.367, 0.428, gold);
  teeth(rotor, 42, 0.366, 0.372, 0.023, 0.029, bright);
  disc(rotor, 0.294, 0.024, dark, 0, 0.222);
  box(rotor, 0.391, 0.024, 0.042, 0.008, gold, 0, 0.24);
  disc(rotor, 0.588, 0.85, s.hidden, 0, 0, 0, "wind");
  disc(rig, 0.31, 0.439, bronze, 0, -0.642);
  ring(rig, 0.29, -0.548, 0.058);
  disc(rig, 0.129, 2.766, gold, 0, 0.756);
  disc(rig, 0.228, 0.398, enamel, 0, 1.018);
  ring(rig, 0.235, 0.84, 0.04);
  ring(rig, 0.237, 1.201, 0.051);
  const orb = new THREE.SphereGeometry(1, 48, 32);
  const hit = new THREE.SphereGeometry(1, 16, 12);
  const solar = artwork(256, 128);
  paintGlobe(solar.ctx, "sun", [0xef5310, 0xff9120, 0xffda63, 0xfff7b7]);
  const lamp = finish(0xffdd91, 0.16, 0.32);
  lamp.map = lamp.emissiveMap = solar.texture;
  lamp.emissive.set(0xffb75c);
  lamp.emissiveIntensity = 1.14;
  const sun = add(rig, orb, lamp, 0, 2.063, 0, "sun");
  sun.scale.setScalar(0.958);
  sun.castShadow = false;
  const glow = s.pool(rig, 3.85, 3.85, 0, 2.063, 0, "#ffbd49", 0.43);
  glow.userData.softShadow = false;
  const light = new THREE.PointLight(0xffb64e, 12, 7, 2);
  light.position.copy(sun.position);
  rig.add(light);
  const cast = group(s.scene);
  const showcase = group(s.scene);
  // A generous backplate also lets touch users start a wind between arms.
  const sky = plane(cast, 11.8, 5.85, s.hidden, 0, 0, -9, "sky");
  const bodies = worlds.map((world, i) => {
    const { name, radius, orbit } = world;
    const level = 0.688 - 0.19 * i;
    const rail = group(rig, 0, level, 0);
    disc(rail, 0.287 + 0.012 * i, 0.157, i % 2 ? bronze : gold);
    ring(rail, 0.282 + 0.012 * i, 0.053, 0.022, bright);
    const shaft = disc(rail, 0.054, orbit, gold, orbit * 0.5);
    shaft.rotation.z = Math.PI / 2;
    disc(rail, 0.108, 0.154, bright, orbit);
    const top = 1.4 - radius * 0.86;
    disc(rail, 0.033, top - level, gold, orbit, (top - level) * 0.5);
    disc(rail, 0.092, 0.106, bronze, orbit, top - level);
    const body = group(cast);
    const surface = artwork(320, 160);
    paintGlobe(surface.ctx, name, world.colors);
    const porcelain = finish(0xd3d1d0, 0.14, 0.368);
    porcelain.map = surface.texture;
    const globe = add(body, orb, porcelain);
    globe.scale.setScalar(radius);
    const touchTarget = add(body, hit, s.hidden, 0, 0, 0, name);
    if (name === "saturn") {
      const bands = artwork(512, 512);
      const c = bands.ctx;
      c.translate(256, 256);
      for (let k = 126; k < 248; k++) {
        if (k > 196 && k < 203) continue;
        c.strokeStyle = k < 149 ? "#c3945b" : k < 197 ? "#f3d79d" : "#9f7847";
        c.globalAlpha =
          0.55 + 0.34 * Math.sin(k * 0.39) + 0.1 * Math.sin(k * 1.37);
        c.lineWidth = 1.22;
        c.beginPath();
        c.arc(0, 0, k, 0, tau);
        c.stroke();
      }
      bands.mat.side = THREE.DoubleSide;
      plane(body, 2.39, 2.39, bands.mat).rotation.x = -Math.PI / 2;
      add(
        body,
        new THREE.RingGeometry(0.54, 1.16, 48),
        s.hidden,
        0,
        0,
        0,
        name,
      ).rotation.x = -Math.PI / 2;
    }
    const moon = name === "earth" ? group(body) : null;
    if (moon) {
      add(moon, orb, s.white, 0.569, 0, 0).scale.setScalar(0.091);
      disc(moon, 0.016, 0.6, gold, 0.29).rotation.z = Math.PI / 2;
    }
    return { rail, body, globe, moon, world, touchTarget };
  });
  const caption = artwork(1024, 128);
  caption.ctx.textAlign = "center";
  const tag = group(showcase, 0, -3.19, 1);
  box(tag, 4.44, 0.705, 0.085, 0.042, gold);
  box(tag, 4.37, 0.636, 0.085, 0.04, dark, 0, 0, 0.018);
  plane(tag, 4.22, 0.528, caption.mat, 0, 0, 0.064);
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.style.cssText =
    "position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden";
  s.renderer.domElement.parentElement!.appendChild(status);
  let clock = 0,
    dragStart = 0,
    spin = 0,
    tilt = 0,
    startTilt = 0,
    lifted = "",
    selected = "",
    returning = "",
    zoom = 0,
    inertia = 0,
    prevX = 0,
    prevTime = 0;
  const origin = rig.position.clone();
  const pedestal = new THREE.Vector3(0, 0.14, 0);
  const back = rig.quaternion.clone().invert();
  const isWorld = (name: string) => worlds.some((w) => w.name === name);
  function inspect(name: string) {
    if (!isWorld(name)) name = "";
    if (selected === name) return;
    returning = name ? "" : selected;
    selected = name;
    spin = tilt = inertia = 0;
    status.textContent = name
      ? name + ". Drag to rotate, tap to return."
      : "System view";
    if (!name) return;
    const c = caption.ctx;
    c.clearRect(0, 0, 1024, 128);
    c.fillStyle = "#f8d796";
    c.font = "bold 72px Georgia, serif";
    c.fillText(name.toUpperCase().split("").join("  "), 512, 89);
    caption.texture.needsUpdate = true;
  }
  function focus(name: string) {
    inspect(name);
    s.set({ focus: selected || "system" });
  }
  function toggle() {
    s.set({ running: !v.running });
    status.textContent = v.running ? "Clock running" : "Clock paused";
  }
  function reset() {
    clock = inertia = spin = tilt = 0;
    focus("system");
  }
  inspect(String(v.focus));
  zoom = selected ? 1 : 0;
  return {
    sync() {
      sync();
      if (!lifted) inspect(String(v.focus));
    },
    press() {
      prevX = inertia = 0;
      prevTime = performance.now();
      dragStart = selected ? spin : clock;
      startTilt = tilt;
    },
    drag(e) {
      const distance = e.dx + (selected ? 0 : e.dy * 0.28);
      const now = performance.now();
      inertia = THREE.MathUtils.clamp(
        ((distance - prevX) * 1000) / Math.max(16, now - prevTime),
        -13,
        13,
      );
      prevTime = now;
      prevX = distance;
      if (selected) {
        spin = dragStart + e.dx * 0.82;
        tilt = THREE.MathUtils.clamp(startTilt - e.dy * 0.56, -1.3, 1.3);
      } else clock = dragStart + distance * 0.89;
    },
    release(e, cancelled) {
      if (cancelled || performance.now() - prevTime > 90) inertia = 0;
      if (lifted) {
        lifted = "";
        inspect(String(v.focus));
        return;
      }
      if (cancelled || e.moved || e.age >= 0.41) return;
      if (selected) focus("system");
      else if (isWorld(e.part)) focus(e.part);
      else if (e.part === "sun") toggle();
      else if (e.part === "wind") s.set({ reverse: !v.reverse });
    },
    key(k) {
      if (k === "Home") reset();
      if (k === " ") toggle();
      if (k === "Enter") focus(selected ? "system" : "earth");
      if (k === "ArrowUp" || k === "ArrowDown") {
        const i = worlds.findIndex((w) => w.name === selected);
        const n =
          k === "ArrowUp" ? i + 1 : i === -1 ? worlds.length - 1 : i - 1;
        focus(worlds[n]?.name || "system");
      }
      if (k === "ArrowLeft" || k === "ArrowRight") {
        inertia = 0;
        const delta = k === "ArrowLeft" ? -0.37 : 0.37;
        if (selected) spin += delta;
        else clock += delta;
      }
    },
    draw(dt, press, reduced) {
      const hold = press && !press.moved && press.age >= 0.41;
      if (press && hold && !selected && isWorld(press.part)) {
        lifted = press.part;
        inspect(lifted);
        dragStart = startTilt = 0;
      }
      const speed = Number(v.speed) * (v.reverse ? -1 : 1);
      const running = !!v.running && !reduced && !press;
      if (!press) {
        if (reduced) inertia = 0;
        if (selected) spin += dt * (inertia + (running ? 0.28 * speed : 0));
        else clock += dt * (inertia + (running ? 0.217 * speed : 0));
        inertia *= Math.exp(-5.2 * dt);
        if (Math.abs(inertia) < 0.008) inertia = 0;
      } else if (
        hold &&
        !selected &&
        (press.part === "wind" || press.part === "sun")
      )
        clock += dt * speed * 2.3;
      const target = selected ? 1 : 0;
      zoom += (target - zoom) * (reduced ? 1 : 1 - Math.exp(-dt * 12));
      if (Math.abs(zoom - target) < 0.001) zoom = target;
      if (!zoom) returning = "";
      const progress = THREE.MathUtils.smoothstep(zoom, 0, 1);
      rig.visible = zoom !== 1;
      rig.scale.setScalar(1 - progress);
      rig.position.copy(origin).multiplyScalar(1 - progress);
      sun.rotation.y = clock * 0.37;
      glow.quaternion.copy(s.camera.quaternion).premultiply(back);
      drive.rotation.y = clock * 1.55;
      rotor.rotation.y = clock * 3;
      satellites.forEach(
        (g, i) => (g.rotation.y = (-drive.rotation.y * 52) / 28 + i * 0.56),
      );
      showcase.visible = progress > 0 && !!selected;
      showcase.scale.setScalar(progress);
      showcase.quaternion.copy(s.camera.quaternion);
      sky.quaternion.copy(s.camera.quaternion);
      sky.position.set(0, 0, -9).applyQuaternion(s.camera.quaternion);
      // Give small planets a wider target on narrow screens.
      const worldPerPixel =
        (2 * s.camera.right) /
        (s.camera.zoom * s.renderer.domElement.clientWidth);
      const hitRadius = THREE.MathUtils.clamp(17 * worldPerPixel, 0.485, 0.68);
      for (const { rail, body, globe, moon, world, touchTarget } of bodies) {
        const { orbit, name, phase, rate, radius } = world;
        const angle = phase + clock * rate;
        const active = name === (selected || returning);
        rail.rotation.y = angle;
        body.visible = active || zoom !== 1;
        body.position
          .set(orbit * Math.cos(angle), 1.4, -orbit * Math.sin(angle))
          .applyQuaternion(rig.quaternion)
          .add(origin);
        let scale = 1 - progress;
        if (active) {
          body.position.lerp(pedestal, progress);
          scale +=
            progress *
            (name === "saturn"
              ? 3.08
              : name === "earth"
                ? 4.12
                : 2.34 / radius);
        } else body.position.multiplyScalar(scale);
        body.scale.setScalar(scale);
        touchTarget.scale.setScalar(
          Math.max(radius, hitRadius / Math.max(1, scale)),
        );
        body.rotation.set(
          0.403 + (active ? tilt : 0),
          0,
          name === "saturn" ? 0.42 : -0.165,
        );
        globe.rotation.y = clock * 0.68 + (active ? spin : 0);
        if (moon) moon.rotation.y = clock * 1.68 + (active ? spin : 0) + 0.58;
      }
      return running || zoom !== target || inertia !== 0;
    },
    dispose() {
      status.remove();
    },
  };
});

export default function SolarOrrery({
  finish = "midnight",
  speed = 1,
  running = true,
  reverse = false,
  focus = "system",
  ...events
}: InstrumentProps & {
  finish?: "midnight" | "ivory" | "oxblood" | "pine";
  speed?: number;
  running?: boolean;
  reverse?: boolean;
  focus?: "system" | World;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupOrrery}
      settings={{ finish, speed, running, reverse, focus }}
      description="Solar orrery. Drag to wind time. Tap the sun or Space to pause. Tap the base to reverse. Tap a planet to inspect or hold to peek, then drag to spin. Tap again to return. Left and right wind, up and down select a planet, Enter toggles close-up, Home resets."
    />
  );
}
