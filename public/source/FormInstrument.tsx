"use client";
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

// A prefiltered, monochrome 64px Three.js RoomEnvironment. Log luminance is
// delta encoded and run-length encoded. Reuse the same pixels across WebGL contexts without
// running a full GGX convolution every time someone switches components.
const softboxes =
  "OgEBAAsBAAcBABf/AAf/AAT/AAP/7gABAgECAgICAgICAgECAgECAQEBAgEBAAEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v/+/v/+/v7+/v7+/f7+/RoBAAMBAAUBAAgBABH/AAL//wACAQAH/wAE/wAD/wABxwCPOQEAAQEABwEABQEACQEADf8ACf8ABf8AA/8AAu7/AQECAgICAgICAgIBAgECAQIBAQEBAQEBAAEBAAEBAAP/AAL//wAB/////v///v/+//7+/v7+/v7+/v7+/v3+/hwAAgEABAEABQEAGP////8AAgEAAQEACP8AA/8AAv/IAI84AQACAQAEAQAEAQAGAQAZ/wAG/wAE/wAD//D+/wEBAgICAgICAgICAgIBAgECAQEBAQEBAAEBAAEBAAP/AAH/AAH//////////v/+/v/+/v7+/v7+/v3+/v3+//8cAQADAQAFAQAGAQAT///9/f8AAQECAQABAQABAQAG/wAD/wACyACPOAACAQADAQADAQAFAQAGAQAS/wAH/wAE/wAD/wAD8f7+/wEBAgIDAgICAgICAgECAQIBAQIBAQABAQEAAwH/AAL/AAH///////7//v/+/v/+/v7+/f7+/v3+/v3//wABHQADAQADAQAFAQAIAQAM/wAB//z8+/4BAgICAQIBAAEBAQABAf8AA/8AAv8AAckAjzcAAgEAAgEAAwEAAwEABAEACgEAB/8ACf8ABf8AA/8AA/8AAfT9/v7/AQECAwICAgICAgICAgECAQIBAQEBAQABAQAF/wAB//////////7//v7+/v7+/v7+/f79/v79//8BARsAAgEAAgEABAEABQEAE//9+/n6/gEDAgICAgICAgIBAAP/AAL/AAL/ygCPNgABAQACAQACAQADAQADAQAGAQAV/wAF/wAD/wAD/wAC///4/f3+/v8BAQIDAgIDAgICAgIBAgECAQEBAQEBAAIBAAH/AAL/AAH////+///+/v/+/v7+/f7+/f7+/f79//8AAQICGAEAAQEAAQEAAwEABAEABgEADv/++/n3+/8BAgECAwIDBAQCAgAE/wAC/wAB/8sAjzUBAAIBAAIBAAIBAAMBAAQBAAcBAAz/AAf/AAT/AAP/AAH/AAH//v/9/f39/v7/AQECAwICAwICAgICAQIBAgEBAQEBAAIBAAL/AAH/AAH///7///7//v7+/v7+/f7+/f79/f7+AAICAgMTAQEBAQEAAgEAAwEABAEAEv/8+ff5/f8BAAEBAQICBAYFBAIB/wAC/wAC/wACywCPNAEAAgEAAQEAAwEAAgEAAwEABQEAFP8ABf8AA/8AAv8AAf/+//79BP39/v39/v8AAQICAgMCAwICAgICAQIBAgEBAQABAQAG/////////v/+/v7+/v79/v3+/f79/v7/AQICAwMNAQIBAQEBAQABAQABAQADAQAFAQAN//36+Pf7AAYBAQQHCAQCAQAB/wAC/wAB/wACzACPMwEAAgEAAQEAAgEAAgEAAwEAAwEABwEACv8AB/8AA/8AA/8AAf/+//79/f4L/f79/f39/f8AAQICAwIDAgICAgICAgECAQEBAQACAQAC/wAB//8AAf7///7+//7+/v3+/f79/v39/v4AAQEBAwMDAwYBAQICAgEBAQEBAAEBAAEBAAQBAA/++/j3+v4BAQAB/wAEBAgIBAMAAv8AAv8AAf8AAf/OAI8yAAEBAAEBAAEBAAIBAAIBAAIBAAMBAAUBABD/AAX/AAP/AAH/AAH//v79/f7+/xD9/v39/fz9/v4AAQICAwIDAgIDAgECAgEBAgEAAQEAAQEAAv8AAf///////v/+/v7+/v3+/f79/f79//8BAgMDAwQCAAEBAQECAQICAQECAQEBAAEBAAEBAAYBAAj///359/j9AQEABP8AAgQHCAUCAAL/AAL/AAH/AAH/zwCPMAEBAAIBAAEBAAEBAAIBAAIBAAIBAAQBABT/AAP/AAP/AAH///3+/f3+//8AARP9/v39/f38/P3/AAECAgMCAwICAgICAgECAQEBAAEBAAT//wAB//7//v/+/v79/v79/v39/f7+AAEBAwMDAwQDAv0AAgEBAQEBAQICAQICAQEBAQAEAQAK//769/j7AAEBAQEAAv8AAwMHBwUCAAL/AAH/AAH/AAH/AAHQAI8vAAEBAQABAQABAQACAQABAQACAQACAQAEAQAGAQAF/wAH/wAD/wAC/wAB///+/fz9/gAB/wEAART+/v3+/fz8/Pz9/wABAgMCAwICAgICAgECAQEBAQAF/wAB///+//7//v79/v79/v39/v3+AAEBAwMEAwQDAwL7AAUBAAEBAQECAgICAgIBAQADAQAK//z49vr/AAECAQEAAf8AAv8AAQMHBwQCAAH/AAH/AAH/AAH/AAH/0gCPLQEAAQEAAQEBAAEBAAIBAAEBAAIBAAIBAAMBAAYBAAb/AAb/AAP/AAL/AAH//v39/P4AAwEAARX+/v3+/f38/Pv8/f8CAgIDAgIDAgECAgEBAQEBAAEBAAL/AAH//////v/+/v7+/f79/v3+/f7/AQIEBAMEAwMDAvoAAv8ABgEAAQECAgMDAwEBAAIBAAr/+/b2/AEBAQIBAAH/AAH/AAICBgcEAQAC/wAB/wAB/wAB///UAI8rAQABAQEAAQEAAQEAAQEAAQEAAQEAAgEAAgEAAwEABgEAA/8AB/8AA/8AAv8AAf///v39/f8AAgEAAQEW/v79/v39/Pz8+/z/AAECAwIDAgICAgICAQEBAQEBAAP/AAH//////v/+/v79/v79/v39/v7/AgMEBAQDAwMDAvkAAv8ABP8ABAEBAgQEAwEAAwEACf/79ff9AQIBAgAE/wACAgUGAwIAAf8AAf//AAH/AAH//9YAjygBAQEAAQEBAAEBAAEBAQABAQACAQABAQACAQADAQAP/wAD/wAC/wAB/wAB/wAB/v39//8AAQEAAgEX/v79/v39/fz7/Pz9AQICAwMCAgICAgIBAgEBAQAF/wAB//7//v/+/v79/v3+/f3+/f4AAQIDBQMEAwMDAgP4AAL/AAT/AAP/AAICBAQDAQEABQEABv779vj+AQECAQEAAv8AAf8AAQIFBQMBAAH/AAH//wAB//8AAf/YAI8mAQABAQEBAAEBAQABAQABAQEAAQEAAgEAAQEAAwEABAEAB/8ABP8AA/8AAf8AAv//AAH+/v7/AAIBAAIBF/7+/v79/f38/Pv8/gABAgMDAgMCAgICAgIBAQEBAQAE//////7//v7+/f7+/f39/v39/gABAgQEBAMDAwMCAvgAAv8ABf8AA/8AAQEDAwMBAQACAQAJ//v3+P8BAQIBAQAB/wAC/wABAQQFAgH/AAH/AAH///8AAf//2wCPIgEBAQEBAAEBAQEAAQEBAAEBAAEBAAEBAAEBAAIBAAQBAAn/AAT/AAH/AAL/AAH/AAH///////8BAAEBAAEBAAEY/v7+/v39/fz8/Pz9AQIDAgMDAgIDAgIBAgEBAQABAQAC/wAB///+//7+/v7+/f3+/f39/f3+AAECBAQEAwMDAgMC9wAD/wAE/wAD/wABAQICAgEBAAIBAAn//Pf5AAEBAQECAQAB/wAB/wACAQMDAgAC//8AAf////8AAf/eAI8eAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAgEAAQEABAEAB/8AA/8AAv8AAv8AAf//AAH//wAB/wABAQEAAQEAAQEAARj+//7+/f39/fz7/P4AAQIDAwMDAgMCAgICAQECAAEBAAEB/wAB//////7+/v7+/v39/f79/f39/QABAwMEBAMDAwICAvcAA/8ABf8AA/8AAQECAQEAAQEAAwEAB//8+fr/AQIBAgAE/wAB/wECAgEAAv////8AAf/////iAI8aAQEBAQEBAQEBAQABAQEBAAEBAQABAQABAQACAQACAQAK/wAD/wAB/wAB/wAB/wAB//8AAf8AAQEBAQEBAQABAQABGP/+/v7+/f39/Pv8/gECAwMDAgMDAgICAgIBAQEBAAT////+//7+/f79/v39/f39/f3+/wMEBAMDAwIDAgL2AAT/AAT/AAP/AAQBAAEBAAIBAAn8+vsAAQEBAgEBAAL/AAL/AAEBAQAC/////////////+cAjxUBAQEBAQEBAQEBAQEBAQABAQEAAQEBAAEBAAIBAAMBAAf/AAP/AAH/AAH/AAH//wAB////AAEBAgIDAQEBAAEBAAEZ/v/+/v79/f38/Pz9AQIDAwMDAwIDAgICAgECAQABAQAC///////+/v79/v39/v39/P39/f7/AwQDBAMDAgICAvYABP8ABf8AA//+//8AAQEAAQEAAwEABv/++/0AAQEBAgEBAAL/AAH/AAL/AAH////////+///////sAI8PAQEBAQIBAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAwEABv8AA/8AAf8AAf8AAf//AAH/////AAECAwUDAgEBAAEBAAEZ//7+/v7+/f38/Pz9AQIEAwMDAgMDAgICAgIBAQEABP///v/+/v79/v39/f39/fz9/f0AAQMEAwQDAgIDAgH2AAX/AAX/AAL+/vz+AAIBAAEBAAIBAAf+/f4BAQECAQEAAf8AAv8AAf/+/v7+/v////////7///IAjwsAAQEAAQEBAgEBAQEBAQEBAQEBAAEBAQEAAQEAAQEAAgEACP8AAv8AAf8AAf//AAH//////wACAwUHBAIBAQABAQABGf/+//7+/f78/fv9/QEDAwMDAwMDAgMCAgICAQEBAQAB/wAB/////v7+/f79/f39/f39/P39/QABAwMEAwMDAgICAfYABv8ABf8AAf78+/z/AAEBAAEBAAEBAAQBAAH/AAL/AAEBAQECAQEAAv8AAf8AAf7++/z9//7///////////cAjwn/AAIBAQEBAQEBAQEBAQEBAQEBAAEBAQABAQABAQADAQAF/wAC/wAB/wAB//8AAf///////wABAQQHCAUCAgACAQABGf/+//7+/v39/Pz8/gECBAMDAwMDAwMCAgICAQEBAQAC//////7+/v3+/f39/fz9/fz9/P4AAQIEBAMCAwICAgH2AAf/AAX//vv5+v8AAgEBAAIBAAYBAAEBAQIBAgQCAQAC//7+//78+vr9/v/+//////////wAjwn+/wACAQEBAgEBAQEBAQEBAQEBAAEBAQABAQABAQACAQAG/wAC/wAB/wAB//8AAf///////wABAQQJCQUDAQACAQABGf/+//7+/v39/fz8/gABAwQDAwMEAwIDAwICAgEBAQEAAv////7//f7+/f39/f38/fz9/P39AAEDAwQDAwICAgIB9gAI/wAE//77+Pn+AAEBAAEBAAEBAAIBAAUBAgIDAwYHBAEAAf/++/z9/Pv4+f3+/v///////////gCPCv7//wEAAQIBAQEBAQECAQEBAQEAAQEBAQABAQABAQACAQAG/wAC/wAB/wAB////AAH///////8BBQkJBQMBAAEBAAIZ//7//v7+/v38/Pz+AQMDBAMDBAMDAgMCAwECAQEBAAL////+/v7+/f39/f38/f38/P38/gABAgQDAwMCAgICAfYACv8AAv/++/j5/gABAQEAAQEAAgEABgECAwYICQYEAAL//Pr7+/r3+Pn+/v///v////////4Ajwv+//8BAQEBAQIBAQEBAQECAQABAQEBAQABAQABAQABAQAI/wAB/wAB/wAB////AAH////+/wABAQQJCQUDAQABAQACGf7///7+/v79/Pz9/gABAwQDBAMDBAMCAwMCAgECAQAE//7+/v7+/f39/fz9/fz8/fz8/gABAgQDAwMCAgIBAvYAC/8AAv77+Pn+AAEBAQABAQABAQAHAQEDCQwIBAIAAf/+/Pr7+vf3+P3+/v////7///////0Ajw3+/gACAQECAQECAQEBAQIBAQEBAAEBAQEAAQEAAQEACv8AAf8AAf///wAB///////+AAEBBAkIBgIBAAEBAAIY///+//7+/v38/fz+AQIEBAMEAwMDAwMDAgICAQEBAAH/AAH//v/9/v79/f38/fz9/P38/P39AAECBAMDAwICAQIC9gAN//77+Pr+AQABAQEAAgEAAwEAAf8AAgECCQsGAgAC//36+vz7+Pn9/v7////+///+///+/QCPDv7//wEBAQECAQECAQEBAgEBAQEBAAEBAQABAQABAQACAQAE/wAC/wAB/wAB//8AAf////////4AAgUICQUCAQEAAxj//v///v79/vz8/f4BAgQEAwQDBAMDAwIDAgECAQABAf8AAf/+/v7+/f39/f38/fz8/fz8/P4AAQIEAwMCAgICAgH3AA3//vz4+v4BAQABAQABAQACAQAF/wABAQQHAwAD/v36/P39/f3///7///7//v///v/+/ACPEP7+AAIBAgECAQECAQECAQEBAQEBAQABAQEAAQEAAgEABv8AAv8AAf//AAH//////////gACBAkIBQMAAQEAAxf////+/v7+/f38/P4BAwQEAwQDBAMDAwMCAgIBAQEAAv////7+/f39/f39/P38/Pz9/Pz9AAEDAwQDAgICAgEB+AADAQAD/wAG/vv5+v8AAQEAAQEBAAIBAAf/AAEBAQH//wAB//79/v///v///v///v/+///+//7++wCPEf7//wEBAQIBAgECAQECAQEBAQEBAQEAAQEAAQEAAQEACP8AAf8AAf8AAf///////////gACBAgIBQMBAAQW/////v/+/f78/fz+AQMEAwQEAwMEAwMDAgICAgYRCvrw9v3+/v39/f39/P38/fz8/Pz9/QABAgQDAwICAgIBAvgAAQEACv8AAf78+Pv/AAEBAQABAQABAQAJ/wAB/wAB/wAB/////////v////7///7//v/+//7+/voAjxP+/gACAgECAQIBAgEBAgEBAQEBAQEBAAEBAQABAQAEAf8ABP8AAf//AAH///////////7/AQQHCQUCAQADARQAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICARYnFPzk3PL+/f79/f38/fz9/Pz8/fz8/QABAwMDAwMCAQICAfkBAAz///v5+/8AAQEBAAEBAAEBAAMBAAH/AAP/AAH/AAH//wAB///////+/////v/+//7//v/+/v7++QCPFP7//wEBAgECAgEBAgECAQEBAQEBAQEBAAEBAAEBAAIBAAT/AAL/AAH/AAH////////////+/wEDCAgFAgEAAwETAAH+///+/v79/fz8/gEDBAQEAwQDBAMDAwICAgIgMBn/5dPh+/79/f39/fz9/Pz8/fz8/P0AAQMDBAIDAgECAgH6AQAN/vz5+/8AAQEBAAEBAAEBAAIBAAL/AAP/AAH/AAH//wAB///////+///+///+//7+//7//v7+9wCPFv7+AAEBAQIBAgECAQIBAQIBAQEBAQEBAQABAQABAQACAQAF/wAB/wAB/wAB/////////////v8AAQQGCAUCAQEAAxMAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICAR4xGwAB5dPh+v3+/f39/fz8/fz8/fz8/P0AAQMDAwMDAgECAgH7AAEBAAP/AAj+/Pr7AAIBAQEAAQEAAwEAA/8AAv8AAv///wAB///////+///+//7//v/+//7+/v7+9gCPF/7/AAICAQIBAgIBAgEBAgEBAQEBAQEBAAEBAAEBAAEBAAb/AAL//wAB///////////+//8AAQIEBgUDAgEBAAIU//////7+/f78/fz+AQMEAwQEAwQDAwMDAgMBAhApGgAB5dnu/f79/v38/f38/P38/Pz9/P0AAQIEAwMCAgICAQL6AAX/////AAEBAAP//fz9AAIBAQEAAQEAAgEABP8AA/8AAf///wAB//////7////+//7//v7//v7//v3+9QCPGf7//wEBAgECAgECAQIBAgEBAQEBAQEBAAEBAQACAQAG/wAC//8AAf///////////v////8CBAMDAwIBAAEBGf////7+/v79/fz9/gEDAwQEAwQDAwMDAwIDAQIEFBYAAerr+/7+/v39/fz9/P38/P38/Pz+/wMEAwMCAgICAQH2/wABAQAB//7+/v8BAAEBAQAC////AQABAQEBAAEBAAIBAAT/AAP/AAH///8AAf////7////+//7//v/+/v/+/v7+/vMAjxr+/wACAgECAgECAgECAQECAQEBAQEBAQABAQEAAgEABv8AAv//AAH//////////v///v/+AAIBAQICAQABAST//v///v7+/fz9/P4BAwMEBAMEAwMDAwMCAgIBAQQJAAH3+//+/v3+/f38/f38/P38/Pz9/QABAgQDAwMCAQICAev/AAEBAAL+//8AAQECAQEBAQABAQEAAQEBAQEAAQEAAQMJAfz5//8AA/8AAf////8AAf/+//////7//v/+/v/+/v7//f7+8gCPG//+AAEBAQICAQICAQIBAgEBAgEBAQEBAQABAQABAQABAQAG/wAC//8AAf////////7///7//v/+////AAL/AAEBLv////7+/v79/fz8/gEDAwQEAwMEAwMDAgMCAQIBAAEBAAH//v/+/v79/f39/fz9/P38/P38/QABAwMEAgMCAgIBAuAAAgEBAQEAAQEBAQIBAgEBAQEBAQEBAQABAQEDFhoH/v39AAH///767+35///////////+//7//v/+/v/+/v7+/f7xAI8d/v8AAgIBAgICAQICAQECAQECAQEBAQABAQEAAQEAAQEABv8AAf8AAf//AAH//////v////7//v7//v7//v///wABMv////7+/v79/fz8/gEDAwQDBAMDAwMDAgMCAQIBAAP////+/v79/v39/P39/P38/P38/QABAwMEAwICAgICAdwAAQECAQICAQIBAgECAQECAQEBAQEBAQABAQETLh4JAQAC/wAB//7259bl//////////7//v/+//7//v7+/v7+/v3wAI8e//4AAQEBAgICAQICAQIBAgEBAQECAAEBAQEBAAEBAAIBAAT/AAL/AAH///8AAf///v////7//v/+/v/+/v7//v8BMf/+//7//f79/fz8/gECBAMEAwMDAwMDAgICAgEBAQAC/////v7+/f79/f38/f38/fz8/f0AAQMDBAMCAgICAgHdAQEBAgICAQICAQIBAgEBAgEBAQEBAAEBAQQmMx0JAgAF/fbl0NT8///////+///+//7+//7+/v/+/v3+/u4AjyD+//8BAgECAgIBAgIBAgEBAgEBAQEBAQEAAQEAAQEAAgEAAv8AA///AAH///////////7//v/+/v/+/v7//v4AAi///v/+/v7+/fz8/f0BAwMEAwMDAwMDAwICAgECAAEBAAL////+//3+/v39/f38/f38/fz8/gABAgQDAwMCAgICAeAAAQECAgECAgIBAgECAQIBAQECAQABAQEBAQUuMxwKAQAF/vbn0M34/////v////7//v/+/v7//v7+/v79/u0AjyH+/wACAgICAQICAgECAQIBAQIBAQEBAQABAQEAAQEACP8AAf//AAH///////7///7//v/+/v7//v7+//8AAS3//v/+/v79/f38/P4AAQMDBAMDAwMDAwICAgIBAgABAQAC//////7+/v39/v39/P39/P38/f0AAQMDBAMDAgICAgLhAAEBAgICAgECAgECAQIBAgEBAQEBAQEAAQEGMDMbCQIABf7259DN9v///////v///v/+/v/+/v7+/v7+/f7sAI8i/v8AAQEBAgICAgECAgECAQIBAQEBAQEBAQEAAQEAAQEABv8AAf8AAf///wAB//7////+//7//v7//v7+/v7//wABK//+//7+/v39/Pz8/gECAwQDAwMDAgMCAwECAQIAAQEAAv/////+/v7+/f39/f39/f38/fz+AAECBAQDAgMCAgIC4wABAgECAgICAQICAQIBAgEBAgEBAQEAAQEBBi8yGwoBAAX+9ufRzPj//////v///v/+/v/+/v7//v79/v796wCPI/7/AAEBAQICAgICAQICAQIBAQIBAQEBAQEAAQEBAAIBAAT/AAL//wAB/////////v///v/+/v/+/v7+/v/+/wABKf/+/v/9/v39/Pz8/gECAwQDAwIDAwICAwECAQEBAAEB/wAB/////v7+/v3+/f39/f39/P39/QABAgQEAwMEAgMBAeUBAQIBAgICAgECAgECAQIBAQEBAQEBAQABBi8yGgoBAAX+9ufRzPn///////7//v/+//7+/v/+/v7+/f796gCPJP/+AAEBAgECAgICAgECAQIBAgEBAQICAQEAAQEAAgEABf8AAf8AAf///wAB//7////+///+/v/+/v7+/v/+/gACJv7//v7+/f78/fv8/gECAwMDAwMDAgICAgICAQEBAAT///7//v7+/v39/v39/fz9/f39AAEDAwQDAwoJCAAB/dsBAQICAgECAgIBAgIBAgEBAQIBAQEAAQEBBi4xGgkCAAX+9ufRzfr////+///+//7//v7//v7+/v7+/f796QCPJf/+AAEBAgICAQICAgIBAgECAQEECgwIAwABAQAH//v39vz//wAB///////+///+//7//v7+/v/+/v7+AAIj//7+/v7+/fz9+/z+AAEDAwMDAgMDAgICAgIBAgABAQEAAf8AAf/////+/v7+/f79/f39/f39/f0AAQMDBAQDEBYTB/+2AQECAgICAQICAgECAQIBAgEBAQEBAQEAAQYuMBoJAgAF/vbn0s75//////7///7//v7+//7+/v7+/v3+/egAjyb//gABAQICAgIBAgICAQIBAgEFDxgTCwMBAAf//vjt5vT/AAH//////////v///v7//v7+//7+/v7+AAIh//7+/v79/fz8/Pz+AAECAwMDAwIDAgICAgIBAQEBAAP/AAH///7//v7+/f79/f79/f39/f0AAQIEBAQDGB8cDgWSAQECAgICAgECAgECAgEBAgEBAQEBAQEBBS4vGgkCAAX+9ufTzvr+//////7//v/+/v/+/v7+/v7+/f795wCPJ//+AAEBAgICAgECAgIBAgIBAwoZHBUKAwEAB//+9une7f////8AAf7//////v/+/v/+/v7//v7+/v4AAh/+/v7+/v39/Pz8/P0BAgMCAwMCAwICAgIBAQEBAQAE//////7//v79/v3+/f39/f39/gABAgQEBAMdJSETCnsBAQICAgICAQICAgECAQIBAQECAQEAAQEBBiwvGgkCAAX+9ufT0Pn///7///7//v/+/v/+/v7+/v7+/f795gCPKP7/AAEBAgICAQICAgIBAgIBAw0dHhUKAgEAB//99+fc6v7//wAB/////v///v/+//7+/v7+//7+/v7/AAEd/v7+/v79/fz8+/z+AAECAwMCAwIDAgIBAgIBAQEAAQEAAv8AAf///v/+/v7+/v3+/f79/f39/gABAgQEAwQfKiMWDm4BAQICAgICAQICAgECAQIBAQIBAQEBAAEBBiwuGgkCAAX+9ufU0fj////+//7//v/+/v/+/v7+/v7+/f3+5QCPKf7/AAEBAgECAgICAgIBAgIBAw4eHhUJAwAJ/fbn2+r+/wAB//////7///7//v7//v7+/v7+/v/+/wABG/7+/v3+/fz9+/z8/gABAgMDAgMCAgICAgECAQEBAAIB/wAB/wAB//7//v/+/v79/v3+/f39/f4AAQIDBAQEHSsnGRBpAQECAgIBAgICAgIBAgECAQECAQEBAQEAAQYpLRoJAgACAQAB//726NbS+P////7//v/+//7+//7+/v7+/v3+/f7kAI8q/v8AAQEBAgICAgICAgECAgEDDh4eFAkDAAn99ujb6v7/AAH//////v///v/+/v/+/v7+/v7+/v//AAEY/v7+/f79/Pz8/Pz/AQIDAgMCAgICAgIBAgEBAAEBAAT/AAH///7//v7+/v79/v3+/f39/v8BAwQEAxooKh0SagABAgECAgICAgICAQICAQIBAQIBAQEBAQABBiMqGAkDAAX+9+nX1/r////+//7//v/+/v7//v7+/v3+/v395ACPK/7/AAICAgICAgICAQICAQIDDh4dFAkDAAn99ujc6v7/AAH////+///+//7//v7//v7+/v7+/v//AAEV/v7+/f39/fz8/P4AAQICAwMCAgMCAgECAQIBAQABAQAE/wAB//7///7+/v7+/v3+/f39/v3+AAECAwMEESYrIBZwAAEBAgICAgICAgECAgECAgEBAgEBAQEBAAEEGiMWCAIABf757Nzg/f///v///v/+/v/+/v7+/v7+/v79/v3jAI8r//4AAQECAgICAgECAgIBAgIDDh0dFAkDAAn99ujd6v7///////////7//v/+/v7+//7+/f7//v8AART9/v79/f38/f3+AAEBAgMCAwIDAgICAQIBAQIAAQEBAAP/AAH///////7+/v7+/v3+/f79/f3+/gABAgMDCxsrIxl9AQECAgICAgIBAgICAQIBAgEBAgEBAQABAQIOGREGAf8ABP/78ubt/v/+///+//7//v7//v7+/v7+/v3+/f7iAI8s/v8AAQEBAgICAgICAgECAgEEDh0cFAkCAQAH//326d3r/v/////////+//7//v7//v7+/v7+/v7//wABEf79/f79/f39/gABAgICAwIDAgICAgICAQECAQABAQEAA/8AAf///////v7//v79/v79/f79/f79//8CAgYNJiUekQABAQICAgICAgICAgECAQIBAgEBAQEBAQEBBQsJAwAB/wAB/wEAAf/++fT4/v/////+//7+//7+/v/+/v79/v79/v3iAI8t/v//AQICAgICAgECAgIBAgQOGxsTCAMACfz26eDt/QAB///////+//7//v/+/v7//v7+/f7//v8AAQ/+/f3+/f3+/wABAQIDAgMCAgIDAQICAgEBAQEBAQAG///////+/v/+/v79/v79/v39/v3+/v8BAgUXIyCtAQECAgICAgICAQICAQICAQECAQEBAQEBAAECAgMBAAH/AAP/AAH//v39//////7//v/+/v/+/v7+/v7+/v3+/f7hAI8t/v8AAQEBAgICAgICAgECAgIEDBgYEQgCAAn89+rk8f7//////////v/+//7+//7+/v7+/v7+//8AAQz+/f3+/f7/AQECAwICAwICAgICAgIBAQIBAQABAQACAf8AAv///////v/+/v7+/v7+/f79/v3+/f7+/wABAgkVIM4AAQECAgICAgICAgIBAgECAQIBAQIBAQABAQEAAQEBAAX/AAH/AAH///////7///7//v7//v7+/v7+/v7+/v39/uEAjy7+/gABAQECAgICAgICAgECAgMIEhUOBgIACP/+9+3s+P4AAf/////+///+//7+//7+/v7+/v7+/v//AAEK/v39/v4AAgICAgMCAgMCAgICAQICAQEBAQEBAAEBAAT/AAH//////v/+/v/+/v79/v79/v3+/f79/v8BAQgW7QABAgECAgMBAgICAgIBAgECAQIBAQEBAQEAAQEAAQEABf8AAf8AAf////////7///7//v7+//7+/v7+/v3+/f794QCPLv7//wECAgICAgIBAgICAQICBAoOCgQBAAUBAAP++vT1/QAB/////////v///v7//v7+//7+/f7+//7/AQf+/f7+AAEBAQICAwICAwICAgIBAgIBAQIBAQABAQEABf8AAf///////v/+/v/+/v79/v79/v79/v3+/v8AAQEIAgEBAgICAgICAgECAgIBAgECAQEBAQEBAQEAAQEAB/8AAf///////////v/+//7+//7+/v7+/v7+/f79/uAAjy7+/wACAgICAgICAgECAgIBAgIDBgUCAQABAQACAQAF/vv9/wAB//////////7//v/+/v7//v7+/v7+/v4AAgX+/v4AAQEBAgIDAgICAgICAgICAQIBAQIBAQABAQABAQAE/wAB///////+//7//v7+/v7+/v79/v79/v3+/v8AAQEKAAEBAgICAgICAgIBAgIBAgECAQEBAgEAAQEBAAEBAAIBAAH/AAL/AAH/AAH//////v///v/+/v/+/v7+/v7+/v79/v3+4ACPL/7+AAICAgICAgICAQICAgECAQICAgEBAQABAQEAAgEABP///wAB//////////7//v/+/v7//v7+/v7+/v4AAgP+/wABAQECAgIDAgICAgICAgECAQIBAQEBAQEAAQEABv//AAH///7///7//v7+//7+/v3+/v79/v79/v7/AAEKAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgICAgECAgIBAgECAQEBAQEBAQABAQABAQAE/wAB/wAB//////////7//v/+/v7//v7+/v7+/v4AAgL/AAICAgICAgICAgICAgIBAgIBAQIBAQEAAQEBAAf/AAH///////7//v/+/v/+/v7+/v79/v7+/f79/v8KAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgIBAgICAgECAgEBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v///v7//v7+/v7+/v7+//4AAgEAAQEBAgIDAgICAgECAgICAQIBAQIBAQEBAAEBAQAH/wAB/////////v/+//7+//7+/v7+/v7+/f7+/f7+CAABAQICAgICAgIBAgICAQIBAgEBAQIAAQEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v7//v7+/v7+/v7+/f79/uAAjy/+/gACAQICAgICAgICAQICAQIBAQECAQEAAQEBAAEBAAb/AAH//wAB///+/////v/+/v7//v7+/v7+/v7//wECAAECAgICAgICAgIBAgICAQIBAQIBAQEBAQABAQABAQAF/wAB/wAB/////////v/+//7+//7+/v7+/v7+/v79/v0GAAEBAQICAgICAgICAgECAQIBAgEBAQEBAQABAQABAQAG/wAB///////////+//7//v7+//7+/v7+/v3+/v3+4ACPL/7+/wEBAQICAgICAgICAQIBAgECAQEBAQEAAQEBAAMB/wAD//8AAf///////v/+//7+//7+/v7+/v7+/v8AAgQBAgICAgICAgICAQICAQIBAQIBAQEBAQABAQEAAgEAA/8AAv//AAH///////7///7//v7//v7+/v/+/v79/v79AgABAQICAgICAgIBAgICAQIBAgEBAQEBAQEBAAEBAAIBAAH/AAL/AAH/AAH////+/////v/+/v/+/v7+/v7+/v79/v794QCPL/3//wABAQECAgICAgICAgECAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v/+//7+//7+/v7+/v7+/v8AAQEGAgICAgIBAgICAQIBAgECAQECAQEBAAEBAQEAAgEABf8AAv///wAB///+/////v/+//7//v7+//7+/v7+/f7+AAEBAgICAgICAgIBAgIBAgECAQECAQEAAQEBAQACAQAD/wAC//8AAf/////+///+//7+//7+/v7+/v7+/v79/v7hAI85AAEBAAQBAAUBAAn+/f39+/z9/wEDAwIB//4AAQMEBAMCAQAC/wAF/wAE/wAB///+/AgBAQABAQABAQABAQAG/v8AAgEADP///v79/v///wAB/v7+/v7+/wAEAQADAQECAwMDAwL+/fz9/f7//wAFAQECAgMEAgMBAQABAQECAQEBAQAM////AQICAQAE/wAB/wAB/wAB////xgCPOAEAAwEABAEABgEABP/8+/v8/f4AAQMFBAQCAf/9+/4CBQQDAQAF/wAE/wAD/wAB/v39CgEBAAEBAQABAQABAQAE///9/wEBAAEBAAv////+////AAH//v79/f39////AAQBAAECAgMEAwMC/v39/f3+////AAP/AAMBAQIDAgICAAEBAAECAgMCAgEBAAz/AAICAQAF/wAB/wAB/wAB/wAB/8cAjzgAAgEABAEABAEACP/8+fn8/wIEBgUEAwIAAf/8+vn/BAYEAgEAAf8ABP8ABP8AAv/+/f0LAQIBAQABAQABAQACAQAC//79/gABAgEADv8AAf//AAL///3+/Pz9/f/+AAH/AAMCAwMFBAICAfv9/f3+/v//AAP/AAT/AQABAgEBAQEAAQEBAgMEAgMCAQEACf8AAwEABv8AAv8AAf8AAv/IAI83AAEBAAMBAAQBAAUBAAT++/n5/gMFBQYEAwIBAAH+/fr3+wIHBQMBAAP/AAT/AAP/AAH//v39DQEBAgEBAAEBAAIBAAT+/Pz/AwIABQEABf8ABv8AAv///f39/P39/v/+/wABAQMEBQQDAgEAAfn9/f3//gAB/wAC/wAD/wAGAQABAQACAQEDAwMEAwMCAQAD/wAO/wAC/wAC/wADyACPNgEAAwEAAwEABAEAB//7+fwAAQYFBQQCAgEAAv/9+/j4/wUHAwIABv8AA/8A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BwYDAQAE//////7//f39//39/f//////AAIDBQIAB/8AA/8AAv8AAf8AAf8AAf//AAH/AAH///8AAdoAjyIBAAEBAQEAAQEBAAEBAAEBAQABAQADAQACAQAB/wAB/wACAQACAQMCAwEAAv///v7+/v8AAf8AAf8AAf//AAH//wAB//8AAf//AAIaAQAD//78+/r6/f7//gEBAQEDBggIBQEAEP8AB/8ABP8ABP8AAv8AAeYCBAcIBwUDAQAH/wAB/v/+//39/f7+/P7//wABAQMBAQAB/wAE/wAC/wAC/wAB/wAB/wAB//8AAf//AAH/////3gCPHgEBAAEBAQEBAAEBAQABAQEAAQEABgEAAf///wAEAQECAwMBAAH////+/////wAB/wAB/wAB//8AAf///wAB//////8AASAABf39+vn5+wABAgEEAwMCAwQFBAIBABH/AAf/AAT/AAP/AAP/4QIDBggJBwQBAQACAQAG/wAB///+///9/P0AAf/9/f8AB/8AAv8AAf8AAf8AAf8AAf8AAf///wAB//////8AAeEAjxkBAQEBAQEBAQABAQEBAAEBAAEB//8AAwEAAv//AAEBAAIBAAEBAwIB/wAB////AAH/AAH/AAH//wAB//8AAf////8AAf///////yUAAgEAAv/++/r6/AABAwMEBAMBAQMCAQEAE/8ABv8ABf8AA/8AAv/dAQIFCAoIBgIBAQACAQADAQAF/wAB///+/gAB//z5+/0AAv8AA/8AAv8AAf8AAf8AAf//AAH/////AAH////////mAI8UAQEBAQEBAQEBAQEAAQEBAAEBAAH/AAMBAQADAQACAQAB/v4CAwAD/wAB/wAC//8AAf//AAH/////AAH///////////8qAAEBAAX+/fz8AAEDAwICAgEAAQEBABb/AAb/AAT/AAP/AAL/1wICAwcJCgcEAgEAAQEAAQEBAAIBAAj/AAH//fz4+fz+AAT/AAH/AAL//wAB/wAB/////wAB////////////6wCPDgEBAQEBAQEBAQEBAQEBAQABAQIBAAEBAQABAQABAQACAQAC/PsBAwEAAf8AAv8AAf//AAH//wAB////////////////////MAABAQAEAf////4AAQECAQEAAQEABgEAB/8AC/8ABv8ABP8AA////tQBAgIFCAkIBQMBAQECAgIAAQEAAgEAAQEABf/++/n5+f0AAf8AA/8AAf8AAf8AAf//AAH///8AAf////////////7/8QCPCQABAQEBAQEBAQEBAQEBAQEBAwQCAgABAQEAAQEAAQEAAgH/+/n/AgH/AAL/AAH//wAB////AAH/////////////////AAI0AAEBAAMBAAT/AAIBAQAHAQAL/wAK/wAF/wAE/wAD//780gECAQMFBgcFAgIBAgQEAwEBAAEBAgICAAEBAAH///38+fj6/f8AAv8AAv8AAf8AAf8AAf//AAH////////////////////1AI8FAAIBAAEBAQEBAQEBAQABAQEDBQYEAgEBAAEBAAEBAAEBAAP79/wAA/8AAf8AAf//AAH/////////AAH///////8AAf8AAQEBNgEAAwEABwEABwEAD/8ACf8ABf8ABP8AAf/+/fvUAQEBAgICBAMCAQECBAUEAgABAQIDBQMBAAEB//77+vn7/v8AAv8AA/8AAf8AAf8AAf///wAB///////////////+///4AI8DAAH/AAEBAAEBAAEBAQEBAAEBAQEDCAgFAwEAAQEAAQEAAQEAAQEAAf/79fr+AAL/AAH/AAH///8AAf///////wAB////AAH/AAMBAQI2AQADAQAFAQAIAQAR/wAI/wAF/wAE/////Pv72AIBAQEBAgEBAgEBAQIDAgEBAQIDBQMCAAP+/Pz9//8ABf8AAv8AAf//AAH//wAB///////////////+///++QCPA///AAMBAQABAQEBAQEAAQIDCQkGAgEBAAEBAAEBAAEBAAP69fj+AAL/AAH//wAB////////AAH//////wAB/wADAQECAjUBAAIBAAUBAAgBABP/AAj/AAX/AAL///79+/z+2gECAQIBAQEBAQEBAgEBAQEBAAEBAgIBAQEBAAL//gAH/wAC/wAB/wAB//8AAf////8AAf////7///////7//vgAjwT+AAH/AAIBAQEBAAEBAQIBAQMJCgUDAQABAQEAAQEAAgEAAf/79Pn+AAH/AAH/AAH/////AAH//////////////wADAQICAjQBAAIBAAUBAAcBABX/AAf/AAX/AAH///37+/wAAQTYAgECAQEBAgEBAQEBAQEBAQEBAQABAQEBAAEBAAIBAAj/AAL/AAH/AAH/AAH//////////////////v///v/2AI8F/v8AAwEBAQEBAQEBAQIDCQkGAgEBAQABAQABAQACAf/69fn+AAL/AAH///8AAf///////v////////8AAwECAgIzAQACAQAEAQAHAQAX/wAH/wAE/wAB/vz6+voAAQUI1QICAQIBAQECAQEBAQEBAQEBAQEAAQEBAAEBAAEBAAIBAAj/AAH/AAH/AAH/AAH////////////////+///+//71AI8G/v//AQABAQEBAQIBAQEBAgMJCQYCAQEAAQEAAQEAAQEAAv/79Pr//wAC//8AAf/////////+/////v///wADAQICAjMAAwEABAEABwEAF/8AB/8ABP///fr3+P0DCgnTAgICAQIBAQECAQEBAQEBAQEBAQEAAQEAAQEAAQEAAQEACf8AAv8AAf//AAH///////////////7///7//v70AI8H/v//AQABAQECAQECAQEBAgMICgUDAQABAQABAQABAQABAQAB//r1+QAC/wAB/wAB///////////+///+//////8AAgIBAwIxAAIBAAUBAAYBABn/AAb/AAT//vz59vn+BgoJ1AICAQIBAQIBAQIBAQEBAQEBAQEBAAEBAAEBAQACAQAJ/wAC/wAB//8AAf/////////////+///+//7//vIAjwj+//8BAAECAQECAQECAQECAwgKBQIBAQABAQEAAgEAA/r0+gAD/wAB/////////////v///v/+////AAICAgICMAACAQAEAQAHAQAZ/wAH/wAD///8+ff4/gUJCdYCAgIBAgEBAgEBAgEBAQEBAQEBAAEBAQABAQEAAgEACf8AAv8AAf//AAH////////////+/////v/+/v7xAI8J/v8AAgEBAQIBAgECAQIBBAcJBgIBAAEBAQABAQACAQAB//r1+gABAf8AAf/////////////+//7///7//v8AAQEBAgIDLgACAQAEAQAGAQAb/wAG/wAD///++vn3/AIICdkCAwECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQEAAgEACv8AAf8AAf//AAH///////////7////+//7//v7vAI8L/v4AAgECAQIBAgECAQIBBAcJBQIBAQEAAQEAAQEAAgH/+vT7AQAB/wAB//8AAf////7////+//7//v/+////AQECAwItAAIBAAQBAAYBABv/AAb/AAT///z6+Pn+BQnfAgICAQIBAgECAQEBAgEBAQEBAQABAQEAAQEBAAIBAAMB/wAF/wAB/wAB////AAH////////+/////v/+//7+/u4Ajwz+/gACAgECAQIBAgIBAgEEBwkFAgEBAAEBAAEBAAEBAAL/+vX7AQAC//8AAf///////v///v/+//7+//7/AAICAgICLAACAQAEAQAGAQAb/wAG/wAE/wAB/vv5+PsCB+QCAwECAgEBAgECAQEBAQIBAQEAAQEBAQABAQEAAgEAAwEAAf8ABP8AAf8AAf///wAB///////+/////v///v7//v7sAI8N/v//AQECAQICAQICAQIBBAcIBQMBAAEBAAEBAAEBAAEBAAH/+vT8AQAC/wAB/////////v///v/+/v/+/v///wEBAgIDKgACAQAEAQAGAQAb/wAG/wAE/wAB//37+fj+A+oDAgICAQIBAgEBAgEBAQEBAQEBAQEBAAEBAAEBAAEBAAMBAAH/AAP/AAL//wAB/////wAB//7//////v///v/+/v7+6wCPD/7+AAICAQICAQICAQIBAgMICAUCAQEAAQEBAAIBAAP69PwBAAL/AAH////////+///+/v/+//7+/v8AAgECAwIpAAIBAAQBAAYBABv/AAb/AAT/AAL+/fr4+v/vAgICAgIBAgECAQECAQEBAQEBAQEBAQABAQABAQABAQADAQAB/wAD/wAB/wAB/wAB//////////////7///7//v/+/v7pAI8Q/v4AAQEBAgECAgICAQIBAgMHCQUCAQABAQEAAQEAAgEAAf/69fwBAAL/AAH////////+//7//v/+/v7//v4AAgICAgIoAAIBAAQBAAYBABv/AAb/AAT/AAL//vz5+PzwAwICAgECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQABAQAJ/wAB/wAB//8AAf///////////v///v/+//7+/v7oAI8R/v//AQECAgICAgECAgECAwcIBQIBAQEAAQEAAQEAAgH/+vT9AQAC/wAB///////+///+//7+//7+/v7//wEBAgIDJgACAQAEAQAGAQAb/wAG/wAE/wAD/v37+fnvAwICAgIBAgECAQIBAQECAQEBAQEAAQEBAQABAQACAQAH/wAC/wAB////AAH///////7////+//7//v/+/v7mAI8S/v8AAgICAgECAgICAQICAwcIBQIBAQABAQABAQABAQAC//r1/QEAAv//AAH////+///+//7//v7//v7+/gACAQIDAiUAAgEABAEABgEAG/8ABv8ABP8AA//+/Pr47gIDAgECAgECAQIBAQIBAQEBAQEBAQEBAAEBAAEBAAEBAAf/AAH/AAH/AAH//////////////v///v/+//7+/v7lAI8U/v4AAQEBAgICAgICAQICAQQGCAQCAQEBAQABAQACAQAB//v3/AAD/////////////v/+/v/+/v7+/v//AAECAgICJAACAQAEAQAHAQAZ/wAH/wAE/wAD///9+/nrAgMCAgIBAgECAQIBAQIBAQEBAQEBAQABAQEAAQEAAgEABf8AAv8AAf//AAH///////////7///7//v/+/v7+/uQAjxX+//8BAgIBAgICAgICAQIDBQYEAgEBAQABAQEAAgEAAf/8+v3/AAH/AAH//////////v/+//7+/v/+/v7+/wEBAgIDIgACAQAFAQAGAQAZ/wAG/wAF/wAD/wAB/vz75wMCAgICAgECAQIBAQIBAQIBAQEBAQABAQEAAQEAAQEAAgEAA/8AAv8AAf8AAf//AAH///////7////+//7//v/+/v7+4gCPFv7//wECAgICAgICAQICAQMDBAICAQEAAQEBAAEBAAT+/f//AAH//wAB//////7///7//v7//v7+/v7+/wEBAgIDIQADAQAEAQAGAQAZ/wAG/wAF/wAD/wAB//794wMCAwECAgECAgECAQECAQEBAQEBAQEBAAEBAQACAQAH/wAC//8AAf////////////7///7//v/+/v7+/uEAjxf+/wABAQECAgICAgICAQICAQICAgEBAQABAQEAAQEAAgEAAf8AAf8AAf8AAf///////////v/+//7+/v7+/v7//wABAQIDAh8BAAIBAAQBAAcBABf/AAf/AAT/AAT/AAL//uEDAwICAQICAQIBAgECAQECAQEBAQEBAAEBAQABAQACAQAF/wAC/wAB//8AAf////////7///7///7+//7+/v7+4ACPGP7/AAEBAQICAgICAgICAQICAQECAQEBAQABAQEAAQEABv8AAf//AAH//////v///v/+/v7//v7+/v7/AAEBAgMCHgEAAgEABQEABwEAFf8AB/8ABf8ABP8AAv8AAeECAwICAgECAgECAQIBAQIBAQEBAQEBAQEAAQEAAQEAAwEAAf8AA/8AAf8AAf////////////7///7//v/+/v/9/v7fAI8a/v4AAQEBAgMCAgIBAgICAQIBAgEBAQEBAQEAAQEACP8AAf/////////+//7//v7//v7+/v7+/wABAQIDAh0BAAIBAAUBAAcBABT/AAj/AAX/AAP/AAP/AAHiAgMCAgICAQIBAgIBAQIBAQECAQEBAQABAQEAAQEAAQEAB/8AAf8AAf//AAH///////7///7///7//v7//v79/t4Ajxv+/gABAQICAgICAgIBAgICAQIBAQEBAQEBAQABAQABAQAE/wAB/wAB///////////+//7+//7+/v7+/v7/AAEBAgMCHAEAAwEABQEABwEAEv8ACP8ABf8ABP8AA/8AAeMCAwICAgIBAgIBAgECAQECAQEBAQEBAQEAAQEAAQEAAwEAAv8AAv8AAf8AAf///////////v///v/+//7+//7+/f7dAI8c/f8AAQEBAwICAgICAgECAgECAQECAQEBAAEBAQABAQAG/wAB//8AAf////7///7//v/+/v7+/v7+/v8AAQECAwIbAQADAQAFAQAJAQAP/wAJ/wAF/wAE/wAC/wAC5AIDAgICAgECAgECAQIBAgEBAQEBAQEBAQEAAQEAAgEABv8AAf8AAf/////////////+///+/v/+//7+/v793ACPHP7/AAEBAQIDAgICAgIBAgIBAgEBAgEBAQABAQEAAQEABv8AAf//AAH////+///+//7//v7+/v7+/v7/AAEBAgMCGgABAQADAQAFAQAJAQAN/wAJ/wAF/wAE/wAD/wAC5QIDAgICAgIBAgECAgEBAgEBAgEBAQEAAQEBAQABAQAHAQAC/////////////v////7//v/+/v/+/v79/tsAjx3+/wACAgICAwICAgIDAwIBAgACAQEBAQABAQEAAQEABv8AAf8AAf/////+///+//7+//7+/v7+/f7/AQECAwIZAAEBAAMBAAYBAAsBAAf/AAv/AAb/AAT/AAP/AAH/5gMDAgICAgIBAgIBAgECAQEBAgEBAQEBAAEBAQABAQACAQADAQYDAQAC/Pr7/v/////+///+//7//v7//v7+/f7aAI8e/v4AAQECAgICAgIDBw8NBQAB/vf1/AEBAQABAQEAAQEABv8AAf//AAH////+///+//7+/v/+/v79/v7/AAECAgIDGAABAQAEAQAGAQAd/wAG/wAE/wAD/wAC/+cDAwICAgIBAgICAQIBAgEBAgEBAQEBAQEAAQEBAAIBAAQGEA0EAf/79PH1/f////7///7//v/+/v/+/v79/tkAjx/+/gABAQICAgICAwwbHBEFAfvw5ur8AAEBAQEBAAIBAAT/AAL///8AAf7////+//7//v7+/v7+/v7+/wABAQMCAxcAAgEABAEABgEAG/8ABv8ABf8AA/8AAv/oAwIDAgICAQICAQICAQIBAQIBAQEBAQEBAQABAQABAQAEAQ4aEwcBAAH88+ro9f7///7///7//v7//v7//v3+/tgAjx/+//8BAgICAwMLHyYbDwYAAfnv4t3t/wEBAQABAQACAQAC/wAC/wAB//////////7//v7//v7+/v7+/f/+AQECAwIXAAIBAAQBAAcBABn/AAf/AAT/AAP/AAP/6QIDAgMCAQICAgECAQIBAgECAQEBAQEBAQEAAQEAAQEABAMUIBUJAv/99Oni7Pr///7///7//v7//v7+/v7+/tcAjyD+/gABAQICAgIGGSskGQ0FAAH47uHY5PsBAQABAQABAQAG/wAB/wAB//////7///7//v7+/v/+/f7+/v8AAQICAgMVAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB6QMDAgICAgICAQICAQIBAgEBAgEBAQEBAQEAAQEAAQEABAQXIRcJAgAB/fXq4eb4/v/+//7//v/+/v/+/v7+/v3XAI8h/f//AQICAgMKJCwiFgwF/vjt4Nbg+gEBAQABAQABAQAE/wAB/wAB//////////7//v7//v7+/v7+/f7/AQECAwMUAQACAQAFAQAIAQAT/wAI/wAF/wAD/wAD/wAB6gMCAwICAgIBAgIBAgIBAgEBAgEBAQEBAQABAQEAAQEABAQXIRcJAwAB/fbr4eX2/v7///7//v7//v7//v7+/f7WAI8h/v4AAQEBAwICECkqHxUKBP/37ODW4PoBAAEBAQABAQAG/wAB//8AAf////7///7+//7+/v7+/v7+/v8AAQICAwIUAAEBAAIBAAUBAAkBAA//AAn/AAX/AAT/AAL/AALqAwMCAwIBAgICAQICAQIBAgEBAgEBAQEBAAEBAQACAQADBBQfFgoDAAH99+zk5fb9///+//7//v/+/v7+/v7+/tUAjyH+//8BAgICAhMqKB0TCgP+9uzh2OP5AQEAAQEBAAMB/wAD//8AAf///////wMC/wAB/Pn7/v79/v7+/wABAgIDAxMAAQEAAwEABQEACwEACf8AC/8ABf8ABP8AA/8AAusDAgMCAgICAgECAgECAQIBAgEBAQECAAEBAQEAAQEAAQEAAwMPGhYKAwAB/vjv5uj2/v/+//7//v/+/v/+/v7+/f7VAI8i/f//AQICAgMUJyYbEAkC/fbr4Nzq+wEBAQABAQACAQAC/wAC/wAB////////CBILBAAB+/Ds8/z+/f7+/wEBAwIDEwACAQADAQAGAQAd/wAG/wAE/wAD/wAC/+wDAwICAgICAgICAQIBAgECAQIBAQEBAQEBAAEBAAEBAAMBAQcTEwoDAf768uzu+P7+///+/v/+//7+/v7+/v7+1ACPIv7+/wECAgIDEyMiFw4GAfz06eLj9AABAQEBAAEBAAEBAAT/AAH/AAH//////wMYHhEGAvvx5+Xr+P39/v8BAQMDAhMAAgEABAEABgEAG/8ABv8ABP8ABP8AAv/tAwIDAgICAgECAgIBAgECAQIBAQIBAQEAAQEBAQACAQAEAgcMBwMB/v339Pb8/v/+//7//v/+/v/+/v79/v7UAI8i/v7/AQICAgQQGxsRCwX/+fPq5/P+AQEBAQABAQACAQAC/wAC/wAB//////8KJSMTCAL89Onk4+nz/f3/AQICAwMRAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB7QMDAgICAgICAgECAgECAQIBAgEBAQEBAQEAAQEAAQEAAgEAAf8AAQEDAgH////9/P3+//7//v/+//7+//7+/v7+/f7UAI8i/v7/AQICAgMLEREMBgL++PXz9/4BAQEBAAEBAQAI//8AAf///wABECwkFQkD/fTs5eHi6/f8/wECAgMDEQEAAwEABAEACAEAE/8ACP8ABf8AA/8AA/8AAe0DAwICAgICAgICAQICAQIBAQIBAQEBAQEBAQABAQABAQAF/wAC/wAB//////7////+//7//v7//v7+/v7+/v7TAI8i/v7/AQEDAgMGBgYFAwAB//79/wACAgEBAAEBAQABAQAG/wAB//8AAf//AAETMCUVCgP99u7m4N/l8/z/AQICAwMRAAEBAAMBAAUBAAkBAA3/AAn/AAX/AAT/AAP/AALtAwMCAwICAQICAgECAgECAQIBAQIBAQEBAAEBAQABAQAH/wAB//8AAf/////+///+//7//v/+/v7+//3+/v7TAI8i/v7/AQECAgIDAgIBAgICAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////wABFTAmFQoE/vbv5+De4vH8/wECAgMDEQACAQADAQAGAQAc/wAH/wAE/wAD/wAC/+4DAwIDAgIBAgICAgECAQIBAgEBAgEBAQEAAQEBAAEBAAf/AAH//wAB//////7///7//v/+//7+/v7//f7+/tMAjyL+/v8AAQIBAwICAgICAgECAgECAQEBAQEBAQEAAgEABP8AAv//////ARMuJRULBP/38Oji3eLw+wABAQICAwMRAAMBAAQBAAYBABf/AAj/AAX/AAP/AAP/7gMDAgICAgICAgIBAgIBAgECAQECAQEBAQABAQEAAQEAB/8AAf//AAH//////v///v/+//7+//7+/v7+/v7+0wCPIv3+/wEBAQIDAgICAgIBAgIBAgEBAQEBAQEAAQEAAQEABP8AAv//////AAEPKiQWCwT/+fHp49/j8fwAAQECAgMDEAEAAwEABQEACAEAEf8AAv//AAIBAAf/AAT/AAP/AAHuAwMCAgICAgICAQICAQIBAgECAQEBAQEBAQEBAAIBAAX/AAH/AAH///////////7//v/+//7+//7+/v7+/v7TAI8h/v7/AAEBAQICAgICAgICAgECAQIBAQEBAQEAAQEAAgEAAv8AAv8AAf//////CSQhFQwF//nz6+Tg5fX/AAECAgIDAxAAAQEABAEABgEAGP////8AAgEAAQEACP8AA/8AA+4DAgICAgICAgICAgECAQICAQECAQEBAQEBAQABAQACAQAD/wAC//8AAf////////7//v/+//7+//7+/v7+/v7/0wCPOwEBAAcBAAz/AAP/AAL/AAHuAQQEBAQDAwMDAgICAQEAAv///v7+/v38/fz8/Pz8+xoAAQEAAgEAAwEACf8AAf8ABf8AAf8AAf/HAO85AAEBAAEBAAIBAAIBAA3/AAL/AAH/AAH/8P4CBAQEBAQDAwMCAgEBAAL///7+/v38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AwMBAAP/9/cNAQAH/wAD/wAB/wAC/wAB//QAAf/+/v//AAL/AAH//wAB/wABDAgBAAH/AAL/AAH/AAH//////9AA7ywBAgEBAAEBAQABAQABAQABAQIEAgAD/fP+BgAB//////8BBQkBAgMC///+/fn3EAIACf8AAv8AAv8AAf//8wcG//z9/P3+//8AAf//AAIJBwEAAf8AAv//AAH////////TAO8oAQECAQEBAQABAQEAAgEAAQMDAwAC//n6AQAB/////v8BBA4BAQL+/fz4+fkDFgYABf8ABP8AAv8AAf8AAf//7gkNBgAB//38+vz7/f7//wABBwYAA/8AAf///////////tgA7yECAgEBAgEBAQABAQH//wABAQMFAv/++/3//////v/+/wEZAQAB/fnz+/0BAgoQBQAH/wAD/wAC/wAB/wAB/+UFDg4EAQAC//79/Pr7+/4CAwAD//8AAf///v///v/+3gDvGAICAgICAQIAAf8AAQH//wEAAQEFAf/+//////7+//7+/v8kAQH/+/T7BgcEBAMBAAj/AAP/AAH/AAH/AAH+3QMLEgoDAAEBAAEBAAL+/v399Pv/AAH//wAB/v///v/+/v7+5wDvDgECAgICAgICAwIBAQEBAAH5AAEC///////+/v7+/v7+/zAAAQEAAv7+AwIBAAMBAAL/AAX/AAP/AAH/AAH/+9UCBhAOBQIFAgEBAQEAAf338vkAAf///////v/+/v7+/f/xAO8FAAEBAQICAQIEDAcBAQEBAAH29wAB///+//7+/v/+/v8AAQM1AQABAQACAQAEAQAG/wAE/wAC/wAB///899YCAwQGAwQHBgIGBwH/9/X7AAH/AAH////+//7+/v79/v74AO8E/v8BAQICAgUSCAECAQABAfTx/////v/+/v7+/gACAwQ0AQABAQABAQADAQAK/wAD/wAC//77+P/XBAIDAgMCAgICAgMCAf7/AAP///////7+/v79/v39+ADvBv3/AQICAwIFEggCAQEBAAH08////v7+/v7+/f7/AQMFMQEBAAIBAAMBAAr/AAP/AAL++PIBD9EDBAIDAgMCAgIBAgEBAAEBAAL/AAH///7//v7+/f79/f31AO8I/f8BAwMCAwUSBwIBAQEAAfT0AAH+//7+/v39/v3+AQQELwEBAAIBAAIBAAz/AAL/AAL88/IIEtAEBAMCAwIDAgIBAgEBAQAE/////v/+/v79/f78/fIA7wv8/wIDAwMDBhAIAQEBAQAB9PUAAf///v3+/f39/f4BBAQsAQEAAQEAAwEADP8AA/8AAf748QABENcEBAMDAwIDAgIBAgEBAQAE/////v/+/v3+/f38/e8A7w78/wIEAwMEBRAHAgEBAQAB9PYAAf/+/v79/f39/P4BBAQpAQEAAQEAAwEADP8AA/8AAf/99fUJ4gQEAwMDAwIDAgECAQEBAAEB/wAB/////v/+/f79/f39/OwA7xH8/wMDBAMDBg8HAgEBAQAB9PcAAf/+/v79/f38/f0AAQQFJgEBAAEBAAMBAAz/AAP/AAH///vz++wFBAQDAwIDAgICAgEBAQABAf8AAf////7+/v79/v38/fzpAO8T/AABAwMEBAMFEAYCAQEBAAH0+AAB//7+/v39/P38/QABBAUjAQEAAQEAAwEADP8AA/8AAf8AAf738+8FBAQDAwMCAwICAQIBAQAE/////v7+/f79/f38/OYA7xb8/wQEAwQEBQwGAgEBAQAB+Pn///7+/f39/fz8/AEEBCEBAQACAQACAQAM/wAC/wAC/wAB//z16QYEBAMDAwMCAgICAQIAAQEAAv8AAf7//v7+/v39/fz8/eMA7xj8AAEDBAQEBAMFAwIBAQEAAf///v/+/v39/f38/PwAAQQFHgEBAAIBAAMBAAr/AAP/AAL/AAH///ziBQUDBAMDAwIDAgECAQEAAQH/AAH///7//v3+/f39/Pz84QDvG/z/BAQEBAMEAwICAgEBAAP//v7+/f39/Pz8/AABBAUcAQABAQABAQADAQAK/wAD/wAB/wAC////4QYEBAMEAwIDAwIBAgEBAQAC/////v/9/v3+/fz9+/zfAO8d/P8EBAQEBAMDAwIBAgEAAv////7+/f38/fz7/AABBAUaAQABAQACAQAEAQAH/wAD/wAC/wAB/wAB///jBgQEBAMDAwMCAgICAQEBAAL////+/v7+/f39/fz8/NwA7x78AAEEBAQECAMBAQICAQEAAv////7+/f38/fv8/AABBAUYAAEBAAEBAAIBAAUBAAL/AAX/AAL/AAL/AAH//+UGBAQEAwMDAwMCAgIBAQEAAQEIA/z1/P79/f39/fz8+9sA7yD8AAEDBQUpLgfpz/wBAgEAAv////79/vz9/Pz8/AABBAUVAQEAAQEAAwEADP8AA/8AAf8AAf8AAf/mBgUEBAMDBAIDAgICAQEBAAEKLg394Nr7/f39/f38+/zZAO8h/AABAwUeUCcF5LjhAgEBAAP//v7+/f38/Pz8/AABBAUUAQEAAgEAAwEACv8AA/8AAv8AAf8AAf/oBgUEAwQDAwMDAgICAgEAAhQ5Ef7jxfP9/f39/Pz8/NcA7yL8/wQENUshA+G23QIBAQAD/v/+/f/+/Pr8+/wBBAUTAQABAQACAQAEAQAG/wAE/wAC/wAB/wAB///qBgUEBAMEAwMDAgICAQEBAAEQNRP+58nx/f39/P38+/zWAO8j/P8DBTZBG//evesCAQEBAAH///7+/yMV+9nj+vwAAQUFEgABAQABAQACAQAO/wAC/wAC/wAB///rBgUEBAMEAwMDAgICAgEAAQEEIBEAAe7d9v39/fz9/Pv81QDvI/z/AwYkKxD43uEAAQIBAQH/AAH//v4KSx7+3cXY+QEFBRABAAEBAAEBAAMBAAr/AAP/AAL/AAH/AAH/6wYFBQMEBAMDAwICAgIBAAEB/wIC//z7/f39/P38/Pz81ADvJPv/AwQKCQT+/wEDAQIBAAL////+EVYhAAHixcTxAQUFEAABAQABAQACAQAFAQAD/wAE/wAD/wAB/wAB///tBgUEBAMEAwMDAwICAQEBAAL////+/v39/f38/fz7/NQA7yP7/wIFBAQEAwMDAgIBAQAD//7+D1IiAufIwfACBQYOAQABAQABAQADAQAJ/wAB/wAF/wAB/wAB/+0GBAUDBAQDAwMDAgIBAQEAAv////79/v39/fz8/Pz81ADvI/v+AQQEBAQDBAICAgIAAQEAAf///v4MOR0E79vP6gEFBQ8AAQEAAgEAAgEACv/8/gIBAQAE/wAB/+4FBAQEBAQDAwMDAgIBAQEAAv////7+/f39/fz8/Pz91ADvPAIB//8BAAb/AAH///AECAcGBQMC//78+/n4+PgYAQEAAQEABf//AAL//gICAf//AQEABf/////zAwYHBgYFAwAB/fr6+fn6AAEMAQEBAAEBAAP//gAD//8CAQADAQABAQAD//8AAf7/+gIGBwgICAUB/Pj3+PoAAQnzAQEBAQAD/////wAD/wABAQABAQABAQEABf//AAH/CgMFBwgJCAUB/Pr4+fsAAQTiAQEBAQAD//////8AAf//AAEBAAEBAQEAAgEABxkDBAUGBQQDAf79/Pz8/f7dAQEBAAEBAAL/AAH//wAB////AAIBAAEBAAEBAAIBAAEBAQEBAhsCAgMCAwECAAH///7+/v794gABAQABAQAG/wAB//8AAfwBAAMBAAEBAQEBAQECAgEUAgEBAQEAAQEAAf8AAf////7/6wABAQAJ/wAC//ACAQEBAAEBAAT//wAB/v34+QYJCAYEA//9+/n39/cCFQIBAQEAAQEAAvz3BQQAAf/+AQIBAQABAQABAQAC/wAB/////Pr8AwgHBgUD//37+ff5/xP5AgIBAQABAQAB//z6AgMBAAH+AQIBAQABAQEAA/8AAf/+/v7//gMGBwcGAwH8+vn6/AgV4AICAQEAAQH///39AAEBAQAB/wABAQIAAQEBAQAE//8AAf7/DAABBAQHBwcEAf36+vsAAQQI2gECAQEBAAH///7///8AAv8BAAEBAQEBAAIBAAYBFwIDBAUFBAMAAf/9/Pz+/gAB3gEBAAEBAQAC/wAB////////AQABAQABAQACAQABAQABAQECAQIZAQIDAgICAQAC/v/+/f7+5QABAQEAAQEABf////8AAfwAAwEAAQEAAQEBAgECAQIBEwEBAQEBAQAD/////v//7gADAQAG/wAC/wAB6gICAQEBAQAE///+/PoJ9fcGCggGA//8+vf29gEU/gMFAgIAAQEAAf/u9AITBf/9AAEDAQIBAQABAQAC/////vz9Bvj6BAgHBgIAAfz79/b8CyjaAwMCAgEAAv709wMLBP/+AAEDAQIBAQEAA/////3+/gf7/QMHBwUCAAH9+/r8AhIcywECAgIBAAL9+vwBAwIAAf8BAQIBAQEAAQEAAv8AAf////8Q/gABAwUFBQQAAf77/P4ECQnTAQEBAQEB///9/v8AA/4DAQEBAAEBAQACAQAEAQEXAAECAgQEBAIB//39/v8AAt8BAQEBAAEBAAH/AAH///7///8BAQACAQABAQACAQEBAQIBAhcBAQICAgIBAAL+//7+/v7oAQEAAQEBAQAD/////////AAEAQABAQEBAgECAgECEAEBAQEBAQAC/wAB//7///7xAAEBAAEBAAIBAAH/AAL//wAB/+IDAwIBAQEBAAL///75+QEW9/PzCAkHAwAB+/n29QIUE+r/AQMIBQABAfrpA/8QBP79AAEDAgICAQEAAQH/AAH+/vv8/xP49fgGCAYDAAH8/PfzBBgvxAABAQMFBAEAAfrw/gILBP79AQIDAQICAQAD///+/f7/Efr6/QQIBQMAAfz7+f0LGRu+AAECAQMCAf/8+P0CBAL//wECAQIBAQEBAAL/////AAIW/P4AAQMEBAP//vz9AggLCc0BAQECAQH//v3//wAB////BQABAQEBAQABAQAEAQEBARj/AAEBAwMDAgAB//7+/wABAQHgAQEBAgEBAAL///7//v7/AgACAQABAQACAQEAAQIBAgICFAEBAQIBAgEAAf////7+//7sAQEBAQIBAAP//v///v/7AAQBAQABAQIBAgIBAgINAQEBAQEAAQEAAf///////v/0AAEBAAEBAQABAQAB/wAB////AAH/1QQDAwMCAQEAAf///v78AQIZ+PXvBwsHBAAB+/f09AgQDe4AAf//AgYBAAH68gT/BwAB/fwBBAMDAgIBAQAC//7+/QABAhj59vQECQgE//v79PQHFivGAAL/AgQBAAH79QIAAQUAAf38BAICAwICAQEAAf////7/AAEBGvn4+gIIBwQAAfz49/0OGRi+AQABAQECAwAB/Pr9AAEBAf/+BAEBAgECAQEAAf8AAf8AAf8BAR76+/4BBAQDAAH9+/0ECAsJzQEBAQIBAQH+/v7+/v7//ggAAQEBAQEAAQEAAwEAAQECAhr+//8BAgMBAAH//v8AAQECAeECAQIDAgIBAAH//f79/v7+AgACAQABAQABAQABAQEBAgICAxEAAQEAAQECAQAD///+//7/8AEBAgICAQEB//7//v7+//kAAwEAAQEBAQECAgECAgIKAQEBAQABAQAC/wAB//7////3AAEBAQEBAAEBAAL////////D/wUFAwQCAQAB//79/QoIAhr69vEIDQkF//r18/IIDAfzAAL/+/kCAAH//wX++Pj8/QcBAwQDAwIBAAL+/f8HBgMa+vb1BQwJBQAB+fbz9QUQEeMBAAH/+/wAAQH+AQX8+fr7/goBAgIDAgIBAAL+/wABAwQCIff4+QIJCQUAAfn29vwKEBDRAgAB//4AAQID/v4AAfz7/Pz+DAABAQICAQIBAAL/AAIBAgIl+fn8AAEFBgT//Pn8AQcJB9QCAQICAwIBAf/8/Pv8/P4LAAEBAQEBAQAEAQEBAgMc/f7+AAEBAgIAAf7+/gEBAQHmAgIDBAQDAgH+/Pz8/P3+AQEAAQEAAQEBAAIBAQECAgMCDwADAQABAQAD/////v//9AICAgMCAwEAAf/+/v3+/f/3AAEBAAEBAAEBAQEBAgIBAgICBwEBAAEBAQAE///+////+wABAQIBAQEAAQH//////v//vvoDBgUDAwIAAf/9/fwUCwEZ/PfyCQ8LBv/49PHxBwoG9QAC//jxAgEBFQ3v5fb7/Q78AgUEBAICAAH//v3/DgoCHPn39gcNDAz+8/Py9AQJBvMCAAH++vQAAQECDwnz7Pb7/RH+AQMEAwICAAH+//4CBwUDKfT2+QMKDgz+9PH0+QQICeYCAAH//f4DBQABA//49fb7/hMAAQECAgICAQAC/gACAwMDLPf3+wABBgkG//n2+f8DBgXfAgMCBAUHBQH9+ff4+vv9DQABAQECAQIAAv//AAEBAgMDHf39/f8BAwL//vz+AAEBAQHqAgQEBgYGBAH9+/n6+/v+/wEBAAEBAQEBAAIBAQICAwIMAAP/AQAD////////AAH4AgMDAwQDAQH+/v38/f3+9gABAQABAQEAAQEBAgECAgIBAgQBAQABAQAE/wAB///+////AQEBAgEBAQAC//7//v7/w/oEBgYEAwIAAf/9/PsSCgEW/PjzCRANLv3S8vDwBwoF9wEAAvnzAwEAAf/9+/r5+voQ/AIGBQYFAv/8/fz/DAkCIvP49wYOEyL+3ezx8wQIBfUCAAL69wEGAv77+fj5+vwR/gEEBQUDAgAB/f79AQYFAjPw8/gEDBQT/+zs8fgCBQbsAgEAAgUMDQL59PL09fn9FgABAQMDBAMB//79/QECBAMy9fb5AAEHDAgAAfb09v0BBAPnAwMEBwsOCgL59PL09/r8CwECAgMDAgH//v7+AQEDAx78/P3+AQMCAAH9/P3/AAEBAe8DBQYICQgFAfz59/j5+/z+AQEBAgEBAQADAQECAwIK/wAB/wAB/wAD//////8AAf/9AgMEBAUDAwAB//z8/Pz9/fQBAQABAQEBAQEBAgIBAgECAQEAAQEABf//AAH/////AgEBAgIBAgEAAf///v7+//7H+wQHBgUDAgAB//38+gUKARv8+PIKEAwvAAHO8/DwBgoG8gH+AAH//QQJ+v37+/r5+PkR/AMGBgYFAv/9/fz8BAYCK/D49wUNFCIAAdvs8fMDCQjuAQAC/wEVJwLs3u/5+fn7Ev8CBQYFBQP//vv8/QABAwI87fL3Ag0UFP/r6/L4BAUE6gECAgkOHRsD7+Po8PX4+xQAAQMEBwcFAf76+vv+AQMDNfX19/8HDAgAAfb09/0DAgPnAwUGDRIUDgP27uzw9Pr8CQECBAUEBAAB//z8/f8BAwMc/Pz8/QEDAv/9/P7/AAEBAAH0AwYICQsKBwH7+PX2+Pr8+wECAQIDAQEAAf//AQECAgIH//8AAf//AAL/////AAH//wABAQMDBAUFBAMAAf/8/Pv8/P3yAQEBAQEBAQEBAgECAQEC/wACAQAD/wAB//8AAf////8FAgECAgICAQAB///+/v7+/sv7BQgGBQQCAAH+/fv6+fkELPv38gkODAb/+PTx8QcLBeL+BwcGBClaBNqe+vr59/kR/AQHBgYFAgAB/fz7+/r9Azbv9/YEDA0M//Py8vYICAfh/wQGBQ05OwThwNr2+fj7Ev8EBwoLCAL79/j6+/z/Aj/t8fYCCg4LAAHz8vT9CwkE2QABBAgNGishA+va3Ov1+fsQAQQICwsHAvv29vj7/wEDM/T19/4FCAcAAfj3+wEGBAHiAwYJERcXEQL16+nt8/j9BQMDBQYGBQH9+/r7/gABAgQY/Pv8/QABAgL//v3+AAEBAQAB9gQGCQsMCwcB/Pb19ff6+/kCAQMCAgIBAAH//wACAgICAwAB/////wAB/wAB/////wAB//8GAwMFBQUEAwAB//z7+/z8/fEBAQEBAQIBAQEBAQIBAQH9AAb/AAH/AAH/////AAEIAgECAgICAQAB///+/v7+/s77BggHCQgC/vn8+/r4+AABJ/r28QcNCQX/+vbz8gkcD80CCAcHBDBaBNuX+fn59/gR/QQIDBoQAffp9vr6+PoBMe/29QMLCQUAAfr28/kYIQ+0AQYHBxE9OwThv9X1+Pf7EwABBQoTGA8C9eru9fn7/QE57fL2AAEICQX/+vf6BRgTBbwBBQsPHiwhA+zZ2ej2+fwOAwULDg8KAvny8PX5/gABAiz19ff+AwUEAAH7+/8HCQYC2gIHDBIXGBAD9evp7PP5/gEDBAYHBwUB/fr5+f0AAQEEE/z7/P0AAQEB///+AAEBAQEAAfgEBwkLDAsHAfv39fb3+vz2AgICAwICAQAB//4AAgIBAgAC//////8AAf///wAB//8AAf8JAwQEBQUEAwAB/v38+/z8/PEBAQEBAgEBAQEBAQECAQH6AAX/AAH/AAH///8AAf//DAECAgIBAgEAAf///v7+/v7S+wYICVEYAAHzsfj7+fj4/x359PAGCwgDAAH79/X1E1wucQEJCAYFK1gE2535+fj3+BL8BgkeNRYB8svm+fn4+v8j8/T1AwoHBP/+9/T7LTsZhQEHBwcRNzgF4sLZ9fn5+RMBBQ4cHxEC9OLj8/j6/f8r7/T4AAEGBwP//Pn9DB8cB6sBBgoOHCgfA+3c2+v2/QEGAwcNEBAKAvnw7/L3/f8CI/X3+f4CBAEAAf39AgkMCALWAwcMERUWDgP27evu9fwAAfwDBAYIBgUB/fr4+vz/AQMN/Pz9/v8BAAH///8BAQIBAAH7BAYJCgsKBgH8+Pb3+Pv89QEDAgMCAgAC////AQEBAv3/////AAH//wAB////AAH/AAH/DAMDBAUEBAIB/v38/Pz9/PABAgEBAQIBAQEBAQEBAQH4AAP/AAL/AAH//wAB//8AAf8OAQICAQIBAQAC/v/+/v7+1PsGCAtQFwAB8rP4+vn4+AABEvf0+woKBgMAAfz49vX9Skh8AggIBwUNMQLp1fr59/f4Ev0FCx8zFAHyzub4+Pj6/xX19v0ICAYD//359vkbOSWNAQcIBwseJwPq2er2+fz9DAEGDx0cEAH05OXx+Pr9/xr0+P0DBgUD//z6/QcaHQ6uAQUJDhQdGAPx5OXw+P4J/gMHDBAPCQH58u/y+Pz/ARj3+fwBAwIB/v7+AQcMCQTYAwcKDxIRDAL48e/x+P4C+AMFBQcGBAH9+vn6/P8BAwf9/f3/AAP///8AAQICAQAB/gQFCAkKCAUB/Pr4+Pr7/fQCAgICAgIB//8AAf8AAQECAvkAAf////8AAf//AAH//wAB/wAB/w4DAwQEAwQCAAH//f39/P398AEBAQECAQEBAQEBAQEBAfYAAv8AAv8AAf8AAf//AAH//wABEAECAQIBAQEAAf////7//v7W+gYICSwOAAH22/v6+fj3AQn3/wkJCAUCAAH8+vj29vthqQEJCAcGAwIAAf37+vn39vgU/AQKFiIOAfXg8fn5+PkAAQr4/wcJCAQBAAH8+/j3AR8vrQEHBwgHCgwC9/L29/n7AQoAAQYOFhYMAAH36+z09/r8AQ35/wMFBgUB/vz7/P4OFxO/AQUJCg0RDgL28PDz+wIL+gMGCw0MBwAB+vXy9Pn8/wEO+vwAAQMEAv/+/f0AAQMJCQXgAwYIDA0NCQH69fT1+gEE9gMDBQYFAwH9+/v6/f8BAgP9/v4AAQEAAf///v8AAQECAQABAQQFBggHBwQB/fv6+fz8/vQBAgICAgEBAAH//wACAQIB+P//AAH//wAB//8AAf///wAB/wABEAMDAwMDAwEB//79/f39/vABAQEBAgEBAQEBAQEBAQAB9AAE/wAB/wAB/wAB//8AAf8AARECAQECAQEAA////v/+/9b6BQgIBwQDAAH9/Pr59/gBA/8JCAcGBAIAAf37+vj39gP/AQkIBwYDAgAB/fv6+ff2+RT8AwkLDgcC+/f5+fn5+gABAwABBggIBgQB//37+vj6AAEb3gABBwcHBgYDAAH9+vj4+fsECf8ECw4OCAAB+vT09vn6/AEH/wQGCAYD/v38/fv7AgoS1gEFCAgJCAcB+vf39/sEDfoCBQgKCQUAAfz39vb6/f8BB/0BAwUFAf39/Pz+AQQHBukDBAcJCggGAfz59/n8AgX3AgMEBAQDAAH+/Pz7/QACA/7+/wABAQEAAf///v7/AAEBAQEEAwQFBgYFBAAB/v37+/z+/vUBAgICAQEBAAH/AAMBAQL1AAH//wAB/wAB//8AAf///wAB/wABEgICAwMCAgIAAf///v3+/v3xAQEBAQEBAQEBAQEBAQEB8/8AA/8AAf8AAf8AAf//AAH/AAETAQEBAgEAAQEAAf8AAf/+///+1voCCAcGBQIAAf78+vn4+gIECAcHBQUDAf/+/fv5+fn2AQABBwgHBQQC//77+vn39/wT/AIGCAcFAv/8/Pr5+fwBBAYHCAkJA/r9/f37+vn7/fsAAQQHBwUFAgAB/fv6+Pn9Bwn+AwcICAUB/Pr5+fr6/QEGAwgJCggB+vn7/Pz8/QEF7QEEBgcHBQMAAf36+vr8Aw78AQQGBwUEAAH9+vn5+/3/AgMBBAUGBAH8+/v8/f8BAwT0AgQFBgcGBAAB/vv6+/4CBvkBAwMDAwIAAf/9/P3+/wEC/P8AAQEBAQAB//7+/v//AAEBAAEIAgQEBAUDAwAB//39/f3+//YBAgECAQEABQEAAQIB9P8AAf8AAf8AAf8AAf////8AAf8AARQBAgICAwEBAAL//v7+/v7yAQEBAQEBAQEBAQEBAAEBAfL/AAP/AAH/AAH/AAH//wAC/xQBAQEBAQEAA////////t0CAAEBAAL99/cJCgL/AAH89woCAQH/AAEB/vf4/f7/AQQHBvn3AgkIAwEBAAMDAf79/QEBAQAB//38/QMFAgAB/vz6CQIBAf8AAv75+/3+/gEEBQT7/AEFBQMCAQH/AQIB/v38AgEBAAL+//8BAQH//v39BwIBAAH/AAL+/P3+//8AAQICAv/+AQICAgICAAIBAQAB///7AQEBAQAB/wAE/////v8DAQEABP///////wADAQEAAgEBAQEBAAEBAAL/AAH/Af8AAgEAA/8AAf8AAf///wABAQEAAgEAA/8AAv//AAH/AAEBAAEBAQABAQABAQAF/wAB/wv+//7///8AAf8AAf8AAf8AAf8AAQMABf8AA/8AAv8ABAEAAQEAAgEACBD//v7+//7//////wAEBP8AAf8AAf8AAf8AEQEAAQEAAQEAAQH6AQEBAQAB8QYL9wEF///99Q8FAwH7AAT+/fX3Ag4D/Pf6//8DAgkKAv8AAQH+//7/AgEBAAL5AgX8AAEDAAH+/fkNAwMAAf3/AQAB/v79+fsBCAL9+/r+AQMDBQgCAAIB//7+/QICAQAC/wAD/wH//v3+CgIBAAH//wAC/v7+/f4BAgH+/v7+AQICAwQCAAIB///+/AIBAQEABf/////+/wYBAQEAA////////wAC//4BAAIBAAEBAgEBAAP///8DAAH/AAf///8AAf//BAABAQABAQAE/wAB//8AAf///wEBAAEBAAEBAAEBAAP/AAH/AAEN/v7//v///wAB//8AAf8AAwT/AAf/AAL/AAH/AAQBAAIBAAMBAAUS/v7+/v7+//////8ABAT/AAH/AAH/AAH/ABEBAAEBAAEBAQAB9QICAQEBAAEHAfzvC////f0LBQQB/vcFAAT++gED//f6/f////4AARMEAAH//////v8CAQIBAAIFAvz3BAAB/v3/CgQEAAH++gQAAv///vwAAQP/+P39/v7/AAEDDQQAAf/////+/QMBAgEAAgIB//wAAf/+/gABCwIBAAH//gEB/////v4AAQH/+QH//v//AQMFAwEAAf////3+AgEBAQEAAQEAAf/////+/wABCAEBAQAE/wAB//4AAf////sBAQACAQABAQIBAAP//v8G/wAB/wAF////AAH//wABBgABAQABAQAF////AAH///0AAQEBAQABAQACAf8AAv8AAf8R/v3+//7/////AAH/AAH/AAIFAAf/AAL/AAH/AAH//wABAQACAQABAQAFAQABARL//f7+/v7+////AAH/AAMEAAH//wAB/wAC/wAPAQABAQABAQEAAQHuAwIBAgEBBQMAAfIC///+BgcDBf/79A4ABP/////+8gv/+fv+//8OA/////7+/f8DAgIBAQIEA/73AAH//v8DCgMC//z7CAEAAv///wAB//7zBwL9/P39AAEKAwAB//7//v3/AgICAQECAgL+/P7//gABAQwBAf/+AAEDAQAC///////+9QQDAAH+/v4AAQQDAAL+//3+AQEBAgEBAQABAf/+/v///wELAQABAQACAQH/AAH////////2AwECAAL/AAEBAQAC//7//gz+//8AAf8AA/////8AAf8AAQgBAQABAQABAQAC//8AAf/////6AQEBAAEBAAEBAAP/AAL/AAEU/f79/v7//////wAB/wADBQAJ/wAB/wAB/wAB/gACAQACAQACAQACAQABAQABFP7+/v79/v7//v8AAf8AAwQAAf8AAf8AAf8AAf8ADgEAAQEAAQEBAAEBAeEEAwMCAQACBgP6+/79/QYTAfnv/gwRAAP/AAH////95g8VAv/79vgBAf/+/v78/f8EAwICAgABAgMC+/z9/v8FEgAB/ff+BgsBAAL//wAB//796gwPAwAB/Pn6/wAC/v79/f0DAwIBAgECAQL//P3+/wABAxIAAf/+/gIEAgAC/wAB///+/u0IBwQB/v38/gAC//79/v0HAAEBAQIBAQEAAf7+/v//AQEOAQEAAgEBAQAC/////v//8gMDAgIAAf///wAB/////v//Ef7+/gAB/wAC//////8AAwoBAQABAQABAQAD///////++QABAQIBAAIBAAL/AAH/AAMY/f39/f7+//////8ABAYACf//AAH/AAH//gADAQABAQACAQACAQEAAQEV/v7+/f79/v7///8ABAT//wAB/wAB/wAD/wAEAQAD/wABAQACAQABAQEBAQABAc4BBAUEBgMB+QAB/v38/PwCLAIAAf0EAQEAAf8AAv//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+/n7+fn7Cf4JEQr99vv//P78/Pn/BBMCAQABAQABAQAC/wAB/////v7rBwIGBgUDBAYF+/b5+vn+GAEFCAX++Pj8/gAB/vv8/v8LAQEBAQEAA/8AAf///v/+9wICAwQEBQYGA/34+fv9AAEe/f8AAv/8/P3+//7+/v7/AAEBAQEBAAEBAAL/////////AgABAQECAwMEAwH//f7+AAEBF/79/v39/v3+/v7///////0AAQEAAQEABf//AAH//wABBQEAAQEBAQECAQEAAgEAAQEAARH+//7+/f7+/f7//v8AAf//AAP/AAX/AAYDAAMBAAEBAQEAAQEBAAEBAALX+QcPG+4CAgAB/fz6+Pf/CRUCAQABAQACAf8AAv//AAH+/+MKCQcGBQQCAhPy8vn5+Pn//RInGePp/v/+/fv4+P8GFQIBAAEBAAb//////uYICQcGBQUCChj05/T5+fsLBhUbDvHm9PwBAwAB+PX7AhABAQEAAQEABP8AAf///v7wAwYGBgQFBxAP+Ozw+Pr+GQQJCgb89PT7AgT/+/n7/AQCAQEBAAEBAAH/AAH///////4AAgEDAwUFCAkF/fb2+f0AARz+/wEAAf78/P3/AAH//f39/vwBAQEAAQEABP///////ggBAAEBAgIEBAMB//3+/gABART+/f79/v79/v7//v/////7AAEBAAIBAAP/AAH/AAH//wABBwABAQEBAQECAQABAQACAQABAQ///v7+/v7+/f/+//4AAf//AAH/AAj/AAUCAQACAQEAAQEBAAEBAQACAQAB2PkKayyi3gIAAf77/fX3/wkSAQEBAAEBAAT/AAH////+5wsICAYGBAIOSuy1+Pn4+AIBKD0dzM76/gEGD+7q+QUQAgEBAAEBAAT//wAB///+6ggJBwYFBQMaL/HQ6Pf4+w4OHR4N693v/QcQCPTs8/0JAQEBAQAF/wAB/////vkCAgYFBQYIFhT55+r0+v8bBgoLBPry9PwGCAL69/f7/AEBAQEBAAP/AAH///7//gkAAf8BAwQGCAoG/fb2+PwAARr/AAL//v38/gAC//79/f33AQABAQEBAAP//wAB///+/w0AAgEBAgQDAwL//f7+AAEBEv7+/v3+/v3//v7///7///oAAQEAAgEABP8AAf//AAH/CAEBAAEBAQIBAQEAAgEAAgEO/v/+/v7+/v7+///+/wAB//8ACv8AA/8DAAEBAAEBAAEBAQABAQEAAQEAA9n4DmYZpu4CAAH+B0rYvf4KDgEBAQEABf8AAf////7qCwkHBwYEAgMn99f5+Pj5AQEsNRLN2P0AAQEiKufM6AUMAQEBAAEBAAT/AAH////+8AgHBgcFBAQMH/jg7/f4+hAQHBkH6uHy/w4bEfTl6fcCAQEBAQABAQAB/wAB//8AAf///gX9AQQFBQUHDxD87e70+f8cBgoIAvnz9v8ICgX89vX49QECAQEAAQEAAf//////////Ev79AAEBBAUHCAb++Pf5/AABGf4AAf8AAf39/f8AAQEAAf79/f3zAQABAQEBAAL/AAH///////8RAAMBAQMDAwH///7/AAEBEP7+/f7+/v7+//7//////vkAAQEAAQEAAQEAAv8AAf//AAH/AAEJAAEBAAEBAQEBAQEAAQEAAQEAAQEM///+/v7//v7+//7/////AAv/AAP/AwACAQABAQEAAQEBAAIBAAIB1/gIFwAB/QQCAAH9GmfkkPELDAIAAQEBAAX/AAH/////6gsJCAcGBAMAAf/8+/r4+PkAAQUXHAbi8wABBAABMTbtytT9BwIBAQABAQAD//4AA//++QMEBwYGBAMDB/z19vj4/BANExAC7ez6AAEPHxb55+Xx+gIBAQEAA/////8AAv//Efn9AgUFAwYHCP329Pf6/hwFBwX/+vb5AQgLBv749vfuAQIBAAEBAf///////wAB//8a/Pz+AQIFBQYD//v5+/0AARf+/wAB/v79/v8BAQAB//79/fABAQABAQEAAv8AAf////8AAf8TAAH/AAIBAwICAQAB////AAEBD/7+/v7+/v7+//////7///gBAAEBAAEBAAX//wAB//8KAAEBAAEBAQEBAAEBAQACAQABAQv////+/v7//v7///7/AAH//wACAQAI/wAB/wABAgABAQABAQABAQEAAQEAAQEAAwHV+gQKBAQEAgAB/Qo/+NnVBgwBAQEAAQEAA/34AgQBAAH+7ggJBwcGBAMAAf/8+/r4+fv/AQcGAf4AAQEBASAo/Ofe7wMCAQEBAAEBAAH//PsBAgIAAf8D+gIHBwUEAwH//fv5+fn9DwcKBv729v4CDBoSAAHy7PDxAQEBAQEAAf///f7/AQEAAhz0+QEEBAQDAwL++/n6+/4aAwMC/vv6/AEICgYAAfv4+OkBAQEBAQAB/////v8AAf8AAf8g+/r+AAECAwQEAv/9+/z+ARb+/v/+/v7+AAEBAQAB///9/u4BAQEAAQEAAv8AAf//AAH///8W////AAEBAgIBAQAB/wAB/wEBDv7+/v7+/v/+//////////gAAQEBAAEBAAX//wAB//8JAQABAQABAQEAAQEBAAEBAAEBAAEBC/7///7//v7//v///////wAEAQAG/wAC/wABAQEAAQEAAQEAAQEAAQEAAQEABLAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AKQ==";
