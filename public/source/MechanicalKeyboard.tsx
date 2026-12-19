"use client";
import * as React from "react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Settings = Record<string, string | number | boolean>;
export type Machine = {
  resize(): void;
  setActive(active: boolean): void;
  sync(config: Settings): void;
  command(action: string): void;
  dispose(): void;
};
export type StudioProps = {
  studioYaw?: number;
  studioPitch?: number;
  studioZoom?: number;
  studioLight?: number;
  studioMaterial?: "original" | "matte" | "satin" | "polished";
  studioShadows?: boolean;
  studioQuality?: "auto" | "eco" | "high";
};
export type InstrumentProps = StudioProps & {
  onChange?: (settings: Settings) => void;
  onPlaying?: (playing: boolean) => void;
  onSnapshot?: (url: string) => void;
  action?: { name: string };
};
export type Setup = (
  canvas: HTMLCanvasElement,
  initial: Settings,
  update: (settings: Settings) => void,
  playing: (value: boolean) => void,
) => Machine;

export function InstrumentFrame({
  setup,
  focusable = true,
  description,
  settings: base,
  studioYaw = 0,
  studioPitch = 0,
  studioZoom = 100,
  studioLight = 100,
  studioMaterial = "original",
  studioShadows = true,
  studioQuality = "auto",
  onChange,
  onPlaying,
  onSnapshot,
  action,
}: InstrumentProps & {
  description: string;
  focusable?: boolean;
  setup: Setup;
  settings: Settings;
}) {
  const settings: Settings = {
    ...base,
    studioYaw,
    studioPitch,
    studioZoom,
    studioLight,
    studioMaterial,
    studioShadows,
    studioQuality,
  };
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ settings, onChange, onPlaying });
  const scene = useRef<Machine | null>(null);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    if (
      Object.keys(settings).some(
        (k) => settings[k] !== live.current.settings[k],
      )
    ) {
      scene.current?.sync(settings);
    }
    live.current = { settings, onChange, onPlaying };
  }, [settings, onChange, onPlaying]);
  useEffect(() => {
    if (action) scene.current?.command(action.name);
  }, [action]);
  useEffect(() => {
    const el = canvas.current!;
    let visible = false,
      failed = false;
    let firstFrame = 0,
      ready = false;
    const activate = () => {
      if (visible && !document.hidden && !scene.current && !failed) {
        try {
          if (
            !el.getContext("webgl2", {
              alpha: true,
              antialias: true,
              preserveDrawingBuffer: !!onSnapshot,
              powerPreference: "high-performance",
            })
          )
            throw Error("WebGL unavailable");
          scene.current = setup(
            el,
            live.current.settings,
            (v) => {
              // Keep media URLs private and preserve controls when a model reports only a partial change.
              const next = { ...live.current.settings, ...v };
              for (const key of [
                "imageSrc",
                "videoSrc",
                "audioSrc",
                "images",
                "prizeImage",
              ])
                delete next[key];
              live.current.onChange?.(next);
            },
            (p) => live.current.onPlaying?.(p),
          );
        } catch (error) {
          failed = true;
          console.warn("Instrument unavailable", error);
          setStatus("fallback");
        }
      }
      const active = visible && !document.hidden;
      scene.current?.setActive(active);
      if (!active) {
        cancelAnimationFrame(firstFrame);
        firstFrame = 0;
      } else if (scene.current && !ready && !firstFrame) {
        // Keep the poster until the scene's first render has reached the canvas.
        firstFrame = requestAnimationFrame(() => {
          firstFrame = requestAnimationFrame(() => {
            ready = true;
            setStatus("ready");
            onSnapshot?.(el.toDataURL("image/webp", 0.94));
          });
        });
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      activate();
    });
    const resize = new ResizeObserver(() => scene.current?.resize());
    resize.observe(el);
    observer.observe(el);
    document.addEventListener("visibilitychange", activate);
    return () => {
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", activate);
      cancelAnimationFrame(firstFrame);
      scene.current?.dispose();
      if (onSnapshot && scene.current)
        el.getContext("webgl2")
          ?.getExtension("WEBGL_lose_context")
          ?.loseContext();
      scene.current = null;
    };
  }, [setup, onSnapshot]);
  return (
    <div
      data-instrument={status}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 180,
        aspectRatio: "1.65",
        isolation: "isolate",
      }}
    >
      {status !== "ready" && (
        <span
          role="status"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            font: "11px monospace",
            whiteSpace: "nowrap",
          }}
        >
          {status === "fallback" ? "Enable WebGL to play" : "Loading…"}
        </span>
      )}
      <canvas
        ref={canvas}
        tabIndex={focusable && status === "ready" ? 0 : -1}
        role="group"
        aria-label={description}
        style={{
          display: "block",
          position: "absolute",
          width: "100%",
          height: "100%",
          inset: 0,
          touchAction: "pan-y",
          opacity: status === "ready" ? 1 : 0,
          transition: "opacity .32s",
        }}
      />
    </div>
  );
}

