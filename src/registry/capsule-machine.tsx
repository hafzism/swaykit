"use client";
import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeSound } from "../lib/arcade-sound";
import { capsuleDrum } from "../lib/capsule-physics";

const shells = {
  poppy: 0xc91312,
  lagoon: 0x078b89,
  plum: 0x72377f,
  graphite: 0x282733,
};
const varieties = [
  "Lemon",
  "Cherry",
  "Soda",
  "Melon",
  "Grape",
  "Peach",
  "Tangerine",
];

function makeCapsules(onPrize: (name: string) => void) {
  return objectStage(6.6, 8.95, (s) => {
    const {
      scene,
      group,
      add,
      disc,
      box,
      plane,
      artwork,
      chrome,
      hidden,
      rubber,
      values: v,
    } = s;
    const { clamp, damp, smoothstep, lerp } = THREE.MathUtils;
    const audio = arcadeSound(),
      drum = capsuleDrum();
    const shell = s.finish(shells.poppy, 0.22, 0.19),
      cream = s.finish(0xffedcc, 0.15, 0.27),
      gold = s.finish(0xffbc50, 0.86, 0.18);
    const dark = s.finish(0x272131, 0.32, 0.34),
      steel = s.finish(0x76777c, 0.84, 0.22);
    const colors = [
      0xffcb03, 0xe4213c, 0x1d91ef, 0x19c68d, 0xa369ed, 0xff608d, 0xf97604,
    ].map((c) => s.finish(c, 0.12, 0.18));
    const pi = Math.PI;
    const cabinet = group(scene, 0, 0.1);
    cabinet.rotation.set(0.166, -0.29, 0, "YXZ");
    s.pool(scene, 7.15, 2.19, 0, -3.73, -4, "#41211d", 0.35);
    s.pool(scene, 5.43, 1.34, 0, -3.77, -4, "#29141c", 0.54);
    function facing(
      parent: THREE.Group,
      x: number,
      y: number,
      z: number,
      r: number,
      d: number,
      mat: THREE.Material,
    ) {
      const obj = disc(parent, r, d, mat, x, y, z);
      obj.rotation.x = pi / 2;
      return obj;
    }
    function lathe(profile: number[][], mat: THREE.Material) {
      return add(
        cabinet,
        new THREE.LatheGeometry(
          profile.map(([x, y]) => new THREE.Vector2(x, y)),
          80,
        ),
        mat,
      );
    }
    function torus(r: number, t: number) {
      return new THREE.TorusGeometry(r, t, 8, 64);
    }
    // Pressed enamel body, rolled edges, a chrome kick plate and recessed feet.
    for (const x of [-1.55, 1.55])
      for (const z of [-1.1, 1.1])
        disc(cabinet, 0.28, 0.22, rubber, x, -3.79, z);
    box(cabinet, 4.33, 0.34, 3.54, 0.16, shell, 0, -3.57);
    box(cabinet, 4.32, 0.086, 3.51, 0.042, chrome, 0, -3.445);
    box(cabinet, 4.22, 3.11, 3.44, 0.37, shell, 0, -1.94, 0, "case");
    box(cabinet, 4.26, 0.6, 3.58, 0.27, shell, 0, -0.51);
    box(cabinet, 4.192, 0.088, 3.47, 0.041, gold, 0, -0.747);
    box(cabinet, 3.87, 2.445, 0.33, 0.155, chrome, 0, -2.088, 1.61);
    box(cabinet, 3.806, 2.37, 0.29, 0.14, cream, 0, -2.088, 1.659);
    for (const x of [-1.656, 1.656])
      for (const y of [-1.128, -3.076]) {
        facing(cabinet, x, y, 1.812, 0.069, 0.032, chrome);
        box(cabinet, 0.088, 0.011, 0.01, 0, steel, x, y, 1.829).rotation.z =
          x + y;
      }
    for (const side of [-1, 1]) {
      const panel = group(cabinet, side * 2.112, -2.13);
      panel.rotation.y = (side * pi) / 2;
      for (let i = -3; i <= 3; i++)
        box(panel, 1.215, 0.057, 0.046, 0.022, dark, 0, i * 0.15, 0);
      for (const y of [-0.763, 0.763])
        facing(panel, 0, y, 0, 0.047, 0.047, chrome);
    }
    // The painted marquee sits just proud of the hopper collar.
    const sign = artwork(768, 150);
    box(cabinet, 2.21, 0.487, 0.21, 0.102, shell, 0, -0.49, 1.855);
    plane(cabinet, 2.08, 0.45, sign.mat, 0, -0.487, 1.968);
    for (const x of [-1.37, 1.37])
      facing(cabinet, x, -0.5, 1.79, 0.048, 0.035, gold);
    lathe(
      [
        [0, -0.46],
        [1.77, -0.46],
        [1.944, -0.33],
        [1.95, -0.2],
        [1.92, -0.14],
        [1.875, -0.115],
        [0, -0.115],
      ],
      shell,
    );
    disc(cabinet, 1.939, 0.055, gold, 0, -0.172);
    disc(cabinet, 1.867, 0.055, steel, 0, -0.119);

    // Independent bicolour shells, batched by hemisphere for mobile GPUs.
    const hopper = group(cabinet, 0, 1.38);
    const half = new THREE.SphereGeometry(0.498, 22, 10, 0, 2 * pi, 0, pi / 2);
    const under = half.clone().rotateZ(pi);
    const rim = new THREE.TorusGeometry(0.491, 0.015, 5, 26).rotateX(pi / 2);
    function instances(geo: THREE.BufferGeometry, mat: THREE.Material) {
      const mesh = new THREE.InstancedMesh(geo, mat, drum.balls.length);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      hopper.add(mesh);
      return mesh;
    }
    const tops = instances(half, s.white),
      bottoms = instances(under, cream),
      seams = instances(rim, steel);
    seams.castShadow = seams.receiveShadow = false;
    const unit = new THREE.Vector3(1, 1, 1),
      matrix = new THREE.Matrix4();
    function updateDrum() {
      drum.balls.forEach((ball, i) => {
        matrix.compose(ball.position, ball.rotation, unit);
        tops.setColorAt(i, colors[ball.color].color);
        for (const m of [tops, bottoms, seams]) m.setMatrixAt(i, matrix);
      });
      tops.instanceColor!.needsUpdate = true;
      for (const m of [tops, bottoms, seams])
        m.instanceMatrix.needsUpdate = true;
    }
    updateDrum();
    // Reflections follow the curved glass without a transmission render pass.
    const glass = s.keep(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `
        varying vec3 n;
        void main(){
          n=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec3 n;
        float softbox(vec2 uv,vec2 size){
          vec2 d=abs(uv)-size;
          return 1.-smoothstep(-.02,.02,length(max(d,0.))+min(max(d.x,d.y),0.)-.038);
        }
        void main(){
          vec3 v=normalize(n);
          vec2 uv=vec2(atan(v.x,v.z),asin(v.y));
          float edge=pow(1.-v.z,3.);
          float panel=softbox(uv-vec2(-.71,.34),vec2(.124,.26))*.41+
            softbox(uv-vec2(-.44,.34),vec2(.02,.26))*.23+
            softbox(uv-vec2(.96,.21),vec2(.039,.47))*.5+
            softbox(uv-vec2(-1.14,-.09),vec2(.015,.38))*.21;
          vec3 col=mix(vec3(.74,.86,.94),vec3(.16,.23,.28),smoothstep(.47,1.,edge));
          gl_FragColor=vec4(mix(col,vec3(1.),min(1.,panel*3.)),.028+edge*.82+panel);
        }`,
      }),
    );
    const globe = add(
      hopper,
      new THREE.SphereGeometry(2.52, 80, 48, 0, pi * 2, 0.62, 1.733),
      glass,
      0,
      0,
      0,
      "globe",
    );
    globe.renderOrder = 2;
    lathe(
      [
        [0, 3.345],
        [1.49, 3.345],
        [1.576, 3.414],
        [1.56, 3.492],
        [1.51, 3.542],
        [1.24, 3.681],
        [0.85, 3.79],
        [0.39, 3.85],
        [0, 3.85],
      ],
      shell,
    );
    disc(cabinet, 1.575, 0.058, gold, 0, 3.398);
    disc(cabinet, 0.358, 0.092, chrome, 0, 3.862);
    disc(cabinet, 0.266, 0.067, steel, 0, 3.924);
    box(cabinet, 0.271, 0.059, 0.056, 0.019, dark, 0, 3.946);
    // Coin slot and an enamel direction arrow around the ratcheting crank.
    const dial = group(cabinet, -0.823, -2.115, 1.814);
    facing(dial, 0, 0, 0, 0.924, 0.094, shell);
    facing(dial, 0, 0, 0.051, 0.857, 0.108, chrome);
    facing(dial, 0, 0, 0.102, 0.75, 0.086, steel);
    facing(dial, 0, 0, 0.142, 0.65, 0.067, chrome);
    facing(dial, 0, 0, 0.181, 0.558, 0.046, dark);
    const arrow = artwork(512, 512);
    const a = arrow.ctx;
    a.strokeStyle = a.fillStyle = "#ffefc9";
    a.lineWidth = 12;
    a.lineCap = "round";
    a.beginPath();
    a.arc(256, 256, 203, -2.75, -0.65);
    a.stroke();
    a.beginPath();
    a.moveTo(431, 166);
    a.lineTo(414, 107);
    a.lineTo(373, 139);
    a.fill();
    a.font = "bold 44px monospace";
    a.textAlign = "center";
    a.fillText("TURN", 256, 463);
    plane(dial, 1.23, 1.23, arrow.mat, 0, 0, 0.207);
    const key = group(dial, 0, 0, 0.21);
    facing(key, 0, 0, 0.018, 0.328, 0.128, chrome);
    box(key, 1.386, 0.385, 0.307, 0.139, chrome, 0, 0, 0.199);
    box(key, 1.256, 0.263, 0.117, 0.055, shell, 0, 0, 0.314);
    for (const x of [-0.49, 0.49]) facing(key, x, 0, 0.376, 0.054, 0.02, gold);
    facing(key, 0, 0, 0.363, 0.126, 0.038, chrome);
    box(key, 0.149, 0.024, 0.026, 0.01, steel, 0, 0, 0.38);
    key.rotation.z = 0.145;
    box(dial, 2.085, 2.27, 0.534, 0, hidden, 0, 0, 0.282, "crank");
    const slot = group(cabinet, 0.926, -1.359, 1.826);
    box(slot, 1.126, 0.422, 0.15, 0.067, chrome);
    box(slot, 0.831, 0.143, 0.056, 0.024, steel, 0, 0, 0.074);
    box(slot, 0.723, 0.082, 0.064, 0.024, rubber, 0, 0, 0.08);
    box(slot, 1.39, 0.78, 0.204, 0, hidden, 0, 0, 0.072, "crank");
    const tray = group(cabinet, 0.928, -2.405, 1.825);
    box(tray, 1.55, 1.437, 0.344, 0.166, shell);
    box(tray, 1.378, 1.29, 0.307, 0.135, dark, 0, 0, 0.059);
    box(tray, 1.254, 1.185, 0.233, 0.112, rubber, 0, 0, 0.144);
    box(tray, 1.533, 0.169, 1.092, 0.076, chrome, 0, -0.65, 0.532);
    for (const side of [-1, 1])
      box(tray, 0.135, 0.25, 0.966, 0.055, chrome, side * 0.695, -0.555, 0.521);
    box(tray, 1.53, 0.238, 0.155, 0.066, shell, 0, -0.567, 1.033);
    const gate = group(tray, 0, 0.575, 0.275);
    box(gate, 1.242, 1.026, 0.074, 0.033, steel, 0, -0.51);
    const tag = artwork(320, 220);
    tag.ctx.fillStyle = "#fdf0d8";
    tag.ctx.font = "bold 70px Arial";
    tag.ctx.textAlign = "center";
    tag.ctx.fillText("PUSH", 160, 108);
    tag.ctx.beginPath();
    tag.ctx.moveTo(132, 144);
    tag.ctx.lineTo(188, 144);
    tag.ctx.lineTo(160, 178);
    tag.ctx.fill();
    plane(gate, 1, 0.69, tag.mat, 0, -0.54, 0.042);
    const pickup = box(
      tray,
      1.81,
      1.658,
      1.106,
      0,
      hidden,
      0,
      0,
      0.614,
      "tray",
    );

    // The ejected capsule travels from the tray into a camera-facing inspection pose.
    const delivery = group(scene);
    add(delivery, under, cream);
    disc(delivery, 0.498, 0.066, gold);
    const cover = group(delivery, 0.484, 0, 0);
    const cap = add(cover, half, colors[0], -0.484, 0, 0);
    disc(cover, 0.497, 0.023, chrome, -0.484);
    add(cover, torus(0.503, 0.018).rotateX(pi / 2), steel, -0.484);
    const toy = group(delivery);
    const porcelain = s.finish(0xfff0d6, 0.12, 0.244),
      coral = s.finish(0xff7860, 0.08, 0.32);
    const sphere = new THREE.SphereGeometry(1, 32, 24);
    function oval(
      parent: THREE.Group,
      m: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) {
      const shape = add(parent, sphere, m, x, y, z);
      shape.scale.set(w, h, d);
      return shape;
    }
    // Each prize is a lacquered pocket charm with its own hood and badge.
    const hood = s.finish(0xffcc03, 0.1, 0.23);
    oval(toy, hood, 0, 0.246, 0, 0.325, 0.326, 0.292);
    oval(toy, hood, 0, 0.667, 0, 0.421, 0.357, 0.339);
    oval(toy, porcelain, 0, 0.6, 0.164, 0.364, 0.284, 0.209);
    const ears = [-1, 1].map((side) => {
      const ear = group(toy, side * 0.254, 0.899);
      ear.rotation.z = -side * 0.34;
      oval(ear, hood, 0, 0.04, 0, 0.113, 0.19, 0.109);
      oval(ear, coral, 0, 0.07, 0.047, 0.068, 0.117, 0.069);
      oval(toy, dark, side * 0.14, 0.643, 0.36, 0.026, 0.041, 0.025);
      oval(toy, s.white, side * 0.138, 0.661, 0.379, 0.009, 0.01, 0.008);
      oval(
        toy,
        coral,
        side * 0.206,
        0.556,
        0.325,
        0.044,
        0.024,
        0.014,
      ).rotation.y = side * 0.45;
      oval(toy, porcelain, side * 0.182, 0.072, 0.174, 0.132, 0.098, 0.155);
      oval(
        toy,
        hood,
        side * 0.292,
        0.233,
        0.154,
        0.097,
        0.131,
        0.095,
      ).rotation.z = side * 0.58;
      return ear;
    });
    s.line(
      toy,
      [
        [-0.044, 0.562, 0.375],
        [0, 0.535, 0.378],
        [0.044, 0.562, 0.375],
      ],
      0.011,
      dark,
    );
    facing(toy, 0, 0.204, 0.287, 0.169, 0.048, gold);
    const badge = artwork(384, 384);
    plane(toy, 0.309, 0.309, badge.mat, 0, 0.204, 0.314).renderOrder = 3;
    const charmHit = box(
      delivery,
      1.35,
      1.98,
      1.1,
      0,
      hidden,
      0,
      0.366,
      0,
      "toy",
    );
    const front = new THREE.Vector3(),
      origin = new THREE.Vector3(),
      spin = new THREE.Quaternion(),
      turn = new THREE.Euler();
    const panel = group(scene);
    const shade = s.pool(panel, 13, 13, 0, 0, 0, "#170d16", 0.6);
    shade.renderOrder = 4;
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.style.cssText =
      "position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden";
    s.renderer.domElement.parentElement!.appendChild(status);
    let url = "",
      loading: HTMLImageElement | undefined,
      custom: HTMLImageElement | undefined;
    let picked = 0;
    function paintBadge() {
      const c = badge.ctx;
      c.clearRect(0, 0, 384, 384);
      c.save();
      c.beginPath();
      c.arc(192, 192, 191, 0, 2 * pi);
      c.clip();
      c.fillStyle = "#fff6db";
      c.fillRect(0, 0, 384, 384);
      if (custom) {
        const w = custom.naturalWidth,
          h = custom.naturalHeight,
          r = Math.min(w, h);
        c.drawImage(custom, (w - r) / 2, (h - r) / 2, r, r, 0, 0, 384, 384);
      } else {
        c.fillStyle = "#" + colors[picked].color.getHexString();
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const angle = (i * pi) / 5,
            length = i % 2 ? 73 : 154;
          c.lineTo(
            192 + Math.sin(angle) * length,
            192 - Math.cos(angle) * length,
          );
        }
        c.fill();
      }
      c.restore();
      badge.texture.needsUpdate = true;
    }
    function cancelImage() {
      if (loading) loading.onload = loading.onerror = null;
      loading = undefined;
    }
    function sync() {
      shell.color.setHex(
        shells[v.finish as keyof typeof shells] ?? shells.poppy,
      );
      const c = sign.ctx;
      c.clearRect(0, 0, 768, 150);
      c.textAlign = "center";
      c.font = "italic 1000 119px Arial";
      c.fillStyle = "#301932";
      c.fillText(String(v.label), 388, 124, 740);
      c.fillStyle = "#fff2c6";
      c.fillText(String(v.label), 384, 117, 740);
      sign.texture.needsUpdate = true;
      if (!v.sound) audio.close();
      const next = String(v.imageSrc || "");
      if (url === next) return;
      url = next;
      cancelImage();
      custom = undefined;
      paintBadge();
      if (!url) return;
      const img = new Image();
      loading = img;
      img.crossOrigin = "anonymous";
      img.onload = () => {
        custom = img;
        cancelImage();
        paintBadge();
        s.redraw();
      };
      img.onerror = cancelImage;
      img.src = url;
    }
    sync();

    type Mode =
      "ready" | "turn" | "out" | "tray" | "show" | "inspect" | "close";
    let mode: Mode = "ready",
      pressed: Mode = "ready",
      time = 0,
      crank = 0,
      manual = 0,
      tick = 0;
    let angle = 0,
      tilt = 0,
      baseAngle = 0,
      orbit = 0,
      swivel = 0,
      previous = 0;
    let jitter = 0,
      kick = 0,
      shakeDelay = 0;
    const center = new THREE.Vector3();
    function enter(next: Mode) {
      mode = next;
      time = 0;
    }
    function shake(x: number, strength: number) {
      if (shakeDelay > 0) return;
      drum.shake(x, strength);
      shakeDelay = 0.178;
      kick = x * 0.18 + 0.24;
      if (v.sound) audio.play([274, 389, 241], 0.037);
    }
    function advance() {
      if (mode === "ready") {
        enter("turn");
        if (v.sound) audio.play([387], 0.042);
      } else if (mode === "tray") {
        enter("show");
        if (v.sound) audio.play([494, 659], 0.074);
      } else if (mode === "inspect") {
        enter("close");
        if (v.sound) audio.play([659, 494], 0.065);
      }
    }
    function dispense() {
      picked = drum.vend();
      updateDrum();
      hood.color.copy(colors[picked].color);
      cap.material = colors[picked];
      for (const ear of ears)
        ear.scale.y = [0.57, 1.03, 1.58, 0.78, 1.3, 0.45, 1.08][picked];
      paintBadge();
      enter("out");
      kick = -0.29;
      crank = manual = tick = 0;
      angle = tilt = 0;
      if (v.sound) audio.play([221, 180, 127], 0.057);
    }
    const trayPos = new THREE.Vector3();
    function show(
      t: number,
      open: number,
      scale: number,
      bounce: number,
      roll: number,
    ) {
      trayPos.set(0, -0.047 + bounce, 0.76 - roll * 0.42);
      tray.localToWorld(trayPos);
      s.camera.getWorldDirection(front);
      origin.copy(s.camera.position).addScaledVector(front, 15);
      panel.position.copy(origin).addScaledVector(front, 3);
      panel.quaternion.copy(s.camera.quaternion);
      panel.scale.setScalar(1 / s.camera.zoom);
      panel.visible = t > 0;
      shade.material.opacity = t * 0.64;
      delivery.position
        .lerpVectors(trayPos, origin, t)
        .addScaledVector(
          front.set(0, 1, 0).applyQuaternion(s.camera.quaternion),
          -0.33 * open * scale,
        );
      delivery.quaternion.copy(s.camera.quaternion);
      spin.setFromEuler(
        turn.set(roll * 1.94 + 0.19 * open + tilt, angle, roll * 1.16, "YXZ"),
      );
      delivery.quaternion.multiply(spin);
      delivery.scale.setScalar(scale);
      cover.rotation.z = -2.57 * open;
      cover.scale.setScalar(1 - 0.998 * smoothstep(open, 0.28, 1));
      cover.visible = open < 1;
      toy.visible = open > 0.05;
      toy.scale.setScalar(open);
      toy.position.y = -0.18 * (1 - open);
      charmHit.visible = t > 0;
    }
    function reset() {
      crank = manual = tick = angle = tilt = orbit = swivel = jitter = kick = 0;
      status.textContent = "";
      enter("ready");
    }
    function cycle(dt: number, reduced: boolean) {
      const speed = clamp(Number(v.speed) || 1, 0.5, 2);
      time += dt * (reduced ? 5 : 1);
      const prev = crank;
      if (mode === "turn") {
        crank = Math.min(1, crank + dt * (reduced ? 5 : 1.49) * speed);
      } else if (mode === "ready") {
        crank = damp(crank, manual, 21, dt);
      }
      if (crank > prev && Math.floor(crank * 12) > tick) {
        tick = Math.floor(crank * 12);
        if (v.sound) audio.play([312 + (tick % 2) * 48], 0.025);
      }
      key.rotation.z = 0.145 - crank * 2 * pi;
      key.position.z = 0.21 - 0.052 * Math.sin(crank * pi) ** 2;
      if (crank >= 1) dispense();
      delivery.visible = mode !== "turn" && mode !== "ready";
      panel.visible = false;
      let flap = 0;
      if (mode === "out") {
        flap = smoothstep(time, 0, 0.18);
        const t = smoothstep(time, 0.1, 0.54);
        delivery.visible = time > 0.12;
        const bounce = reduced
          ? 0
          : Math.abs(Math.sin(t * pi * 2.7)) * (1 - t) * 0.32;
        show(0, 0, 1, bounce, 1 - t);
        if (time >= 0.58) {
          enter("tray");
          status.textContent = "Capsule ready. Tap to open.";
          if (v.sound) audio.play([698, 880], 0.061);
        }
      } else if (mode === "tray") {
        flap = 1;
        show(0, 0, 1, 0, 0);
      } else if (mode === "show" || mode === "inspect") {
        const t = mode === "inspect" ? 1 : smoothstep(time, 0, 0.39);
        const open = mode === "inspect" ? 1 : smoothstep(time, 0.35, 0.719);
        flap = 1 - t;
        const pop = reduced ? 0 : Math.sin(open * pi) * 0.135;
        show(t, open, lerp(1, (3.27 + pop) / s.camera.zoom, t), 0, 0);
        if (mode === "show" && time >= 0.719) {
          enter("inspect");
          status.textContent =
            varieties[picked] + " charm. Drag to turn or tap to collect.";
          if (v.sound) audio.play([523, 659, 784, 1047], 0.083);
          onPrize(varieties[picked]);
        }
      } else if (mode === "close") {
        const t = 1 - smoothstep(time, 0, 0.317);
        show(t, 1, 0.001 + (3.269 * t) / s.camera.zoom, 0, 0);
        if (time >= 0.317) {
          enter("ready");
          delivery.visible = panel.visible = false;
          status.textContent = "Collected. Turn again.";
        }
      }
      gate.rotation.x = -flap * 1.56;
      pickup.visible = mode === "ready" || mode === "tray";
    }
    return {
      sync,
      press(e) {
        audio.start(!!v.sound);
        pressed = mode;
        previous = 0;
        baseAngle = angle;
        if (e.part === "globe" && mode !== "inspect") shake(1.86, 0.88);
        if (e.part === "crank" && mode === "ready") {
          key.getWorldPosition(center);
          s.camera.worldToLocal(center);
          previous = Math.atan2(e.y - center.y, e.x - center.x);
        }
      },
      drag(e) {
        if (mode === "inspect") {
          angle = baseAngle + e.dx * 0.93;
          tilt = clamp(-e.dy * 0.68, -0.96, 0.72);
        } else if (e.part === "globe") {
          const dx = e.dx - previous;
          if (Math.abs(dx) > 0.15 || Math.abs(e.dy) > 0.36)
            shake(clamp(dx * 15, -6, 6), 1);
          previous = e.dx;
        } else if (e.part === "case") {
          orbit = clamp(e.dx * 0.23, -0.78, 0.78);
        } else if (e.part === "crank" && mode === "ready") {
          const a = Math.atan2(e.y - center.y, e.x - center.x);
          const delta = previous - a;
          previous = a;
          manual = clamp(
            manual + Math.atan2(Math.sin(delta), Math.cos(delta)) / (2 * pi),
            0,
            0.96,
          );
        }
      },
      release(e, cancelled) {
        orbit = tilt = 0;
        manual = 0;
        if (cancelled || mode !== pressed) return;
        if (mode === "inspect") {
          if (!e.moved) advance();
        } else if (mode === "tray" && (e.part === "tray" || e.part === "crank"))
          advance();
        else if (mode === "ready" && (e.part === "crank" || e.part === "tray"))
          advance();
      },
      key(name) {
        audio.start(!!v.sound);
        if (name === "Home") return reset();
        if (name === "Enter" || name === " ") return advance();
        if (name.startsWith("Arrow")) {
          const dir = name === "ArrowLeft" || name === "ArrowDown" ? -1 : 1;
          if (mode === "inspect") angle += (dir * pi) / 6;
          else shake(dir * 4.6, 1);
        }
      },
      dispose() {
        cancelImage();
        audio.close();
        status.remove();
        for (const m of [tops, bottoms, seams]) m.dispose();
      },
      draw(dt, press, reduced) {
        if (
          mode === "ready" &&
          pressed === "ready" &&
          press?.part === "crank" &&
          !press.moved &&
          press.age > 0.29
        )
          advance();
        if (
          press?.part === "globe" &&
          mode !== "inspect" &&
          press.age > 0.4 &&
          !reduced
        )
          shake(3 * Math.sin(press.age * 19), 0.75);
        shakeDelay = Math.max(0, shakeDelay - dt);
        kick += (-jitter * 120 - kick * 12) * dt;
        jitter = reduced ? 0 : jitter + kick * dt;
        swivel = damp(swivel, orbit, 14, dt);
        cabinet.rotation.set(0.166, -0.29 + swivel, jitter, "YXZ");
        const moving = drum.advance(reduced ? 0.18 : dt);
        if (moving) updateDrum();
        cycle(dt, reduced);
        return (
          moving ||
          (mode !== "ready" && mode !== "inspect" && mode !== "tray") ||
          Math.abs(jitter) +
            Math.abs(kick) +
            Math.abs(swivel - orbit) +
            Math.abs(crank - manual) >
            0.001
        );
      },
    };
  });
}

export default function CapsuleMachine({
  finish = "poppy",
  label = "GACHA",
  speed = 1,
  sound = true,
  imageSrc = "",
  onPrize,
  ...events
}: InstrumentProps & {
  finish?: keyof typeof shells;
  label?: string;
  speed?: number;
  sound?: boolean;
  imageSrc?: string;
  onPrize?: (name: string) => void;
}) {
  const callback = useRef(onPrize);
  useEffect(() => {
    callback.current = onPrize;
  }, [onPrize]);
  const [setup] = useState(() =>
    makeCapsules((name) => callback.current?.(name)),
  );
  return (
    <InstrumentFrame
      {...events}
      setup={setup}
      settings={{ finish, label, speed, sound, imageSrc }}
      description="Capsule machine. Tap, drag or hold the crank to dispense. Tap the capsule to open, drag to spin the charm and tap to collect. Shake the globe to mix. Space or Enter advances, arrows shake or spin, Home resets."
    />
  );
}
