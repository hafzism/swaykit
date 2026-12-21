"use client";
import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { InstrumentFrame, type InstrumentProps } from "../lib/instrument-frame";
import { objectStage } from "../lib/object-stage";
import { arcadeSound } from "../lib/arcade-sound";

function makeClaw(onWin: (count: number) => void) {
  return objectStage(7.85, 9.3, (s) => {
    const {
      group,
      scene,
      values: v,
      box,
      disc,
      chrome,
      hidden,
      ink,
      rubber,
      artwork,
      plane,
    } = s;
    const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
    const audio = arcadeSound();
    const cabinet = group(scene, 0, 0.04);
    cabinet.rotation.set(0.244, -0.315, 0, "YXZ");
    const paint = s.finish(0xd72d29, 0.19, 0.21);
    const cream = s.finish(0xffeac0, 0.14, 0.22);
    const brass = s.finish(0xe9a944, 0.69, 0.24);
    const ruby = s.finish(0xf00f13, 0.18, 0.175);
    const enamel = s.finish(0x1b2841, 0.3, 0.2);
    const turquoise = s.finish(0x26968c, 0.12, 0.39);
    const glow = s.keep(
      new THREE.MeshBasicMaterial({ color: 0xfff4b7, toneMapped: false }),
    );
    const sphere = new THREE.SphereGeometry(1, 24, 18);
    function ball(
      parent: THREE.Group,
      r: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      part = "",
    ) {
      const mesh = s.add(parent, sphere, mat, x, y, z, part);
      mesh.scale.setScalar(r);
      return mesh;
    }
    function facing(
      parent: THREE.Group,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      mat: THREE.Material,
      part = "",
    ) {
      const mesh = disc(parent, r, h, mat, x, y, z, part);
      mesh.rotation.x = Math.PI / 2;
      return mesh;
    }
    function words(
      parent: THREE.Group,
      text: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      color: string,
    ) {
      const art = artwork(384, 96);
      art.ctx.fillStyle = color;
      art.ctx.textAlign = "center";
      art.ctx.font = "900 84px Arial";
      art.ctx.fillText(text, 192, 76, 375);
      return plane(parent, w, h, art.mat, x, y, z);
    }
    // Enamel cabinet with inset warm light strips and a mirrored backboard.
    box(cabinet, 5.62, 2.48, 3.42, 0.19, paint, 0, -2.58, 0);
    box(cabinet, 5.72, 0.2, 3.5, 0.089, enamel, 0, -3.75, 0);
    box(cabinet, 5.64, 0.084, 3.46, 0.04, brass, 0, -3.56, 0);
    for (const x of [-2.27, 2.27])
      for (const z of [-1.28, 1.28]) {
        disc(cabinet, 0.285, 0.235, rubber, x, -3.91, z);
        disc(cabinet, 0.255, 0.084, chrome, x, -3.87, z);
      }
    s.pool(scene, 8.86, 2.16, 0, -3.94, -4, "#3c1615", 0.37);
    s.pool(scene, 6.14, 1.45, 0, -3.97, -4, "#190a08", 0.4);
    box(cabinet, 5.46, 4.27, 0.18, 0.08, turquoise, 0, 0.67, -1.585);
    const backdrop = artwork(768, 576);
    const back = backdrop.ctx;
    const bg = back.createLinearGradient(0, 0, 0, 576);
    bg.addColorStop(0, "#236070");
    bg.addColorStop(1, "#8fe1c6");
    back.fillStyle = bg;
    back.fillRect(0, 0, 768, 576);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      back.fillStyle = "#fff7ce16";
      back.beginPath();
      back.moveTo(384, 508);
      back.lineTo(384 + 750 * Math.cos(a), 508 + 750 * Math.sin(a));
      back.lineTo(
        384 + 750 * Math.cos(a + 0.134),
        508 + 750 * Math.sin(a + 0.134),
      );
      back.fill();
    }
    for (let i = 0; i < 34; i++) {
      const x = 39 + ((i * 353) % 685),
        y = 35 + ((i * 137) % 431),
        r = 4 + (i % 4);
      back.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        const radius = j % 2 === 0 ? r * 2 : r * 0.54;
        back.lineTo(x + radius * Math.cos(a), y + radius * Math.sin(a));
      }
      back.fillStyle = "#fff4ba";
      back.fill();
    }
    backdrop.mat.transparent = false;
    backdrop.mat.depthWrite = true;
    plane(cabinet, 5.26, 4, backdrop.mat, 0, 0.66, -1.488).castShadow = false;
    box(cabinet, 5.66, 0.27, 3.47, 0.085, cream, 0, -1.327, 0);
    box(cabinet, 5.14, 0.055, 3.09, 0.018, turquoise, 0, -1.18, 0);
    for (const x of [-2.65, 2.65]) {
      for (const z of [-1.535, 1.535]) {
        box(cabinet, 0.272, 4.24, 0.24, 0.088, paint, x, 0.705, z);
        box(cabinet, 0.046, 4.22, 0.067, 0.016, brass, x, 0.705, z + 0.095);
        box(
          cabinet,
          0.045,
          4.115,
          0.061,
          0.017,
          glow,
          x - Math.sign(x) * 0.127,
          0.686,
          z - 0.03,
        );
      }
    }
    // Transparent panes catch a sliver of the softbox without hiding the toys.
    const glass = artwork(512, 512);
    const shine = glass.ctx.createLinearGradient(0, 0, 440, 192);
    for (const [pos, amount] of [
      [0, 0.18],
      [0.17, 0.025],
      [0.171, 0.12],
      [0.23, 0.12],
      [0.231, 0.015],
      [0.25, 0.018],
      [0.251, 0.13],
      [0.265, 0.13],
      [0.266, 0.01],
      [0.96, 0.01],
      [1, 0.12],
    ]) {
      shine.addColorStop(pos, "rgba(225,251,255," + amount + ")");
    }
    glass.ctx.fillStyle = shine;
    glass.ctx.fillRect(0, 0, 512, 512);
    plane(cabinet, 5.19, 3.92, glass.mat, 0, 0.7, 1.562).renderOrder = 4;
    for (const x of [-2.65, 2.65])
      plane(cabinet, 3.02, 3.92, glass.mat, x, 0.7, 0).rotation.y =
        (Math.sign(x) * Math.PI) / 2;
    // The lightbox and individually seated marquee bulbs.
    box(cabinet, 5.8, 1.28, 3.73, 0.228, paint, 0, 3.241, 0);
    box(cabinet, 5.76, 0.145, 3.65, 0.065, cream, 0, 2.68, 0);
    box(cabinet, 5.37, 1.01, 0.18, 0.089, brass, 0, 3.272, 1.86);
    box(cabinet, 5.265, 0.91, 0.155, 0.073, enamel, 0, 3.272, 1.912);
    const title = artwork(1024, 196);
    plane(cabinet, 3.96, 0.782, title.mat, 0, 3.27, 1.996);
    const bulbs: THREE.Mesh[] = [];
    for (const x of [-2.289, 2.289])
      for (const y of [3.03, 3.27, 3.51]) {
        facing(cabinet, x, y, 1.994, 0.104, 0.067, brass);
        bulbs.push(ball(cabinet, 0.086, glow, x, y, 2.019));
      }
    for (const x of [-2.902, 2.902]) {
      const side = group(cabinet, x, -2.61, 0);
      side.rotation.y = (Math.sign(x) * Math.PI) / 2;
      for (let i = 0; i < 8; i++)
        box(
          side,
          0.104,
          0.73,
          0.036,
          0.018,
          rubber,
          -0.84 + i * 0.235,
          -0.149,
          -0.099,
        ).rotation.z = -0.25;
      for (const y of [-0.83, 0.67])
        for (const x of [-1.31, 1.31])
          facing(side, x, y, -0.09, 0.064, 0.026, chrome);
    }

    // Joystick and illuminated drop button have larger touch volumes than their caps.
    box(cabinet, 5.68, 0.565, 1.57, 0.176, paint, 0, -1.858, 1.767);
    box(cabinet, 5.64, 0.141, 1.49, 0.065, brass, 0, -1.633, 1.787);
    box(cabinet, 5.58, 0.128, 1.44, 0.055, cream, 0, -1.561, 1.8);
    const deck = group(cabinet, 0, -1.495, 2.032);
    const stick = group(deck, -1.285, 0.05);
    disc(deck, 0.519, 0.08, enamel, -1.285, 0.035);
    disc(deck, 0.388, 0.087, ink, -1.285, 0.084);
    disc(stick, 0.083, 0.71, chrome, 0, 0.386);
    disc(stick, 0.142, 0.131, brass, 0, 0.139);
    ball(stick, 0.305, ruby, 0, 0.768, 0);
    box(deck, 1.504, 1.46, 1.1, 0, hidden, -1.285, 0.449, 0.12, "stick");
    const plunger = group(deck, 1.25, 0.19);
    disc(deck, 0.528, 0.095, enamel, 1.25, 0.048);
    disc(deck, 0.467, 0.078, chrome, 1.25, 0.124);
    disc(plunger, 0.377, 0.25, ruby);
    ball(plunger, 0.373, ruby, 0, 0.119, 0).scale.y = 0.088;
    box(deck, 1.6, 1.08, 1.03, 0, hidden, 1.25, 0.144, 0.173, "drop");
    words(cabinet, "D R O P", 1.25, -1.892, 2.556, 0.887, 0.181, "#ffedc7");
    words(cabinet, "M O V E", -1.285, -1.892, 2.556, 0.887, 0.181, "#ffedc7");
    for (const x of [-2.47, 2.47])
      facing(cabinet, x, -1.904, 2.552, 0.061, 0.03, chrome);
    const counter = artwork(432, 154);
    box(cabinet, 1.93, 0.735, 0.151, 0.059, brass, 1.124, -2.906, 1.721);
    box(cabinet, 1.805, 0.643, 0.159, 0.055, enamel, 1.124, -2.906, 1.753);
    plane(cabinet, 1.69, 0.558, counter.mat, 1.124, -2.906, 1.839);
    box(cabinet, 1.694, 1.232, 0.158, 0.075, cream, -1.272, -2.847, 1.749);
    box(cabinet, 1.542, 1.07, 0.163, 0.078, rubber, -1.272, -2.845, 1.793);
    box(cabinet, 1.73, 0.176, 0.884, 0.086, brass, -1.272, -3.407, 2.042);
    for (const x of [-2.43, 2.43])
      for (const y of [-2.424, -3.339])
        facing(cabinet, x, y, 1.72, 0.058, 0.038, chrome);

    // Sliding bridge, coiled cable and three linked prongs.
    const bridge = group(cabinet, 0, 2.415, 0);
    for (const x of [-2.327, 2.327])
      box(cabinet, 0.114, 0.137, 3.153, 0.041, chrome, x, 2.445, 0);
    for (const z of [-0.185, 0.185])
      box(bridge, 4.834, 0.093, 0.088, 0.032, chrome, 0, 0, z);
    const trolley = group(bridge);
    box(trolley, 0.782, 0.279, 0.591, 0.084, enamel);
    box(trolley, 0.655, 0.082, 0.51, 0.038, brass, 0, -0.15, 0);
    const cord = group(trolley, 0, -0.164, 0);
    disc(cord, 0.024, 1, ink, 0, -0.5, 0);
    const coil = Array.from({ length: 105 }, (_, i) => [
      0.091 * Math.cos(i * 0.53),
      -i / 104,
      0.091 * Math.sin(i * 0.53),
    ]);
    s.line(cord, coil, 0.021, enamel);
    const hand = group(trolley);
    disc(hand, 0.192, 0.234, chrome, 0, 0.2);
    disc(hand, 0.293, 0.194, paint, 0, 0.056);
    disc(hand, 0.32, 0.074, brass, 0, 0);
    const prongs = Array.from({ length: 3 }, (_, i) => {
      const spoke = group(hand);
      spoke.rotation.y = (-Math.PI * 2 * i) / 3 + 0.18;
      const finger = group(spoke, 0.234);
      facing(finger, 0, 0, 0, 0.094, 0.122, enamel);
      facing(finger, 0, 0, 0, 0.043, 0.148, brass);
      s.line(
        finger,
        [
          [0, 0, 0],
          [0.185, -0.237, 0],
          [0.24, -0.508, 0],
          [0.194, -0.765, 0],
          [0.013, -0.905, 0],
        ],
        0.055,
        chrome,
      );
      ball(finger, 0.073, enamel, 0.013, -0.905, 0);
      return finger;
    });
    const marker = s.add(
      cabinet,
      new THREE.TorusGeometry(0.472, 0.023, 8, 48),
      glow,
      0,
      -1.124,
      0,
    );
    marker.rotation.x = -Math.PI / 2;
    const chuteX = -1.94,
      chuteZ = 0.91;
    disc(cabinet, 0.554, 0.058, rubber, chuteX, -1.139, chuteZ);
    s.add(
      cabinet,
      new THREE.TorusGeometry(0.521, 0.056, 10, 44),
      brass,
      chuteX,
      -1.096,
      chuteZ,
    ).rotation.x = Math.PI / 2;

    // Each capsule has its own enamel trim and a shared replaceable image.
    const decal = artwork(320, 320);
    const faces = [0, 1, 2].map((id) => {
      const { ctx, mat } = artwork(256, 256);
      ctx.fillStyle = "#fff3cf";
      ctx.beginPath();
      ctx.arc(128, 128, 125, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#242032";
      for (const x of [77, 179]) {
        ctx.beginPath();
        ctx.ellipse(x, 101, 11, 19, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ff8070";
      for (const x of [54, 202]) {
        ctx.beginPath();
        ctx.ellipse(x, 143, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#242032";
      ctx.strokeStyle = "#242032";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (id === 0) ctx.arc(128, 136, 31, 0.31, Math.PI - 0.31);
      if (id === 1) ctx.ellipse(128, 146, 12, 18, 0, 0, Math.PI * 2);
      if (id === 2) {
        ctx.moveTo(103, 140);
        ctx.quadraticCurveTo(114, 165, 128, 140);
        ctx.quadraticCurveTo(142, 165, 153, 140);
      }
      ctx.stroke();
      return mat;
    });
    const colors = [
      0xff9c12, 0x40b59e, 0xff637d, 0xb794ef, 0x5d9aff, 0xf04c35,
    ].map((color) => s.finish(color, 0.14, 0.24));
    const floorAt = (z: number) => -1.155 + (1 - Math.round(z / 0.822)) * 0.195;
    for (const z of [0, -0.822]) {
      const rise = floorAt(z) + 1.155;
      box(
        cabinet,
        5.102,
        rise,
        0.831,
        0.048,
        turquoise,
        0,
        -1.155 + rise / 2,
        z,
      );
    }
    function prize(x: number, z: number, i: number) {
      const y = floorAt(z) + 0.427;
      const home = new THREE.Vector3(x, y, z);
      const toy = group(cabinet, x, y, z);
      const mat = colors[i % colors.length],
        id = i % 3;
      ball(toy, 0.427, mat, 0, 0, 0, "toy-" + i);
      for (const sign of [-1, 1]) {
        const ear = ball(toy, 0.127, mat, sign * 0.219, 0.331, 0.012);
        ear.scale.y = id === 1 ? 0.225 : 0.128;
        ear.rotation.z = -sign * 0.25;
      }
      toy.rotation.set(
        0.189,
        0.16 + 0.18 * Math.sin(i * 5),
        Math.sin(i * 2.21) * 0.19,
      );
      facing(toy, 0, 0, 0.36, 0.297, 0.15, mat);
      const face = plane(toy, 0.558, 0.558, faces[id], 0, 0, 0.44);
      face.renderOrder = 2;
      const shade = s.pool(
        cabinet,
        1.145,
        1.11,
        x,
        floorAt(z) + 0.009,
        z,
        "#142425",
        0.76,
      );
      shade.rotation.x = -Math.PI / 2;
      return { toy, home, face, shade, id, won: false };
    }
    const toys: ReturnType<typeof prize>[] = [];
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 5; i++) {
        if ((row === 1 && i === 4) || (row === 2 && i === 0)) continue;
        toys.push(
          prize(
            (i - 2) * 0.988 + (row === 1 ? 0.494 : 0),
            (row - 1) * 0.822,
            toys.length,
          ),
        );
      }
    let source = "",
      image: HTMLImageElement | null = null;
    function drawDecals(useCustom: boolean) {
      for (const { face, id } of toys)
        face.material = useCustom ? decal.mat : faces[id];
    }
    function loadImage() {
      const url = String(v.prizeImage || "");
      if (url === source) return;
      source = url;
      if (image) image.onload = image.onerror = null;
      image = null;
      drawDecals(false);
      if (!url) return;
      const next = new Image();
      next.crossOrigin = "anonymous";
      image = next;
      next.onload = () => {
        image = null;
        const { ctx, texture } = decal;
        const w = next.naturalWidth,
          h = next.naturalHeight,
          d = Math.min(w, h);
        if (!d) return;
        ctx.clearRect(0, 0, 320, 320);
        ctx.save();
        ctx.beginPath();
        ctx.arc(160, 160, 159, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#fff3cf";
        ctx.fillRect(0, 0, 320, 320);
        ctx.drawImage(next, (w - d) / 2, (h - d) / 2, d, d, 0, 0, 320, 320);
        ctx.restore();
        texture.needsUpdate = true;
        drawDecals(true);
        s.redraw();
      };
      next.onerror = () => {
        image = null;
      };
      next.src = url;
    }
    const finishes = {
      cherry: 0xd72d29,
      mint: 0x12857a,
      lilac: 0x8c62db,
      graphite: 0x282839,
    };
    let wins = 0,
      pulse = 0,
      lastStatus = "";
    function display(status = "WINS") {
      const label = status + " " + wins.toString().padStart(2, "0");
      if (label === lastStatus) return;
      lastStatus = label;
      const g = counter.ctx;
      g.clearRect(0, 0, 432, 154);
      g.textAlign = "center";
      g.fillStyle = status === "MISS" ? "#ff7851" : "#ffdc63";
      g.font = "900 96px monospace";
      g.fillText(label, 216, 113, 411);
      counter.texture.needsUpdate = true;
    }
    function sync() {
      const g = title.ctx;
      g.clearRect(0, 0, 1024, 196);
      g.textAlign = "center";
      g.font = "900 184px Arial";
      const text = String(v.marquee).toUpperCase();
      g.fillStyle = "#e24734";
      g.fillText(text, 519, 171, 978);
      g.fillStyle = "#ffefaf";
      g.fillText(text, 512, 160, 978);
      title.texture.needsUpdate = true;
      paint.color.set(
        finishes[v.finish as keyof typeof finishes] ?? finishes.cherry,
      );
      if (!v.sound) audio.close();
      loadImage();
    }
    display();
    sync();
    type Phase =
      | "aim"
      | "align"
      | "descend"
      | "close"
      | "lift"
      | "carry"
      | "open"
      | "fall"
      | "deliver"
      | "return";
    let phase: Phase = "aim",
      elapsed = 0;
    let x = 0,
      z = 0.822,
      targetX = x,
      targetZ = z,
      y = 1.453,
      spread = 0.555;
    let dx = 0,
      dz = 0,
      sway = 0,
      rate = 0;
    let picked: (typeof toys)[number] | undefined, delivered: typeof picked;
    let inspecting = false,
      presentation = 0,
      turn = 0,
      tilt = 0;
    const prizeTarget = new THREE.Vector3(),
      tray = new THREE.Vector3(-1.272, -2.891, 2.09);
    const pickup = box(
      cabinet,
      1.74,
      1.22,
      0.346,
      0,
      hidden,
      -1.272,
      -2.891,
      2.3,
      "prize",
    );
    pickup.visible = false;
    const front = new THREE.Quaternion(),
      rest = new THREE.Quaternion(),
      spin = new THREE.Quaternion();
    const rotation = new THREE.Euler();
    function showPrize(dt: number, reduced: boolean) {
      if (!delivered) return false;
      const toy = delivered.toy;
      const goal = inspecting ? 1 : 0;
      const step = reduced ? 1 : Math.min(1, dt * 3.15);
      presentation += clamp(goal - presentation, -step, step);
      const blend = smoothstep(presentation, 0, 1);
      // The close-up tracks the camera even if the studio view changes.
      s.camera
        .getWorldDirection(prizeTarget)
        .multiplyScalar(16)
        .add(s.camera.position);
      cabinet.worldToLocal(prizeTarget);
      cabinet.getWorldQuaternion(front).invert().multiply(s.camera.quaternion);
      spin.setFromEuler(rotation.set(tilt, turn, 0, "YXZ"));
      toy.position.lerpVectors(tray, prizeTarget, blend);
      toy.quaternion.slerpQuaternions(rest, front.multiply(spin), blend);
      toy.scale.setScalar(lerp(1, 5.1 / s.camera.zoom, blend));
      return presentation !== goal;
    }
    let pointerX = 0,
      pointerZ = 0;
    const carried = new THREE.Vector3();
    function enter(next: Phase) {
      phase = next;
      elapsed = 0;
    }
    function aim(u: number, w: number) {
      targetX = clamp(u, -1.986, 1.986);
      targetZ = clamp(w, -0.862, 0.862);
    }
    function drop() {
      if (phase !== "aim") return;
      if (inspecting || presentation > 0) {
        inspecting = false;
        return;
      }
      if (delivered) {
        delivered.toy.visible = false;
        delivered = undefined;
      }
      if (toys.every((t) => t.won)) refill(false);
      pulse = 0.18;
      if (v.sound) audio.play([523, 392], 0.085);
      enter("align");
    }
    function refill(clear: boolean) {
      if (clear) wins = 0;
      if (delivered) delivered.toy.quaternion.copy(rest);
      presentation = 0;
      inspecting = false;
      picked = delivered = undefined;
      for (const t of toys) {
        t.toy.position.copy(t.home);
        t.toy.visible = true;
        t.shade.material.opacity = 0.76;
        t.won = false;
      }
      targetX = x = 0;
      targetZ = z = 0.822;
      spread = 0.555;
      y = 1.453;
      sway = rate = 0;
      enter("aim");
      display();
    }
    function positionToy(u: number, w: number, h: number) {
      if (!picked) return;
      picked.toy.position.set(u, h, w);
    }
    function cycle(dt: number, reduced: boolean) {
      const prevX = x;
      const progress = (duration: number) => smoothstep(elapsed, 0, duration);
      const base = picked ? picked.home.y : floorAt(z) + 0.427;
      elapsed += dt;
      switch (phase) {
        case "aim":
        case "align": {
          x = damp(x, targetX, 14, dt);
          z = damp(z, targetZ, 14, dt);
          if (
            phase === "align" &&
            Math.abs(x - targetX) + Math.abs(z - targetZ) < 0.01
          ) {
            let distance = 0.145 + Number(v.grip) * 0.0045;
            for (const t of toys) {
              if (t.won) continue;
              const d = Math.hypot(t.home.x - x, t.home.z - z);
              if (d < distance) {
                picked = t;
                distance = d;
              }
            }
            enter("descend");
          }
          break;
        }
        case "descend":
          y = lerp(1.453, base + 0.515, progress(0.59));
          if (elapsed >= 0.59) enter("close");
          break;
        case "close": {
          const t = progress(0.27);
          spread = lerp(0.555, picked ? 0.011 : -0.19, t);
          if (picked) {
            carried.set(x, base, z);
            picked.toy.position.lerpVectors(picked.home, carried, t);
          }
          if (elapsed >= 0.27) {
            if (v.sound) audio.play([196, 147], 0.055, "square");
            enter("lift");
          }
          break;
        }
        case "lift":
          y = lerp(base + 0.515, 1.453, progress(0.56));
          positionToy(x, z, y - 0.515);
          if (elapsed >= 0.56) {
            if (picked) {
              picked.shade.material.opacity = 0;
              enter("carry");
            } else {
              if (v.sound) audio.play([294, 220, 165], 0.119);
              display("MISS");
              enter("open");
            }
          }
          break;
        case "carry": {
          const t = progress(0.72);
          x = lerp(targetX, chuteX, t);
          z = lerp(targetZ, chuteZ, t);
          positionToy(x + Math.sin(sway) * 0.515, z, y - 0.515);
          if (elapsed >= 0.72) enter("open");
          break;
        }
        case "open":
          spread = lerp(picked ? 0.011 : -0.19, 0.555, progress(0.2));
          if (elapsed >= 0.2) enter(picked ? "fall" : "return");
          break;
        case "fall":
          positionToy(x, z, y - 0.515 - 17.5 * elapsed ** 2);
          if (elapsed >= 0.375) enter("deliver");
          break;
        case "deliver": {
          const t = progress(0.442);
          positionToy(
            -1.272,
            lerp(1.181, 2.09, t),
            -2.891 + Math.sin(t * Math.PI * 2.5) * (1 - t) * 0.242,
          );
          if (elapsed >= 0.442 && picked) {
            picked.won = true;
            delivered = picked;
            rest.copy(picked.toy.quaternion);
            turn = tilt = 0;
            picked = undefined;
            wins++;
            display("WON!");
            if (v.sound) audio.play([523, 659, 784, 1047, 1319], 0.082);
            enter("return");
            onWin(wins);
          }
          break;
        }
        case "return": {
          const t = progress(0.626);
          x = lerp(delivered ? chuteX : targetX, 0, t);
          z = lerp(delivered ? chuteZ : targetZ, 0.822, t);
          if (elapsed >= 0.626) {
            aim(x, z);
            display();
            enter("aim");
          }
          break;
        }
      }
      rate += (-sway * 82 - rate * 9) * dt - (x - prevX) * 0.94;
      sway = reduced ? 0 : clamp(sway + rate * dt, -0.23, 0.23);
    }
    return {
      sync,
      press(e) {
        audio.start(!!v.sound);
        if (phase !== "aim") return;
        if (inspecting) return;
        if (e.part === "drop") {
          drop();
          return;
        }
        if (e.part.startsWith("toy-")) {
          const t = toys[Number(e.part.slice(4))];
          if (!t.won) aim(t.home.x, t.home.z);
          if (v.sound) audio.play([550], 0.069);
        }
        pointerX = targetX;
        pointerZ = targetZ;
      },
      drag(e) {
        if (inspecting) {
          turn = clamp(e.dx * 0.63, -2.6, 2.6);
          tilt = clamp(-e.dy * 0.48, -1.4, 1.4);
        } else if (phase === "aim" && e.part.startsWith("toy-"))
          aim(pointerX + e.dx, pointerZ - e.dy);
      },
      release(e, cancelled) {
        turn = tilt = 0;
        if (
          !cancelled &&
          !e.moved &&
          phase === "aim" &&
          delivered &&
          (inspecting ||
            e.part === "prize" ||
            e.part === "toy-" + toys.indexOf(delivered))
        ) {
          inspecting = !inspecting;
          if (v.sound) audio.play([inspecting ? 784 : 392]);
        }
      },
      key(name) {
        audio.start(!!v.sound);
        if (name === "Home") return refill(true);
        if (phase !== "aim") return;
        if (name === "Enter" && delivered) {
          inspecting = !inspecting;
          return;
        }
        if (name === "Enter" || name === " ") return drop();
        aim(
          targetX +
            (name === "ArrowLeft" ? -0.247 : name === "ArrowRight" ? 0.247 : 0),
          targetZ +
            (name === "ArrowUp" ? -0.274 : name === "ArrowDown" ? 0.274 : 0),
        );
      },
      dispose() {
        if (image) image.onload = image.onerror = null;
        audio.close();
      },
      draw(dt, press, reduced) {
        const tilting =
          !inspecting && press?.part === "stick" && phase === "aim";
        const u = tilting ? clamp(press.dx / 0.623, -1, 1) : 0;
        const w = tilting ? clamp(-press.dy / 0.623, -1, 1) : 0;
        if (tilting) aim(targetX + dt * 2.46 * u, targetZ + dt * 1.83 * w);
        dx = damp(dx, u, 22, dt);
        dz = damp(dz, w, 22, dt);
        stick.rotation.set(dz * 0.48, 0, -dx * 0.48);
        pulse = Math.max(0, pulse - dt);
        plunger.position.y = damp(
          plunger.position.y,
          press?.part === "drop" || pulse ? 0.061 : 0.19,
          31,
          dt,
        );
        cycle(dt, reduced);
        const presenting = showPrize(dt, reduced);
        pickup.visible = !!delivered && !inspecting;
        marker.position.set(x, floorAt(z) + 0.031, z);
        marker.visible = phase === "aim";
        bridge.position.z = z;
        trolley.position.x = x;
        cord.scale.y = 2.415 - 0.164 - y - 0.195;
        hand.position.y = y - 2.415;
        hand.rotation.z = sway;
        prongs.forEach((f) => (f.rotation.z = spread));
        for (const [i, t] of toys.entries()) {
          if (!t.won) {
            const near =
              phase === "aim" &&
              Math.hypot(x - t.home.x, z - t.home.z) <
                0.145 + Number(v.grip) * 0.0045;
            t.toy.scale.setScalar(near ? 1.073 : 1);
            t.toy.rotation.z =
              Math.sin(i * 2.21) * 0.19 + (t === picked ? sway : 0);
          }
        }
        for (const [i, m] of bulbs.entries())
          m.material =
            phase === "carry" && !reduced && Math.floor(elapsed * 9 + i) % 2
              ? brass
              : glow;
        return (
          presenting ||
          phase !== "aim" ||
          pulse > 0 ||
          Math.abs(plunger.position.y - 0.19) +
            Math.abs(x - targetX) +
            Math.abs(z - targetZ) +
            Math.abs(sway) +
            Math.abs(rate) +
            Math.abs(dx) +
            Math.abs(dz) >
            0.001
        );
      },
    };
  });
}

export default function ClawMachine({
  finish = "cherry",
  marquee = "LUCKY",
  grip = 70,
  sound = true,
  prizeImage = "",
  onWin,
  ...events
}: InstrumentProps & {
  finish?: "cherry" | "mint" | "lilac" | "graphite";
  marquee?: string;
  grip?: number;
  sound?: boolean;
  prizeImage?: string;
  onWin?: (count: number) => void;
}) {
  const win = useRef(onWin);
  useEffect(() => {
    win.current = onWin;
  }, [onWin]);
  const [setup] = useState(() => makeClaw((count) => win.current?.(count)));
  return (
    <InstrumentFrame
      {...events}
      settings={{ finish, marquee, grip, sound, prizeImage }}
      setup={setup}
      description="Claw machine. Tap a toy or drag and hold the joystick to aim. Press the drop button to grab. Tap a won prize to inspect it, drag to turn, tap again to close. Arrow keys aim, Space drops, Enter inspects a win, Home refills the machine."
    />
  );
}
