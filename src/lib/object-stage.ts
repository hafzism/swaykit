import * as THREE from "three";
import { sceneControls } from "./scene-controls";
import { studioLight } from "./studio-light";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Setup, Settings } from "./instrument-frame";

type Gesture = {
  part: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  age: number;
  moved: boolean;
};
type Model = {
  draw(dt: number, press: Gesture | null, reduced: boolean): boolean;
  press?(event: Gesture): void;
  drag?(event: Gesture): void;
  release?(event: Gesture, cancelled: boolean): void;
  key?(name: string): void;
  sync?(): void;
  deactivate?(): void;
  dispose?(): void;
};
type Stage = ReturnType<typeof createStage>;
const clamp = THREE.MathUtils.clamp;

// Orthographic world units keep physical motion independent of screen density.
function createStage(
  canvas: HTMLCanvasElement,
  initial: Settings,
  update: (v: Settings) => void,
  redraw: () => void,
) {
  const values = { ...initial };
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  camera.position.set(0, 0, 24);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const small = canvas.clientWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const env = studioLight();
  scene.environment = env;
  scene.environmentIntensity = 0.86;
  const sun = new THREE.DirectionalLight(0xfffefa, 3.2),
    rim = new THREE.DirectionalLight(0xe7ebff, 1.55);
  sun.position.set(-5, 10, 7);
  rim.position.set(6, 4, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 512 : 1024);
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 30,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00018;
  sun.shadow.radius = 3;
  scene.add(sun, rim, new THREE.HemisphereLight(0xffffff, 0x75767b, 1.15));
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const hits: THREE.Mesh[] = [];
  function keep<T extends THREE.Material>(m: T) {
    materials.add(m);
    return m;
  }
  function finish(color: number, metalness = 0.22, roughness = 0.34) {
    return keep(
      new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    );
  }
  const chrome = finish(0xc8cacc, 0.98, 0.185),
    ink = finish(0x151619, 0.4, 0.32),
    white = finish(0xe9e9e4),
    rubber = finish(0x070809, 0.03, 0.77);
  const hidden = keep(new THREE.MeshBasicMaterial({ visible: false }));
  function group(parent: THREE.Object3D = scene, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function add(
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    const m = new THREE.Mesh(geo, mat);
    keep(mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = mat.visible && !mat.transparent;
    if (part) {
      m.userData.part = part;
      hits.push(m);
    }
    parent.add(m);
    return m;
  }
  function box(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    r: number,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    return add(
      parent,
      r
        ? new RoundedBoxGeometry(w, h, d, 3, r)
        : new THREE.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
      part,
    );
  }
  function disc(
    parent: THREE.Object3D,
    r: number,
    h: number,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    return add(
      parent,
      new THREE.CylinderGeometry(r, r, h, r > 0.36 ? 64 : 28),
      m,
      x,
      y,
      z,
      part,
    );
  }
  function line(
    parent: THREE.Object3D,
    points: number[][],
    radius: number,
    mat: THREE.Material,
  ) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    return add(
      parent,
      new THREE.TubeGeometry(
        curve,
        Math.max(16, points.length * 3),
        radius,
        8,
        false,
      ),
      mat,
    );
  }
  function artwork(w: number, h: number) {
    const sheet = document.createElement("canvas");
    sheet.width = w;
    sheet.height = h;
    const ctx = sheet.getContext("2d")!;
    const texture = new THREE.CanvasTexture(sheet);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.add(texture);
    const mat = keep(
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    return { ctx, texture, mat };
  }
  function plane(
    parent: THREE.Object3D,
    w: number,
    h: number,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    part = "",
  ) {
    return add(parent, new THREE.PlaneGeometry(w, h), mat, x, y, z, part);
  }
  function pool(
    parent: THREE.Object3D,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    color = "#000000",
    opacity = 0.27,
  ) {
    const { ctx, mat } = artwork(128, 128);
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.38, color + "98");
    gradient.addColorStop(1, color + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    mat.opacity = opacity;
    const shade = plane(parent, w, h, mat, x, y, z);
    shade.userData.softShadow = true;
    return shade;
  }
  return {
    scene,
    camera,
    renderer,
    values,
    hits,
    redraw,
    finish,
    keep,
    chrome,
    ink,
    white,
    rubber,
    hidden,
    group,
    add,
    box,
    disc,
    line,
    artwork,
    plane,
    pool,
    set(patch: Settings) {
      if (Object.keys(patch).every((k) => patch[k] === values[k])) return;
      Object.assign(values, patch);
      update({ ...values });
    },
    dispose() {
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) geometries.add(node.geometry);
      });
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      sun.shadow.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}

export function objectStage(
  width: number,
  height: number,
  build: (s: Stage) => Model,
): Setup {
  return (canvas, initial, update) => {
    const stage = createStage(canvas, initial, update, wake);
    const { scene, renderer, camera } = stage;
    const model = build(stage);
    const controls = sceneControls(scene, camera, renderer);
    controls.sync(stage.values);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const ray = new THREE.Raycaster(),
      ndc = new THREE.Vector2();
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText =
      "position:absolute;touch-action:none;user-select:none;-webkit-touch-callout:none;cursor:grab";
    canvas.parentElement!.appendChild(layer);
    let active = false,
      frame = 0,
      last = 0,
      scale = 1,
      id: number | null = null;
    let current: Gesture | null = null;
    let startX = 0,
      startY = 0,
      startTime = 0;
    function animate(now: number) {
      frame = 0;
      if (!active) return;
      const dt = last ? clamp((now - last) * 0.001, 0, 0.05) : 1 / 60;
      last = now;
      if (current) current.age = (performance.now() - startTime) * 0.001;
      const moving = model.draw(dt, current, reduced.matches);
      renderer.render(scene, camera);
      if ((moving || current) && !frame) frame = requestAnimationFrame(animate);
      if (!frame) last = 0;
    }
    function wake() {
      if (active && !frame) frame = requestAnimationFrame(animate);
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      scale = Math.min(w / width, h / height);
      const x = w / scale / 2,
        y = h / scale / 2;
      Object.assign(camera, { left: -x, right: x, top: y, bottom: -y });
      controls.position(0, 0, 24);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      // Changing canvas dimensions clears the backing store. Keep a pending
      // frame from an old viewport from leaving the resized object blank.
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      renderer.setSize(w, h, false);
      // Only the object captures gestures, leaving scroll gutters on all sides.
      const tw = Math.min(w - 20, width * scale * camera.zoom),
        th = Math.min(h - 10, height * scale * camera.zoom);
      Object.assign(layer.style, {
        left: (w - tw) / 2 + "px",
        top: (h - th) / 2 + "px",
        width: tw + "px",
        height: th + "px",
      });
      wake();
    }
    function locate(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      );
      return {
        x: (ndc.x * camera.right) / camera.zoom,
        y: (ndc.y * camera.top) / camera.zoom,
      };
    }
    function pick() {
      ray.setFromCamera(ndc, camera);
      return (
        (ray.intersectObjects(stage.hits, false).find(({ object }) => {
          for (
            let node: THREE.Object3D | null = object;
            node;
            node = node.parent
          )
            if (!node.visible) return false;
          return true;
        })?.object.userData.part as string) || ""
      );
    }
    function down(e: PointerEvent) {
      if (e.button !== 0 || current) return;
      const p = locate(e),
        part = pick();
      if (!part) return;
      e.preventDefault();
      startX = p.x;
      startY = p.y;
      startTime = performance.now();
      current = { part, ...p, dx: 0, dy: 0, age: 0, moved: false };
      id = e.pointerId;
      layer.setPointerCapture(id);
      layer.style.cursor = "grabbing";
      canvas.focus({ preventScroll: true });
      canvas.dataset.pointerFocus = "true";
      model.press?.(current);
      wake();
    }
    function move(e: PointerEvent) {
      if (id !== null && id !== e.pointerId) return;
      const p = locate(e);
      if (!current) {
        if (e.pointerType === "mouse")
          layer.style.cursor = pick() ? "grab" : "default";
        return;
      }
      current.x = p.x;
      current.y = p.y;
      current.dx = p.x - startX;
      current.dy = p.y - startY;
      current.moved ||= Math.hypot(current.dx, current.dy) * scale > 5;
      if (current.moved) model.drag?.(current);
      wake();
    }
    function release(e?: PointerEvent) {
      if (!current || (e && e.pointerId !== id)) return;
      const prev = id,
        press = current;
      press.age = (performance.now() - startTime) * 0.001;
      current = null;
      id = null;
      if (prev !== null && layer.hasPointerCapture(prev))
        layer.releasePointerCapture(prev);
      layer.style.cursor = "grab";
      model.release?.(press, e?.type !== "pointerup");
      wake();
    }
    function key(e: KeyboardEvent) {
      delete canvas.dataset.pointerFocus;
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        ![
          " ",
          "Enter",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Home",
        ].includes(e.key)
      )
        return;
      e.preventDefault();
      if (!e.repeat || e.key.startsWith("Arrow")) model.key?.(e.key);
      wake();
    }
    const listeners = new AbortController(),
      opts = { signal: listeners.signal };
    const cancel = () => release();
    layer.addEventListener("pointerdown", down, opts);
    layer.addEventListener("pointermove", move, opts);
    layer.addEventListener("pointerup", release, opts);
    layer.addEventListener("pointercancel", release, opts);
    layer.addEventListener("lostpointercapture", release, opts);
    layer.addEventListener("contextmenu", (e) => e.preventDefault(), opts);
    canvas.addEventListener("keydown", key, opts);
    canvas.addEventListener(
      "blur",
      () => {
        delete canvas.dataset.pointerFocus;
      },
      opts,
    );
    canvas.addEventListener("webglcontextrestored", resize, opts);
    window.addEventListener("pageshow", resize, opts);
    window.addEventListener("blur", cancel, opts);
    reduced.addEventListener("change", wake, opts);
    resize();
    return {
      resize,
      command(name) {
        model.key?.(name);
        wake();
      },
      sync(config) {
        Object.assign(stage.values, config);
        model.sync?.();
        if (controls.sync(stage.values)) resize();
        wake();
      },
      setActive(value) {
        active = value;
        if (value) wake();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
          last = 0;
          release();
          model.deactivate?.();
        }
      },
      dispose() {
        active = false;
        cancelAnimationFrame(frame);
        listeners.abort();
        layer.remove();
        model.dispose?.();
        stage.dispose();
      },
    };
  };
}