let studioPixels: Uint16Array | undefined;
export function studioLight() {
  if (!studioPixels) {
    const packed = atob(softboxes);
    const pixels = new Uint16Array(336 * 256 * 4);
    let at = 0,
      level = 0;
    const levels = Array.from({ length: 256 }, (_, n) =>
      THREE.DataUtils.toHalfFloat((2 ** (n / 24) - 1) / 8),
    );
    for (let i = 0; i < packed.length; i++) {
      const diff = packed.charCodeAt(i);
      const repeat = diff === 0 ? packed.charCodeAt(++i) : 1;
      level = (level + diff) & 255;
      for (let k = 0; k < repeat; k++) {
        pixels[at++] = levels[level];
        pixels[at++] = levels[level];
        pixels[at++] = levels[level];
        pixels[at++] = 0x3c00;
      }
    }
    studioPixels = pixels;
  }
  const light = new THREE.DataTexture(
    studioPixels,
    336,
    256,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
  );
  light.mapping = THREE.CubeUVReflectionMapping;
  light.colorSpace = THREE.LinearSRGBColorSpace;
  light.magFilter = light.minFilter = THREE.LinearFilter;
  light.needsUpdate = true;
  return light;
}

export type FieldMode = "wave" | "ripple" | "saddle";
export const fieldModes: FieldMode[] = ["wave", "ripple", "saddle"];