export type Cap = {
  code: string;
  label: string;
  width: number;
  x: number;
  y: number;
  text?: string;
  shift?: string;
  group: "main" | "modifier" | "accent";
};

type KeySpec = Pick<Cap, "code" | "label" | "width" | "text" | "shift">;
const special = (code: string, label: string, width = 1): KeySpec => ({
  code,
  label,
  width,
});
const letters = (keys: string) =>
  Array.from(keys, (letter) => ({
    code: "Key" + letter,
    label: letter,
    text: letter.toLowerCase(),
    shift: letter,
    width: 1,
  }));
const punctuation: Record<string, string> = {
  "-": "Minus",
  "=": "Equal",
  "[": "BracketLeft",
  "]": "BracketRight",
  "\\": "Backslash",
  ";": "Semicolon",
  "'": "Quote",
  ",": "Comma",
  ".": "Period",
  "/": "Slash",
  "`": "Backquote",
};
const symbols = (keys: string, shifted: string) =>
  Array.from(keys, (text, i) => ({
    code: punctuation[text] ?? "Digit" + text,
    label: text,
    text,
    shift: shifted[i],
    width: 1,
  }));
const digits = symbols("1234567890", "!@#$%^&*()");

export function keyboardLayout(
  compact: boolean,
  alternate = false,
  violet = false,
): Cap[] {
  const shift = special("ShiftLeft", "⇧", 1.5),
    caps = special("CapsLock", "⇪"),
    enter = special("Enter", "↵", 1.5),
    del = special("Backspace", "⌫"),
    left = special("ArrowLeft", "←"),
    right = special("ArrowRight", "→"),
    up = special("ArrowUp", "↑"),
    down = special("ArrowDown", "↓");
  const rows: KeySpec[][] = compact
    ? [
        digits,
        alternate
          ? symbols("-=[]\\;',./", '_+{}|:"<>?')
          : letters("QWERTYUIOP"),
        [
          ...(alternate
            ? [
                ...symbols("`", "~"),
                special("Home", "Home", 2),
                up,
                special("End", "End", 2),
                special("Delete", "Del", 2),
                special("Light", "☼"),
              ]
            : letters("ASDFGHJKL")),
          del,
        ],
        [
          shift,
          ...(alternate
            ? [
                special("Escape", "Esc", 2),
                down,
                special("Tab", "Tab", 2),
                special("ControlLeft", "Ctrl", 2),
              ]
            : letters("ZXCVBNM")),
          enter,
        ],
        [
          special("Layer", alternate ? "ABC" : "#+=", 1.5),
          caps,
          special("Space", "", 4.5),
          ...(alternate ? [special("AltLeft", "Alt")] : symbols(".", ">")),
          left,
          right,
        ],
      ]
    : [
        [
          special("Escape", "Esc"),
          ...digits,
          ...symbols("-=", "_+"),
          special("Backspace", "⌫", 2),
          special("Volume", ""),
        ],
        [
          special("Tab", "Tab", 1.5),
          ...letters("QWERTYUIOP"),
          ...symbols("[]", "{}"),
          { ...symbols("\\", "|")[0], width: 1.5 },
          special("Delete", "Del"),
        ],
        [
          special("CapsLock", "Caps", 1.75),
          ...letters("ASDFGHJKL"),
          ...symbols(";'", ':"'),
          special("Enter", "Enter  ↵", 2.25),
          violet ? special("PageUp", "PgUp") : special("Home", "Home"),
        ],
        [
          special("ShiftLeft", "⇧  Shift", 2.25),
          ...letters("ZXCVBNM"),
          ...symbols(",./", "<>?"),
          special("ShiftRight", "Shift", 1.75),
          up,
          violet ? special("PageDown", "PgDn") : special("End", "End"),
        ],
        [
          special("ControlLeft", "Ctrl", 1.25),
          special("MetaLeft", "⌘", 1.25),
          special("AltLeft", "Alt", 1.25),
          special("Space", "", 6.25),
          special("AltRight", "Alt"),
          special("Light", "☼"),
          special("ControlRight", "Ctrl"),
          left,
          down,
          right,
        ],
      ];
  return rows.flatMap((row, y) => {
    let edge = -(compact ? 10 : 16) / 2;
    return row.map((key): Cap => {
      const x = edge + key.width / 2;
      edge += key.width;
      const group = ["Escape", "Enter"].includes(key.code)
        ? "accent"
        : key.text || key.code === "Space"
          ? "main"
          : "modifier";
      return { ...key, x, y: 2 - y, group };
    });
  });
}

