import * as THREE from "three";
import { sceneControls } from "./scene-controls";
import { studioLight } from "./studio-light";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Settings, Setup } from "./instrument-frame";

type PartEvent = { part: string; x: number; z: number; dx: number; dy: number };
type Device = {
  draw: (dt: number, time: number) => void;
  down: (e: PartEvent) => void;
  move?: (e: PartEvent) => void;
  up?: () => void;
  key?: (key: string) => void;
  sync?: () => void;
  beat: (step: number) => void;
  dispose?: () => void;
  stepLength: () => number;
};
type Studio = ReturnType<typeof studio>;
const limit = (v: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, v));
function studio(
  canvas: HTMLCanvasElement,
  values: Settings,
  change: (value: Settings) => void,
  playing: (value: boolean) => void,
  dark: boolean,
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(),
    rig = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const map = studioLight();
  scene.environment = map;
  scene.environmentIntensity = 0.79;
  const sun = new THREE.DirectionalLight(0xfffefa, 3.6);
  sun.position.set(-4, 10, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    near: 0.1,
    far: 35,
  });
  sun.shadow.camera.updateProjectionMatrix();
  const shadowSize = canvas.clientWidth < 700 ? 512 : 1024;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 3;
  scene.add(sun, rig, new THREE.HemisphereLight(0xffffff, 0x888888, 1.65));
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.18 }),
  );
  floor.position.y = -0.67;
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const materials = new Set<THREE.Material>(),
    textures: THREE.Texture[] = [];
  function metal(color: number, metalness = 0.6, roughness = 0.3) {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    materials.add(m);
    return m;
  }
  const bright = metal(0xe1e2dc, 0.32),
    silver = metal(0xc2c4c3, 0.9, 0.22),
    ink = metal(0x17181a, 0.5, 0.34),
    black = metal(0x08090a, 0.22, 0.57),
    side = metal(0x4c4c4c, 0.8, 0.2);
  const light = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  materials.add(light);
  const hits: THREE.Mesh[] = [];
  function add(
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    part = "",
    parent: THREE.Object3D = rig,
  ) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    if (part) {
      m.userData.part = part;
      hits.push(m);
    }
    parent.add(m);
    return m;
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    part = "",
    parent: THREE.Object3D = rig,
  ) {
    return add(
      r
        ? new RoundedBoxGeometry(w, h, d, 2, r)
        : new THREE.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
      part,
      parent,
    );
  }
  const invisible = new THREE.MeshBasicMaterial({ visible: false });
  function target(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    part: string,
  ) {
    const m = box(w, h, d, 0, invisible, x, y, z, part);
    m.castShadow = false;
  }
  function disc(
    r: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    part = "",
    parent: THREE.Object3D = rig,
  ) {
    return add(
      new THREE.CylinderGeometry(r, r, h, r > 1 ? 112 : 40),
      m,
      x,
      y,
      z,
      part,
      parent,
    );
  }
  function paint(
    w: number,
    d: number,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = rig,
  ) {
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil(w * 180);
    sheet.height = Math.ceil(d * 180);
    const ctx = sheet.getContext("2d")!;
    ctx.translate(sheet.width / 2, sheet.height / 2);
    ctx.scale(180, 180);
    const texture = new THREE.CanvasTexture(sheet);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.push(texture);
    const face = add(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      x,
      y,
      z,
      "",
      parent,
    );
    face.castShadow = false;
    face.rotation.x = -Math.PI / 2;
    function label(
      text: string,
      x: number,
      z: number,
      size = 0.125,
      color = dark ? "#ddd" : "#262825",
      align: CanvasTextAlign = "center",
    ) {
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.font = "600 " + size * 180 + "px monospace";
      ctx.save();
      ctx.translate(x, z);
      ctx.scale(1 / 180, 1 / 180);
      ctx.fillText(text, 0, 0);
      ctx.restore();
      texture.needsUpdate = true;
    }
    return { ctx, label, texture };
  }
  const shade = paint(14, 10, 0.25, -0.66, 0.22, scene),
    gradient = shade.ctx.createRadialGradient(0, 0, 1, 0, 0, 6.6);
  gradient.addColorStop(0, "rgba(0,0,0,.48)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  shade.ctx.scale(1, 0.69);
  shade.ctx.fillStyle = gradient;
  shade.ctx.fillRect(-7, -7, 14, 14);
  // Machines share a 9.5 × 6.5 chassis. The face sits at y = 0.
  box(9.44, 0.52, 6.44, 0.22, dark ? ink : silver, 0, -0.335, 0, "case");
  box(9.48, 0.065, 6.48, 0.16, dark ? side : silver, 0, -0.126, 0);
  box(9.5, 0.115, 6.5, 0.19, dark ? ink : bright, 0, -0.058, 0, "case");
  for (const x of [-4.42, 4.42])
    for (const z of [-2.92, 2.92]) {
      disc(0.09, 0.018, dark ? side : silver, x, 0.006, z);
      box(0.112, 0.01, 0.021, 0, black, x, 0.016, z).rotation.y = x * z;
      disc(0.21, 0.14, black, x, -0.604, z);
    }
  for (let i = 0; i < 19; i++)
    box(0.047, 0.19, 0.018, 0.009, black, -3.99 + 0.14 * i, -0.34, 3.22);
  box(0.62, 0.15, 0.04, 0.05, black, 3.8, -0.33, 3.22);
  box(0.34, 0.037, 0.05, 0.01, silver, 3.8, -0.33, 3.22);
  const panel = paint(9.45, 6.45, 0, 0.012, 0);
  function keycap(
    x: number,
    z: number,
    w: number,
    d: number,
    id: string,
    cap: THREE.Material,
  ) {
    box(w + 0.09, 0.07, d + 0.09, 0.09, black, x, 0.034, z);
    return box(w, 0.21, d, 0.075, cap, x, 0.16, z, id);
  }
  const transport = keycap(3.62, 2.4, 1.08, 0.83, "play", dark ? bright : ink);
  target(1.35, 0.35, 1.18, 3.62, 0.16, 2.4, "play");
  const glyph = paint(0.72, 0.55, 0, 0.109, 0, transport);
  let running = false,
    context: AudioContext | undefined,
    master: GainNode | undefined;
  function transportIcon() {
    const g = glyph.ctx;
    g.clearRect(-0.36, -0.275, 0.72, 0.55);
    g.fillStyle = dark ? "#222" : "#fff";
    if (running) {
      g.fillRect(-0.14, -0.16, 0.1, 0.32);
      g.fillRect(0.04, -0.16, 0.1, 0.32);
    } else {
      g.beginPath();
      g.moveTo(-0.09, -0.17);
      g.lineTo(0.17, 0);
      g.lineTo(-0.09, 0.17);
      g.fill();
    }
    glyph.texture.needsUpdate = true;
  }
  transportIcon();
  function soundOn() {
    if (!values.sound || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.connect(context.destination);
    }
    if (context.state === "suspended") void context.resume().catch(() => {});
    master!.gain.setTargetAtTime(0.65, context.currentTime, 0.01);
  }
  function silence() {
    if (context && master)
      master.gain.setTargetAtTime(0, context.currentTime, 0.01);
  }
  let transportChange: ((running: boolean) => void) | undefined;
  function play(next = !running) {
    if (next === running) return;
    running = next;
    if (next) soundOn();
    else silence();
    transportIcon();
    transportChange?.(running);
    playing(running);
  }
  function note(
    hz: number,
    duration: number,
    gain: number,
    wave: OscillatorType = "sine",
    endHz?: number,
  ) {
    if (!context || !master || !values.sound || !running || gain <= 0) return;
    const osc = context.createOscillator(),
      amp = context.createGain(),
      t = context.currentTime;
    osc.type = wave;
    osc.frequency.value = hz;
    if (endHz)
      osc.frequency.exponentialRampToValueAtTime(endHz, t + duration * 0.6);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(gain, t + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }
  return {
    scene,
    camera,
    rig,
    renderer,
    values,
    hits,
    panel,
    target,
    add,
    box,
    disc,
    keycap,
    paint,
    metal,
    bright,
    silver,
    ink,
    black,
    side,
    light,
    play,
    onTransport(fn: (value: boolean) => void) {
      transportChange = fn;
    },
    transport,
    note,
    soundOn,
    silence,
    get running() {
      return running;
    },
    set(patch: Settings) {
      Object.assign(values, patch);
      change({ ...values });
    },
    dispose() {
      if (context) void context.close();
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          geometries.add(node.geometry);
          materials.add(node.material);
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      map.dispose();
      renderer.dispose();
    },
  };
}

export function instrument(build: (s: Studio) => Device, dark = false): Setup {
  return (canvas, initial, change, playing) => {
    const values = { ...initial };
    const s = studio(canvas, values, change, playing, dark);
    const { camera, rig, renderer, scene } = s;
    const device = build(s);
    const controls = sceneControls(scene, camera, renderer);
    controls.sync(values);
    const ray = new THREE.Raycaster(),
      ndc = new THREE.Vector2(),
      point = new THREE.Vector3();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.23);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let yaw = -0.13,
      pitch = 0,
      down: PartEvent | null = null,
      id: number | null = null,
      lastX = 0,
      lastY = 0,
      active = false,
      frame = 0,
      last = 0,
      step = 0,
      nextBeat = 0,
      time = 0,
      until = 1;
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText =
      "position:absolute;touch-action:none;user-select:none;-webkit-touch-callout:none;cursor:grab";
    canvas.parentElement!.appendChild(layer);
    function locate(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      );
      ray.setFromCamera(ndc, camera);
      const part =
        ray.intersectObjects(s.hits, false)[0]?.object.userData.part || "";
      ray.ray
        .applyMatrix4(new THREE.Matrix4().copy(rig.matrixWorld).invert())
        .intersectPlane(plane, point);
      return {
        x: point.x,
        z: point.z,
        part,
        dx: e.clientX - lastX,
        dy: e.clientY - lastY,
      };
    }
    function fit() {
      const d = Math.max(
        17.4,
        21.5 / camera.aspect,
        (Math.abs(rig.rotation.x) + Math.abs(rig.rotation.y + 0.13) * 0.18) *
          5 +
          17.4,
      );
      controls.position(0.34 * d, 0.74 * d, 0.68 * d, -0.34);
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      fit();
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      const width = Math.min(w - 20, h * 1.33 * camera.zoom),
        height = Math.min(h, w * 0.81 * camera.zoom);
      Object.assign(layer.style, {
        width: width + "px",
        height: height + "px",
        left: (w - width) / 2 + "px",
        top: (h - height) / 2 + "px",
      });
      wake();
    }
    function animate(now: number) {
      frame = 0;
      if (!active) return;
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      if (s.running && now >= nextBeat) {
        device.beat(step++);
        const interval = device.stepLength() * 1000;
        nextBeat =
          nextBeat && now - nextBeat < interval
            ? nextBeat + interval
            : now + interval;
      }
      const mix = motion.matches || time === dt ? 1 : 1 - Math.exp(-dt * 18);
      rig.rotation.y += (yaw - rig.rotation.y) * mix;
      rig.rotation.x += (pitch - rig.rotation.x) * mix;
      fit();
      s.transport.position.y +=
        ((down?.part === "play" || s.running ? 0.09 : 0.16) -
          s.transport.position.y) *
        mix;
      device.draw(dt, time);
      renderer.render(scene, camera);
      if (s.running || down || time < until)
        frame = requestAnimationFrame(animate);
    }
    function wake() {
      until = time + 1;
      if (active && !frame) frame = requestAnimationFrame(animate);
    }
    function press(e: PointerEvent) {
      if (id !== null || e.button !== 0) return;
      const hit = locate(e);
      if (!hit.part) return;
      id = e.pointerId;
      down = hit;
      lastX = e.clientX;
      lastY = e.clientY;
      layer.setPointerCapture(id);
      canvas.focus({ preventScroll: true });
      if (hit.part === "play") command("play");
      else device.down(hit);
      wake();
    }
    function move(e: PointerEvent) {
      if (id !== null && id !== e.pointerId) return;
      const hit = locate(e);
      if (!down) {
        layer.style.cursor = !hit.part
          ? "default"
          : hit.part === "case"
            ? "grab"
            : "pointer";
        return;
      }
      if (down.part === "case") {
        yaw = limit(yaw + hit.dx * 0.005, -0.82, 0.62);
        pitch = limit(pitch + hit.dy * 0.004, -0.23, 0.21);
      } else device.move?.({ ...hit, part: down.part });
      lastX = e.clientX;
      lastY = e.clientY;
      wake();
    }
    function release(e?: PointerEvent) {
      if (!down || (e && id !== e.pointerId)) return;
      const prev = id;
      id = null;
      down = null;
      if (prev !== null && layer.hasPointerCapture(prev))
        layer.releasePointerCapture(prev);
      device.up?.();
      wake();
    }
    function command(action: string) {
      if (action === "play") {
        s.play();
        step = 0;
        nextBeat = 0;
      } else if (action === "reset") {
        yaw = -0.13;
        pitch = 0;
        s.play(false);
      } else device.key?.(action);
      wake();
    }
    const key = (e: KeyboardEvent) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        !(/^[1-8 ]$/.test(e.key) || e.key.startsWith("Arrow"))
      )
        return;
      e.preventDefault();
      if (!e.repeat || e.key.startsWith("Arrow"))
        command(e.key === " " ? "play" : e.key);
    };
    const blur = () => release();
    const prevent = (e: Event) => e.preventDefault();
    const listeners = new AbortController();
    const opts = { signal: listeners.signal };
    layer.addEventListener("pointerdown", press, opts);
    layer.addEventListener("pointermove", move, opts);
    layer.addEventListener("pointerup", release, opts);
    layer.addEventListener("pointercancel", release, opts);
    layer.addEventListener("lostpointercapture", release, opts);
    layer.addEventListener("contextmenu", prevent, opts);
    canvas.addEventListener("keydown", key, opts);
    window.addEventListener("blur", blur, opts);
    resize();
    return {
      resize,
      command,
      sync(patch) {
        const sound = values.sound;
        Object.assign(values, patch);
        if (s.running && sound !== values.sound) {
          if (values.sound) s.soundOn();
          else s.silence();
        }
        device.sync?.();
        if (controls.sync(values)) resize();
        wake();
      },
      setActive(value) {
        active = value;
        if (active) {
          last = 0;
          wake();
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
          release();
          s.play(false);
        }
      },
      dispose() {
        active = false;
        cancelAnimationFrame(frame);
        listeners.abort();
        layer.remove();
        device.dispose?.();
        s.dispose();
      },
    };
  };
}