/** Coupled, unit-mass actuators. Disturbances travel between adjacent pins. */
export class PinField {
  readonly height: Float32Array;
  readonly velocity: Float32Array;
  private readonly acceleration: Float32Array;
  constructor(
    readonly columns: number,
    readonly rows: number,
    readonly spacing: number,
  ) {
    this.height = new Float32Array(columns * rows);
    this.velocity = new Float32Array(columns * rows);
    this.acceleration = new Float32Array(columns * rows);
  }
  x(index: number) {
    return ((index % this.columns) - (this.columns - 1) / 2) * this.spacing;
  }
  z(index: number) {
    return (
      (Math.floor(index / this.columns) - (this.rows - 1) / 2) * this.spacing
    );
  }
  impulse(x: number, z: number, strength = 6, radius = 0.45) {
    for (let i = 0; i < this.height.length; i++) {
      const d2 = (this.x(i) - x) ** 2 + (this.z(i) - z) ** 2;
      this.velocity[i] += strength * Math.exp(-d2 / (radius * radius));
      this.velocity[i] = Math.max(-12, Math.min(12, this.velocity[i]));
    }
  }
  step(
    dt: number,
    pointer: { x: number; z: number; down: boolean; active: boolean },
  ) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    const duration = Math.min(dt, 0.05),
      steps = Math.ceil(duration * 180),
      h = duration / steps;
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < this.height.length; i++) {
        const x = i % this.columns,
          z = Math.floor(i / this.columns),
          v = this.height[i];
        const laplacian =
          (x > 0 ? this.height[i - 1] - v : 0) +
          (x < this.columns - 1 ? this.height[i + 1] - v : 0) +
          (z > 0 ? this.height[i - this.columns] - v : 0) +
          (z < this.rows - 1 ? this.height[i + this.columns] - v : 0);
        const distance =
          (this.x(i) - pointer.x) ** 2 + (this.z(i) - pointer.z) ** 2;
        const touch = pointer.active
          ? (pointer.down ? -70 : 13) * Math.exp(-distance / 0.28)
          : 0;
        this.acceleration[i] =
          laplacian * 145 - v * 34 - this.velocity[i] * 5.4 + touch;
      }
      for (let i = 0; i < this.height.length; i++) {
        this.velocity[i] += this.acceleration[i] * h;
        this.height[i] += this.velocity[i] * h;
        if (Math.abs(this.height[i]) > 1.1) {
          this.height[i] = Math.sign(this.height[i]) * 1.1;
          this.velocity[i] *= -0.18;
        }
      }
    }
  }
  reset() {
    this.height.fill(0);
    this.velocity.fill(0);
  }
}

