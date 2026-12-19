import * as THREE from "three";
import { sceneControls } from "./scene-controls";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  keyboardLayout,
  capColors,
  paintSlot,
  type Cap,
} from "./keyboard-layout";
import type { Settings } from "./instrument-frame";

// Ring sections form the flared skirt, rounded shoulder and shallow dish of a key.
function mould(key: Cap, slot: number) {
  const points: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const sides = 28;
  const rings = [
    [0.064, 0.005, 0.09, 0.32],
    [0.022, 0.048, 0.108, 0.5],
    [0.022, 0.116, 0.108, 0.66],
    [0.09, 0.405, 0.118, 0.85],
    [0.105, 0.44, 0.126, 0.96],
    [0.14, 0.46, 0.138, 1],
    [0.17, 0.465, 0.132, 1],
    [0.218, 0.452, 0.11, 0.99],
    [0.31, 0.432, 0.065, 0.98],
    [0.475, 0.425, 0.018, 0.975],
  ];
  for (const [row, [inset, z, r, tone]] of rings.entries()) {
    for (let corner = 0; corner < 4; corner++) {
      const right = corner === 0 || corner === 3,
        top = corner < 2;
      for (let j = 0; j < 7; j++) {
        const a = Math.PI * 0.5 * (corner + j / 6);
        const x =
          (right ? 1 : -1) * (key.width * 0.5 - inset - r) + r * Math.cos(a);
        const y = (top ? 1 : -1) * (0.5 - inset - r) + r * Math.sin(a);
        points.push(x, y, z);
        colors.push(tone, tone, tone);
        const tx = Math.max(0.02, Math.min(0.98, x / (key.width - 0.23) + 0.5));
        const ty = Math.max(0.02, Math.min(0.98, y / 0.77 + 0.5));
        uv.push(((slot % 8) + tx) / 8, 1 - (Math.floor(slot / 8) + 1 - ty) / 9);
        if (row) {
          const p = points.length / 3 - 1,
            q = row * sides + ((p + 1) % sides);
          indices.push(p - sides, q - sides, p, p, q - sides, q);
        }
      }
    }
  }
  const start = sides * (rings.length - 1);
  for (let j = 1; j < sides - 1; j++)
    indices.push(start, start + j, start + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function keyboardTexture(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { ctx, map };
}

export function keyboardModel(canvas: HTMLCanvasElement, settings: Settings) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-10, 10, 5, -5, 0.1, 100);
  camera.position.z = 30;
  const rig = new THREE.Group();
  rig.rotation.order = "ZXY";
  scene.add(rig);
  const sun = new THREE.DirectionalLight(0xfffefa, 2.17);
  sun.position.set(-5, 7, 8);
  const rim = new THREE.DirectionalLight(0xeef0ff, 1.1);
  rim.position.set(4, -2, 3);
  scene.add(sun, rim, new THREE.HemisphereLight(0xffffff, 0xbebfbb, 1.42));
  const shell = new THREE.MeshStandardMaterial({
    color: 0xd4d5d2,
    roughness: 0.4,
    metalness: 0.2,
  });
  const trim = new THREE.MeshStandardMaterial({
    color: 0xb0b1af,
    roughness: 0.3,
    metalness: 0.25,
  });
  const gasket = new THREE.MeshStandardMaterial({
    color: 0x252527,
    roughness: 0.7,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x131416,
    roughness: 0.68,
  });
  const strip = keyboardTexture(512, 4);
  const spectrum = [
    "#ff339c",
    "#ff4930",
    "#ffa223",
    "#fff32d",
    "#bbff55",
    "#46ffd4",
    "#42dafa",
    "#59aaff",
  ];
  const band = strip.ctx.createLinearGradient(0, 0, 512, 0);
  spectrum.forEach((c, i) => band.addColorStop(i / (spectrum.length - 1), c));
  strip.ctx.fillStyle = band;
  strip.ctx.fillRect(0, 0, 512, 4);
  const glow = strip.ctx.getImageData(0, 0, 512, 1).data;
  const leds = new THREE.MeshBasicMaterial({ map: strip.map });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x181722,
    roughness: 0.54,
  });
  const lamp = new THREE.MeshBasicMaterial({ color: 0x66ff62 });
  const silver = new THREE.MeshStandardMaterial({
    color: 0xcdcecc,
    metalness: 0.4,
    roughness: 0.3,
  });
  const luminous = new THREE.MeshBasicMaterial({ color: 0xfff5db });
  const indicator = new THREE.MeshBasicMaterial({ color: 0xf76435 });
  const atlas = keyboardTexture(1536, 1440);
  const keyMaterial = new THREE.MeshStandardMaterial({
    map: atlas.map,
    vertexColors: true,
    roughness: 0.56,
  });
  // Feedback is a material change. Keep the large print atlas on the GPU while typing.
  const pressed = keyMaterial.clone(),
    pointed = keyMaterial.clone();
  pressed.emissive.set(0xff9955);
  pressed.emissiveIntensity = 0.33;
  pointed.emissive.set(0xffebcd);
  pointed.emissiveIntensity = 0.06;
  const floor = keyboardTexture(1024, 512);
  const shade = new THREE.MeshBasicMaterial({
    map: floor.map,
    transparent: true,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade);
  shadow.position.set(0.1, -0.4, -4);
  scene.add(shadow);
  const plate = new THREE.Group(),
    wheel = new THREE.Group();
  const cord = new THREE.Group();
  rig.add(cord);
  const wire = new THREE.CatmullRomCurve3(
    [
      [-4.5, 2.8, -0.21],
      [-4.5, 3.53, -0.3],
      [-4.74, 4.53, -0.58],
      [-6.48, 6.34, -0.62],
      [-8.25, 9.2, -0.62],
      [-10.9, 12, -0.62],
      [-22, 28, -0.62],
    ].map((p) => new THREE.Vector3(...p)),
  );
  cord.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(wire, 100, 0.102, 12, false),
      cableMat,
    ),
  );
  rig.add(plate, wheel);
  function box(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    r: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const geo = r
      ? new RoundedBoxGeometry(w, h, d, 3, r)
      : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function disc(
    parent: THREE.Object3D,
    r: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 64), mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  disc(wheel, 0.48, 0.17, dark, 0, 0, 0.09);
  disc(wheel, 0.422, 0.44, trim, 0, 0, 0.315);
  for (let i = 0; i < 42; i++) {
    const a = (i * Math.PI) / 21;
    const line = box(
      wheel,
      0.023,
      0.031,
      0.31,
      0,
      gasket,
      0.419 * Math.cos(a),
      0.419 * Math.sin(a),
      0.332,
    );
    line.rotation.z = a;
  }
  disc(wheel, 0.406, 0.048, silver, 0, 0, 0.55);
  disc(wheel, 0.365, 0.01, shell, 0, 0, 0.577);
  box(wheel, 0.035, 0.132, 0.018, 0.008, dark, 0, 0.285, 0.59);
  disc(wheel, 0.061, 0.012, luminous, 0, 0, 0.59);
  box(cord, 0.39, 0.52, 0.29, 0.065, cableMat, -4.5, 2.98, -0.21);
  for (let i = 0; i < 3; i++)
    box(cord, 0.29, 0.065, 0.265, 0.029, gasket, -4.5, 3.28 + i * 0.093, -0.26);
  const keyMap = new Map<
    string,
    { mesh: THREE.Mesh; key: Cap; depth: number; speed: number }
  >();
  let compact = false,
    midnight = false,
    alternate = false,
    span = 16,
    hover = "",
    activeShift = false,
    caps = false;
  const down = new Set<string>(),
    holdUntil = new Map<string, number>();
  let scale = 1,
    angle = 0,
    turn = 0;
  let switchLight: THREE.Mesh;
  let layoutKeys: Cap[] = [];
  let printSignature = "";
  function paint() {
    const c = atlas.ctx;
    const violet = midnight;
    const rgb = violet && !!settings.backlight;
    const palette = violet
      ? ["#272636", "#292838"]
      : settings.keycaps === "carbon"
        ? ["#33363b", "#1e2023"]
        : settings.keycaps === "sand"
          ? ["#ede2ce", "#baad96"]
          : settings.keycaps === "ice"
            ? ["#e3eaf0", "#92a5b7"]
            : ["#f3f2ee", "#c0c2bf"];
    const accent =
      settings.accent === "lavender"
        ? "#aca0ff"
        : settings.accent === "orange"
          ? "#ee5c30"
          : settings.accent === "blue"
            ? "#385bc1"
            : settings.accent === "sage"
              ? "#768e7b"
              : "#292a2c";
    shell.color.set(
      settings.caseFinish === "black"
        ? violet
          ? 0x221f30
          : 0x232427
        : 0xc7c8c7,
    );
    trim.color.set(
      settings.caseFinish === "black"
        ? violet
          ? 0x504b62
          : 0x474849
        : 0x9c9d9f,
    );
    gasket.color.set(settings.backlight && !rgb ? 0x8b8c87 : 0x15141c);
    leds.visible = rgb;
    lamp.visible = violet;
    cord.visible = violet && !compact;
    silver.color.set(violet ? 0x646273 : 0xcdcecc);
    pressed.emissive.set(violet ? 0xaa75ff : 0xff9955);
    pointed.emissive.set(violet ? 0xbcaeff : 0xffebcd);
    luminous.color.set(
      !settings.sound || !settings.volume ? 0x28282a : 0xff7831,
    );
    dark.emissive.set(settings.backlight && !rgb ? 0xffe9c4 : 0x000000);
    dark.emissiveIntensity = 0.78;
    switchLight.visible = caps;
    wheel.rotation.z = (0.5 - Number(settings.volume) / 100) * 4.9;
    const signature = JSON.stringify([
      activeShift,
      caps,
      settings.paint,
      settings.keycaps,
      settings.spaceLabel,
      settings.legends,
      settings.accent,
      rgb,
    ]);
    if (signature === printSignature) return;
    printSignature = signature;
    let slot = 0;
    for (const { key } of keyMap.values()) {
      const override = Number(String(settings.paint)[paintSlot(key.code)] || 0);
      const latched =
        (caps && key.code === "CapsLock") ||
        (activeShift && key.code.startsWith("Shift"));
      const edgeKey =
        violet && key.group === "modifier" && !key.code.startsWith("Arrow");
      const base =
        capColors[override - 1] ??
        (key.group === "accent" || edgeKey
          ? accent
          : palette[key.group === "main" ? 0 : 1]);
      const color = new THREE.Color(latched ? "#595e65" : base);
      c.save();
      c.translate((slot % 8) * 192, Math.floor(slot / 8) * 160);
      c.fillStyle = "#" + color.getHexString();
      c.fillRect(0, 0, 192, 160);
      const light = color.r * 0.3 + color.g * 0.6 + color.b * 0.1 > 0.3;
      const at = Math.round((key.x / span + 0.5) * 511) * 4;
      const lit =
        "rgb(" + glow[at] + "," + glow[at + 1] + "," + glow[at + 2] + ")";
      c.fillStyle = light ? "#171819" : "#f8f8f6";
      if (rgb && !override && !latched) {
        c.fillStyle =
          edgeKey || key.group === "accent"
            ? key.x < 0
              ? "#ffe3f9"
              : "#c3feff"
            : lit;
        c.shadowColor = lit;
        c.shadowBlur = 9;
      }
      c.translate(96, 80);
      c.scale(0.924 / (key.width - 0.23), 1);
      c.textAlign = "center";
      c.textBaseline = "middle";
      const letter = key.label.length === 1;
      let label =
        key.code === "Space" ? String(settings.spaceLabel) : key.label;
      if (activeShift && key.shift) label = key.shift;
      const font =
        settings.legends === "mono" ? "monospace" : "Arial, sans-serif";
      if (key.code === "Space") {
        c.font = "600 30px " + font;
        c.letterSpacing = "5px";
        if (!label && violet) c.fillRect(-88, -4, 176, 8);
        else c.fillText(label.toUpperCase(), 0, 3, 740);
      } else if (settings.legends !== "blank" || key.group !== "main") {
        const size = letter
          ? key.text
            ? compact
              ? 81
              : 68
            : 78
          : key.width <= 1
            ? 39
            : 45;
        c.font = "600 " + size + "px " + font;
        const fn = violet && !compact && key.y === 2 && key.text;
        c.fillText(
          label,
          fn ? -23 : 0,
          fn ? -15 : key.shift && !key.code.startsWith("Key") ? 18 : 4,
          (key.width - 0.32) * 170,
        );
        if (fn) {
          c.font = "bold 33px " + font;
          c.fillText(activeShift ? key.label : key.shift || "", 29, -22);
          c.fillStyle = "#f6f4ff";
          c.shadowBlur = 0;
          c.fillText("F" + (key.x + 7.5), 0, 38);
        } else if (key.shift && !key.code.startsWith("Key")) {
          c.font = "500 32px " + font;
          c.fillText(activeShift ? key.label : key.shift, 0, -37);
        }
      }
      if (["KeyF", "KeyJ"].includes(key.code)) {
        c.globalAlpha = 0.32;
        c.fillRect(-18, 53, 36, 5);
      }
      c.restore();
      slot++;
    }
    atlas.map.needsUpdate = true;
  }
  function clearPlate() {
    plate.traverse((child) => {
      if (child instanceof THREE.Mesh) child.geometry.dispose();
    });
    plate.clear();
    keyMap.clear();
  }
  function layout() {
    clearPlate();
    span = compact ? 10 : 16;
    const w = span + 0.72;
    box(plate, w, 5.72, 0.55, 0.22, shell, 0, 0, -0.22).name = "case";
    box(plate, w - 0.06, 5.66, 0.1, 0.048, trim, 0, 0, -0.37);
    box(plate, w - 0.18, 5.54, 0.29, 0.14, shell, 0, 0, -0.485);
    box(plate, w - 0.21, 5.51, 0.055, 0.027, trim, 0, 0, 0.044);
    box(plate, w - 0.24, 5.48, 0.048, 0.022, shell, 0, 0, 0.054);
    box(plate, span + 0.14, 5.14, 0.063, 0.03, gasket, 0, 0, 0.082);
    box(plate, span + 0.04, 5.04, 0.04, 0.02, dark, 0, 0, 0.106);
    box(plate, span + 0.016, 5.018, 0.012, 0, leds, 0, 0, 0.135);
    for (let i = 0; i < 3; i++)
      box(
        plate,
        0.117,
        0.059,
        0.04,
        0.015,
        lamp,
        -span / 2 - 0.192,
        2.2 - 0.245 * i,
        0.089,
      );
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        const px = x * (span / 2 + 0.209),
          py = y * 2.69;
        disc(plate, 0.067, 0.018, trim, px, py, 0.08);
        const screw = box(plate, 0.074, 0.016, 0.01, 0, gasket, px, py, 0.092);
        screw.rotation.z = x * y * 0.58;
      }
    }
    for (let i = 0; i < 9; i++)
      box(
        plate,
        0.055,
        0.022,
        0.16,
        0.009,
        gasket,
        -span / 2 + 0.58 + i * 0.125,
        -2.851,
        -0.233,
      );
    box(plate, 0.69, 0.022, 0.153, 0.01, trim, span / 2 - 0.87, -2.852, -0.24);
    box(plate, 0.55, 0.016, 0.086, 0.008, dark, span / 2 - 0.87, -2.866, -0.24);
    box(
      plate,
      0.34,
      0.015,
      0.024,
      0.006,
      silver,
      span / 2 - 0.87,
      -2.879,
      -0.24,
    );
    switchLight = disc(
      plate,
      0.055,
      0.02,
      indicator,
      -span / 2 - 0.206,
      compact ? -2 : 0,
      0.091,
    );
    wheel.visible = !compact;
    wheel.position.set(7.5, 2, 0.126);
    printSignature = "";
    layoutKeys = keyboardLayout(compact, alternate, midnight);
    for (const key of layoutKeys) {
      if (key.code === "Volume") continue;
      const mesh = new THREE.Mesh(mould(key, keyMap.size), keyMaterial);
      mesh.position.set(key.x, key.y, 0.23);
      plate.add(mesh);
      keyMap.set(key.code, { key, mesh, depth: 0, speed: 0 });
    }
    shadow.scale.set(w + 4, 9 * Math.cos(angle), 1);
    const c = floor.ctx;
    c.clearRect(0, 0, 1024, 512);
    c.fillStyle = "#070708";
    for (const [blur, opacity, dy] of [
      [34, 0.27, 16],
      [10, 0.28, 2],
    ]) {
      c.filter = "blur(" + blur + "px)";
      c.globalAlpha = opacity;
      const width = (1024 * (w - 0.3)) / (w + 4);
      c.beginPath();
      c.roundRect((1024 - width) / 2, 256 - 155 + dy, width, 310, 20);
      c.fill();
    }
    floor.map.needsUpdate = true;
    paint();
  }
  shadow.userData.softShadow = true;
  const controls = sceneControls(scene, camera, renderer);
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const narrow =
      settings.layout === "compact" ||
      (settings.layout === "auto" && width < 590);
    if (
      narrow !== compact ||
      midnight !== (settings.keycaps === "midnight") ||
      !keyMap.size
    ) {
      compact = narrow;
      midnight = settings.keycaps === "midnight";
      alternate = false;
      layout();
    }
    // A near-plan view maximises the size of every finger target.
    angle = (-Number(settings.angle) * (compact ? 0.45 : 1) * Math.PI) / 180;
    turn = (-Number(settings.turn) * (compact ? 0.15 : 1) * Math.PI) / 180;
    const w = span + 0.78,
      h = 5.85;
    const coverX = w * Math.cos(turn) + h * Math.abs(Math.sin(turn));
    const coverY =
      (h * Math.cos(turn) + w * Math.abs(Math.sin(turn))) * Math.cos(angle) +
      1.4 * Math.abs(Math.sin(angle));
    scale = Math.min(
      width / (coverX + (compact ? 0.18 : 1.1)),
      height / (coverY + (compact ? 0.26 : 1.05)),
    );
    const x = width / scale / 2,
      y = height / scale / 2;
    Object.assign(camera, { left: -x, right: x, bottom: -y, top: y });
    controls.sync(settings);
    controls.position(0, 0, 30);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setSize(width, height, false);
    rig.rotation.set(angle, 0, turn, "XZY");
    shadow.quaternion.copy(rig.quaternion);
    shadow.scale.y = 9;
    shadow.position.y = 0.73 * Math.sin(angle) - 0.09;
    rig.updateMatrixWorld();
    return {
      width: Math.min(width, coverX * scale * camera.zoom),
      height: Math.min(height, coverY * scale * camera.zoom),
    };
  }
  const ray = new THREE.Raycaster(),
    plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.59);
  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((x - rect.left) / rect.width) * 2 - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    );
    ray.setFromCamera(ndc, camera);
    const local = ray.ray
      .clone()
      .applyMatrix4(new THREE.Matrix4().copy(rig.matrixWorld).invert());
    const at = local.intersectPlane(plane, new THREE.Vector3());
    if (!at || Math.abs(at.x) > span / 2 || Math.abs(at.y) > 2.53) return;
    return layoutKeys.find(
      (k) => Math.abs(k.x - at.x) <= k.width / 2 && Math.abs(k.y - at.y) <= 0.5,
    );
  }
  let dirty = true;
  return {
    down,
    holdUntil,
    pick,
    resize,
    sync() {
      dirty = true;
    },
    layer() {
      alternate = !alternate;
      layout();
    },
    hover(code: string) {
      if (code === hover) return false;
      hover = code;
      return true;
    },
    modifiers(shift: boolean, lock: boolean) {
      if (activeShift !== shift || caps !== lock) {
        activeShift = shift;
        caps = lock;
        dirty = true;
      }
    },
    draw(dt: number, now: number, reduced: boolean) {
      let moving = false;
      for (const [code, until] of holdUntil) {
        if (now >= until) {
          holdUntil.delete(code);
          dirty = true;
        } else moving = true;
      }
      for (const [code, k] of keyMap) {
        const target = down.has(code) || holdUntil.has(code) ? 1 : 0;
        k.mesh.material = target
          ? pressed
          : code === hover
            ? pointed
            : keyMaterial;
        // Substep the damped return so a slow frame cannot launch a cap.
        if (reduced) {
          k.depth = target;
          k.speed = 0;
        } else
          for (let t = 0; t < dt; t += 1 / 240) {
            const h = Math.min(dt - t, 1 / 240);
            k.speed +=
              ((target - k.depth) * 4900 - k.speed * (target ? 119 : 81)) * h;
            k.depth = Math.max(-0.045, Math.min(1, k.depth + h * k.speed));
          }
        if (Math.abs(k.depth - target) > 0.002 || Math.abs(k.speed) > 0.04)
          moving = true;
        else {
          k.depth = target;
          k.speed = 0;
        }
        k.mesh.position.z = 0.23 - k.depth * Number(settings.travel) * 0.049;
      }
      if (dirty) {
        paint();
        dirty = false;
      }
      renderer.render(scene, camera);
      return moving;
    },
    dispose() {
      clearPlate();
      rig.traverse((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
      shadow.geometry.dispose();
      for (const mat of [
        shade,
        leds,
        cableMat,
        lamp,
        keyMaterial,
        pressed,
        pointed,
        indicator,
        luminous,
        silver,
        dark,
        gasket,
        trim,
        shell,
      ])
        mat.dispose();
      atlas.map.dispose();
      strip.map.dispose();
      floor.map.dispose();
      renderer.dispose();
    },
  };
}
