"use client";
import * as THREE from "three";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeSound } from "../lib/arcade-sound";
import { arcadeGames } from "../lib/arcade-games";

const setupHandheld = objectStage(11.7, 6.75, (s) => {
  const {
    scene,
    group,
    plane,
    disc,
    box,
    artwork,
    values: v,
    ink,
    rubber,
    chrome,
    hidden,
  } = s;
  const body = group(scene, 0, -0.13);
  const shell = s.finish(0xf0ead7, 0.09, 0.33);
  const edge = s.finish(0xbfb6a6, 0.18, 0.31);
  const cherry = s.finish(0xe42414, 0.24, 0.22);
  const garnet = s.finish(0xa71629, 0.14, 0.23);
  const black = s.finish(0x17151b, 0.29, 0.17);
  const granite = s.finish(0x454550);
  const game = arcadeGames((notes) => {
    if (v.sound) audio.play(notes, 0.07, "square");
  });
  const audio = arcadeSound();
  const damp = THREE.MathUtils.damp;
  function rounded(
    parent: THREE.Group,
    w: number,
    h: number,
    depth: number,
    radius: number,
    bevel: number,
    material: THREE.Material,
    z: number,
    part = "",
  ) {
    const shape = new THREE.Shape();
    const x = w / 2 - bevel - radius,
      y = h / 2 - bevel - radius;
    shape.absarc(x, y, radius, 0, Math.PI / 2);
    shape.absarc(-x, y, radius, Math.PI / 2, Math.PI);
    shape.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5);
    shape.absarc(x, -y, radius, Math.PI * 1.5, Math.PI * 2);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
    });
    return s.add(parent, geo, material, 0, 0, z - depth / 2 + bevel, part);
  }
  function face(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    mat: THREE.Material,
    part = "",
  ) {
    const m = disc(parent, r, h, mat, x, y, z, part);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function label(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    text: string,
    color: string,
  ) {
    const { ctx, mat } = artwork(512, 96);
    ctx.font = "900 82px Arial";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, 256, 50, 504);
    plane(parent, w, h, mat, x, y, z);
    return mat;
  }
  // The seam separates the two injection-moulded halves.
  rounded(body, 10.65, 4.74, 0.54, 0.67, 0.185, edge, -0.305, "shell");
  rounded(body, 10.63, 4.72, 0.115, 0.82, 0.035, ink, 0, "shell");
  rounded(body, 10.7, 4.78, 0.55, 0.63, 0.17, shell, 0.315, "shell");
  const smallButtons: {
    node: THREE.Object3D;
    axis: "y" | "z";
    name: string;
    rest: number;
  }[] = [];
  for (const sign of [-1, 1]) {
    const shoulder = group(body);
    smallButtons.push({
      node: shoulder,
      axis: "y",
      name: sign < 0 ? "mute" : "light",
      rest: 0,
    });
    box(
      shoulder,
      1.61,
      0.31,
      0.57,
      0.14,
      granite,
      sign * 3.45,
      2.35,
      -0.16,
      sign < 0 ? "mute" : "light",
    );
    for (let i = 0; i < 7; i++)
      box(
        shoulder,
        0.048,
        0.025,
        0.32,
        0.01,
        ink,
        sign * 3.45 + i * 0.12 - 0.36,
        2.504,
        -0.16,
      );
    for (const y of [-1.89, 1.89]) {
      const x = sign * 4.63;
      face(body, x, y, 0.591, 0.089, 0.011, ink);
      face(body, x, y, 0.6, 0.075, 0.018, chrome);
      box(body, 0.085, 0.019, 0.01, 0, ink, x, y, 0.611).rotation.z =
        sign * 0.7;
    }
  }
  const bezel = group(body, 0, 0.055, 0.59);
  rounded(bezel, 5.35, 3.93, 0.127, 0.21, 0.054, edge, 0);
  rounded(bezel, 5.27, 3.85, 0.133, 0.2, 0.047, black, 0.038);
  const panel = group(bezel, 0, 0.095, 0.103);
  rounded(panel, 4.74, 2.94, 0.062, 0.08, 0.03, rubber, 0);
  const display = artwork(224, 136);
  const lcd = display.texture;
  lcd.magFilter = THREE.NearestFilter;
  lcd.minFilter = THREE.LinearFilter;
  lcd.generateMipmaps = false;
  display.mat.transparent = false;
  display.mat.depthWrite = true;
  plane(panel, 4.56, 2.77, display.mat, 0, 0, 0.035, "screen").castShadow =
    false;
  const reflection = artwork(512, 256);
  const glass = reflection.ctx.createLinearGradient(0, 0, 270, 244);
  glass.addColorStop(0, "#ffffff3a");
  glass.addColorStop(0.55, "#ffffff07");
  glass.addColorStop(0.551, "#ffffff00");
  reflection.ctx.fillStyle = glass;
  reflection.ctx.fillRect(0, 0, 512, 256);
  plane(panel, 4.56, 2.77, reflection.mat, 0, 0, 0.045);
  label(bezel, 0, -1.63, 0.113, 1.45, 0.19, "P O C K E T", "#fff8eb");
  for (let i = 0; i < 4; i++)
    box(
      bezel,
      0.093,
      0.15,
      0.012,
      0,
      s.finish([0xff3e35, 0xec9d29, 0x73caa9, 0x5851c8][i]),
      -1.18 + i * 0.11,
      -1.63,
      0.11,
    ).rotation.z = -0.25;
  const led = new THREE.MeshBasicMaterial({
    color: 0x93ff81,
    toneMapped: false,
  });
  face(bezel, 2.27, -1.63, 0.11, 0.05, 0.015, led);
  s.pool(bezel, 0.47, 0.47, 2.27, -1.63, 0.124, "#74ff6a", 0.5);
  // The inserted cartridge slides through a black rubber slot behind the bezel.
  box(body, 2.62, 0.12, 0.72, 0.06, ink, 0, 2.36, -0.08);
  const cartridge = group(body, 0, 2.4, -0.08);
  const cartMat = s.finish(0x263440, 0.09);
  box(cartridge, 2.43, 1.05, 0.435, 0.07, cartMat, 0, 0, 0, "cartridge");
  box(cartridge, 2.08, 0.36, 0.035, 0.016, ink, 0, 0.244, 0.22);
  const cartArtwork = artwork(512, 80);
  plane(cartridge, 1.95, 0.29, cartArtwork.mat, 0, 0.24, 0.24);
  box(cartridge, 2.5, 0.61, 0.78, 0, hidden, 0, 0.34, 0.03, "cartridge");
  for (const x of [-1.13, 1.13])
    for (let i = 0; i < 3; i++)
      box(
        cartridge,
        0.09,
        0.027,
        0.04,
        0.009,
        rubber,
        x,
        0.164 + i * 0.077,
        0.213,
      );

  // A single rocker pivots around the centre contact under the cross.
  const pad = group(body, -3.95, 0.1, 0.615);
  face(pad, 0, 0, 0, 1.014, 0.078, edge);
  const rocker = group(pad, 0, 0, 0.04);
  const arms = [
    [0, 1, "up"],
    [1, 0, "right"],
    [0, -1, "down"],
    [-1, 0, "left"],
  ] as const;
  const outline = new THREE.Shape();
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI * i * 0.5;
    for (const [x, y] of [
      [-0.247, 0.247],
      [-0.247, 0.785],
      [0.247, 0.785],
    ]) {
      const u = x * Math.cos(a) - y * Math.sin(a),
        t = x * Math.sin(a) + y * Math.cos(a);
      if (!i && y < 0.3) outline.moveTo(u, t);
      else outline.lineTo(u, t);
    }
  }
  outline.closePath();
  const padShape = new THREE.ExtrudeGeometry(outline, {
    depth: 0.165,
    bevelSize: 0.039,
    bevelThickness: 0.045,
    bevelSegments: 4,
  });
  s.add(rocker, padShape, ink);
  face(rocker, 0, 0, 0.21, 0.18, 0.012, rubber);
  for (const [x, y, name] of arms) {
    const arm = group(rocker, 0.57 * x, 0.57 * y, 0.21);
    arm.rotation.z = -Math.atan2(x, y);
    for (const sign of [-1, 1])
      box(
        arm,
        0.175,
        0.04,
        0.027,
        0.012,
        granite,
        sign * 0.064,
        0,
        0.006,
      ).rotation.z = -sign * 0.66;
    box(arm, 0.85, 0.98, 0.33, 0, hidden, 0, 0.06, -0.02, name);
  }
  const labels: THREE.MeshBasicMaterial[] = [];
  function key(x: number, y: number, name: string, finish: THREE.Material) {
    const base = group(body, x, y, 0.59);
    face(base, 0, 0, 0.02, 0.536, 0.06, edge);
    face(base, 0, 0, 0.05, 0.464, 0.05, rubber);
    const cap = group(base, 0, 0, 0.1);
    face(cap, 0, 0, 0, 0.418, 0.26, finish);
    const lip = s.add(
      cap,
      new THREE.TorusGeometry(0.371, 0.048, 10, 48),
      finish,
      0,
      0,
      0.128,
    );
    lip.receiveShadow = false;
    face(cap, 0, 0, 0.14, 0.373, 0.069, finish);
    label(cap, 0, 0, 0.178, 1.34, 0.265, name.toUpperCase(), "#ffebdc");
    face(cap, 0, 0, 0.03, 0.653, 0.5, hidden, name);
    return cap;
  }
  const aButton = key(4.51, 0.38, "a", cherry);
  const bButton = key(3.35, -0.21, "b", garnet);
  for (const [x, part, word] of [
    [-3.64, "select", "SELECT"],
    [3.64, "pause", "START"],
  ] as const) {
    box(body, 0.71, 0.288, 0.064, 0.029, edge, x, -1.47, 0.589);
    const node = box(body, 0.635, 0.21, 0.173, 0.084, granite, x, -1.47, 0.658);
    smallButtons.push({ node, axis: "z", name: part, rest: 0.658 });
    box(body, 1.33, 0.73, 0.33, 0, hidden, x, -1.55, 0.67, part);
    labels.push(label(body, x, -1.834, 0.597, 0.832, 0.126, word, "#ffffff"));
  }
  labels.push(
    label(body, -3.86, 1.76, 0.598, 1.18, 0.14, "S O U N D", "#ffffff"),
  );
  labels.push(
    label(body, 3.86, 1.76, 0.598, 1.18, 0.14, "L I G H T", "#ffffff"),
  );
  for (const [x, part] of [
    [-3.86, "mute"],
    [3.86, "light"],
  ] as const) {
    box(body, 1.95, 0.85, 0.62, 0, hidden, x, 1.76, 0.52, part);
    for (let i = 0; i < 6; i++) {
      box(
        body,
        0.048,
        0.227,
        0.025,
        0.012,
        rubber,
        x - 0.38 + i * 0.15,
        1.39,
        0.594,
      ).rotation.z = -0.355;
    }
  }
  s.pool(scene, 12.5, 2.45, -0.1, -2.49, -4, "#2c2330", 0.34);
  s.pool(scene, 9.2, 1.66, 0.31, -2.56, -4, "#201924", 0.28);
  const shells = {
    ivory: [0xf0ead7, 0xbfb6a6],
    mango: [0xff9d07, 0xca5701],
    lavender: [0xba98f1, 0x745caa],
    graphite: [0x37383e, 0x161620],
  };
  let installed: "stack" | "orbit" = v.game === "stack" ? "stack" : "orbit";
  let exchange = 0;
  function load() {
    installed = v.game === "stack" ? "stack" : "orbit";
    game.reset(installed);
    const stack = installed === "stack";
    cartMat.color.set(stack ? 0x023e59 : 0x242337);
    const g = cartArtwork.ctx;
    g.fillStyle = stack ? "#ffbd3c" : "#9d95ff";
    g.fillRect(0, 0, 512, 80);
    g.fillStyle = "#141422";
    g.font = "900 59px monospace";
    g.fillText(stack ? "02 / STACK" : "01 / ORBIT", 12, 61);
    for (let i = 0; i < 7; i++) g.fillRect(410 + i * 12, 13, i % 2 ? 8 : 4, 54);
    cartArtwork.texture.needsUpdate = true;
  }
  function sync() {
    const [main, trim] =
      shells[v.finish as keyof typeof shells] || shells.ivory;
    shell.color.set(main);
    edge.color.set(trim);
    labels.forEach((mat) =>
      mat.color.set(v.finish === "graphite" ? 0xfff9ee : 0x252432),
    );
    display.mat.color.setScalar(
      Math.max(0.1, Math.min(1, (Number(v.brightness) / 100) ** 1.45)),
    );
    led.color.set(v.sound ? 0x93ff81 : 0xf98147);
    if (!v.sound) audio.close();
    if (v.game !== installed && !exchange) exchange = 1;
  }
  load();
  sync();
  let pressed = "",
    pulse = 0;
  function useButton(name: string) {
    audio.start(!!v.sound);
    pressed = name;
    pulse = 0.112;
    if (name === "mute") {
      s.set({ sound: !v.sound });
      sync();
      audio.start(!!v.sound);
      if (v.sound) audio.play([659, 988]);
    } else if (name === "light") {
      const brightness = Number(v.brightness);
      s.set({ brightness: brightness >= 95 ? 40 : brightness < 70 ? 70 : 100 });
      sync();
      if (v.sound) audio.play([784]);
    } else if (name === "cartridge" || name === "select") {
      if (exchange) return;
      s.set({ game: installed === "orbit" ? "stack" : "orbit" });
      sync();
      if (v.sound) audio.play([220, 440, 880]);
    } else if (!exchange && name !== "shell") {
      if (name === "reset") game.reset(installed);
      else if (name === "b" || (name === "pause" && game.running)) game.pause();
      else if (
        installed === "stack" ||
        !game.running ||
        !["left", "right", "down"].includes(name)
      )
        game.action();
    }
  }
  let yaw = -0.24,
    pitch = 0.27,
    roll = -0.085;
  return {
    sync,
    key(name) {
      const map: Record<string, string> = {
        Enter: "pause",
        " ": "a",
        Home: "reset",
        ArrowUp: "up",
        ArrowDown: game.running ? "down" : "select",
        ArrowLeft: "left",
        ArrowRight: "right",
      };
      if (map[name] && !(map[name] === "select" && exchange))
        useButton(map[name]);
    },
    press(e) {
      useButton(e.part);
    },
    drag(e) {
      if (arms.some(([, , part]) => part === e.part)) {
        pressed =
          Math.abs(e.dx) > Math.abs(e.dy)
            ? e.dx > 0
              ? "right"
              : "left"
            : e.dy > 0
              ? "up"
              : "down";
      }
    },
    deactivate() {
      if (game.running) game.pause();
      pulse = 0;
    },
    dispose: audio.close,
    draw(dt, press, reduced) {
      const held = press || pulse > 0 ? pressed : "";
      const movingShell = press?.part === "shell" && !reduced;
      pulse = Math.max(0, pulse - dt);
      const tiltX = movingShell
        ? THREE.MathUtils.clamp(press.dx * 0.24, -0.72, 0.72)
        : 0;
      const tiltY = movingShell
        ? THREE.MathUtils.clamp(press.dy * 0.24, -0.64, 0.64)
        : 0;
      // Square the display when playing. Let it settle back into its idle pose.
      const factor = game.running && !reduced ? 0.12 : 1;
      const tx = -0.24 * factor + tiltX,
        ty = 0.27 * factor - tiltY,
        tr = -0.085 * factor;
      yaw = damp(yaw, tx, 12, dt);
      pitch = damp(pitch, ty, 12, dt);
      roll = damp(roll, tr, 12, dt);
      body.rotation.set(pitch, yaw, roll, "YXZ");
      const arm = arms.find(([, , name]) => held === name);
      rocker.rotation.set(-0.127 * (arm?.[1] ?? 0), 0.127 * (arm?.[0] ?? 0), 0);
      let settling = false;
      for (const { node, axis, name, rest } of smallButtons) {
        node.position[axis] = damp(
          node.position[axis],
          held === name ? rest - 0.09 : rest,
          38,
          dt,
        );
        settling ||= Math.abs(node.position[axis] - rest) > 0.001;
      }
      aButton.position.z = damp(
        aButton.position.z,
        held === "a" || held === "screen" ? -0.012 : 0.1,
        29,
        dt,
      );
      bButton.position.z = damp(
        bButton.position.z,
        held === "b" ? -0.012 : 0.1,
        29,
        dt,
      );
      if (exchange) {
        const prev = exchange;
        exchange = reduced ? 0 : Math.max(0, exchange - dt * 2.32);
        if (prev > 0.5 && exchange <= 0.5) load();
        if (!exchange && installed !== v.game) exchange = 1;
        cartridge.position.y = 2.4 + Math.sin(Math.PI * exchange) * 0.36;
      } else game.frame(dt * Number(v.speed), held);
      game.draw(display.ctx);
      lcd.needsUpdate = true;
      return (
        game.running ||
        settling ||
        pulse > 0 ||
        exchange > 0 ||
        Math.abs(tx - yaw) +
          Math.abs(ty - pitch) +
          Math.abs(roll - tr) +
          Math.abs(aButton.position.z - 0.1) +
          Math.abs(bButton.position.z - 0.1) >
          0.001
      );
    },
  };
});

export default function RetroHandheld({
  game = "orbit",
  finish = "ivory",
  brightness = 95,
  speed = 1,
  sound = true,
  ...events
}: InstrumentProps & {
  game?: "orbit" | "stack";
  finish?: "ivory" | "mango" | "lavender" | "graphite";
  brightness?: number;
  speed?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupHandheld}
      settings={{ game, finish, brightness, speed, sound }}
      description="Pocket. Tap the screen or Space to start. In Orbit, tap to boost or hold to rise through the gaps. In Stack, tap to align floors. B or Enter pauses, Start or Enter resumes, Home resets. Tap the top cartridge or Select, or press Down while idle, to swap games."
    />
  );
}