export function surfaceHeight(
  mode: FieldMode,
  x: number,
  z: number,
  phase: number,
  amplitude: number,
) {
  const r = Math.hypot(x, z);
  const wave =
    mode === "wave"
      ? Math.sin(x * 1.25 + z * 0.75 - phase) * 0.62 +
        Math.cos(z * 1.6 + phase * 0.65) * 0.28
      : mode === "ripple"
        ? Math.cos(r * 2.4 - phase * 1.4) * Math.exp(-r * 0.12)
        : Math.sin(x * 1.05 + phase * 0.3) * Math.cos(z * 1.2 - phase * 0.25);
  return 0.62 + wave * amplitude * 0.58;
}

export type FormState = {
  mode: FieldMode;
  amplitude: number;
  rate: number;
  held: boolean;
  studio?: Record<string, string | number | boolean>;
};
export type FormScene = {
  resize(): void;
  setActive(active: boolean): void;
  dispose(): void;
  sync(next: FormState): void;
  setMode(mode: FieldMode): void;
  setAmplitude(value: number): void;
  setRate(value: number): void;
  toggleHold(): void;
  pulse(): void;
  reset(): void;
};
type Part = "field" | "dial" | "fader" | "hold" | "pulse" | "case" | FieldMode;
const clamp = THREE.MathUtils.clamp,
  TAU = Math.PI * 2;

