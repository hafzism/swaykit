import * as THREE from "three";
import { objectStage } from "./object-stage";
import {
  exposeFilm,
  filmProgress,
  frameImage,
  shutterSound,
} from "./instant-film";

export type CameraIO = {
  source?: HTMLVideoElement | HTMLImageElement;
  mirror: boolean;
  view: () => void;
  stop: () => void;
  output: (frame?: HTMLCanvasElement) => void;
  busy: (printing: boolean) => void;
};

export function instantCameraModel(io: CameraIO) {
  return objectStage(10.25, 8.65, (s) => {
    const {
      scene,
      group,
      finish,
      box,
      add,
      disc,
      plane,
      artwork,
      ink,
      rubber,
      chrome,
      hidden,
      values: v,
    } = s;
    const body = group(scene);
    body.rotation.order = "YXZ";
    const chalk = finish(0xf3ede1, 0.09, 0.34),
      lower = finish(0x24252a, 0.12, 0.42),
      metal = finish(0x55565b, 0.83, 0.24),
      red = finish(0xe32c17, 0.2, 0.25),
      glass = finish(0x16212e, 0.56, 0.1);
    const basic = (color: number) =>
      s.keep(new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const signal = basic(0x9fff87),
      off = basic(0x37281d),
      ivory = basic(0xf9f4e9);
    const rig = group(body);
    function face(
      parent: THREE.Group,
      r: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      part = "",
    ) {
      const m = disc(parent, r, d, mat, x, y, z, part);
      m.rotation.x = Math.PI / 2;
      return m;
    }
    function ring(
      parent: THREE.Group,
      r: number,
      thickness: number,
      z: number,
      mat: THREE.Material,
    ) {
      return add(
        parent,
        new THREE.TorusGeometry(r, thickness, 10, 96),
        mat,
        0,
        0,
        z,
      );
    }
    function lettering(
      parent: THREE.Group,
      label: string,
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      color: string,
      font = "bold 85px Arial",
    ) {
      const mark = artwork(640, 120);
      const c = mark.ctx;
      c.fillStyle = color;
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(label, 320, 60, 628);
      return plane(parent, w, h, mark.mat, x, y, z);
    }
    // Stacked injection-moulded shells, film door, chamfered shoulder and strap mounts.
    box(rig, 7.68, 4.4, 3.33, 0.45, chalk, 0, 0.78, -0.38, "body");
    box(rig, 7.6, 4.26, 0.69, 0.31, lower, 0, 0.77, -2.1, "body");
    box(rig, 7.69, 1.7, 5.12, 0.26, lower, 0, -1.96, 0.1, "body");
    box(rig, 7.64, 0.48, 5.02, 0.19, rubber, 0, -2.66, 0.1, "body");
    box(rig, 7.54, 0.17, 4.92, 0.08, ink, 0, -2.85, 0.1);
    const ramp = group(rig, 0, -1.01, 1.77);
    ramp.rotation.x = -1.135;
    box(ramp, 7.66, 1.94, 0.55, 0.22, chalk, 0, 0, 0, "body");
    box(rig, 7.63, 0.51, 1.45, 0.21, chalk, 0, -1.19, 1.88, "body");
    const shades = [0x2695cf, 0x42ab6d, 0xf7c224, 0xff721d, 0xe43432];
    shades.forEach((col, i) => {
      const mat = finish(col, 0.04, 0.48);
      const x = (i - 2) * 0.235;
      // Follow the sloped shoulder around the rounded lip of the door.
      const profile = [
        [-0.21, 1.294],
        [-0.468, 1.294],
        [-0.924, 2.266],
        [-0.924, 2.395],
      ];
      for (let j = 1; j <= 10; j++) {
        const a = (j * Math.PI) / 20;
        profile.push([
          -1.145 + 0.221 * Math.cos(a),
          2.395 + 0.221 * Math.sin(a),
        ]);
      }
      profile.push([-1.24, 2.616]);
      const geo = new THREE.PlaneGeometry(0.235, 1, 1, profile.length - 1);
      const pos = geo.attributes.position;
      profile.forEach(([y, z], row) => {
        pos.setXYZ(2 * row, x - 0.1175, y, z);
        pos.setXYZ(2 * row + 1, x + 0.1175, y, z);
      });
      geo.computeVertexNormals();
      add(rig, geo, mat);
    });
    box(rig, 7.4, 1.0, 0.29, 0.13, ink, 0, -2.036, 2.578, "body");
    box(rig, 6.68, 0.395, 0.129, 0.062, rubber, 0, -1.957, 2.712);
    box(rig, 6.33, 0.065, 0.07, 0.031, metal, 0, -1.848, 2.766);
    box(rig, 6.32, 0.06, 0.07, 0.024, lower, 0, -2.09, 2.766);
    for (const side of [-1, 1]) {
      for (const z of [-1.6, 1.68])
        disc(rig, 0.365, 0.18, rubber, side * 3.07, -2.94, z);
      box(rig, 0.21, 0.65, 0.6, 0.1, ink, side * 3.813, 0.84, -1.45, "body");
      const lug = add(
        rig,
        new THREE.TorusGeometry(0.283, 0.054, 8, 32),
        chrome,
        side * 3.987,
        0.73,
        -1.45,
      );
      lug.rotation.y = 0.63 * side;
      for (let i = 0; i < 10; i++)
        box(
          rig,
          0.037,
          0.53,
          0.04,
          0.018,
          ink,
          side * 3.841,
          -2.1,
          -1.39 + i * 0.196,
        );
      face(rig, 0.082, 0.029, metal, side * 3.497, -2.07, 2.734);
      box(
        rig,
        0.106,
        0.019,
        0.012,
        0,
        rubber,
        side * 3.497,
        -2.07,
        2.752,
      ).rotation.z = side * 0.72;
    }
    // Raised flash with a fluted diffuser, meter and linking status light.
    const flash = group(rig, -2.49, 1.99, 1.31);
    box(flash, 2.065, 1.255, 0.32, 0.145, lower, 0, 0, 0, "flash");
    box(flash, 1.94, 1.125, 0.204, 0.09, metal, 0, 0, 0.094);
    box(flash, 1.8, 0.994, 0.12, 0.058, chrome, 0, 0, 0.16);
    const diffuser = artwork(512, 256),
      dg = diffuser.ctx;
    const lensTint = dg.createLinearGradient(0, 0, 0, 256);
    for (const [t, c] of [
      [0, "#b6c1c1"],
      [0.16, "#fafffa"],
      [0.36, "#bcc1bb"],
      [0.47, "#8e918c"],
      [0.54, "#fcfcf4"],
      [0.61, "#d2d6cb"],
      [0.92, "#ffffff"],
      [1, "#acaca5"],
    ] as const)
      lensTint.addColorStop(t, c);
    dg.fillStyle = lensTint;
    dg.fillRect(0, 0, 512, 256);
    for (let x = 1; x < 512; x += 14) {
      dg.fillStyle = "#0002";
      dg.fillRect(x, 0, 4, 256);
      dg.fillStyle = "#fff9";
      dg.fillRect(x + 5, 0, 2, 256);
    }
    for (let y = 0; y < 256; y += 10) {
      dg.fillStyle = "#292c3029";
      dg.fillRect(0, y, 512, 2);
    }
    plane(flash, 1.729, 0.91, diffuser.mat, 0, 0, 0.223, "flash");
    const lamp = face(rig, 0.075, 0.07, signal, -3.32, 1.111, 1.32);
    lettering(
      rig,
      "FLASH",
      0.94,
      0.18,
      -2.633,
      1.105,
      1.31,
      "#535354",
      "bold 105px monospace",
    );
    const flare = s.pool(flash, 6.4, 5.3, 0, 0, 0.53, "#ffffff", 0);
    flare.material.blending = THREE.AdditiveBlending;
    const burst = new THREE.PointLight(0xfff8e8, 0, 12, 1.4);
    burst.position.set(0, 0.18, 1.4);
    flash.add(burst);
    // Shutter cap travels inside its fixed black collar.
    const button = group(rig, -2.52, 0.13, 1.29);
    face(button, 0.72, 0.12, ink, 0, 0, 0.044);
    face(button, 0.63, 0.185, rubber, 0, 0, 0.107);
    ring(button, 0.608, 0.026, 0.206, metal);
    const plunger = group(button);
    face(plunger, 0.547, 0.195, red, 0, 0, 0.23);
    const top = add(
      plunger,
      new THREE.SphereGeometry(0.548, 64, 32),
      red,
      0,
      0,
      0.325,
    );
    top.scale.z = 0.145;
    face(button, 0.805, 0.4, hidden, 0, 0, 0.257, "shutter");
    // Glass viewfinder and inlaid nameplate.
    const finder = group(rig, 2.581, 1.934, 1.302);
    box(finder, 1.6, 1.46, 0.36, 0.166, ink, 0, 0, 0, "finder");
    box(finder, 1.35, 1.197, 0.16, 0.076, metal, 0, 0, 0.128);
    box(finder, 1.22, 1.11, 0.14, 0.058, rubber, 0, 0, 0.173);
    const screen = artwork(320, 320);
    screen.ctx.fillStyle = "#1c2a35";
    screen.ctx.fillRect(0, 0, 320, 320);
    plane(finder, 0.98, 0.98, screen.mat, 0, 0, 0.247, "finder");
    for (const sign of [-1, 1]) {
      face(rig, 0.229, 0.068, ink, 2.54 + 0.36 * sign, 0.78, 1.337);
      face(rig, 0.162, 0.038, glass, 2.54 + 0.36 * sign, 0.78, 1.376);
      face(rig, 0.046, 0.012, chrome, 2.51 + 0.36 * sign, 0.813, 1.398);
    }
    box(rig, 1.965, 0.782, 0.071, 0.035, ink, 2.523, 0.013, 1.312);
    lettering(
      rig,
      "swaykit",
      1.817,
      0.5,
      2.52,
      0.122,
      1.351,
      "#fff",
      "bold 116px Arial",
    );
    lettering(
      rig,
      "I N S T A N T   0 1",
      1.65,
      0.186,
      2.52,
      -0.181,
      1.351,
      "#fdf7ea",
      "bold 56px monospace",
    );
    box(rig, 2.3, 0.038, 0.47, 0.015, ink, 1.688, 2.983, -0.395);
    const counter = artwork(640, 130);
    plane(rig, 2.18, 0.43, counter.mat, 1.69, 3.007, -0.395).rotation.x =
      -Math.PI / 2;
    for (let i = 0; i < 7; i++)
      disc(rig, 0.049, 0.024, metal, -2.85 + i * 0.155, 2.982, -0.33);
    // Telescoping barrel. The knurled ring turns while the optical stack extends.
    const socket = group(rig, 0, 0.93, 1.257);
    face(socket, 1.551, 0.22, ink, 0, 0, 0.089);
    face(socket, 1.481, 0.24, metal, 0, 0, 0.181);
    face(socket, 1.457, 0.23, rubber, 0, 0, 0.272);
    const lens = group(socket);
    face(lens, 1.321, 0.83, lower, 0, 0, -0.449);
    face(lens, 1.416, 0.427, ink, 0, 0, 0.087);
    const grip = group(lens);
    for (let i = 0; i < 84; i++) {
      const theta = (i * Math.PI) / 42;
      box(
        grip,
        0.046,
        0.063,
        0.327,
        0,
        lower,
        1.421 * Math.cos(theta),
        1.421 * Math.sin(theta),
        0.086,
      ).rotation.z = theta;
    }
    ring(lens, 1.351, 0.026, 0.296, chrome);
    face(lens, 1.3, 0.13, rubber, 0, 0, 0.29);
    const type = artwork(768, 768),
      g = type.ctx;
    g.translate(384, 384);
    g.fillStyle = "#f1f0e8";
    g.font = "bold 34px monospace";
    g.textAlign = "center";
    for (const [text, start] of [
      ["S W A Y K I T   •   O P T I C S", 0],
      ["1 : 2 . 8    3 5 – 1 0 5 m m", Math.PI],
    ] as const) {
      for (let i = 0; i < text.length; i++) {
        g.save();
        g.rotate(start + (i - (text.length - 1) / 2) * 0.072);
        g.fillText(text[i], 0, -309);
        g.restore();
      }
    }
    for (const a of [-1, 1]) {
      g.beginPath();
      g.arc(a * 321, 0, 8, 0, 2 * Math.PI);
      g.fill();
    }
    plane(lens, 2.63, 2.63, type.mat, 0, 0, 0.361);
    ring(lens, 0.954, 0.034, 0.372, metal);
    face(lens, 0.921, 0.044, glass, 0, 0, 0.357);
    for (let i = 0; i < 6; i++)
      ring(lens, 0.896 - 0.019 * i, 0.011, 0.389, ink);
    // Curved coating reflections and a seven-blade iris behind the front element.
    const optic = artwork(512, 512);
    const o = optic.ctx;
    o.translate(256, 256);
    const gradient = o.createRadialGradient(14, -38, 18, 0, 0, 254);
    for (const [r, colour] of [
      [0, "#06060b"],
      [0.44, "#070711"],
      [0.59, "#212039"],
      [0.7, "#161925"],
      [0.88, "#142f36"],
      [1, "#030308"],
    ] as const)
      gradient.addColorStop(r, colour);
    o.fillStyle = gradient;
    o.beginPath();
    o.arc(0, 0, 254, 0, Math.PI * 2);
    o.fill();
    for (let j = 0; j < 13; j++) {
      o.strokeStyle = j % 2 ? "#baeefe20" : "#101d32";
      o.lineWidth = 1.7;
      o.beginPath();
      o.arc(0, 0, 251 - j * 4, 0, Math.PI * 2);
      o.stroke();
    }
    plane(lens, 1.61, 1.61, optic.mat, 0, 0, 0.401);
    const iris = group(lens, 0, 0, 0.405);
    add(iris, new THREE.CircleGeometry(0.433, 7), basic(0x010205));
    const gleam = artwork(512, 512),
      c = gleam.ctx;
    c.translate(256, 256);
    for (const [r, x, y, col] of [
      [208, -111, -185, "#b1dff6bb"],
      [112, 135, 152, "#6c4bc188"],
      [64, -104, 29, "#2aada899"],
      [21, -59, -66, "#fff9"],
    ] as const) {
      const light = c.createRadialGradient(x, y, 1, x, y, r);
      light.addColorStop(0, col);
      light.addColorStop(1, "#ffffff00");
      c.fillStyle = light;
      c.beginPath();
      c.arc(0, 0, 241, 0, Math.PI * 2);
      c.fill();
    }
    c.lineWidth = 13;
    c.strokeStyle = "#ffffffa9";
    c.beginPath();
    c.arc(0, 0, 184, 3.74, 4.51);
    c.stroke();
    const highlight = plane(lens, 1.57, 1.57, gleam.mat, 0, 0, 0.415);
    highlight.renderOrder = 2;
    face(lens, 1.456, 0.61, hidden, 0, 0, 0.11, "lens");
    const mark = box(grip, 0.071, 0.138, 0.019, 0.005, ivory, 0, 1.3, 0.367);
    mark.rotation.z = 0.02;
    const floor = group(scene, 0, -3.23, -4);
    s.pool(floor, 11.94, 2.35, 0, 0, 0, "#191619", 0.34);
    s.pool(floor, 8.83, 1.1, 0, 0, 0.1, "#111112", 0.47);
    const paper = group(scene);
    const print = artwork(1000, 1200);
    const base = basic(0xfaf9f3);
    box(paper, 1, 1, 0.027, 0.012, base, 0, 0, 0, "print");
    const image = plane(paper, 1, 1, print.mat, 0, 0, 0.017, "print");
    const backing = s.pool(
      paper,
      1.29,
      1.28,
      0.014,
      -0.043,
      -0.11,
      "#07080b",
      0.46,
    );
    backing.renderOrder = -1;
    const emulsion = basic(0x28332e);
    emulsion.transparent = true;
    emulsion.depthWrite = false;
    const coating = plane(paper, 0.9, 0.75, emulsion, 0, 0.08333, 0.022);
    coating.renderOrder = 3;
    image.renderOrder = 2;
    paper.visible = false;
    const sounds = shutterSound();
    let started = 0,
      elapsed = -1,
      shots = 0,
      hasPrint = false,
      enlarged = false,
      held = 0;
    let zoom = Number(v.zoom),
      yaw = -0.32,
      pitch = 0.218,
      rock = 0,
      startZoom = zoom,
      originX = 0,
      originY = 0;
    let targetYaw = yaw,
      targetPitch = pitch,
      shift = 0,
      tilt = 0;
    let dx = 0,
      dy = 0,
      fromX = 0,
      fromY = 0;
    let oldSource: CameraIO["source"],
      lastZoom = -1,
      lastFrame = -1;
    const clamp = THREE.MathUtils.clamp;
    function sync() {
      chalk.color.set(
        v.finish === "graphite"
          ? 0x333339
          : v.finish === "mint"
            ? 0xaad2c2
            : v.finish === "coral"
              ? 0xec7052
              : 0xf2eee4,
      );
      lamp.material = v.flash ? signal : off;
      const g = counter.ctx;
      g.fillStyle = "#101116";
      g.fillRect(0, 0, 640, 130);
      g.fillStyle = "#ff8551";
      g.textAlign = "center";
      g.font = "bold 91px monospace";
      g.fillText("FILM   " + String(shots).padStart(2, "0"), 320, 93);
      counter.texture.needsUpdate = true;
    }
    function clear() {
      hasPrint = enlarged = false;
      elapsed = -1;
      paper.visible = false;
      dx = dy = 0;
      print.ctx.clearRect(0, 0, 1000, 1200);
      print.texture.needsUpdate = true;
      io.output();
      io.busy(false);
    }
    function take() {
      if (!io.source || elapsed >= 0) return;
      const frame = exposeFilm(io.source, io.mirror, v);
      if (!frame) return;
      if (v.sound) sounds.shoot();
      elapsed = 0;
      started = performance.now();
      shots++;
      hasPrint = false;
      enlarged = false;
      dx = dy = 0;
      io.busy(true);
      io.output(frame);
      print.ctx.drawImage(frame, 0, 0);
      print.texture.needsUpdate = true;
      sync();
    }
    function setZoom(z: number) {
      s.set({ zoom: clamp(Math.round(z * 10) / 10, 1, 3) });
    }
    function toggleFlash() {
      s.set({ flash: !v.flash });
      sync();
    }
    function frame() {
      const source = io.source;
      if (!source) {
        if (oldSource) {
          screen.ctx.fillStyle = "#101620";
          screen.ctx.fillRect(0, 0, 320, 320);
          screen.texture.needsUpdate = true;
          oldSource = undefined;
        }
        return false;
      }
      const live = source instanceof HTMLVideoElement;
      const changed =
        oldSource !== source ||
        v.zoom !== lastZoom ||
        (live && source.currentTime !== lastFrame);
      if (
        changed &&
        frameImage(screen.ctx, source, Number(v.zoom), io.mirror, 320)
      ) {
        oldSource = source;
        lastZoom = Number(v.zoom);
        lastFrame = live ? source.currentTime : 0;
        screen.texture.needsUpdate = true;
      }
      return live;
    }
    sync();
    return {
      sync,
      press(e) {
        originX = targetYaw;
        originY = targetPitch;
        startZoom = Number(v.zoom);
        fromX = dx;
        fromY = dy;
        if (e.part === "shutter") held = 1;
      },
      drag(e) {
        if (e.part === "lens") setZoom(startZoom + (e.dx + e.dy) * 0.65);
        if (e.part === "body") {
          targetYaw = clamp(originX + e.dx * 0.27, -0.84, 0.84);
          targetPitch = clamp(originY - e.dy * 0.19, -0.27, 0.52);
        }
        if (e.part === "print" && hasPrint) {
          dx = clamp(fromX + e.dx, -4.95, 0.42);
          dy = clamp(fromY + e.dy, -0.78, 2.15);
        }
      },
      release(e, cancelled) {
        held = 0;
        if (cancelled) return;
        if (e.part === "shutter") take();
        if (e.moved) return;
        if (e.part === "flash") toggleFlash();
        if (e.part === "finder") io.view();
        if (e.part === "lens")
          setZoom(startZoom >= 3 ? 1 : Math.floor(startZoom) + 1);
        if (e.part === "print" && hasPrint) {
          enlarged = !enlarged;
          dx = dy = 0;
        }
        if (e.part === "body") {
          targetYaw = -0.32;
          targetPitch = 0.218;
        }
      },
      key(name) {
        if (name === "source") lastZoom = -1;
        if (["shoot", "Enter", " "].includes(name)) take();
        if (name === "clear") clear();
        if (name === "flash") toggleFlash();
        if (name === "enlarge" && hasPrint) {
          enlarged = !enlarged;
          dx = dy = 0;
        }
        if (name === "Home") {
          targetYaw = -0.32;
          targetPitch = 0.218;
          setZoom(1);
        }
        if (name === "ArrowUp" || name === "ArrowRight")
          setZoom(Number(v.zoom) + 0.1);
        if (name === "ArrowDown" || name === "ArrowLeft")
          setZoom(Number(v.zoom) - 0.1);
      },
      draw(dt, press, reduced) {
        const live = frame();
        const running = elapsed >= 0;
        // Match the motor and exposure to wall time, including on slower GPUs.
        if (running)
          elapsed = reduced ? 3 : (performance.now() - started) / 1000;
        const p = filmProgress(hasPrint ? 3 : Math.max(0, elapsed));
        const approach = (n: number, t: number, k = 16) =>
          reduced ? t : THREE.MathUtils.damp(n, t, k, dt);
        zoom = approach(zoom, Number(v.zoom));
        yaw = approach(yaw, targetYaw);
        pitch = approach(pitch, targetPitch);
        tilt = approach(tilt, enlarged ? 1 : 0, 12);
        shift = approach(shift, running || hasPrint ? 1 : 0, 6);
        rock = approach(rock, held || (running ? 1 - p.shutter : 0), 36);
        plunger.position.z = -0.147 * rock;
        const flashPower =
          running && v.flash && !reduced
            ? Math.exp(-Math.max(0, elapsed - 0.049) * 24)
            : 0;
        burst.intensity = flashPower * 64;
        flare.material.opacity = flashPower;
        diffuser.mat.color.setScalar(v.flash ? 1 : 0.48);
        iris.scale.setScalar(1 - 0.97 * rock);
        iris.rotation.z = 0.82 * rock;
        body.rotation.set(pitch + 0.028 * rock, yaw, -0.031 - 0.016 * rock);
        body.scale.setScalar(1 - 0.32 * shift);
        body.position.set(0.14 - 1.97 * shift, 0.19 + 0.93 * shift, 0);
        floor.position.set(
          body.position.x,
          body.position.y - 3.37 * body.scale.x,
          -4,
        );
        floor.scale.setScalar(body.scale.x);
        lens.position.z = 0.383 + 0.304 * (zoom - 1);
        grip.rotation.z = 0.63 - (zoom - 1) * 1.56;
        highlight.position.x = -(yaw + 0.32) * 0.072;
        highlight.position.y = (pitch - 0.218) * 0.081;
        if (running || hasPrint) {
          const w = 5.24,
            h = w * 1.2;
          paper.visible = p.feed > 0;
          const ease = p.lift;
          // Slide a growing section of film out of the real slot. Once free,
          // swing it toward the viewer and let it settle beside the camera.
          const angle = -1.19 + Math.min(0.24, p.feed * 0.25) - pitch + 0.218;
          const start = body.localToWorld(new THREE.Vector3(0, -1.977, 2.793));
          const length = Math.max(0.001, p.feed) * h * body.scale.x;
          paper.quaternion.copy(body.quaternion);
          paper.rotateX(angle);
          const dir = new THREE.Vector3(0, -1, 0).applyQuaternion(
            paper.quaternion,
          );
          paper.position.copy(start).addScaledVector(dir, length / 2);
          const end = new THREE.Vector3(
            (2.259 + dx) * (1 - tilt),
            (-0.694 + dy) * (1 - tilt),
            8,
          );
          paper.position.lerp(end, ease);
          paper.position.z += 1.1 * Math.sin(ease * Math.PI);
          const swing = 0.141 * Math.sin(ease * Math.PI);
          paper.quaternion.slerp(
            new THREE.Quaternion().setFromEuler(
              new THREE.Euler(-swing, swing, -0.117 * (1 - tilt) - swing),
            ),
            ease,
          );
          const size = 4.19 + 1.96 * tilt;
          paper.scale.set(
            THREE.MathUtils.lerp(w * body.scale.x, size, ease),
            THREE.MathUtils.lerp(length, size * 1.2, ease),
            1,
          );
          backing.visible = ease > 0.31;
          backing.material.opacity = 0.46 * ease;
          coating.visible = p.feed > 0.21 && p.reveal < 1;
          // Only the already-ejected part of the emulsion sits below the slot.
          const visible = Math.min(0.75, Math.max(0, p.feed - 5 / 24));
          coating.scale.y = visible / (0.75 * Math.max(0.001, p.feed));
          coating.position.y =
            (5 / 24 + visible / 2) / Math.max(0.001, p.feed) - 0.5;
          emulsion.opacity = 1 - p.reveal;
          image.material.opacity = p.feed < 1 ? 0 : 1;
          if (running && p.done) {
            hasPrint = true;
            elapsed = -1;
            io.busy(false);
          }
        }
        return (
          live ||
          running ||
          !!press ||
          Math.abs(shift - Number(hasPrint)) > 0.001 ||
          Math.abs(rock - held) > 0.001 ||
          Math.abs(tilt - Number(enlarged)) > 0.001 ||
          Math.abs(zoom - Number(v.zoom)) > 0.001 ||
          Math.abs(yaw - targetYaw) + Math.abs(pitch - targetPitch) > 0.001
        );
      },
      deactivate() {
        io.stop();
      },
      dispose() {
        sounds.dispose();
      },
    };
  });
}