export type EditState = { value: string; start: number; end: number };
// Use the same caret rules for virtual keys and repeat, independent of WebGL.
export function editKey(
  state: EditState,
  key: Cap,
  shift: boolean,
  caps: boolean,
): EditState {
  const { value, start, end } = state;
  const move = (at: number) => ({ value, start: at, end: at });
  const put = (text: string, a = start, b = end) => {
    if (value.length - b + a + text.length > 500) return state;
    return {
      value: value.slice(0, a) + text + value.slice(b),
      start: a + text.length,
      end: a + text.length,
    };
  };
  const previous =
    start - (value.slice(0, start).match(/[\s\S]$/u)?.[0].length ?? 0);
  const next = end + (value.slice(end).match(/^[\s\S]/u)?.[0].length ?? 0);
  const line = start ? value.lastIndexOf("\n", start - 1) + 1 : 0;
  const lineEnd = (from: number) =>
    value.indexOf("\n", from) < 0 ? value.length : value.indexOf("\n", from);
  switch (key.code) {
    case "PageUp":
      return move(0);
    case "PageDown":
      return move(value.length);
    case "Space":
      return put(" ");
    case "Tab":
      return put("\t");
    case "Enter":
      return put("\n");
    case "Backspace":
      return put("", start === end ? previous : start, end);
    case "Delete":
      return put("", start, start === end ? next : end);
    case "ArrowLeft":
      return move(start === end ? previous : start);
    case "ArrowRight":
      return move(start === end ? next : end);
    case "Home":
      return move(line);
    case "End":
      return move(lineEnd(start));
    case "ArrowUp": {
      if (!line) return move(0);
      const lastStart = line > 1 ? value.lastIndexOf("\n", line - 2) + 1 : 0;
      return move(Math.min(line - 1, lastStart + start - line));
    }
    case "ArrowDown": {
      const nextLine = Math.min(value.length, lineEnd(start) + 1);
      return move(Math.min(lineEnd(nextLine), nextLine + start - line));
    }
  }
  if (!key.text) return state;
  const upper = key.code.startsWith("Key") ? shift !== caps : shift;
  return put((upper && key.shift) || key.text);
}

// Stable ordering keeps colour choices attached to the same key across layouts.
export const paintKeys = [
  ...keyboardLayout(false).map((k) => k.code),
  "Layer",
  "Backquote",
];
export const capColors = [
  "#f0eee8",
  "#aaa9a3",
  "#292b2d",
  "#ed5929",
  "#4563b4",
  "#8ea59a",
  "#efc672",
  "#aca0ff",
];
export function paintSlot(code: string) {
  return paintKeys.indexOf(
    code === "PageUp" ? "Home" : code === "PageDown" ? "End" : code,
  );
}
export function paintKey(paint: string, code: string, color: number) {
  const slot = paintSlot(code);
  if (slot < 0) return paint;
  const values = paint.padEnd(paintKeys.length, "0").split("");
  values[slot] = String(color);
  return values.join("").replace(/0+$/, "");
}