export function createFormScene(
  canvas: HTMLCanvasElement,
  onChange: (state: FormState) => void,
  initial: FormState,
): FormScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, canvas.clientWidth < 700 ? 1.5 : 1.75),
  );
  renderer.setClearColor(0xf1f1ed, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const rig = new THREE.Group();
  scene.add(rig);
  const environment = studioLight();
  scene.environment = environment;
  scene.environmentIntensity = 0.8;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x70706e, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 4.5);
  key.position.set(-4, 10, 6);
  key.castShadow = true;
  const shadowSize = canvas.clientWidth < 700 ? 512 : 1024;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 0.5,
    far: 35,
  });
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.00015;
  key.shadow.radius = 3;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 2.0);
  rim.position.set(4, 5, -5);
  scene.add(rim);

  const textures: THREE.Texture[] = [];
  const aluminum = new THREE.MeshStandardMaterial({
    color: 0xbabbb9,
    metalness: 0.82,
    roughness: 0.32,
  });
  const edgeMetal = new THREE.MeshStandardMaterial({
    color: 0xd8d9d6,
    metalness: 0.93,
    roughness: 0.19,
  });
  const ivory = new THREE.MeshStandardMaterial({
    color: 0xe8e8e3,
    metalness: 0.25,
    roughness: 0.32,
  });
  const graphite = new THREE.MeshStandardMaterial({
    color: 0x17191a,
    metalness: 0.38,
    roughness: 0.36,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x141515,
    roughness: 0.92,
  });
  const pinMaterial = new THREE.MeshStandardMaterial({
    color: 0xd0d2cf,
    metalness: 0.83,
    roughness: 0.24,
  });
  const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x787c7c,
    metalness: 0.98,
    roughness: 0.22,
  });
  const whiteLight = new THREE.MeshBasicMaterial({
    color: 0xf8fff8,
    toneMapped: false,
  });
  const darkLight = new THREE.MeshBasicMaterial({ color: 0x454847 });
  const pickables: THREE.Object3D[] = [];
  const rounded = (w: number, h: number, d: number, radius: number) =>
    new RoundedBoxGeometry(w, h, d, 3, radius);
  function mesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: THREE.Object3D = rig,
  ) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function hit(object: THREE.Object3D, part: Part) {
    object.userData.part = part;
    pickables.push(object);
    return object;
  }
  const caseMesh = mesh(rounded(9.5, 0.68, 7.0, 0.25), aluminum, 0, -0.04);
  hit(caseMesh, "case");
  mesh(rounded(9.48, 0.065, 6.98, 0.22), edgeMetal, 0, 0.285);
  mesh(rounded(9.38, 0.065, 6.88, 0.2), ivory, 0, 0.335);
  mesh(rounded(9.2, 0.07, 6.7, 0.2), graphite, 0, -0.39);
  // Rubber isolation feet and visible machining on the front edge.
  for (const x of [-3.8, 3.8])
    for (const z of [-2.6, 2.6])
      mesh(
        new THREE.CylinderGeometry(0.38, 0.31, 0.16, 24),
        rubber,
        x,
        -0.49,
        z,
      );
  for (let i = 0; i < 30; i++)
    mesh(
      rounded(0.055, 0.18, 0.015, 0.012),
      graphite,
      -3.7 + i * 0.16,
      -0.08,
      3.497,
    );
  const socket = mesh(
    rounded(0.65, 0.17, 0.03, 0.075),
    graphite,
    3.3,
    -0.08,
    3.495,
  );
  mesh(rounded(0.39, 0.055, 0.045, 0.02), edgeMetal, 3.3, -0.08, 3.51);
  socket.castShadow = false;

  // Recessed instrument bed: 768 caps and 768 pistons, each instanced.
  const field = new PinField(32, 24, 0.208),
    fieldX = -0.82,
    fieldZ = -0.25;
  mesh(rounded(6.98, 0.1, 5.4, 0.15), edgeMetal, fieldX, 0.38, fieldZ);
  mesh(rounded(6.83, 0.08, 5.25, 0.12), graphite, fieldX, 0.425, fieldZ);
  const capGeometry = new RoundedBoxGeometry(0.184, 0.135, 0.184, 1, 0.033);
  const caps = new THREE.InstancedMesh(
    capGeometry,
    pinMaterial,
    field.height.length,
  );
  const stems = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.043, 0.055, 1, 10),
    stemMaterial,
    field.height.length,
  );
  const collars = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.025, 12),
    rubber,
    field.height.length,
  );
  caps.castShadow = caps.receiveShadow = true;
  stems.receiveShadow = true;
  caps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  stems.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // Explicit bounds encompass every actuator position, including depressed and tilted pins.
  const bounds = new THREE.Sphere(new THREE.Vector3(fieldX, 1.1, fieldZ), 5.2);
  caps.boundingSphere = bounds.clone();
  stems.boundingSphere = bounds.clone();
  rig.add(caps, stems, collars);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < field.height.length; i++) {
    dummy.position.set(field.x(i) + fieldX, 0.48, field.z(i) + fieldZ);
    dummy.updateMatrix();
    collars.setMatrixAt(i, dummy.matrix);
  }
  const fieldHit = mesh(
    new THREE.BoxGeometry(6.7, 1.5, 5.1),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    fieldX,
    1.05,
    fieldZ,
  );
  fieldHit.castShadow = fieldHit.receiveShadow = false;
  hit(fieldHit, "field");

  // Surface graphics are local canvas textures; no image/model network dependency.
  function texture(
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) {
    const source = document.createElement("canvas");
    source.width = width;
    source.height = height;
    const ctx = source.getContext("2d")!;
    draw(ctx);
    const map = new THREE.CanvasTexture(source);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(map);
    return { map, ctx };
  }
  const print = texture(2048, 1536, (ctx) => {
    const tx = (x: number) => ((x + 4.7) / 9.4) * 2048,
      tz = (z: number) => ((z + 3.45) / 6.9) * 1536;
    function label(
      text: string,
      x: number,
      z: number,
      size = 18,
      align: CanvasTextAlign = "center",
    ) {
      ctx.fillStyle = "#353936";
      ctx.font = `${size > 30 ? "600" : "500"} ${size}px ${size > 30 ? "Arial" : "monospace"}`;
      ctx.textAlign = align;
      ctx.fillText(text, tx(x), tz(z));
    }
    label("SWAYKIT", -4.02, 3.05, 30, "left");
    label("FORM—001", -4.05, -3.08, 21, "left");
    label("768 / TACTILE SURFACE", 2.45, -3.08, 16, "right");
    label("FREQUENCY", 3.64, -0.77, 17);
    label("HEIGHT", 3.64, 1.78, 17);
    label("HOLD", 3.64, 3.05, 17);
    label("IMPULSE", 1.8, 3.27, 15);
    for (let i = 0; i < 21; i++) {
      const a = ((-140 + i * 14) * Math.PI) / 180;
      const x = 3.64 + Math.sin(a) * 0.77,
        z = -1.7 - Math.cos(a) * 0.77;
      ctx.strokeStyle = i % 5 === 0 ? "#555b56" : "#a2a5a1";
      ctx.lineWidth = i % 5 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(tx(x), tz(z));
      ctx.lineTo(tx(x + Math.sin(a) * 0.065), tz(z - Math.cos(a) * 0.065));
      ctx.stroke();
    }
    for (let i = 0; i < 11; i++) {
      const z = -0.35 + i * 0.16;
      ctx.strokeStyle = "#8d938f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx(3.12), tz(z));
      ctx.lineTo(tx(i % 5 === 0 ? 3.3 : 3.24), tz(z));
      ctx.stroke();
    }
  });
  const graphics = mesh(
    new THREE.PlaneGeometry(9.4, 6.9),
    new THREE.MeshBasicMaterial({
      map: print.map,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0.375,
  );
  graphics.rotation.x = -Math.PI / 2;
  graphics.castShadow = false;

  // Recessed Torx-like screws, including their cutouts, catch the studio lighting.
  for (const x of [-4.48, 4.48])
    for (const z of [-3.23, 3.23]) {
      mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.018, 24),
        edgeMetal,
        x,
        0.382,
        z,
      );
      mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.021, 6),
        graphite,
        x,
        0.39,
        z,
      );
    }

  // A knurled encoder: drag vertically/horizontally, or use the wheel over it.
  mesh(
    new THREE.CylinderGeometry(0.64, 0.67, 0.08, 64),
    graphite,
    3.64,
    0.425,
    -1.7,
  );
  const dial = new THREE.Group();
  dial.position.set(3.64, 0.47, -1.7);
  rig.add(dial);
  hit(
    mesh(
      new THREE.CylinderGeometry(0.53, 0.57, 0.38, 64),
      graphite,
      0,
      0.19,
      0,
      dial,
    ),
    "dial",
  );
  hit(
    mesh(
      new THREE.CylinderGeometry(0.49, 0.52, 0.06, 64),
      aluminum,
      0,
      0.41,
      0,
      dial,
    ),
    "dial",
  );
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    const rib = mesh(
      new THREE.BoxGeometry(0.018, 0.29, 0.025),
      edgeMetal,
      Math.sin(a) * 0.543,
      0.2,
      Math.cos(a) * 0.543,
      dial,
    );
    rib.rotation.y = a;
    rib.castShadow = false;
  }
  mesh(rounded(0.035, 0.012, 0.18, 0.01), graphite, 0, 0.448, -0.31, dial);

  // Motorised height fader, separate track and cap.
  mesh(rounded(0.12, 0.025, 1.9, 0.05), graphite, 3.64, 0.394, 0.45);
  const fader = new THREE.Group();
  fader.position.set(3.64, 0.43, 0.45);
  rig.add(fader);
  hit(
    mesh(rounded(0.72, 0.17, 0.36, 0.06), graphite, 0, 0.08, 0, fader),
    "fader",
  );
  mesh(rounded(0.65, 0.035, 0.28, 0.025), edgeMetal, 0, 0.18, 0, fader);
  mesh(new THREE.BoxGeometry(0.56, 0.015, 0.02), graphite, 0, 0.203, 0, fader);
  const faderHit = mesh(
    new THREE.BoxGeometry(0.9, 0.25, 2.0),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    3.64,
    0.5,
    0.45,
  );
  faderHit.castShadow = false;
  hit(faderHit, "fader");

  const modeKeys: THREE.Group[] = [],
    modeLEDs: THREE.Mesh[] = [];
  fieldModes.forEach((mode, i) => {
    const x = -2.35 + i * 1.13,
      group = new THREE.Group();
    group.position.set(x, 0.42, 2.98);
    rig.add(group);
    modeKeys.push(group);
    mesh(rounded(0.92, 0.06, 0.58, 0.08), graphite, x, 0.39, 2.98);
    hit(mesh(rounded(0.83, 0.15, 0.49, 0.06), ivory, 0, 0.12, 0, group), mode);
    const legend = texture(256, 128, (ctx) => {
      ctx.fillStyle = "#333935";
      ctx.textAlign = "center";
      ctx.font = "500 25px monospace";
      ctx.fillText(mode.toUpperCase(), 128, 80);
      ctx.strokeStyle = "#333935";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let j = 0; j <= 48; j++) {
        const x = 78 + j * 2;
        const y = 30 + Math.sin(j / (mode === "ripple" ? 2 : 6)) * 9;
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
    const legendMesh = mesh(
      new THREE.PlaneGeometry(0.75, 0.4),
      new THREE.MeshBasicMaterial({ map: legend.map, transparent: true }),
      0,
      0.201,
      0,
      group,
    );
    legendMesh.rotation.x = -Math.PI / 2;
    legendMesh.castShadow = false;
    modeLEDs.push(
      mesh(new THREE.SphereGeometry(0.035, 10, 8), darkLight, x, 0.43, 2.56),
    );
  });
  mesh(
    new THREE.CylinderGeometry(0.42, 0.44, 0.065, 48),
    graphite,
    1.8,
    0.42,
    2.85,
  );
  const pulseKey = mesh(
    new THREE.CylinderGeometry(0.34, 0.37, 0.18, 48),
    edgeMetal,
    1.8,
    0.54,
    2.85,
  );
  hit(pulseKey, "pulse");
  const pulseMark = mesh(
    new THREE.TorusGeometry(0.14, 0.012, 8, 40),
    graphite,
    1.8,
    0.635,
    2.85,
  );
  pulseMark.rotation.x = -Math.PI / 2;
  mesh(rounded(0.8, 0.04, 0.42, 0.2), graphite, 3.64, 0.41, 2.54);
  const toggle = mesh(rounded(0.39, 0.16, 0.33, 0.14), ivory, 3.45, 0.49, 2.54);
  hit(toggle, "hold");
  const holdHit = mesh(
    new THREE.BoxGeometry(1, 0.3, 0.65),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    3.64,
    0.5,
    2.54,
  );
  holdHit.castShadow = false;
  hit(holdHit, "hold");

  const display = texture(512, 256, () => {});
  mesh(rounded(1.38, 0.055, 0.64, 0.07), graphite, 3.64, 0.397, -2.88);
  const screen = mesh(
    new THREE.PlaneGeometry(1.23, 0.5),
    new THREE.MeshBasicMaterial({ map: display.map, toneMapped: false }),
    3.64,
    0.43,
    -2.88,
  );
  screen.rotation.x = -Math.PI / 2;
  screen.castShadow = false;

  // Soft contact patch plus true directional shadows from each moving part.
  const contact = texture(256, 256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
    gradient.addColorStop(0, "rgba(0,0,0,.24)");
    gradient.addColorStop(0.6, "rgba(0,0,0,.10)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.16 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.59;
  floor.receiveShadow = true;
  scene.add(floor);
  const softShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 11),
    new THREE.MeshBasicMaterial({
      map: contact.map,
      transparent: true,
      depthWrite: false,
    }),
  );
  softShadow.rotation.x = -Math.PI / 2;
  softShadow.position.set(0.3, -0.58, 0.4);
  scene.add(softShadow);

  let state: FormState = { ...initial };
  softShadow.userData.softShadow = true;
  const controls = sceneControls(scene, camera, renderer);
  controls.sync(initial.studio ?? {});
  let active = false,
    disposed = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    phase = 1.2,
    lastScreen = 0;
  let frameSamples = 0,
    frameDuration = 0;
  let pointerDown = false,
    dragging: Part | null = null,
    hover: Part | null = null,
    hoverIndex = -1;
  let startX = 0,
    startY = 0,
    lastX = 0,
    lastY = 0,
    startValue = 0;
  let yaw = -0.13,
    pitch = 0,
    targetYaw = -0.13,
    targetPitch = 0,
    amplitude = state.amplitude,
    rate = state.rate;
  let pulseTravel = 0,
    pulseVelocity = 0,
    pulseUntil = 0,
    activityUntil = 0;
  const buttonTravel = [0, 0, 0],
    buttonVelocity = [0, 0, 0];
  const pointer = { x: 0, z: 0, down: false, active: false };
  const wind = new THREE.Vector2(),
    windTarget = new THREE.Vector2();
  const heights = new Float32Array(field.height.length);
  const touchTiltX = new Float32Array(field.height.length),
    touchTiltZ = new Float32Array(field.height.length);
  const raycaster = new THREE.Raycaster(),
    mouse = new THREE.Vector2(9, 9),
    localPoint = new THREE.Vector3();
  const inverse = new THREE.Matrix4(),
    localRay = new THREE.Ray(),
    fieldPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.95);
  const controlPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pointerInside = false;
  let activePointer: number | null = null;
  let captureTarget: HTMLElement = canvas;
  // Only the projected object owns touch gestures. The surrounding stage scrolls normally.
  const touchSurface = document.createElement("div");
  touchSurface.style.cssText =
    "position:absolute;z-index:2;touch-action:none;user-select:none;-webkit-touch-callout:none";
  touchSurface.setAttribute("aria-hidden", "true");
  canvas.parentElement!.appendChild(touchSurface);
  const projected = new THREE.Vector3();
  const coarsePointer = window.matchMedia("(pointer: coarse)");
  function placeTouchSurface() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const useOverlay = width <= 760 || coarsePointer.matches;
    if (!useOverlay) {
      touchSurface.style.display = "none";
      canvas.style.pointerEvents = "auto";
      return;
    }
    canvas.style.pointerEvents = "none";
    touchSurface.style.display = "block";
    rig.updateMatrixWorld();
    camera.updateMatrixWorld();
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    for (const x of [-4.8, 4.8])
      for (const y of [-0.58, 2.3])
        for (const z of [-3.5, 3.5]) {
          projected.set(x, y, z).applyMatrix4(rig.matrixWorld).project(camera);
          const px = ((projected.x + 1) * width) / 2;
          const py = ((1 - projected.y) * height) / 2;
          left = Math.min(left, px);
          right = Math.max(right, px);
          top = Math.min(top, py);
          bottom = Math.max(bottom, py);
        }
    left = Math.max(18, left - 8);
    right = Math.min(width - 18, right + 8);
    top = Math.max(0, top - 8);
    bottom = Math.min(height, bottom + 8);
    Object.assign(touchSurface.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${right - left}px`,
      height: `${bottom - top}px`,
    });
  }
  function publish() {
    onChange({ ...state });
  }
  function wake() {
    activityUntil = elapsed + 3;
    if (active && !frame && !disposed) frame = requestAnimationFrame(animate);
  }
  function setMode(mode: FieldMode) {
    state.mode = mode;
    field.impulse(0, 0, 3);
    publish();
    wake();
  }
  function setAmplitude(value: number) {
    state.amplitude = clamp(value, 0, 1);
    publish();
    wake();
  }
  function setRate(value: number) {
    state.rate = clamp(value, 0, 1);
    publish();
    wake();
  }
  function toggleHold() {
    state.held = !state.held;
    publish();
    wake();
  }
  function pulse() {
    field.impulse(0, 0, 11, 0.65);
    pulseUntil = elapsed + 0.17;

    wake();
  }
  function reset() {
    state = { ...initial };
    targetYaw = -0.13;
    targetPitch = 0;
    phase = 1.2;
    field.reset();
    publish();
    wake();
  }
  function rayFromPointer() {
    rig.updateMatrixWorld();
    raycaster.setFromCamera(mouse, camera);
    inverse.copy(rig.matrixWorld).invert();
    localRay.copy(raycaster.ray).applyMatrix4(inverse);
  }
  function pick() {
    rayFromPointer();
    const intersection = raycaster.intersectObjects(pickables, false)[0];
    return intersection ? (intersection.object.userData.part as Part) : null;
  }
  function updatePointer(event: PointerEvent | WheelEvent) {
    const rect = canvas.getBoundingClientRect();
    mouse.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      (-(event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    pointerInside = true;
    rayFromPointer();
    if (localRay.intersectPlane(fieldPlane, localPoint)) {
      const x = localPoint.x - fieldX,
        z = localPoint.z - fieldZ;
      windTarget.set(
        clamp((x - pointer.x) * 1.3, -0.4, 0.4),
        clamp((z - pointer.z) * 1.3, -0.4, 0.4),
      );
      pointer.x = x;
      pointer.z = z;
    }
  }
  function onMove(event: PointerEvent) {
    if (pointerDown && event.pointerId !== activePointer) return;
    updatePointer(event);
    if (pointerDown) {
      if (dragging === "dial")
        setRate(
          startValue +
            (event.clientX - startX - (event.clientY - startY)) / 220,
        );
      else if (dragging === "fader") {
        if (localRay.intersectPlane(controlPlane, localPoint))
          setAmplitude(1 - (localPoint.z + 0.35) / 1.6);
      } else if (dragging === "case") {
        targetYaw = clamp(
          targetYaw + (event.clientX - lastX) * 0.004,
          -0.72,
          0.55,
        );
        targetPitch = clamp(
          targetPitch + (event.clientY - lastY) * 0.003,
          -0.13,
          0.2,
        );
      }
    }
    lastX = event.clientX;
    lastY = event.clientY;
    wake();
  }
  function onDown(event: PointerEvent) {
    if (event.button !== 0 || pointerDown) return;
    updatePointer(event);
    dragging = pick();
    if (!dragging) return;
    pointerDown = true;
    activePointer = event.pointerId;
    pointer.down = dragging === "field";
    startX = lastX = event.clientX;
    startY = lastY = event.clientY;
    startValue = state.rate;
    captureTarget = event.currentTarget as HTMLElement;
    captureTarget.setPointerCapture(event.pointerId);
    canvas.focus({ preventScroll: true });
    if (dragging === "field") {
      field.impulse(pointer.x, pointer.z, -6);
    }
    if (dragging === "pulse") pulse();
    if (fieldModes.includes(dragging as FieldMode))
      setMode(dragging as FieldMode);
    if (dragging === "hold") toggleHold();
    if (
      dragging === "fader" &&
      localRay.intersectPlane(controlPlane, localPoint)
    )
      setAmplitude(1 - (localPoint.z + 0.35) / 1.6);
    wake();
  }
  function release(event?: PointerEvent) {
    if (event && activePointer !== null && event.pointerId !== activePointer)
      return;
    if (pointer.down) field.impulse(pointer.x, pointer.z, 4.5);
    pointerDown = false;
    pointer.down = false;
    dragging = null;
    const pointerId = activePointer;
    activePointer = null;
    if (pointerId !== null && captureTarget.hasPointerCapture(pointerId))
      captureTarget.releasePointerCapture(pointerId);
    if (event?.pointerType === "touch") {
      pointerInside = false;
      pointer.active = false;
      hover = null;
    }
    wake();
  }
  function leave() {
    if (!pointerDown) {
      pointerInside = false;
      pointer.active = false;
      hover = null;
      canvas.style.cursor = "default";
    }
  }
  function onWheel(event: WheelEvent) {
    updatePointer(event);
    if (pick() === "dial") {
      event.preventDefault();
      setRate(state.rate - event.deltaY * 0.0015);
    }
  }
  function onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (
      ![
        "1",
        "2",
        "3",
        " ",
        "h",
        "r",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(key)
    )
      return;
    event.preventDefault();
    if (["1", "2", "3"].includes(key)) setMode(fieldModes[Number(key) - 1]);
    else if (key === " ") pulse();
    else if (key === "h" && !event.repeat) toggleHold();
    else if (key === "r") reset();
    else if (key === "arrowup") setAmplitude(state.amplitude + 0.05);
    else if (key === "arrowdown") setAmplitude(state.amplitude - 0.05);
    else if (key === "arrowleft") setRate(state.rate - 0.05);
    else if (key === "arrowright") setRate(state.rate + 0.05);
  }
  const preventContextMenu = (event: Event) => event.preventDefault();
  const inputTargets: HTMLElement[] = [canvas, touchSurface];
  for (const target of inputTargets) {
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerdown", onDown);
    target.addEventListener("pointerup", release);
    target.addEventListener("pointercancel", release);
    target.addEventListener("lostpointercapture", release);
    target.addEventListener("pointerleave", leave);
    target.addEventListener("contextmenu", preventContextMenu);
  }
  for (const target of inputTargets)
    target.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);
  const onBlur = () => release();
  window.addEventListener("blur", onBlur);

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    // Fit the entire instrument at both desktop and portrait widths.
    const distance = Math.max(17.4, 21.2 / camera.aspect);
    controls.position(distance * 0.34, distance * 0.67, distance * 0.73);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    placeTouchSurface();
    wake();
    if (!active) renderer.render(scene, camera);
  }
  function updateDisplay() {
    const ctx = display.ctx;
    ctx.fillStyle = "#141b19";
    ctx.fillRect(0, 0, 512, 256);
    ctx.font = "26px monospace";
    ctx.fillStyle = "#dce8de";
    ctx.textAlign = "left";
    ctx.fillText(state.mode.toUpperCase(), 24, 43);
    ctx.textAlign = "right";
    ctx.fillStyle = "#8a9a90";
    ctx.fillText(
      state.held
        ? "HOLD"
        : `${Math.round(state.rate * 100)
            .toString()
            .padStart(2, "0")} HZ`,
      488,
      43,
    );
    ctx.strokeStyle = "#34453c";
    ctx.lineWidth = 1;
    for (let x = 24; x < 500; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 70);
      ctx.lineTo(x, 230);
      ctx.stroke();
    }
    for (let y = 75; y < 240; y += 30) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#dce8de";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < field.columns; i++) {
      const x = 24 + (i / (field.columns - 1)) * 464,
        y = 212 - heights[field.columns * 12 + i] * 95;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    display.map.needsUpdate = true;
  }
  function render(dt: number) {
    elapsed += dt;
    const ease = 1 - Math.exp(-dt * 9);
    amplitude += (state.amplitude - amplitude) * ease;
    rate += (state.rate - rate) * ease;
    if (!state.held && !reduced.matches) phase += dt * (0.25 + rate * 2.1);
    if (rig.rotation.y !== targetYaw || rig.rotation.x !== targetPitch) {
      yaw =
        Math.abs(targetYaw - yaw) < 0.0001
          ? targetYaw
          : yaw + (targetYaw - yaw) * ease;
      pitch =
        Math.abs(targetPitch - pitch) < 0.0001
          ? targetPitch
          : pitch + (targetPitch - pitch) * ease;
      rig.rotation.set(pitch, yaw, 0);
      placeTouchSurface();
    }
    if (pointerInside) {
      const part = pointerDown ? dragging : pick();
      if (part !== hover) {
        hover = part;

        canvas.style.cursor =
          part === "field"
            ? pointerDown
              ? "grabbing"
              : "crosshair"
            : ["dial", "fader", "case"].includes(part || "")
              ? "grab"
              : part
                ? "pointer"
                : "default";
      }
      pointer.active = part === "field";
      hoverIndex = pointer.active
        ? Math.round(pointer.x / field.spacing + 15.5) +
          Math.round(pointer.z / field.spacing + 11.5) * 32
        : -1;
    }
    field.step(dt, pointer);
    wind.lerp(windTarget, ease);
    windTarget.multiplyScalar(Math.exp(-dt * 8));
    const modeIndex = fieldModes.indexOf(state.mode);
    for (let i = 0; i < field.height.length; i++) {
      const x = field.x(i),
        z = field.z(i);
      const base = surfaceHeight(state.mode, x, z, phase, amplitude);
      const targetHeight = clamp(base + field.height[i], 0.05, 1.8);
      heights[i] += (targetHeight - heights[i]) * (1 - Math.exp(-dt * 17));
      const distance = (x - pointer.x) ** 2 + (z - pointer.z) ** 2;
      const influence = pointer.active ? Math.exp(-distance / 0.65) : 0;
      touchTiltX[i] += (wind.y * influence - touchTiltX[i]) * ease;
      touchTiltZ[i] += (-wind.x * influence - touchTiltZ[i]) * ease;
      const lift = heights[i];
      dummy.position.set(
        x + fieldX + Math.sin(touchTiltZ[i]) * lift * 0.18,
        0.53 + lift,
        z + fieldZ - Math.sin(touchTiltX[i]) * lift * 0.18,
      );
      dummy.rotation.set(touchTiltX[i], 0, touchTiltZ[i]);
      dummy.scale.set(1, 1, 1);
      if (i === hoverIndex) dummy.position.y += 0.025;
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x + fieldX, 0.48 + lift / 2, z + fieldZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, lift, 1);
      dummy.updateMatrix();
      stems.setMatrixAt(i, dummy.matrix);
    }
    caps.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true;
    dial.rotation.y = -(-2.4 + rate * 4.8);
    fader.position.z +=
      (-0.35 + (1 - amplitude) * 1.6 - fader.position.z) * ease;
    toggle.position.x +=
      ((state.held ? 3.83 : 3.45) - toggle.position.x) * ease;
    for (let i = 0; i < 3; i++) {
      const target = modeIndex === i ? -0.075 : 0;
      buttonVelocity[i] +=
        ((target - buttonTravel[i]) * 300 - buttonVelocity[i] * 22) * dt;
      buttonTravel[i] += buttonVelocity[i] * dt;
      modeKeys[i].position.y = 0.42 + buttonTravel[i];
      modeLEDs[i].material = i === modeIndex ? whiteLight : darkLight;
    }
    const pulseTarget =
      (pointerDown && dragging === "pulse") || elapsed < pulseUntil ? -0.11 : 0;
    pulseVelocity +=
      ((pulseTarget - pulseTravel) * 300 - pulseVelocity * 20) * dt;
    pulseTravel += pulseVelocity * dt;
    pulseKey.position.y = 0.54 + pulseTravel;
    pulseMark.position.y = 0.635 + pulseTravel;
    if (elapsed - lastScreen > 0.1) {
      updateDisplay();
      lastScreen = elapsed;
    }
    renderer.render(scene, camera);
  }
  function animate(now: number) {
    frame = 0;
    if (!active || disposed) return;
    const interval = last ? (now - last) / 1000 : 1 / 60;
    // Let the ambient wave run at 30 fps. Use the full refresh rate while interacting.
    const idle = !pointerDown && elapsed >= activityUntil;
    if (idle && interval < 0.032) {
      frame = requestAnimationFrame(animate);
      return;
    }
    const dt = Math.min(interval, 1 / 30);
    last = now;
    if (!idle && interval < 0.25) {
      frameDuration += interval;
      frameSamples++;
    }
    if (frameSamples >= 90) {
      // Reduce fill cost on slower GPUs without changing the physical simulation.
      if (
        frameDuration / frameSamples > 0.026 &&
        renderer.getPixelRatio() > 1 &&
        state.studio?.studioQuality !== "high"
      ) {
        renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25));
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      }
      frameDuration = 0;
      frameSamples = 0;
    }
    render(dt);
    if (
      (!state.held && !reduced.matches) ||
      pointerDown ||
      elapsed < activityUntil
    )
      frame = requestAnimationFrame(animate);
  }
  function setActive(value: boolean) {
    active = value;
    if (value) {
      last = 0;
      wake();
    } else {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      release();
      pointerInside = false;
      pointer.active = false;
    }
  }
  const motionChange = () => wake();
  reduced.addEventListener("change", motionChange);
  // A fully drawn first frame avoids an empty canvas while a hidden tab waits for RAF.
  for (let i = 0; i < field.height.length; i++)
    heights[i] = surfaceHeight(
      state.mode,
      field.x(i),
      field.z(i),
      phase,
      amplitude,
    );
  resize();
  render(1 / 60);
  return {
    sync(next) {
      Object.assign(state, next);
      if (controls.sync(next.studio ?? {})) resize();
      wake();
    },
    resize,
    setActive,
    setMode,
    setAmplitude,
    setRate,
    toggleHold,
    pulse,
    reset,
    dispose() {
      disposed = true;
      active = false;
      if (frame) cancelAnimationFrame(frame);
      for (const target of inputTargets) {
        target.removeEventListener("pointermove", onMove);
        target.removeEventListener("pointerdown", onDown);
        target.removeEventListener("pointerup", release);
        target.removeEventListener("pointercancel", release);
        target.removeEventListener("lostpointercapture", release);
        target.removeEventListener("pointerleave", leave);
        target.removeEventListener("contextmenu", preventContextMenu);
      }
      touchSurface.remove();
      for (const target of inputTargets)
        target.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onBlur);
      reduced.removeEventListener("change", motionChange);
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          (Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((material) => materials.add(material));
          if (object instanceof THREE.InstancedMesh) object.dispose();
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((map) => map.dispose());
      environment.dispose();
      key.shadow.dispose();
      renderer.dispose();
      canvas.style.cursor = "";
    },
  };
}

function parameters(settings: Settings) {
  return {
    mode: settings.mode as FieldMode,
    amplitude: Number(settings.height) / 100,
    rate: Number(settings.frequency) / 100,
    held: Boolean(settings.hold),
    studio: settings,
  };
}
const setupForm: Setup = (canvas, initial, update) => {
  const scene = createFormScene(
    canvas,
    ({ mode, amplitude, rate, held }) =>
      update({
        mode,
        height: Math.round(amplitude * 100),
        frequency: Math.round(rate * 100),
        hold: held,
      }),
    parameters(initial),
  );
  return {
    ...scene,
    sync(settings) {
      scene.sync(parameters(settings));
    },
    command(name) {
      if (name === "pulse") scene.pulse();
      if (name === "reset") scene.reset();
    },
  };
};
export type FormInstrumentProps = InstrumentProps & {
  mode?: FieldMode;
  height?: number;
  frequency?: number;
  hold?: boolean;
};
export default function FormInstrument({
  mode = "wave",
  height = 72,
  frequency = 45,
  hold = false,
  ...events
}: FormInstrumentProps) {
  return (
    <InstrumentFrame
      {...events}
      settings={{ mode, height, frequency, hold }}
      setup={setupForm}
      description="Form. Press the surface, turn the dial or slide the fader. Keys 1–3 change patterns, arrows adjust height and speed, Space sends a pulse, H holds and R resets."
    />
  );
}