// Keep the model's own framing as the origin, including responsive framing and live tilts.
export function sceneControls(
  scene: THREE.Scene,
  camera: THREE.OrthographicCamera | THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
) {
  const exposure = renderer.toneMappingExposure;
  const density = renderer.getPixelRatio();
  const maps = renderer.shadowMap.enabled;
  const materials = new Map<THREE.MeshStandardMaterial, [number, number]>();
  const lights = new Map<THREE.Light, number>();
  const shadows = new Set<THREE.Material>();
  const offset = new THREE.Spherical();
  const target = new THREE.Vector3();
  let azimuth = 0,
    elevation = 0,
    last = "";
  const canvas = renderer.domElement;
  // Only the playground opts into frame sampling. An idle scene never schedules a frame for statistics.
  scene.onAfterRender = () => {
    if (canvas.hasAttribute("data-meter"))
      canvas.dispatchEvent(new Event("scene-frame", { bubbles: true }));
  };
  function position(x: number, y: number, z: number, aim = 0) {
    target.set(0, aim, 0);
    offset.setFromCartesianCoords(x, y - aim, z);
    offset.theta += azimuth;
    offset.phi -= elevation;
    offset.makeSafe();
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function sync(v: Settings) {
    const {
      studioYaw = 0,
      studioPitch = 0,
      studioZoom = 100,
      studioLight = 100,
      studioMaterial = "original",
      studioShadows = true,
      studioQuality = "auto",
    } = v;
    const key = [
      studioYaw,
      studioPitch,
      studioZoom,
      studioLight,
      studioMaterial,
      studioShadows,
      studioQuality,
    ].join();
    if (key === last) return false;
    last = key;
    azimuth = THREE.MathUtils.degToRad(Number(studioYaw));
    elevation = THREE.MathUtils.degToRad(Number(studioPitch));
    camera.zoom = Number(studioZoom) / 100;
    camera.updateProjectionMatrix();
    const ratio =
      studioQuality === "eco"
        ? 1
        : studioQuality === "high"
          ? Math.min(2.5, Math.max(1.5, devicePixelRatio))
          : density;
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled = maps && !!studioShadows;
    scene.traverse((node) => {
      if (node.userData.softShadow && node instanceof THREE.Mesh)
        shadows.add(node.material);
      if (node instanceof THREE.Light && !lights.has(node))
        lights.set(node, node.intensity);
      if (!(node instanceof THREE.Mesh)) return;
      for (const m of Array.isArray(node.material)
        ? node.material
        : [node.material]) {
        if (
          m instanceof THREE.MeshStandardMaterial &&
          !m.transparent &&
          !materials.has(m)
        )
          materials.set(m, [m.metalness, m.roughness]);
      }
    });
    for (const material of shadows) material.colorWrite = !!studioShadows;
    const intensity = Number(studioLight) / 100;
    if (renderer.toneMapping === THREE.NoToneMapping) {
      for (const [light, base] of lights) light.intensity = base * intensity;
    } else renderer.toneMappingExposure = exposure * intensity;
    for (const [m, [metal, rough]] of materials) {
      if (studioMaterial === "matte") {
        m.metalness = metal * 0.15;
        m.roughness = 0.78;
      } else if (studioMaterial === "polished") {
        m.metalness = 0.48 + metal * 0.42;
        m.roughness = 0.16;
      } else if (studioMaterial === "satin") {
        m.metalness = 0.32;
        m.roughness = 0.38;
      } else {
        m.metalness = metal;
        m.roughness = rough;
      }
    }
    return true;
  }
  return { sync, position };
}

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

// Short independent impacts for the downstroke and the return spring.
// Cache the waveforms so chords and rapid typing never need network requests.
export function keyImpact(
  rate: number,
  profile: string,
  wide: boolean,
  up: boolean,
) {
  const length = Math.ceil(rate * 0.115),
    samples = new Float32Array(length);
  const click = profile === "clicky",
    soft = profile === "silent";
  const pitch =
    (wide ? 0.77 : 1) * (up ? 1.52 : 1) * (click ? 1.25 : soft ? 0.78 : 1);
  let previous = 0,
    low = 0;
  for (let i = 0; i < length; i++) {
    const time = i / rate;
    const noise = Math.random() * 2 - 1;
    low += 0.19 * (noise - low);
    const high = noise - previous;
    previous = noise;
    const t = time * pitch;
    const shell =
      0.34 * Math.sin(t * 2 * Math.PI * 338) * Math.exp(-time * 78) +
      0.27 * Math.sin(t * 2 * Math.PI * 586) * Math.exp(-time * 125) +
      0.19 * Math.sin(t * 2 * Math.PI * 1260) * Math.exp(-time * 230);
    const contact =
      (0.33 * noise + 0.22 * high) * Math.exp(-time * 670) +
      0.43 * low * Math.exp(-time * 106);
    const snap =
      click && time > 0.0045
        ? high * 0.44 * Math.exp(-(time - 0.0045) * 420)
        : 0;
    const rattle =
      wide && time > 0.003 ? noise * 0.19 * Math.exp(-(time - 0.003) * 152) : 0;
    samples[i] =
      (shell + (soft ? 0.19 : 1) * (contact + rattle + snap)) *
      (up ? 0.46 : 0.84) *
      (soft ? 0.58 : 1);
  }
  return samples;
}

export function keySounds() {
  let ctx: AudioContext | undefined;
  const buffers = new Map<string, AudioBuffer>();
  const voices = new Set<AudioBufferSourceNode>();
  const silence = () => {
    for (const voice of voices) voice.stop();
    voices.clear();
  };
  return {
    play(
      profile: string,
      volume: number,
      width: number,
      x: number,
      up: boolean,
    ) {
      if (!volume || !window.AudioContext) return;
      try {
        // Called synchronously on a user gesture to unlock audio on mobile.
        ctx ??= new AudioContext();
        if (ctx.state === "suspended") void ctx.resume().catch(() => {});
        const wide = width >= 1.9,
          key = [profile, wide, up].join("-");
        let buffer = buffers.get(key);
        if (!buffer) {
          const samples = keyImpact(ctx.sampleRate, profile, wide, up);
          buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
          buffer.getChannelData(0).set(samples);
          buffers.set(key, buffer);
        }
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = buffer;
        source.playbackRate.value =
          1 + x * 0.01 + (Math.random() - 0.5) * 0.085;
        gain.gain.value = Math.min(volume, 100) * 0.005;
        source.connect(gain);
        if (ctx.createStereoPanner) {
          const pan = ctx.createStereoPanner();
          pan.pan.value = x * 0.055;
          gain.connect(pan).connect(ctx.destination);
        } else gain.connect(ctx.destination);
        if (voices.size >= 16) {
          const oldest = voices.values().next().value!;
          oldest.stop();
          voices.delete(oldest);
        }
        source.onended = () => voices.delete(source);
        voices.add(source);
        source.start();
      } catch {
        /* Typing still works when the browser blocks audio. */
      }
    },
    silence,
    dispose() {
      silence();
      buffers.clear();
      if (ctx) void ctx.close().catch(() => {});
    },
  };
}

export function connectKeyboard(
  canvas: HTMLCanvasElement,
  initial: Settings,
  change: (s: Settings) => void,
  field: HTMLTextAreaElement,
  tools: { brush: number; output?: (text: string) => void },
): Machine {
  const values = { ...initial };
  const model = keyboardModel(canvas, values);
  const audio = keySounds();
  const codes = new Map(keyboardLayout(false).map((cap) => [cap.code, cap]));
  for (const cap of keyboardLayout(false, false, true))
    codes.set(cap.code, cap);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController(),
    opts = { signal: events.signal };
  const touch = document.createElement("div");
  touch.style.cssText =
    "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);touch-action:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent";
  touch.setAttribute("aria-hidden", "true");
  canvas.parentElement!.appendChild(touch);
  let active = false,
    frame = 0,
    last = 0,
    sticky = false,
    lock = false;
  const physical = new Set<string>();
  type Contact = {
    key?: Cap;
    start: number;
    volume: number;
    moved: boolean;
    used: boolean;
    repeat?: number;
  };
  const fingers = new Map<number, Contact>();
  const held = (code: string) =>
    physical.has(code) ||
    Array.from(fingers.values()).some((c) => c.key?.code === code);
  const shifted = () => sticky || held("ShiftLeft") || held("ShiftRight");
  function draw(now: number) {
    frame = 0;
    if (!active) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (model.draw(dt, now, reduced.matches)) wake();
    else last = 0;
  }
  function wake() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const area = model.resize();
    if (area) {
      touch.style.width = area.width + "px";
      touch.style.height = area.height + "px";
    }
    wake();
  }
  function sync(patch: Settings) {
    const layoutChanged = [
      "layout",
      "angle",
      "turn",
      "keycaps",
      ...Object.keys(patch).filter((k) => k.startsWith("studio")),
    ].some((k) => k in patch && patch[k] !== values[k]);
    Object.assign(values, patch);
    if (!values.sound) audio.silence();
    if (layoutChanged) resize();
    model.sync();
    wake();
  }
  function set(patch: Settings) {
    sync(patch);
    change({ ...values });
  }
  function sound(key: Cap, up = false) {
    if (values.sound)
      audio.play(
        String(values.switchType),
        Number(values.volume),
        key.width,
        key.x,
        up,
      );
  }
  function press(key: Cap) {
    model.down.add(key.code);
    model.holdUntil.set(key.code, performance.now() + 85);
    model.modifiers(shifted(), lock);
    sound(key);
    wake();
  }
  function release(key: Cap) {
    if (!held(key.code) && model.down.delete(key.code)) sound(key, true);
    model.modifiers(shifted(), lock);
    wake();
  }
  // Programmatic selection changes don't scroll a textarea like native typing.
  function revealCaret() {
    if (
      field.scrollWidth <= field.clientWidth &&
      field.scrollHeight <= field.clientHeight
    )
      return;
    if (
      field.selectionEnd === field.value.length &&
      !field.value.includes("\n")
    ) {
      field.scrollLeft = field.scrollWidth;
      return;
    }
    const lines = field.value.slice(0, field.selectionEnd).split("\n");
    const style = getComputedStyle(field);
    field.scrollTop = (lines.length - 1) * parseFloat(style.lineHeight);
    if (field.scrollWidth <= field.clientWidth) return;
    // Match the field's proportional font, kerning and tabs, even after edits
    // in the middle of a long line.
    const ruler = document.createElement("span");
    Object.assign(ruler.style, {
      position: "absolute",
      visibility: "hidden",
      whiteSpace: "pre",
      font:
        style.font ||
        `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
      letterSpacing: style.letterSpacing,
      tabSize: style.tabSize,
    });
    ruler.textContent = lines[lines.length - 1];
    field.after(ruler);
    const x = ruler.offsetWidth;
    ruler.remove();
    const width =
      field.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);
    if (x < field.scrollLeft) field.scrollLeft = x;
    else if (x + 2 > field.scrollLeft + width) field.scrollLeft = x + 2 - width;
  }
  function edit(key: Cap) {
    const text = field.value;
    let a = field.selectionStart,
      b = field.selectionEnd;
    const control =
      held("ControlLeft") || held("ControlRight") || held("MetaLeft");
    if (control && key.code === "KeyA") {
      field.select();
      return;
    }
    if (control && key.code === "Backspace" && a === b)
      a = text.slice(0, a).replace(/\S+\s*$/, "").length;
    const next = editKey(
      { value: text, start: a, end: b },
      key,
      shifted(),
      lock,
    );
    if (next.value !== text) {
      field.value = next.value;
      tools.output?.(next.value);
    }
    field.setSelectionRange(next.start, next.end);
    revealCaret();
  }
  function strike(key: Cap) {
    for (const c of fingers.values()) {
      if (c.key?.code.startsWith("Shift") && !key.code.startsWith("Shift"))
        c.used = true;
    }
    press(key);
    if (tools.brush >= 0 && key.code !== "Layer") {
      set({ paint: paintKey(String(values.paint), key.code, tools.brush) });
      return;
    }
    switch (key.code) {
      case "CapsLock":
        lock = !lock;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        break;
      case "Layer":
        model.layer();
        break;
      case "Light":
        set({ backlight: !values.backlight });
        break;
      case "Escape":
        sticky = false;
        field.blur();
        break;
      default:
        edit(key);
        if (key.text || key.code === "Space") sticky = false;
    }
    model.modifiers(shifted(), lock);
  }
  function repeat(contact: Contact) {
    const key = contact.key;
    if (
      !key ||
      tools.brush >= 0 ||
      !(
        key.text ||
        key.code.startsWith("Arrow") ||
        ["Space", "Backspace", "Delete"].includes(key.code)
      )
    )
      return;
    const tick = () => {
      if (!active || contact.key !== key || tools.brush >= 0) return;
      edit(key);
      contact.repeat = window.setTimeout(tick, 75);
    };
    contact.repeat = window.setTimeout(tick, 470);
  }
  function down(e: PointerEvent) {
    if (!active || e.button !== 0 || fingers.has(e.pointerId)) return;
    const key = model.pick(e.clientX, e.clientY);
    if (!key) return;
    e.preventDefault();
    touch.setPointerCapture(e.pointerId);
    field.focus({ preventScroll: true });
    const contact = {
      key,
      start: e.clientX - e.clientY,
      volume: Number(values.volume),
      used: false,
      moved: false,
    };
    fingers.set(e.pointerId, contact);
    if (key.code !== "Volume") {
      strike(key);
      repeat(contact);
    }
  }
  function move(e: PointerEvent) {
    if (!active) return;
    const finger = fingers.get(e.pointerId);
    if (finger?.key?.code === "Volume") {
      const delta = e.clientX - e.clientY - finger.start;
      if (Math.abs(delta) > 3) finger.moved = true;
      if (finger.moved)
        set({
          volume: Math.max(0, Math.min(100, Math.round(finger.volume + delta))),
          sound: true,
        });
      return;
    }
    const key = model.pick(e.clientX, e.clientY);
    if (!finger) {
      if (e.pointerType === "mouse") {
        touch.style.cursor =
          key?.code === "Volume" ? "ew-resize" : key ? "pointer" : "default";
        if (model.hover(key?.code ?? "")) wake();
      }
      return;
    }
    if (
      key?.code === finger.key?.code ||
      finger.key?.code === "Layer" ||
      (tools.brush < 0 && finger.key?.code.startsWith("Shift"))
    )
      return;
    clearTimeout(finger.repeat);
    const prev = finger.key;
    finger.key = key?.code === "Volume" ? undefined : key;
    if (prev) release(prev);
    finger.moved = true;
    if (finger.key) {
      strike(finger.key);
      repeat(finger);
    }
  }
  function end(e: PointerEvent) {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    fingers.delete(e.pointerId);
    clearTimeout(finger.repeat);
    const key = finger.key;
    if (!key) return;
    if (
      e.type === "pointerup" &&
      !finger.moved &&
      !finger.used &&
      tools.brush < 0
    ) {
      if (key.code.startsWith("Shift")) sticky = !sticky;
      if (key.code === "Volume") {
        set({
          sound: !values.sound || !values.volume,
          volume: values.volume || 58,
        });
        sound(key);
      }
    }
    release(key);
  }
  function keydown(e: KeyboardEvent) {
    if (!active || e.isComposing || e.key === "Tab") return;
    // Leave native text editing, selection, IME and browser shortcuts intact.
    const key = codes.get(e.code);
    if (!key) return;
    if (!e.repeat) {
      physical.add(e.code);
      if (e.code === "CapsLock") lock = e.getModifierState("CapsLock");
      press(key);
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (tools.brush >= 0) {
      e.preventDefault();
      if (!e.repeat)
        set({ paint: paintKey(String(values.paint), key.code, tools.brush) });
    } else if (
      (sticky ||
        (lock && !e.getModifierState("CapsLock")) ||
        Array.from(fingers.values()).some((f) =>
          f.key?.code.startsWith("Shift"),
        )) &&
      key.text
    ) {
      e.preventDefault();
      edit(key);
      sticky = false;
      model.modifiers(shifted(), lock);
    }
  }
  function keyup(e: KeyboardEvent) {
    if (!physical.delete(e.code)) return;
    const key = codes.get(e.code);
    if (key) release(key);
  }
  function cancel() {
    for (const finger of fingers.values()) clearTimeout(finger.repeat);
    fingers.clear();
    physical.clear();
    sticky = false;
    model.down.clear();
    model.holdUntil.clear();
    model.modifiers(false, lock);
    model.hover("");
    model.sync();
    audio.silence();
    wake();
  }
  touch.addEventListener("pointerdown", down, opts);
  touch.addEventListener("pointermove", move, opts);
  touch.addEventListener(
    "pointerleave",
    () => {
      model.hover("");
      wake();
    },
    opts,
  );
  for (const event of [
    "pointercancel",
    "pointerup",
    "lostpointercapture",
  ] as const)
    touch.addEventListener(event, end, opts);
  touch.addEventListener("contextmenu", (e) => e.preventDefault(), opts);
  field.addEventListener("keydown", keydown, opts);
  field.addEventListener("keyup", keyup, opts);
  field.addEventListener("input", () => tools.output?.(field.value), opts);
  field.addEventListener("blur", cancel, opts);

  window.addEventListener("blur", cancel, opts);
  reduced.addEventListener("change", wake, opts);
  resize();
  return {
    resize,
    sync,
    command(name) {
      if (name === "clear") {
        field.value = "";
        tools.output?.("");
      }
    },
    setActive(next) {
      active = next;
      if (active) wake();
      else {
        cancel();
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      cancel();
      events.abort();
      touch.remove();
      audio.dispose();
      model.dispose();
    },
  };
}

export type MechanicalKeyboardProps = InstrumentProps & {
  layout?: "auto" | "full" | "compact";
  keycaps?: "midnight" | "porcelain" | "carbon" | "sand" | "ice";
  accent?: "lavender" | "graphite" | "orange" | "blue" | "sage";
  caseFinish?: "silver" | "black";
  legends?: "sans" | "mono" | "blank";
  spaceLabel?: string;
  switchType?: "thock" | "clicky" | "silent";
  angle?: number;
  turn?: number;
  travel?: number;
  sound?: boolean;
  volume?: number;
  backlight?: boolean;
  paint?: string;
  onTextChange?: (text: string) => void;
};
export default function MechanicalKeyboard({
  layout = "auto",
  keycaps = "midnight",
  caseFinish = "black",
  accent = "lavender",
  legends = "sans",
  spaceLabel = "",
  switchType = "thock",
  angle = 42,
  turn = -35,
  travel = 4,
  volume = 58,
  sound = true,
  backlight = true,
  paint = "",
  onChange,
  onTextChange,
  onSnapshot,
  ...events
}: MechanicalKeyboardProps) {
  const field = React.useRef<HTMLTextAreaElement>(null);
  const [brush, select] = React.useState(-1);
  const tools = React.useRef({ brush, output: onTextChange });
  React.useEffect(() => {
    tools.current.brush = brush;
    tools.current.output = onTextChange;
  }, [brush, onTextChange]);
  // The text buffer belongs to this instance. Only appearance and sound are shared.
  const [local, setLocal] = React.useState<Settings>({});
  const settings: Settings = {
    layout,
    keycaps,
    accent,
    caseFinish,
    legends,
    spaceLabel,
    switchType,
    angle,
    turn,
    travel,
    sound,
    volume,
    backlight,
    paint,
    ...local,
  };
  const change = (next: Settings) => {
    if (!onChange)
      setLocal({
        sound: next.sound,
        volume: next.volume,
        backlight: next.backlight,
        paint: next.paint,
      });
    onChange?.(next);
  };
  const setup = React.useCallback<Setup>(
    (canvas, initial, update) =>
      connectKeyboard(canvas, initial, update, field.current!, tools.current),
    [],
  );
  const labels = [
    "Porcelain",
    "Stone",
    "Graphite",
    "Orange",
    "Blue",
    "Sage",
    "Honey",
    "Lavender",
  ];
  const editing = brush >= 0;
  const muted = !settings.sound || !settings.volume;
  const mode = React.useRef(brush);
  React.useEffect(() => {
    if (mode.current !== brush) field.current?.focus({ preventScroll: true });
    mode.current = brush;
  }, [brush]);
  return (
    <div data-sk-keys={settings.keycaps} data-render={!!onSnapshot}>
      <style>{`
      [data-sk-keys] {display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;isolation:isolate;width:100%;height:100%;min-height:220px;aspect-ratio:1.72;container-type:size;box-sizing:border-box}
      [data-sk-keys] [data-instrument] {min-height:0!important;aspect-ratio:auto!important;flex:0 1 min(54cqw,calc(100cqh - 50px));width:100%}
      [data-sk-keys="midnight"] [data-instrument] {flex-basis:min(78cqw,calc(100cqh - 48px))}
      [data-sk-keys] .sk-key-bar {display:flex;align-items:center;box-sizing:border-box;gap:1px;margin:0 auto;width:min(88%,570px);max-width:100%;flex:0 0 46px;border-bottom:1px solid #8a8a884d;position:relative;z-index:2}
      [data-sk-keys] textarea {font:500 18px/28px system-ui,sans-serif;letter-spacing:-.025em;padding:0 5px;background:none;resize:none;border:0;min-width:0;flex:1;height:28px;color:inherit;outline:none;scrollbar-width:none;white-space:pre;overflow:auto;box-shadow:none}
      [data-sk-keys] textarea::placeholder {color:currentColor;opacity:.52}
      [data-sk-keys] .sk-key-bar:focus-within {border-color:currentColor}
      [data-sk-keys] button {display:grid;place-items:center;cursor:pointer;flex:none;position:relative;width:42px;height:42px;padding:0;background:none;border:0;opacity:.76;color:inherit;border-radius:50%;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
      [data-sk-keys] button:hover, [data-sk-keys] button:focus-visible {opacity:1;background:#8a8a881c}
      [data-sk-keys] button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
      [data-sk-keys] button:active {transform:scale(.92)}
      [data-sk-keys] .sk-paints {display:flex;align-items:center;flex:1;min-width:0;justify-content:space-between}
      [data-sk-keys] .sk-paints button {opacity:1;flex:1 1 0;width:auto;min-width:0;max-width:44px}
      [data-sk-keys] .sk-paints span {box-sizing:border-box;display:block;border-radius:50%;border:1px solid #7775;width:21px;height:21px}
      [data-sk-keys] .sk-paints [aria-pressed=true] span {outline:1.5px solid currentColor;outline-offset:3px}
      [data-sk-keys] [data-hidden=true]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
      [data-sk-keys][data-render=true] .sk-key-bar {display:none}
      [data-sk-keys][data-render=true] [data-instrument] {flex:1}
      @container (width<590px) {
        [data-sk-keys] [data-instrument] {flex-basis:min(60cqw,calc(100cqh - 46px))}
        [data-sk-keys] .sk-key-bar {width:96%;gap:0}
        [data-sk-keys] textarea {font-size:16px}
        [data-sk-keys] button {width:36px}
        [data-sk-keys] .sk-paints span {width:17px;height:17px}
      }
    `}</style>
      <div className="sk-key-bar">
        <textarea
          ref={field}
          aria-label="Keyboard typing area"
          placeholder="Type something…"
          rows={1}
          wrap="off"
          maxLength={500}
          inputMode="none"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          data-hidden={editing}
          tabIndex={editing ? -1 : 0}
        />
        {editing ? (
          <>
            <div
              className="sk-paints"
              role="group"
              aria-label="Choose a colour, then press keys to paint"
            >
              {capColors.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  title={labels[i]}
                  aria-label={"Paint " + labels[i]}
                  aria-pressed={brush === i + 1}
                  onClick={() => select(i + 1)}
                >
                  <span style={{ background: color }} />
                </button>
              ))}
              <button
                type="button"
                aria-label="Erase key colour"
                title="Erase key colour"
                aria-pressed={brush === 0}
                onClick={() => select(0)}
              >
                <span
                  style={{
                    background:
                      "linear-gradient(135deg,transparent 45%,currentColor 46% 54%,transparent 55%)",
                  }}
                />
              </button>
            </div>
            <button
              type="button"
              aria-label="Reset painted keys"
              title="Reset painted keys"
              onClick={() => change({ ...settings, paint: "" })}
            >
              <Glyph path="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              aria-label="Clear typing"
              title="Clear typing"
              onClick={() => {
                field.current!.value = "";
                onTextChange?.("");
                field.current!.focus({ preventScroll: true });
              }}
            >
              <Glyph path="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
            </button>
            <button
              type="button"
              aria-label={muted ? "Enable key sound" : "Mute key sound"}
              title={muted ? "Enable key sound" : "Mute key sound"}
              onClick={() =>
                change({
                  ...settings,
                  sound: !!muted,
                  volume: settings.volume || 58,
                })
              }
            >
              <Glyph
                path={
                  "M3 9h4l5-5v16l-5-5H3Z " +
                  (muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12")
                }
              />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label={editing ? "Finish painting" : "Paint keycaps"}
          title={editing ? "Finish painting" : "Paint keycaps"}
          onClick={() => select(editing ? -1 : 4)}
        >
          <Glyph
            path={
              editing
                ? "M4 12l5 5L20 6"
                : "M9 13 18 3q3-2 3 1l-9 12M9 13q-4 0-4 4l-3 3q10 2 10-4Z"
            }
          />
        </button>
      </div>
      <InstrumentFrame
        {...events}
        settings={settings}
        setup={setup}
        onChange={change}
        onSnapshot={onSnapshot}
        focusable={false}
        description="Mechanical keyboard. Tap the keys or focus the typing area to type. Hold to repeat, slide across keys, or tap Shift before a letter. Drag the dial to change volume."
      />
    </div>
  );
}
function Glyph({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}
