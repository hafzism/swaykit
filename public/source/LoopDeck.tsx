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
  "OgEBAAsBAAcBABf/AAf/AAT/AAP/7gABAgECAgICAgICAgECAgECAQEBAgEBAAEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v/+/v/+/v7+/v7+/f7+/RoBAAMBAAUBAAgBABH/AAL//wACAQAH/wAE/wAD/wABxwCPOQEAAQEABwEABQEACQEADf8ACf8ABf8AA/8AAu7/AQECAgICAgICAgIBAgECAQIBAQEBAQEBAAEBAAEBAAP/AAL//wAB/////v///v/+//7+/v7+/v7+/v7+/v3+/hwAAgEABAEABQEAGP////8AAgEAAQEACP8AA/8AAv/IAI84AQACAQAEAQAEAQAGAQAZ/wAG/wAE/wAD//D+/wEBAgICAgICAgICAgIBAgECAQEBAQEBAAEBAAEBAAP/AAH/AAH//////////v/+/v/+/v7+/v7+/v3+/v3+//8cAQADAQAFAQAGAQAT///9/f8AAQECAQABAQABAQAG/wAD/wACyACPOAACAQADAQADAQAFAQAGAQAS/wAH/wAE/wAD/wAD8f7+/wEBAgIDAgICAgICAgECAQIBAQIBAQABAQEAAwH/AAL/AAH///////7//v/+/v/+/v7+/f7+/v3+/v3//wABHQADAQADAQAFAQAIAQAM/wAB//z8+/4BAgICAQIBAAEBAQABAf8AA/8AAv8AAckAjzcAAgEAAgEAAwEAAwEABAEACgEAB/8ACf8ABf8AA/8AA/8AAfT9/v7/AQECAwICAgICAgICAgECAQIBAQEBAQABAQAF/wAB//////////7//v7+/v7+/v7+/f79/v79//8BARsAAgEAAgEABAEABQEAE//9+/n6/gEDAgICAgICAgIBAAP/AAL/AAL/ygCPNgABAQACAQACAQADAQADAQAGAQAV/wAF/wAD/wAD/wAC///4/f3+/v8BAQIDAgIDAgICAgIBAgECAQEBAQEBAAIBAAH/AAL/AAH////+///+/v/+/v7+/f7+/f7+/f79//8AAQICGAEAAQEAAQEAAwEABAEABgEADv/++/n3+/8BAgECAwIDBAQCAgAE/wAC/wAB/8sAjzUBAAIBAAIBAAIBAAMBAAQBAAcBAAz/AAf/AAT/AAP/AAH/AAH//v/9/f39/v7/AQECAwICAwICAgICAQIBAgEBAQEBAAIBAAL/AAH/AAH///7///7//v7+/v7+/f7+/f79/f7+AAICAgMTAQEBAQEAAgEAAwEABAEAEv/8+ff5/f8BAAEBAQICBAYFBAIB/wAC/wAC/wACywCPNAEAAgEAAQEAAwEAAgEAAwEABQEAFP8ABf8AA/8AAv8AAf/+//79BP39/v39/v8AAQICAgMCAwICAgICAQIBAgEBAQABAQAG/////////v/+/v7+/v79/v3+/f79/v7/AQICAwMNAQIBAQEBAQABAQABAQADAQAFAQAN//36+Pf7AAYBAQQHCAQCAQAB/wAC/wAB/wACzACPMwEAAgEAAQEAAgEAAgEAAwEAAwEABwEACv8AB/8AA/8AA/8AAf/+//79/f4L/f79/f39/f8AAQICAwIDAgICAgICAgECAQEBAQACAQAC/wAB//8AAf7///7+//7+/v3+/f79/v39/v4AAQEBAwMDAwYBAQICAgEBAQEBAAEBAAEBAAQBAA/++/j3+v4BAQAB/wAEBAgIBAMAAv8AAv8AAf8AAf/OAI8yAAEBAAEBAAEBAAIBAAIBAAIBAAMBAAUBABD/AAX/AAP/AAH/AAH//v79/f7+/xD9/v39/fz9/v4AAQICAwIDAgIDAgECAgEBAgEAAQEAAQEAAv8AAf///////v/+/v7+/v3+/f79/f79//8BAgMDAwQCAAEBAQECAQICAQECAQEBAAEBAAEBAAYBAAj///359/j9AQEABP8AAgQHCAUCAAL/AAL/AAH/AAH/zwCPMAEBAAIBAAEBAAEBAAIBAAIBAAIBAAQBABT/AAP/AAP/AAH///3+/f3+//8AARP9/v39/f38/P3/AAECAgMCAwICAgICAgECAQEBAAEBAAT//wAB//7//v/+/v79/v79/v39/f7+AAEBAwMDAwQDAv0AAgEBAQEBAQICAQICAQEBAQAEAQAK//769/j7AAEBAQEAAv8AAwMHBwUCAAL/AAH/AAH/AAH/AAHQAI8vAAEBAQABAQABAQACAQABAQACAQACAQAEAQAGAQAF/wAH/wAD/wAC/wAB///+/fz9/gAB/wEAART+/v3+/fz8/Pz9/wABAgMCAwICAgICAgECAQEBAQAF/wAB///+//7//v79/v79/v39/v3+AAEBAwMEAwQDAwL7AAUBAAEBAQECAgICAgIBAQADAQAK//z49vr/AAECAQEAAf8AAv8AAQMHBwQCAAH/AAH/AAH/AAH/AAH/0gCPLQEAAQEAAQEBAAEBAAIBAAEBAAIBAAIBAAMBAAYBAAb/AAb/AAP/AAL/AAH//v39/P4AAwEAARX+/v3+/f38/Pv8/f8CAgIDAgIDAgECAgEBAQEBAAEBAAL/AAH//////v/+/v7+/f79/v3+/f7/AQIEBAMEAwMDAvoAAv8ABgEAAQECAgMDAwEBAAIBAAr/+/b2/AEBAQIBAAH/AAH/AAICBgcEAQAC/wAB/wAB/wAB///UAI8rAQABAQEAAQEAAQEAAQEAAQEAAQEAAgEAAgEAAwEABgEAA/8AB/8AA/8AAv8AAf///v39/f8AAgEAAQEW/v79/v39/Pz8+/z/AAECAwIDAgICAgICAQEBAQEBAAP/AAH//////v/+/v79/v79/v39/v7/AgMEBAQDAwMDAvkAAv8ABP8ABAEBAgQEAwEAAwEACf/79ff9AQIBAgAE/wACAgUGAwIAAf8AAf//AAH/AAH//9YAjygBAQEAAQEBAAEBAAEBAQABAQACAQABAQACAQADAQAP/wAD/wAC/wAB/wAB/wAB/v39//8AAQEAAgEX/v79/v39/fz7/Pz9AQICAwMCAgICAgIBAgEBAQAF/wAB//7//v/+/v79/v3+/f3+/f4AAQIDBQMEAwMDAgP4AAL/AAT/AAP/AAICBAQDAQEABQEABv779vj+AQECAQEAAv8AAf8AAQIFBQMBAAH/AAH//wAB//8AAf/YAI8mAQABAQEBAAEBAQABAQABAQEAAQEAAgEAAQEAAwEABAEAB/8ABP8AA/8AAf8AAv//AAH+/v7/AAIBAAIBF/7+/v79/f38/Pv8/gABAgMDAgMCAgICAgIBAQEBAQAE//////7//v7+/f7+/f39/v39/gABAgQEBAMDAwMCAvgAAv8ABf8AA/8AAQEDAwMBAQACAQAJ//v3+P8BAQIBAQAB/wAC/wABAQQFAgH/AAH/AAH///8AAf//2wCPIgEBAQEBAAEBAQEAAQEBAAEBAAEBAAEBAAEBAAIBAAQBAAn/AAT/AAH/AAL/AAH/AAH///////8BAAEBAAEBAAEY/v7+/v39/fz8/Pz9AQIDAgMDAgIDAgIBAgEBAQABAQAC/wAB///+//7+/v7+/f3+/f39/f3+AAECBAQEAwMDAgMC9wAD/wAE/wAD/wABAQICAgEBAAIBAAn//Pf5AAEBAQECAQAB/wAB/wACAQMDAgAC//8AAf////8AAf/eAI8eAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAgEAAQEABAEAB/8AA/8AAv8AAv8AAf//AAH//wAB/wABAQEAAQEAAQEAARj+//7+/f39/fz7/P4AAQIDAwMDAgMCAgICAQECAAEBAAEB/wAB//////7+/v7+/v39/f79/f39/QABAwMEBAMDAwICAvcAA/8ABf8AA/8AAQECAQEAAQEAAwEAB//8+fr/AQIBAgAE/wAB/wECAgEAAv////8AAf/////iAI8aAQEBAQEBAQEBAQABAQEBAAEBAQABAQABAQACAQACAQAK/wAD/wAB/wAB/wAB/wAB//8AAf8AAQEBAQEBAQABAQABGP/+/v7+/f39/Pv8/gECAwMDAgMDAgICAgIBAQEBAAT////+//7+/f79/v39/f39/f3+/wMEBAMDAwIDAgL2AAT/AAT/AAP/AAQBAAEBAAIBAAn8+vsAAQEBAgEBAAL/AAL/AAEBAQAC/////////////+cAjxUBAQEBAQEBAQEBAQEBAQABAQEAAQEBAAEBAAIBAAMBAAf/AAP/AAH/AAH/AAH//wAB////AAEBAgIDAQEBAAEBAAEZ/v/+/v79/f38/Pz9AQIDAwMDAwIDAgICAgECAQABAQAC///////+/v79/v39/v39/P39/f7/AwQDBAMDAgICAvYABP8ABf8AA//+//8AAQEAAQEAAwEABv/++/0AAQEBAgEBAAL/AAH/AAL/AAH////////+///////sAI8PAQEBAQIBAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAwEABv8AA/8AAf8AAf8AAf//AAH/////AAECAwUDAgEBAAEBAAEZ//7+/v7+/f38/Pz9AQIEAwMDAgMDAgICAgIBAQEABP///v/+/v79/v39/f39/fz9/f0AAQMEAwQDAgIDAgH2AAX/AAX/AAL+/vz+AAIBAAEBAAIBAAf+/f4BAQECAQEAAf8AAv8AAf/+/v7+/v////////7///IAjwsAAQEAAQEBAgEBAQEBAQEBAQEBAAEBAQEAAQEAAQEAAgEACP8AAv8AAf8AAf//AAH//////wACAwUHBAIBAQABAQABGf/+//7+/f78/fv9/QEDAwMDAwMDAgMCAgICAQEBAQAB/wAB/////v7+/f79/f39/f39/P39/QABAwMEAwMDAgICAfYABv8ABf8AAf78+/z/AAEBAAEBAAEBAAQBAAH/AAL/AAEBAQECAQEAAv8AAf8AAf7++/z9//7///////////cAjwn/AAIBAQEBAQEBAQEBAQEBAQEBAAEBAQABAQABAQADAQAF/wAC/wAB/wAB//8AAf///////wABAQQHCAUCAgACAQABGf/+//7+/v39/Pz8/gECBAMDAwMDAwMCAgICAQEBAQAC//////7+/v3+/f39/fz9/fz9/P4AAQIEBAMCAwICAgH2AAf/AAX//vv5+v8AAgEBAAIBAAYBAAEBAQIBAgQCAQAC//7+//78+vr9/v/+//////////wAjwn+/wACAQEBAgEBAQEBAQEBAQEBAAEBAQABAQABAQACAQAG/wAC/wAB/wAB//8AAf///////wABAQQJCQUDAQACAQABGf/+//7+/v39/fz8/gABAwQDAwMEAwIDAwICAgEBAQEAAv////7//f7+/f39/f38/fz9/P39AAEDAwQDAwICAgIB9gAI/wAE//77+Pn+AAEBAAEBAAEBAAIBAAUBAgIDAwYHBAEAAf/++/z9/Pv4+f3+/v///////////gCPCv7//wEAAQIBAQEBAQECAQEBAQEAAQEBAQABAQABAQACAQAG/wAC/wAB/wAB////AAH///////8BBQkJBQMBAAEBAAIZ//7//v7+/v38/Pz+AQMDBAMDBAMDAgMCAwECAQEBAAL////+/v7+/f39/f38/f38/P38/gABAgQDAwMCAgICAfYACv8AAv/++/j5/gABAQEAAQEAAgEABgECAwYICQYEAAL//Pr7+/r3+Pn+/v///v////////4Ajwv+//8BAQEBAQIBAQEBAQECAQABAQEBAQABAQABAQABAQAI/wAB/wAB/wAB////AAH////+/wABAQQJCQUDAQABAQACGf7///7+/v79/Pz9/gABAwQDBAMDBAMCAwMCAgECAQAE//7+/v7+/f39/fz9/fz8/fz8/gABAgQDAwMCAgIBAvYAC/8AAv77+Pn+AAEBAQABAQABAQAHAQEDCQwIBAIAAf/+/Pr7+vf3+P3+/v////7///////0Ajw3+/gACAQECAQECAQEBAQIBAQEBAAEBAQEAAQEAAQEACv8AAf8AAf///wAB///////+AAEBBAkIBgIBAAEBAAIY///+//7+/v38/fz+AQIEBAMEAwMDAwMDAgICAQEBAAH/AAH//v/9/v79/f38/fz9/P38/P39AAECBAMDAwICAQIC9gAN//77+Pr+AQABAQEAAgEAAwEAAf8AAgECCQsGAgAC//36+vz7+Pn9/v7////+///+///+/QCPDv7//wEBAQECAQECAQEBAgEBAQEBAAEBAQABAQABAQACAQAE/wAC/wAB/wAB//8AAf////////4AAgUICQUCAQEAAxj//v///v79/vz8/f4BAgQEAwQDBAMDAwIDAgECAQABAf8AAf/+/v7+/f39/f38/fz8/fz8/P4AAQIEAwMCAgICAgH3AA3//vz4+v4BAQABAQABAQACAQAF/wABAQQHAwAD/v36/P39/f3///7///7//v///v/+/ACPEP7+AAIBAgECAQECAQECAQEBAQEBAQABAQEAAQEAAgEABv8AAv8AAf//AAH//////////gACBAkIBQMAAQEAAxf////+/v7+/f38/P4BAwQEAwQDBAMDAwMCAgIBAQEAAv////7+/f39/f39/P38/Pz9/Pz9AAEDAwQDAgICAgEB+AADAQAD/wAG/vv5+v8AAQEAAQEBAAIBAAf/AAEBAQH//wAB//79/v///v///v///v/+///+//7++wCPEf7//wEBAQIBAgECAQECAQEBAQEBAQEAAQEAAQEAAQEACP8AAf8AAf8AAf///////////gACBAgIBQMBAAQW/////v/+/f78/fz+AQMEAwQEAwMEAwMDAgICAgYRCvrw9v3+/v39/f39/P38/fz8/Pz9/QABAgQDAwICAgIBAvgAAQEACv8AAf78+Pv/AAEBAQABAQABAQAJ/wAB/wAB/wAB/////////v////7///7//v/+//7+/voAjxP+/gACAgECAQIBAgEBAgEBAQEBAQEBAAEBAQABAQAEAf8ABP8AAf//AAH///////////7/AQQHCQUCAQADARQAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICARYnFPzk3PL+/f79/f38/fz9/Pz8/fz8/QABAwMDAwMCAQICAfkBAAz///v5+/8AAQEBAAEBAAEBAAMBAAH/AAP/AAH/AAH//wAB///////+/////v/+//7//v/+/v7++QCPFP7//wEBAgECAgEBAgECAQEBAQEBAQEBAAEBAAEBAAIBAAT/AAL/AAH/AAH////////////+/wEDCAgFAgEAAwETAAH+///+/v79/fz8/gEDBAQEAwQDBAMDAwICAgIgMBn/5dPh+/79/f39/fz9/Pz8/fz8/P0AAQMDBAIDAgECAgH6AQAN/vz5+/8AAQEBAAEBAAEBAAIBAAL/AAP/AAH/AAH//wAB///////+///+///+//7+//7//v7+9wCPFv7+AAEBAQIBAgECAQIBAQIBAQEBAQEBAQABAQABAQACAQAF/wAB/wAB/wAB/////////////v8AAQQGCAUCAQEAAxMAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICAR4xGwAB5dPh+v3+/f39/fz8/fz8/fz8/P0AAQMDAwMDAgECAgH7AAEBAAP/AAj+/Pr7AAIBAQEAAQEAAwEAA/8AAv8AAv///wAB///////+///+//7//v/+//7+/v7+9gCPF/7/AAICAQIBAgIBAgEBAgEBAQEBAQEBAAEBAAEBAAEBAAb/AAL//wAB///////////+//8AAQIEBgUDAgEBAAIU//////7+/f78/fz+AQMEAwQEAwQDAwMDAgMBAhApGgAB5dnu/f79/v38/f38/P38/Pz9/P0AAQIEAwMCAgICAQL6AAX/////AAEBAAP//fz9AAIBAQEAAQEAAgEABP8AA/8AAf///wAB//////7////+//7//v7//v7//v3+9QCPGf7//wEBAgECAgECAQIBAgEBAQEBAQEBAAEBAQACAQAG/wAC//8AAf///////////v////8CBAMDAwIBAAEBGf////7+/v79/fz9/gEDAwQEAwQDAwMDAwIDAQIEFBYAAerr+/7+/v39/fz9/P38/P38/Pz+/wMEAwMCAgICAQH2/wABAQAB//7+/v8BAAEBAQAC////AQABAQEBAAEBAAIBAAT/AAP/AAH///8AAf////7////+//7//v/+/v/+/v7+/vMAjxr+/wACAgECAgECAgECAQECAQEBAQEBAQABAQEAAgEABv8AAv//AAH//////////v///v/+AAIBAQICAQABAST//v///v7+/fz9/P4BAwMEBAMEAwMDAwMCAgIBAQQJAAH3+//+/v3+/f38/f38/P38/Pz9/QABAgQDAwMCAQICAev/AAEBAAL+//8AAQECAQEBAQABAQEAAQEBAQEAAQEAAQMJAfz5//8AA/8AAf////8AAf/+//////7//v/+/v/+/v7//f7+8gCPG//+AAEBAQICAQICAQIBAgEBAgEBAQEBAQABAQABAQABAQAG/wAC//8AAf////////7///7//v/+////AAL/AAEBLv////7+/v79/fz8/gEDAwQEAwMEAwMDAgMCAQIBAAEBAAH//v/+/v79/f39/fz9/P38/P38/QABAwMEAgMCAgIBAuAAAgEBAQEAAQEBAQIBAgEBAQEBAQEBAQABAQEDFhoH/v39AAH///767+35///////////+//7//v/+/v/+/v7+/f7xAI8d/v8AAgIBAgICAQICAQECAQECAQEBAQABAQEAAQEAAQEABv8AAf8AAf//AAH//////v////7//v7//v7//v///wABMv////7+/v79/fz8/gEDAwQDBAMDAwMDAgMCAQIBAAP////+/v79/v39/P39/P38/P38/QABAwMEAwICAgICAdwAAQECAQICAQIBAgECAQECAQEBAQEBAQABAQETLh4JAQAC/wAB//7259bl//////////7//v/+//7//v7+/v7+/v3wAI8e//4AAQEBAgICAQICAQIBAgEBAQECAAEBAQEBAAEBAAIBAAT/AAL/AAH///8AAf///v////7//v/+/v/+/v7//v8BMf/+//7//f79/fz8/gECBAMEAwMDAwMDAgICAgEBAQAC/////v7+/f79/f38/f38/fz8/f0AAQMDBAMCAgICAgHdAQEBAgICAQICAQIBAgEBAgEBAQEBAAEBAQQmMx0JAgAF/fbl0NT8///////+///+//7+//7+/v/+/v3+/u4AjyD+//8BAgECAgIBAgIBAgEBAgEBAQEBAQEAAQEAAQEAAgEAAv8AA///AAH///////////7//v/+/v/+/v7//v4AAi///v/+/v7+/fz8/f0BAwMEAwMDAwMDAwICAgECAAEBAAL////+//3+/v39/f38/f38/fz8/gABAgQDAwMCAgICAeAAAQECAgECAgIBAgECAQIBAQECAQABAQEBAQUuMxwKAQAF/vbn0M34/////v////7//v/+/v7//v7+/v79/u0AjyH+/wACAgICAQICAgECAQIBAQIBAQEBAQABAQEAAQEACP8AAf//AAH///////7///7//v/+/v7//v7+//8AAS3//v/+/v79/f38/P4AAQMDBAMDAwMDAwICAgIBAgABAQAC//////7+/v39/v39/P39/P38/f0AAQMDBAMDAgICAgLhAAEBAgICAgECAgECAQIBAgEBAQEBAQEAAQEGMDMbCQIABf7259DN9v///////v///v/+/v/+/v7+/v7+/f7sAI8i/v8AAQEBAgICAgECAgECAQIBAQEBAQEBAQEAAQEAAQEABv8AAf8AAf///wAB//7////+//7//v7//v7+/v7//wABK//+//7+/v39/Pz8/gECAwQDAwMDAgMCAwECAQIAAQEAAv/////+/v7+/f39/f39/f38/fz+AAECBAQDAgMCAgIC4wABAgECAgICAQICAQIBAgEBAgEBAQEAAQEBBi8yGwoBAAX+9ufRzPj//////v///v/+/v/+/v7//v79/v796wCPI/7/AAEBAQICAgICAQICAQIBAQIBAQEBAQEAAQEBAAIBAAT/AAL//wAB/////////v///v/+/v/+/v7+/v/+/wABKf/+/v/9/v39/Pz8/gECAwQDAwIDAwICAwECAQEBAAEB/wAB/////v7+/v3+/f39/f39/P39/QABAgQEAwMEAgMBAeUBAQIBAgICAgECAgECAQIBAQEBAQEBAQABBi8yGgoBAAX+9ufRzPn///////7//v/+//7+/v/+/v7+/f796gCPJP/+AAEBAgECAgICAgECAQIBAgEBAQICAQEAAQEAAgEABf8AAf8AAf///wAB//7////+///+/v/+/v7+/v/+/gACJv7//v7+/f78/fv8/gECAwMDAwMDAgICAgICAQEBAAT///7//v7+/v39/v39/fz9/f39AAEDAwQDAwoJCAAB/dsBAQICAgECAgIBAgIBAgEBAQIBAQEAAQEBBi4xGgkCAAX+9ufRzfr////+///+//7//v7//v7+/v7+/f796QCPJf/+AAEBAgICAQICAgIBAgECAQEECgwIAwABAQAH//v39vz//wAB///////+///+//7//v7+/v/+/v7+AAIj//7+/v7+/fz9+/z+AAEDAwMDAgMDAgICAgIBAgABAQEAAf8AAf/////+/v7+/f79/f39/f39/f0AAQMDBAQDEBYTB/+2AQECAgICAQICAgECAQIBAgEBAQEBAQEAAQYuMBoJAgAF/vbn0s75//////7///7//v7+//7+/v7+/v3+/egAjyb//gABAQICAgIBAgICAQIBAgEFDxgTCwMBAAf//vjt5vT/AAH//////////v///v7//v7+//7+/v7+AAIh//7+/v79/fz8/Pz+AAECAwMDAwIDAgICAgIBAQEBAAP/AAH///7//v7+/f79/f79/f39/f0AAQIEBAQDGB8cDgWSAQECAgICAgECAgECAgEBAgEBAQEBAQEBBS4vGgkCAAX+9ufTzvr+//////7//v/+/v/+/v7+/v7+/f795wCPJ//+AAEBAgICAgECAgIBAgIBAwoZHBUKAwEAB//+9une7f////8AAf7//////v/+/v/+/v7//v7+/v4AAh/+/v7+/v39/Pz8/P0BAgMCAwMCAwICAgIBAQEBAQAE//////7//v79/v3+/f39/f39/gABAgQEBAMdJSETCnsBAQICAgICAQICAgECAQIBAQECAQEAAQEBBiwvGgkCAAX+9ufT0Pn///7///7//v/+/v/+/v7+/v7+/f795gCPKP7/AAEBAgICAQICAgIBAgIBAw0dHhUKAgEAB//99+fc6v7//wAB/////v///v/+//7+/v7+//7+/v7/AAEd/v7+/v79/fz8+/z+AAECAwMCAwIDAgIBAgIBAQEAAQEAAv8AAf///v/+/v7+/v3+/f79/f39/gABAgQEAwQfKiMWDm4BAQICAgICAQICAgECAQIBAQIBAQEBAAEBBiwuGgkCAAX+9ufU0fj////+//7//v/+/v/+/v7+/v7+/f3+5QCPKf7/AAEBAgECAgICAgIBAgIBAw4eHhUJAwAJ/fbn2+r+/wAB//////7///7//v7//v7+/v7+/v/+/wABG/7+/v3+/fz9+/z8/gABAgMDAgMCAgICAgECAQEBAAIB/wAB/wAB//7//v/+/v79/v3+/f39/f4AAQIDBAQEHSsnGRBpAQECAgIBAgICAgIBAgECAQECAQEBAQEAAQYpLRoJAgACAQAB//726NbS+P////7//v/+//7+//7+/v7+/v3+/f7kAI8q/v8AAQEBAgICAgICAgECAgEDDh4eFAkDAAn99ujb6v7/AAH//////v///v/+/v/+/v7+/v7+/v//AAEY/v7+/f79/Pz8/Pz/AQIDAgMCAgICAgIBAgEBAAEBAAT/AAH///7//v7+/v79/v3+/f39/v8BAwQEAxooKh0SagABAgECAgICAgICAQICAQIBAQIBAQEBAQABBiMqGAkDAAX+9+nX1/r////+//7//v/+/v7//v7+/v3+/v395ACPK/7/AAICAgICAgICAQICAQIDDh4dFAkDAAn99ujc6v7/AAH////+///+//7//v7//v7+/v7+/v//AAEV/v7+/f39/fz8/P4AAQICAwMCAgMCAgECAQIBAQABAQAE/wAB//7///7+/v7+/v3+/f39/v3+AAECAwMEESYrIBZwAAEBAgICAgICAgECAgECAgEBAgEBAQEBAAEEGiMWCAIABf757Nzg/f///v///v/+/v/+/v7+/v7+/v79/v3jAI8r//4AAQECAgICAgECAgIBAgIDDh0dFAkDAAn99ujd6v7///////////7//v/+/v7+//7+/f7//v8AART9/v79/f38/f3+AAEBAgMCAwIDAgICAQIBAQIAAQEBAAP/AAH///////7+/v7+/v3+/f79/f3+/gABAgMDCxsrIxl9AQECAgICAgIBAgICAQIBAgEBAgEBAQABAQIOGREGAf8ABP/78ubt/v/+///+//7//v7//v7+/v7+/v3+/f7iAI8s/v8AAQEBAgICAgICAgECAgEEDh0cFAkCAQAH//326d3r/v/////////+//7//v7//v7+/v7+/v7//wABEf79/f79/f39/gABAgICAwIDAgICAgICAQECAQABAQEAA/8AAf///////v7//v79/v79/f79/f79//8CAgYNJiUekQABAQICAgICAgICAgECAQIBAgEBAQEBAQEBBQsJAwAB/wAB/wEAAf/++fT4/v/////+//7+//7+/v/+/v79/v79/v3iAI8t/v//AQICAgICAgECAgIBAgQOGxsTCAMACfz26eDt/QAB///////+//7//v/+/v7//v7+/f7//v8AAQ/+/f3+/f3+/wABAQIDAgMCAgIDAQICAgEBAQEBAQAG///////+/v/+/v79/v79/v39/v3+/v8BAgUXIyCtAQECAgICAgICAQICAQICAQECAQEBAQEBAAECAgMBAAH/AAP/AAH//v39//////7//v/+/v/+/v7+/v7+/v3+/f7hAI8t/v8AAQEBAgICAgICAgECAgIEDBgYEQgCAAn89+rk8f7//////////v/+//7+//7+/v7+/v7+//8AAQz+/f3+/f7/AQECAwICAwICAgICAgIBAQIBAQABAQACAf8AAv///////v/+/v7+/v7+/f79/v3+/f7+/wABAgkVIM4AAQECAgICAgICAgIBAgECAQIBAQIBAQABAQEAAQEBAAX/AAH/AAH///////7///7//v7//v7+/v7+/v7+/v39/uEAjy7+/gABAQECAgICAgICAgECAgMIEhUOBgIACP/+9+3s+P4AAf/////+///+//7+//7+/v7+/v7+/v//AAEK/v39/v4AAgICAgMCAgMCAgICAQICAQEBAQEBAAEBAAT/AAH//////v/+/v/+/v79/v79/v3+/f79/v8BAQgW7QABAgECAgMBAgICAgIBAgECAQIBAQEBAQEAAQEAAQEABf8AAf8AAf////////7///7//v7+//7+/v7+/v3+/f794QCPLv7//wECAgICAgIBAgICAQICBAoOCgQBAAUBAAP++vT1/QAB/////////v///v7//v7+//7+/f7+//7/AQf+/f7+AAEBAQICAwICAwICAgIBAgIBAQIBAQABAQEABf8AAf///////v/+/v/+/v79/v79/v79/v3+/v8AAQEIAgEBAgICAgICAgECAgIBAgECAQEBAQEBAQEAAQEAB/8AAf///////////v/+//7+//7+/v7+/v7+/f79/uAAjy7+/wACAgICAgICAgECAgIBAgIDBgUCAQABAQACAQAF/vv9/wAB//////////7//v/+/v7//v7+/v7+/v4AAgX+/v4AAQEBAgIDAgICAgICAgICAQIBAQIBAQABAQABAQAE/wAB///////+//7//v7+/v7+/v79/v79/v3+/v8AAQEKAAEBAgICAgICAgIBAgIBAgECAQEBAgEAAQEBAAEBAAIBAAH/AAL/AAH/AAH//////v///v/+/v/+/v7+/v7+/v79/v3+4ACPL/7+AAICAgICAgICAQICAgECAQICAgEBAQABAQEAAgEABP///wAB//////////7//v/+/v7//v7+/v7+/v4AAgP+/wABAQECAgIDAgICAgICAgECAQIBAQEBAQEAAQEABv//AAH///7///7//v7+//7+/v3+/v79/v79/v7/AAEKAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgICAgECAgIBAgECAQEBAQEBAQABAQABAQAE/wAB/wAB//////////7//v/+/v7//v7+/v7+/v4AAgL/AAICAgICAgICAgICAgIBAgIBAQIBAQEAAQEBAAf/AAH///////7//v/+/v/+/v7+/v79/v7+/f79/v8KAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgIBAgICAgECAgEBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v///v7//v7+/v7+/v7+//4AAgEAAQEBAgIDAgICAgECAgICAQIBAQIBAQEBAAEBAQAH/wAB/////////v/+//7+//7+/v7+/v7+/f7+/f7+CAABAQICAgICAgIBAgICAQIBAgEBAQIAAQEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v7//v7+/v7+/v7+/f79/uAAjy/+/gACAQICAgICAgICAQICAQIBAQECAQEAAQEBAAEBAAb/AAH//wAB///+/////v/+/v7//v7+/v7+/v7//wECAAECAgICAgICAgIBAgICAQIBAQIBAQEBAQABAQABAQAF/wAB/wAB/////////v/+//7+//7+/v7+/v7+/v79/v0GAAEBAQICAgICAgICAgECAQIBAgEBAQEBAQABAQABAQAG/wAB///////////+//7//v7+//7+/v7+/v3+/v3+4ACPL/7+/wEBAQICAgICAgICAQIBAgECAQEBAQEAAQEBAAMB/wAD//8AAf///////v/+//7+//7+/v7+/v7+/v8AAgQBAgICAgICAgICAQICAQIBAQIBAQEBAQABAQEAAgEAA/8AAv//AAH///////7///7//v7//v7+/v/+/v79/v79AgABAQICAgICAgIBAgICAQIBAgEBAQEBAQEBAAEBAAIBAAH/AAL/AAH/AAH////+/////v/+/v/+/v7+/v7+/v79/v794QCPL/3//wABAQECAgICAgICAgECAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v/+//7+//7+/v7+/v7+/v8AAQEGAgICAgIBAgICAQIBAgECAQECAQEBAAEBAQEAAgEABf8AAv///wAB///+/////v/+//7//v7+//7+/v7+/f7+AAEBAgICAgICAgIBAgIBAgECAQECAQEAAQEBAQACAQAD/wAC//8AAf/////+///+//7+//7+/v7+/v7+/v79/v7hAI85AAEBAAQBAAUBAAn+/f39+/z9/wEDAwIB//4AAQMEBAMCAQAC/wAF/wAE/wAB///+/AgBAQABAQABAQABAQAG/v8AAgEADP///v79/v///wAB/v7+/v7+/wAEAQADAQECAwMDAwL+/fz9/f7//wAFAQECAgMEAgMBAQABAQECAQEBAQAM////AQICAQAE/wAB/wAB/wAB////xgCPOAEAAwEABAEABgEABP/8+/v8/f4AAQMFBAQCAf/9+/4CBQQDAQAF/wAE/wAD/wAB/v39CgEBAAEBAQABAQABAQAE///9/wEBAAEBAAv////+////AAH//v79/f39////AAQBAAECAgMEAwMC/v39/f3+////AAP/AAMBAQIDAgICAAEBAAECAgMCAgEBAAz/AAICAQAF/wAB/wAB/wAB/wAB/8cAjzgAAgEABAEABAEACP/8+fn8/wIEBgUEAwIAAf/8+vn/BAYEAgEAAf8ABP8ABP8AAv/+/f0LAQIBAQABAQABAQACAQAC//79/gABAgEADv8AAf//AAL///3+/Pz9/f/+AAH/AAMCAwMFBAICAfv9/f3+/v//AAP/AAT/AQABAgEBAQEAAQEBAgMEAgMCAQEACf8AAwEABv8AAv8AAf8AAv/IAI83AAEBAAMBAAQBAAUBAAT++/n5/gMFBQYEAwIBAAH+/fr3+wIHBQMBAAP/AAT/AAP/AAH//v39DQEBAgEBAAEBAAIBAAT+/Pz/AwIABQEABf8ABv8AAv///f39/P39/v/+/wABAQMEBQQDAgEAAfn9/f3//gAB/wAC/wAD/wAGAQABAQACAQEDAwMEAwMCAQAD/wAO/wAC/wAC/wADyACPNgEAAwEAAwEABAEAB//7+fwAAQYFBQQCAgEAAv/9+/j4/wUHAwIABv8AA/8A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BwYDAQAE//////7//f39//39/f//////AAIDBQIAB/8AA/8AAv8AAf8AAf8AAf//AAH/AAH///8AAdoAjyIBAAEBAQEAAQEBAAEBAAEBAQABAQADAQACAQAB/wAB/wACAQACAQMCAwEAAv///v7+/v8AAf8AAf8AAf//AAH//wAB//8AAf//AAIaAQAD//78+/r6/f7//gEBAQEDBggIBQEAEP8AB/8ABP8ABP8AAv8AAeYCBAcIBwUDAQAH/wAB/v/+//39/f7+/P7//wABAQMBAQAB/wAE/wAC/wAC/wAB/wAB/wAB//8AAf//AAH/////3gCPHgEBAAEBAQEBAAEBAQABAQEAAQEABgEAAf///wAEAQECAwMBAAH////+/////wAB/wAB/wAB//8AAf///wAB//////8AASAABf39+vn5+wABAgEEAwMCAwQFBAIBABH/AAf/AAT/AAP/AAP/4QIDBggJBwQBAQACAQAG/wAB///+///9/P0AAf/9/f8AB/8AAv8AAf8AAf8AAf8AAf8AAf///wAB//////8AAeEAjxkBAQEBAQEBAQABAQEBAAEBAAEB//8AAwEAAv//AAEBAAIBAAEBAwIB/wAB////AAH/AAH/AAH//wAB//8AAf////8AAf///////yUAAgEAAv/++/r6/AABAwMEBAMBAQMCAQEAE/8ABv8ABf8AA/8AAv/dAQIFCAoIBgIBAQACAQADAQAF/wAB///+/gAB//z5+/0AAv8AA/8AAv8AAf8AAf8AAf//AAH/////AAH////////mAI8UAQEBAQEBAQEBAQEAAQEBAAEBAAH/AAMBAQADAQACAQAB/v4CAwAD/wAB/wAC//8AAf//AAH/////AAH///////////8qAAEBAAX+/fz8AAEDAwICAgEAAQEBABb/AAb/AAT/AAP/AAL/1wICAwcJCgcEAgEAAQEAAQEBAAIBAAj/AAH//fz4+fz+AAT/AAH/AAL//wAB/wAB/////wAB////////////6wCPDgEBAQEBAQEBAQEBAQEBAQABAQIBAAEBAQABAQABAQACAQAC/PsBAwEAAf8AAv8AAf//AAH//wAB////////////////////MAABAQAEAf////4AAQECAQEAAQEABgEAB/8AC/8ABv8ABP8AA////tQBAgIFCAkIBQMBAQECAgIAAQEAAgEAAQEABf/++/n5+f0AAf8AA/8AAf8AAf8AAf//AAH///8AAf////////////7/8QCPCQABAQEBAQEBAQEBAQEBAQEBAwQCAgABAQEAAQEAAQEAAgH/+/n/AgH/AAL/AAH//wAB////AAH/////////////////AAI0AAEBAAMBAAT/AAIBAQAHAQAL/wAK/wAF/wAE/wAD//780gECAQMFBgcFAgIBAgQEAwEBAAEBAgICAAEBAAH///38+fj6/f8AAv8AAv8AAf8AAf8AAf//AAH////////////////////1AI8FAAIBAAEBAQEBAQEBAQABAQEDBQYEAgEBAAEBAAEBAAEBAAP79/wAA/8AAf8AAf//AAH/////////AAH///////8AAf8AAQEBNgEAAwEABwEABwEAD/8ACf8ABf8ABP8AAf/+/fvUAQEBAgICBAMCAQECBAUEAgABAQIDBQMBAAEB//77+vn7/v8AAv8AA/8AAf8AAf8AAf///wAB///////////////+///4AI8DAAH/AAEBAAEBAAEBAQEBAAEBAQEDCAgFAwEAAQEAAQEAAQEAAQEAAf/79fr+AAL/AAH/AAH///8AAf///////wAB////AAH/AAMBAQI2AQADAQAFAQAIAQAR/wAI/wAF/wAE/////Pv72AIBAQEBAgEBAgEBAQIDAgEBAQIDBQMCAAP+/Pz9//8ABf8AAv8AAf//AAH//wAB///////////////+///++QCPA///AAMBAQABAQEBAQEAAQIDCQkGAgEBAAEBAAEBAAEBAAP69fj+AAL/AAH//wAB////////AAH//////wAB/wADAQECAjUBAAIBAAUBAAgBABP/AAj/AAX/AAL///79+/z+2gECAQIBAQEBAQEBAgEBAQEBAAEBAgIBAQEBAAL//gAH/wAC/wAB/wAB//8AAf////8AAf////7///////7//vgAjwT+AAH/AAIBAQEBAAEBAQIBAQMJCgUDAQABAQEAAQEAAgEAAf/79Pn+AAH/AAH/AAH/////AAH//////////////wADAQICAjQBAAIBAAUBAAcBABX/AAf/AAX/AAH///37+/wAAQTYAgECAQEBAgEBAQEBAQEBAQEBAQABAQEBAAEBAAIBAAj/AAL/AAH/AAH/AAH//////////////////v///v/2AI8F/v8AAwEBAQEBAQEBAQIDCQkGAgEBAQABAQABAQACAf/69fn+AAL/AAH///8AAf///////v////////8AAwECAgIzAQACAQAEAQAHAQAX/wAH/wAE/wAB/vz6+voAAQUI1QICAQIBAQECAQEBAQEBAQEBAQEAAQEBAAEBAAEBAAIBAAj/AAH/AAH/AAH/AAH////////////////+///+//71AI8G/v//AQABAQEBAQIBAQEBAgMJCQYCAQEAAQEAAQEAAQEAAv/79Pr//wAC//8AAf/////////+/////v///wADAQICAjMAAwEABAEABwEAF/8AB/8ABP///fr3+P0DCgnTAgICAQIBAQECAQEBAQEBAQEBAQEAAQEAAQEAAQEAAQEACf8AAv8AAf//AAH///////////////7///7//v70AI8H/v//AQABAQECAQECAQEBAgMICgUDAQABAQABAQABAQABAQAB//r1+QAC/wAB/wAB///////////+///+//////8AAgIBAwIxAAIBAAUBAAYBABn/AAb/AAT//vz59vn+BgoJ1AICAQIBAQIBAQIBAQEBAQEBAQEBAAEBAAEBAQACAQAJ/wAC/wAB//8AAf/////////////+///+//7//vIAjwj+//8BAAECAQECAQECAQECAwgKBQIBAQABAQEAAgEAA/r0+gAD/wAB/////////////v///v/+////AAICAgICMAACAQAEAQAHAQAZ/wAH/wAD///8+ff4/gUJCdYCAgIBAgEBAgEBAgEBAQEBAQEBAAEBAQABAQEAAgEACf8AAv8AAf//AAH////////////+/////v/+/v7xAI8J/v8AAgEBAQIBAgECAQIBBAcJBgIBAAEBAQABAQACAQAB//r1+gABAf8AAf/////////////+//7///7//v8AAQEBAgIDLgACAQAEAQAGAQAb/wAG/wAD///++vn3/AIICdkCAwECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQEAAgEACv8AAf8AAf//AAH///////////7////+//7//v7vAI8L/v4AAgECAQIBAgECAQIBBAcJBQIBAQEAAQEAAQEAAgH/+vT7AQAB/wAB//8AAf////7////+//7//v/+////AQECAwItAAIBAAQBAAYBABv/AAb/AAT///z6+Pn+BQnfAgICAQIBAgECAQEBAgEBAQEBAQABAQEAAQEBAAIBAAMB/wAF/wAB/wAB////AAH////////+/////v/+//7+/u4Ajwz+/gACAgECAQIBAgIBAgEEBwkFAgEBAAEBAAEBAAEBAAL/+vX7AQAC//8AAf///////v///v/+//7+//7/AAICAgICLAACAQAEAQAGAQAb/wAG/wAE/wAB/vv5+PsCB+QCAwECAgEBAgECAQEBAQIBAQEAAQEBAQABAQEAAgEAAwEAAf8ABP8AAf8AAf///wAB///////+/////v///v7//v7sAI8N/v//AQECAQICAQICAQIBBAcIBQMBAAEBAAEBAAEBAAEBAAH/+vT8AQAC/wAB/////////v///v/+/v/+/v///wEBAgIDKgACAQAEAQAGAQAb/wAG/wAE/wAB//37+fj+A+oDAgICAQIBAgEBAgEBAQEBAQEBAQEBAAEBAAEBAAEBAAMBAAH/AAP/AAL//wAB/////wAB//7//////v///v/+/v7+6wCPD/7+AAICAQICAQICAQIBAgMICAUCAQEAAQEBAAIBAAP69PwBAAL/AAH////////+///+/v/+//7+/v8AAgECAwIpAAIBAAQBAAYBABv/AAb/AAT/AAL+/fr4+v/vAgICAgIBAgECAQECAQEBAQEBAQEBAQABAQABAQABAQADAQAB/wAD/wAB/wAB/wAB//////////////7///7//v/+/v7pAI8Q/v4AAQEBAgECAgICAQIBAgMHCQUCAQABAQEAAQEAAgEAAf/69fwBAAL/AAH////////+//7//v/+/v7//v4AAgICAgIoAAIBAAQBAAYBABv/AAb/AAT/AAL//vz5+PzwAwICAgECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQABAQAJ/wAB/wAB//8AAf///////////v///v/+//7+/v7oAI8R/v//AQECAgICAgECAgECAwcIBQIBAQEAAQEAAQEAAgH/+vT9AQAC/wAB///////+///+//7+//7+/v7//wEBAgIDJgACAQAEAQAGAQAb/wAG/wAE/wAD/v37+fnvAwICAgIBAgECAQIBAQECAQEBAQEAAQEBAQABAQACAQAH/wAC/wAB////AAH///////7////+//7//v/+/v7mAI8S/v8AAgICAgECAgICAQICAwcIBQIBAQABAQABAQABAQAC//r1/QEAAv//AAH////+///+//7//v7//v7+/gACAQIDAiUAAgEABAEABgEAG/8ABv8ABP8AA//+/Pr47gIDAgECAgECAQIBAQIBAQEBAQEBAQEBAAEBAAEBAAEBAAf/AAH/AAH/AAH//////////////v///v/+//7+/v7lAI8U/v4AAQEBAgICAgICAQICAQQGCAQCAQEBAQABAQACAQAB//v3/AAD/////////////v/+/v/+/v7+/v//AAECAgICJAACAQAEAQAHAQAZ/wAH/wAE/wAD///9+/nrAgMCAgIBAgECAQIBAQIBAQEBAQEBAQABAQEAAQEAAgEABf8AAv8AAf//AAH///////////7///7//v/+/v7+/uQAjxX+//8BAgIBAgICAgICAQIDBQYEAgEBAQABAQEAAgEAAf/8+v3/AAH/AAH//////////v/+//7+/v/+/v7+/wEBAgIDIgACAQAFAQAGAQAZ/wAG/wAF/wAD/wAB/vz75wMCAgICAgECAQIBAQIBAQIBAQEBAQABAQEAAQEAAQEAAgEAA/8AAv8AAf8AAf//AAH///////7////+//7//v/+/v7+4gCPFv7//wECAgICAgICAQICAQMDBAICAQEAAQEBAAEBAAT+/f//AAH//wAB//////7///7//v7//v7+/v7+/wEBAgIDIQADAQAEAQAGAQAZ/wAG/wAF/wAD/wAB//794wMCAwECAgECAgECAQECAQEBAQEBAQEBAAEBAQACAQAH/wAC//8AAf////////////7///7//v/+/v7+/uEAjxf+/wABAQECAgICAgICAQICAQICAgEBAQABAQEAAQEAAgEAAf8AAf8AAf8AAf///////////v/+//7+/v7+/v7//wABAQIDAh8BAAIBAAQBAAcBABf/AAf/AAT/AAT/AAL//uEDAwICAQICAQIBAgECAQECAQEBAQEBAAEBAQABAQACAQAF/wAC/wAB//8AAf////////7///7///7+//7+/v7+4ACPGP7/AAEBAQICAgICAgICAQICAQECAQEBAQABAQEAAQEABv8AAf//AAH//////v///v/+/v7//v7+/v7/AAEBAgMCHgEAAgEABQEABwEAFf8AB/8ABf8ABP8AAv8AAeECAwICAgECAgECAQIBAQIBAQEBAQEBAQEAAQEAAQEAAwEAAf8AA/8AAf8AAf////////////7///7//v/+/v/9/v7fAI8a/v4AAQEBAgMCAgIBAgICAQIBAgEBAQEBAQEAAQEACP8AAf/////////+//7//v7//v7+/v7+/wABAQIDAh0BAAIBAAUBAAcBABT/AAj/AAX/AAP/AAP/AAHiAgMCAgICAQIBAgIBAQIBAQECAQEBAQABAQEAAQEAAQEAB/8AAf8AAf//AAH///////7///7///7//v7//v79/t4Ajxv+/gABAQICAgICAgIBAgICAQIBAQEBAQEBAQABAQABAQAE/wAB/wAB///////////+//7+//7+/v7+/v7/AAEBAgMCHAEAAwEABQEABwEAEv8ACP8ABf8ABP8AA/8AAeMCAwICAgIBAgIBAgECAQECAQEBAQEBAQEAAQEAAQEAAwEAAv8AAv8AAf8AAf///////////v///v/+//7+//7+/f7dAI8c/f8AAQEBAwICAgICAgECAgECAQECAQEBAAEBAQABAQAG/wAB//8AAf////7///7//v/+/v7+/v7+/v8AAQECAwIbAQADAQAFAQAJAQAP/wAJ/wAF/wAE/wAC/wAC5AIDAgICAgECAgECAQIBAgEBAQEBAQEBAQEAAQEAAgEABv8AAf8AAf/////////////+///+/v/+//7+/v793ACPHP7/AAEBAQIDAgICAgIBAgIBAgEBAgEBAQABAQEAAQEABv8AAf//AAH////+///+//7//v7+/v7+/v7/AAEBAgMCGgABAQADAQAFAQAJAQAN/wAJ/wAF/wAE/wAD/wAC5QIDAgICAgIBAgECAgEBAgEBAgEBAQEAAQEBAQABAQAHAQAC/////////////v////7//v/+/v/+/v79/tsAjx3+/wACAgICAwICAgIDAwIBAgACAQEBAQABAQEAAQEABv8AAf8AAf/////+///+//7+//7+/v7+/f7/AQECAwIZAAEBAAMBAAYBAAsBAAf/AAv/AAb/AAT/AAP/AAH/5gMDAgICAgIBAgIBAgECAQEBAgEBAQEBAAEBAQABAQACAQADAQYDAQAC/Pr7/v/////+///+//7//v7//v7+/f7aAI8e/v4AAQECAgICAgIDBw8NBQAB/vf1/AEBAQABAQEAAQEABv8AAf//AAH////+///+//7+/v/+/v79/v7/AAECAgIDGAABAQAEAQAGAQAd/wAG/wAE/wAD/wAC/+cDAwICAgIBAgICAQIBAgEBAgEBAQEBAQEAAQEBAAIBAAQGEA0EAf/79PH1/f////7///7//v/+/v/+/v79/tkAjx/+/gABAQICAgICAwwbHBEFAfvw5ur8AAEBAQEBAAIBAAT/AAL///8AAf7////+//7//v7+/v7+/v7+/wABAQMCAxcAAgEABAEABgEAG/8ABv8ABf8AA/8AAv/oAwIDAgICAQICAQICAQIBAQIBAQEBAQEBAQABAQABAQAEAQ4aEwcBAAH88+ro9f7///7///7//v7//v7//v3+/tgAjx/+//8BAgICAwMLHyYbDwYAAfnv4t3t/wEBAQABAQACAQAC/wAC/wAB//////////7//v7//v7+/v7+/f/+AQECAwIXAAIBAAQBAAcBABn/AAf/AAT/AAP/AAP/6QIDAgMCAQICAgECAQIBAgECAQEBAQEBAQEAAQEAAQEABAMUIBUJAv/99Oni7Pr///7///7//v7//v7+/v7+/tcAjyD+/gABAQICAgIGGSskGQ0FAAH47uHY5PsBAQABAQABAQAG/wAB/wAB//////7///7//v7+/v/+/f7+/v8AAQICAgMVAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB6QMDAgICAgICAQICAQIBAgEBAgEBAQEBAQEAAQEAAQEABAQXIRcJAgAB/fXq4eb4/v/+//7//v/+/v/+/v7+/v3XAI8h/f//AQICAgMKJCwiFgwF/vjt4Nbg+gEBAQABAQABAQAE/wAB/wAB//////////7//v7//v7+/v7+/f7/AQECAwMUAQACAQAFAQAIAQAT/wAI/wAF/wAD/wAD/wAB6gMCAwICAgIBAgIBAgIBAgEBAgEBAQEBAQABAQEAAQEABAQXIRcJAwAB/fbr4eX2/v7///7//v7//v7//v7+/f7WAI8h/v4AAQEBAwICECkqHxUKBP/37ODW4PoBAAEBAQABAQAG/wAB//8AAf////7///7+//7+/v7+/v7+/v8AAQICAwIUAAEBAAIBAAUBAAkBAA//AAn/AAX/AAT/AAL/AALqAwMCAwIBAgICAQICAQIBAgEBAgEBAQEBAAEBAQACAQADBBQfFgoDAAH99+zk5fb9///+//7//v/+/v7+/v7+/tUAjyH+//8BAgICAhMqKB0TCgP+9uzh2OP5AQEAAQEBAAMB/wAD//8AAf///////wMC/wAB/Pn7/v79/v7+/wABAgIDAxMAAQEAAwEABQEACwEACf8AC/8ABf8ABP8AA/8AAusDAgMCAgICAgECAgECAQIBAgEBAQECAAEBAQEAAQEAAQEAAwMPGhYKAwAB/vjv5uj2/v/+//7//v/+/v/+/v7+/f7VAI8i/f//AQICAgMUJyYbEAkC/fbr4Nzq+wEBAQABAQACAQAC/wAC/wAB////////CBILBAAB+/Ds8/z+/f7+/wEBAwIDEwACAQADAQAGAQAd/wAG/wAE/wAD/wAC/+wDAwICAgICAgICAQIBAgECAQIBAQEBAQEBAAEBAAEBAAMBAQcTEwoDAf768uzu+P7+///+/v/+//7+/v7+/v7+1ACPIv7+/wECAgIDEyMiFw4GAfz06eLj9AABAQEBAAEBAAEBAAT/AAH/AAH//////wMYHhEGAvvx5+Xr+P39/v8BAQMDAhMAAgEABAEABgEAG/8ABv8ABP8ABP8AAv/tAwIDAgICAgECAgIBAgECAQIBAQIBAQEAAQEBAQACAQAEAgcMBwMB/v339Pb8/v/+//7//v/+/v/+/v79/v7UAI8i/v7/AQICAgQQGxsRCwX/+fPq5/P+AQEBAQABAQACAQAC/wAC/wAB//////8KJSMTCAL89Onk4+nz/f3/AQICAwMRAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB7QMDAgICAgICAgECAgECAQIBAgEBAQEBAQEAAQEAAQEAAgEAAf8AAQEDAgH////9/P3+//7//v/+//7+//7+/v7+/f7UAI8i/v7/AQICAgMLEREMBgL++PXz9/4BAQEBAAEBAQAI//8AAf///wABECwkFQkD/fTs5eHi6/f8/wECAgMDEQEAAwEABAEACAEAE/8ACP8ABf8AA/8AA/8AAe0DAwICAgICAgICAQICAQIBAQIBAQEBAQEBAQABAQABAQAF/wAC/wAB//////7////+//7//v7//v7+/v7+/v7TAI8i/v7/AQEDAgMGBgYFAwAB//79/wACAgEBAAEBAQABAQAG/wAB//8AAf//AAETMCUVCgP99u7m4N/l8/z/AQICAwMRAAEBAAMBAAUBAAkBAA3/AAn/AAX/AAT/AAP/AALtAwMCAwICAQICAgECAgECAQIBAQIBAQEBAAEBAQABAQAH/wAB//8AAf/////+///+//7//v/+/v7+//3+/v7TAI8i/v7/AQECAgIDAgIBAgICAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////wABFTAmFQoE/vbv5+De4vH8/wECAgMDEQACAQADAQAGAQAc/wAH/wAE/wAD/wAC/+4DAwIDAgIBAgICAgECAQIBAgEBAgEBAQEAAQEBAAEBAAf/AAH//wAB//////7///7//v/+//7+/v7//f7+/tMAjyL+/v8AAQIBAwICAgICAgECAgECAQEBAQEBAQEAAgEABP8AAv//////ARMuJRULBP/38Oji3eLw+wABAQICAwMRAAMBAAQBAAYBABf/AAj/AAX/AAP/AAP/7gMDAgICAgICAgIBAgIBAgECAQECAQEBAQABAQEAAQEAB/8AAf//AAH//////v///v/+//7+//7+/v7+/v7+0wCPIv3+/wEBAQIDAgICAgIBAgIBAgEBAQEBAQEAAQEAAQEABP8AAv//////AAEPKiQWCwT/+fHp49/j8fwAAQECAgMDEAEAAwEABQEACAEAEf8AAv//AAIBAAf/AAT/AAP/AAHuAwMCAgICAgICAQICAQIBAgECAQEBAQEBAQEBAAIBAAX/AAH/AAH///////////7//v/+//7+//7+/v7+/v7TAI8h/v7/AAEBAQICAgICAgICAgECAQIBAQEBAQEAAQEAAgEAAv8AAv8AAf//////CSQhFQwF//nz6+Tg5fX/AAECAgIDAxAAAQEABAEABgEAGP////8AAgEAAQEACP8AA/8AA+4DAgICAgICAgICAgECAQICAQECAQEBAQEBAQABAQACAQAD/wAC//8AAf////////7//v/+//7+//7+/v7+/v7/0wCPOwEBAAcBAAz/AAP/AAL/AAHuAQQEBAQDAwMDAgICAQEAAv///v7+/v38/fz8/Pz8+xoAAQEAAgEAAwEACf8AAf8ABf8AAf8AAf/HAO85AAEBAAEBAAIBAAIBAA3/AAL/AAH/AAH/8P4CBAQEBAQDAwMCAgEBAAL///7+/v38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AwMBAAP/9/cNAQAH/wAD/wAB/wAC/wAB//QAAf/+/v//AAL/AAH//wAB/wABDAgBAAH/AAL/AAH/AAH//////9AA7ywBAgEBAAEBAQABAQABAQABAQIEAgAD/fP+BgAB//////8BBQkBAgMC///+/fn3EAIACf8AAv8AAv8AAf//8wcG//z9/P3+//8AAf//AAIJBwEAAf8AAv//AAH////////TAO8oAQECAQEBAQABAQEAAgEAAQMDAwAC//n6AQAB/////v8BBA4BAQL+/fz4+fkDFgYABf8ABP8AAv8AAf8AAf//7gkNBgAB//38+vz7/f7//wABBwYAA/8AAf///////////tgA7yECAgEBAgEBAQABAQH//wABAQMFAv/++/3//////v/+/wEZAQAB/fnz+/0BAgoQBQAH/wAD/wAC/wAB/wAB/+UFDg4EAQAC//79/Pr7+/4CAwAD//8AAf///v///v/+3gDvGAICAgICAQIAAf8AAQH//wEAAQEFAf/+//////7+//7+/v8kAQH/+/T7BgcEBAMBAAj/AAP/AAH/AAH/AAH+3QMLEgoDAAEBAAEBAAL+/v399Pv/AAH//wAB/v///v/+/v7+5wDvDgECAgICAgICAwIBAQEBAAH5AAEC///////+/v7+/v7+/zAAAQEAAv7+AwIBAAMBAAL/AAX/AAP/AAH/AAH/+9UCBhAOBQIFAgEBAQEAAf338vkAAf///////v/+/v7+/f/xAO8FAAEBAQICAQIEDAcBAQEBAAH29wAB///+//7+/v/+/v8AAQM1AQABAQACAQAEAQAG/wAE/wAC/wAB///899YCAwQGAwQHBgIGBwH/9/X7AAH/AAH////+//7+/v79/v74AO8E/v8BAQICAgUSCAECAQABAfTx/////v/+/v7+/gACAwQ0AQABAQABAQADAQAK/wAD/wAC//77+P/XBAIDAgMCAgICAgMCAf7/AAP///////7+/v79/v39+ADvBv3/AQICAwIFEggCAQEBAAH08////v7+/v7+/f7/AQMFMQEBAAIBAAMBAAr/AAP/AAL++PIBD9EDBAIDAgMCAgIBAgEBAAEBAAL/AAH///7//v7+/f79/f31AO8I/f8BAwMCAwUSBwIBAQEAAfT0AAH+//7+/v39/v3+AQQELwEBAAIBAAIBAAz/AAL/AAL88/IIEtAEBAMCAwIDAgIBAgEBAQAE/////v/+/v79/f78/fIA7wv8/wIDAwMDBhAIAQEBAQAB9PUAAf///v3+/f39/f4BBAQsAQEAAQEAAwEADP8AA/8AAf748QABENcEBAMDAwIDAgIBAgEBAQAE/////v/+/v3+/f38/e8A7w78/wIEAwMEBRAHAgEBAQAB9PYAAf/+/v79/f39/P4BBAQpAQEAAQEAAwEADP8AA/8AAf/99fUJ4gQEAwMDAwIDAgECAQEBAAEB/wAB/////v/+/f79/f39/OwA7xH8/wMDBAMDBg8HAgEBAQAB9PcAAf/+/v79/f38/f0AAQQFJgEBAAEBAAMBAAz/AAP/AAH///vz++wFBAQDAwIDAgICAgEBAQABAf8AAf////7+/v79/v38/fzpAO8T/AABAwMEBAMFEAYCAQEBAAH0+AAB//7+/v39/P38/QABBAUjAQEAAQEAAwEADP8AA/8AAf8AAf738+8FBAQDAwMCAwICAQIBAQAE/////v7+/f79/f38/OYA7xb8/wQEAwQEBQwGAgEBAQAB+Pn///7+/f39/fz8/AEEBCEBAQACAQACAQAM/wAC/wAC/wAB//z16QYEBAMDAwMCAgICAQIAAQEAAv8AAf7//v7+/v39/fz8/eMA7xj8AAEDBAQEBAMFAwIBAQEAAf///v/+/v39/f38/PwAAQQFHgEBAAIBAAMBAAr/AAP/AAL/AAH///ziBQUDBAMDAwIDAgECAQEAAQH/AAH///7//v3+/f39/Pz84QDvG/z/BAQEBAMEAwICAgEBAAP//v7+/f39/Pz8/AABBAUcAQABAQABAQADAQAK/wAD/wAB/wAC////4QYEBAMEAwIDAwIBAgEBAQAC/////v/9/v3+/fz9+/zfAO8d/P8EBAQEBAMDAwIBAgEAAv////7+/f38/fz7/AABBAUaAQABAQACAQAEAQAH/wAD/wAC/wAB/wAB///jBgQEBAMDAwMCAgICAQEBAAL////+/v7+/f39/fz8/NwA7x78AAEEBAQECAMBAQICAQEAAv////7+/f38/fv8/AABBAUYAAEBAAEBAAIBAAUBAAL/AAX/AAL/AAL/AAH//+UGBAQEAwMDAwMCAgIBAQEAAQEIA/z1/P79/f39/fz8+9sA7yD8AAEDBQUpLgfpz/wBAgEAAv////79/vz9/Pz8/AABBAUVAQEAAQEAAwEADP8AA/8AAf8AAf8AAf/mBgUEBAMDBAIDAgICAQEBAAEKLg394Nr7/f39/f38+/zZAO8h/AABAwUeUCcF5LjhAgEBAAP//v7+/f38/Pz8/AABBAUUAQEAAgEAAwEACv8AA/8AAv8AAf8AAf/oBgUEAwQDAwMDAgICAgEAAhQ5Ef7jxfP9/f39/Pz8/NcA7yL8/wQENUshA+G23QIBAQAD/v/+/f/+/Pr8+/wBBAUTAQABAQACAQAEAQAG/wAE/wAC/wAB/wAB///qBgUEBAMEAwMDAgICAQEBAAEQNRP+58nx/f39/P38+/zWAO8j/P8DBTZBG//evesCAQEBAAH///7+/yMV+9nj+vwAAQUFEgABAQABAQACAQAO/wAC/wAC/wAB///rBgUEBAMEAwMDAgICAgEAAQEEIBEAAe7d9v39/fz9/Pv81QDvI/z/AwYkKxD43uEAAQIBAQH/AAH//v4KSx7+3cXY+QEFBRABAAEBAAEBAAMBAAr/AAP/AAL/AAH/AAH/6wYFBQMEBAMDAwICAgIBAAEB/wIC//z7/f39/P38/Pz81ADvJPv/AwQKCQT+/wEDAQIBAAL////+EVYhAAHixcTxAQUFEAABAQABAQACAQAFAQAD/wAE/wAD/wAB/wAB///tBgUEBAMEAwMDAwICAQEBAAL////+/v39/f38/fz7/NQA7yP7/wIFBAQEAwMDAgIBAQAD//7+D1IiAufIwfACBQYOAQABAQABAQADAQAJ/wAB/wAF/wAB/wAB/+0GBAUDBAQDAwMDAgIBAQEAAv////79/v39/fz8/Pz81ADvI/v+AQQEBAQDBAICAgIAAQEAAf///v4MOR0E79vP6gEFBQ8AAQEAAgEAAgEACv/8/gIBAQAE/wAB/+4FBAQEBAQDAwMDAgIBAQEAAv////7+/f39/fz8/Pz91ADvPAIB//8BAAb/AAH///AECAcGBQMC//78+/n4+PgYAQEAAQEABf//AAL//gICAf//AQEABf/////zAwYHBgYFAwAB/fr6+fn6AAEMAQEBAAEBAAP//gAD//8CAQADAQABAQAD//8AAf7/+gIGBwgICAUB/Pj3+PoAAQnzAQEBAQAD/////wAD/wABAQABAQABAQEABf//AAH/CgMFBwgJCAUB/Pr4+fsAAQTiAQEBAQAD//////8AAf//AAEBAAEBAQEAAgEABxkDBAUGBQQDAf79/Pz8/f7dAQEBAAEBAAL/AAH//wAB////AAIBAAEBAAEBAAIBAAEBAQEBAhsCAgMCAwECAAH///7+/v794gABAQABAQAG/wAB//8AAfwBAAMBAAEBAQEBAQECAgEUAgEBAQEAAQEAAf8AAf////7/6wABAQAJ/wAC//ACAQEBAAEBAAT//wAB/v34+QYJCAYEA//9+/n39/cCFQIBAQEAAQEAAvz3BQQAAf/+AQIBAQABAQABAQAC/wAB/////Pr8AwgHBgUD//37+ff5/xP5AgIBAQABAQAB//z6AgMBAAH+AQIBAQABAQEAA/8AAf/+/v7//gMGBwcGAwH8+vn6/AgV4AICAQEAAQH///39AAEBAQAB/wABAQIAAQEBAQAE//8AAf7/DAABBAQHBwcEAf36+vsAAQQI2gECAQEBAAH///7///8AAv8BAAEBAQEBAAIBAAYBFwIDBAUFBAMAAf/9/Pz+/gAB3gEBAAEBAQAC/wAB////////AQABAQABAQACAQABAQABAQECAQIZAQIDAgICAQAC/v/+/f7+5QABAQEAAQEABf////8AAfwAAwEAAQEAAQEBAgECAQIBEwEBAQEBAQAD/////v//7gADAQAG/wAC/wAB6gICAQEBAQAE///+/PoJ9fcGCggGA//8+vf29gEU/gMFAgIAAQEAAf/u9AITBf/9AAEDAQIBAQABAQAC/////vz9Bvj6BAgHBgIAAfz79/b8CyjaAwMCAgEAAv709wMLBP/+AAEDAQIBAQEAA/////3+/gf7/QMHBwUCAAH9+/r8AhIcywECAgIBAAL9+vwBAwIAAf8BAQIBAQEAAQEAAv8AAf////8Q/gABAwUFBQQAAf77/P4ECQnTAQEBAQEB///9/v8AA/4DAQEBAAEBAQACAQAEAQEXAAECAgQEBAIB//39/v8AAt8BAQEBAAEBAAH/AAH///7///8BAQACAQABAQACAQEBAQIBAhcBAQICAgIBAAL+//7+/v7oAQEAAQEBAQAD/////////AAEAQABAQEBAgECAgECEAEBAQEBAQAC/wAB//7///7xAAEBAAEBAAIBAAH/AAL//wAB/+IDAwIBAQEBAAL///75+QEW9/PzCAkHAwAB+/n29QIUE+r/AQMIBQABAfrpA/8QBP79AAEDAgICAQEAAQH/AAH+/vv8/xP49fgGCAYDAAH8/PfzBBgvxAABAQMFBAEAAfrw/gILBP79AQIDAQICAQAD///+/f7/Efr6/QQIBQMAAfz7+f0LGRu+AAECAQMCAf/8+P0CBAL//wECAQIBAQEBAAL/////AAIW/P4AAQMEBAP//vz9AggLCc0BAQECAQH//v3//wAB////BQABAQEBAQABAQAEAQEBARj/AAEBAwMDAgAB//7+/wABAQHgAQEBAgEBAAL///7//v7/AgACAQABAQACAQEAAQIBAgICFAEBAQIBAgEAAf////7+//7sAQEBAQIBAAP//v///v/7AAQBAQABAQIBAgIBAgINAQEBAQEAAQEAAf///////v/0AAEBAAEBAQABAQAB/wAB////AAH/1QQDAwMCAQEAAf///v78AQIZ+PXvBwsHBAAB+/f09AgQDe4AAf//AgYBAAH68gT/BwAB/fwBBAMDAgIBAQAC//7+/QABAhj59vQECQgE//v79PQHFivGAAL/AgQBAAH79QIAAQUAAf38BAICAwICAQEAAf////7/AAEBGvn4+gIIBwQAAfz49/0OGRi+AQABAQECAwAB/Pr9AAEBAf/+BAEBAgECAQEAAf8AAf8AAf8BAR76+/4BBAQDAAH9+/0ECAsJzQEBAQIBAQH+/v7+/v7//ggAAQEBAQEAAQEAAwEAAQECAhr+//8BAgMBAAH//v8AAQECAeECAQIDAgIBAAH//f79/v7+AgACAQABAQABAQABAQEBAgICAxEAAQEAAQECAQAD///+//7/8AEBAgICAQEB//7//v7+//kAAwEAAQEBAQECAgECAgIKAQEBAQABAQAC/wAB//7////3AAEBAQEBAAEBAAL////////D/wUFAwQCAQAB//79/QoIAhr69vEIDQkF//r18/IIDAfzAAL/+/kCAAH//wX++Pj8/QcBAwQDAwIBAAL+/f8HBgMa+vb1BQwJBQAB+fbz9QUQEeMBAAH/+/wAAQH+AQX8+fr7/goBAgIDAgIBAAL+/wABAwQCIff4+QIJCQUAAfn29vwKEBDRAgAB//4AAQID/v4AAfz7/Pz+DAABAQICAQIBAAL/AAIBAgIl+fn8AAEFBgT//Pn8AQcJB9QCAQICAwIBAf/8/Pv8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9P8AAf8AAf8AAf8AAf////8AAf8AARQBAgICAwEBAAL//v7+/v7yAQEBAQEBAQEBAQEBAAEBAfL/AAP/AAH/AAH/AAH//wAC/xQBAQEBAQEAA////////t0CAAEBAAL99/cJCgL/AAH89woCAQH/AAEB/vf4/f7/AQQHBvn3AgkIAwEBAAMDAf79/QEBAQAB//38/QMFAgAB/vz6CQIBAf8AAv75+/3+/gEEBQT7/AEFBQMCAQH/AQIB/v38AgEBAAL+//8BAQH//v39BwIBAAH/AAL+/P3+//8AAQICAv/+AQICAgICAAIBAQAB///7AQEBAQAB/wAE/////v8DAQEABP///////wADAQEAAgEBAQEBAAEBAAL/AAH/Af8AAgEAA/8AAf8AAf///wABAQEAAgEAA/8AAv//AAH/AAEBAAEBAQABAQABAQAF/wAB/wv+//7///8AAf8AAf8AAf8AAf8AAQMABf8AA/8AAv8ABAEAAQEAAgEACBD//v7+//7//////wAEBP8AAf8AAf8AAf8AEQEAAQEAAQEAAQH6AQEBAQAB8QYL9wEF///99Q8FAwH7AAT+/fX3Ag4D/Pf6//8DAgkKAv8AAQH+//7/AgEBAAL5AgX8AAEDAAH+/fkNAwMAAf3/AQAB/v79+fsBCAL9+/r+AQMDBQgCAAIB//7+/QICAQAC/wAD/wH//v3+CgIBAAH//wAC/v7+/f4BAgH+/v7+AQICAwQCAAIB///+/AIBAQEABf/////+/wYBAQEAA////////wAC//4BAAIBAAEBAgEBAAP///8DAAH/AAf///8AAf//BAABAQABAQAE/wAB//8AAf///wEBAAEBAAEBAAEBAAP/AAH/AAEN/v7//v///wAB//8AAf8AAwT/AAf/AAL/AAH/AAQBAAIBAAMBAAUS/v7+/v7+//////8ABAT/AAH/AAH/AAH/ABEBAAEBAAEBAQAB9QICAQEBAAEHAfzvC////f0LBQQB/vcFAAT++gED//f6/f////4AARMEAAH//////v8CAQIBAAIFAvz3BAAB/v3/CgQEAAH++gQAAv///vwAAQP/+P39/v7/AAEDDQQAAf/////+/QMBAgEAAgIB//wAAf/+/gABCwIBAAH//gEB/////v4AAQH/+QH//v//AQMFAwEAAf////3+AgEBAQEAAQEAAf/////+/wABCAEBAQAE/wAB//4AAf////sBAQACAQABAQIBAAP//v8G/wAB/wAF////AAH//wABBgABAQABAQAF////AAH///0AAQEBAQABAQACAf8AAv8AAf8R/v3+//7/////AAH/AAH/AAIFAAf/AAL/AAH/AAH//wABAQACAQABAQAFAQABARL//f7+/v7+////AAH/AAMEAAH//wAB/wAC/wAPAQABAQABAQEAAQHuAwIBAgEBBQMAAfIC///+BgcDBf/79A4ABP/////+8gv/+fv+//8OA/////7+/f8DAgIBAQIEA/73AAH//v8DCgMC//z7CAEAAv///wAB//7zBwL9/P39AAEKAwAB//7//v3/AgICAQECAgL+/P7//gABAQwBAf/+AAEDAQAC///////+9QQDAAH+/v4AAQQDAAL+//3+AQEBAgEBAQABAf/+/v///wELAQABAQACAQH/AAH////////2AwECAAL/AAEBAQAC//7//gz+//8AAf8AA/////8AAf8AAQgBAQABAQABAQAC//8AAf/////6AQEBAAEBAAEBAAP/AAL/AAEU/f79/v7//////wAB/wADBQAJ/wAB/wAB/wAB/gACAQACAQACAQACAQABAQABFP7+/v79/v7//v8AAf8AAwQAAf8AAf8AAf8AAf8ADgEAAQEAAQEBAAEBAeEEAwMCAQACBgP6+/79/QYTAfnv/gwRAAP/AAH////95g8VAv/79vgBAf/+/v78/f8EAwICAgABAgMC+/z9/v8FEgAB/ff+BgsBAAL//wAB//796gwPAwAB/Pn6/wAC/v79/f0DAwIBAgECAQL//P3+/wABAxIAAf/+/gIEAgAC/wAB///+/u0IBwQB/v38/gAC//79/v0HAAEBAQIBAQEAAf7+/v//AQEOAQEAAgEBAQAC/////v//8gMDAgIAAf///wAB/////v//Ef7+/gAB/wAC//////8AAwoBAQABAQABAQAD///////++QABAQIBAAIBAAL/AAH/AAMY/f39/f7+//////8ABAYACf//AAH/AAH//gADAQABAQACAQACAQEAAQEV/v7+/f79/v7///8ABAT//wAB/wAB/wAD/wAEAQAD/wABAQACAQABAQEBAQABAc4BBAUEBgMB+QAB/v38/PwCLAIAAf0EAQEAAf8AAv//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+/n7+fn7Cf4JEQr99vv//P78/Pn/BBMCAQABAQABAQAC/wAB/////v7rBwIGBgUDBAYF+/b5+vn+GAEFCAX++Pj8/gAB/vv8/v8LAQEBAQEAA/8AAf///v/+9wICAwQEBQYGA/34+fv9AAEe/f8AAv/8/P3+//7+/v7/AAEBAQEBAAEBAAL/////////AgABAQECAwMEAwH//f7+AAEBF/79/v39/v3+/v7///////0AAQEAAQEABf//AAH//wABBQEAAQEBAQECAQEAAgEAAQEAARH+//7+/f7+/f7//v8AAf//AAP/AAX/AAYDAAMBAAEBAQEAAQEBAAEBAALX+QcPG+4CAgAB/fz6+Pf/CRUCAQABAQACAf8AAv//AAH+/+MKCQcGBQQCAhPy8vn5+Pn//RInGePp/v/+/fv4+P8GFQIBAAEBAAb//////uYICQcGBQUCChj05/T5+fsLBhUbDvHm9PwBAwAB+PX7AhABAQEAAQEABP8AAf///v7wAwYGBgQFBxAP+Ozw+Pr+GQQJCgb89PT7AgT/+/n7/AQCAQEBAAEBAAH/AAH///////4AAgEDAwUFCAkF/fb2+f0AARz+/wEAAf78/P3/AAH//f39/vwBAQEAAQEABP///////ggBAAEBAgIEBAMB//3+/gABART+/f79/v79/v7//v/////7AAEBAAIBAAP/AAH/AAH//wABBwABAQEBAQECAQABAQACAQABAQ///v7+/v7+/f/+//4AAf//AAH/AAj/AAUCAQACAQEAAQEBAAEBAQACAQAB2PkKayyi3gIAAf77/fX3/wkSAQEBAAEBAAT/AAH////+5wsICAYGBAIOSuy1+Pn4+AIBKD0dzM76/gEGD+7q+QUQAgEBAAEBAAT//wAB///+6ggJBwYFBQMaL/HQ6Pf4+w4OHR4N693v/QcQCPTs8/0JAQEBAQAF/wAB/////vkCAgYFBQYIFhT55+r0+v8bBgoLBPry9PwGCAL69/f7/AEBAQEBAAP/AAH///7//gkAAf8BAwQGCAoG/fb2+PwAARr/AAL//v38/gAC//79/f33AQABAQEBAAP//wAB///+/w0AAgEBAgQDAwL//f7+AAEBEv7+/v3+/v3//v7///7///oAAQEAAgEABP8AAf//AAH/CAEBAAEBAQIBAQEAAgEAAgEO/v/+/v7+/v7+///+/wAB//8ACv8AA/8DAAEBAAEBAAEBAQABAQEAAQEAA9n4DmYZpu4CAAH+B0rYvf4KDgEBAQEABf8AAf////7qCwkHBwYEAgMn99f5+Pj5AQEsNRLN2P0AAQEiKufM6AUMAQEBAAEBAAT/AAH////+8AgHBgcFBAQMH/jg7/f4+hAQHBkH6uHy/w4bEfTl6fcCAQEBAQABAQAB/wAB//8AAf///gX9AQQFBQUHDxD87e70+f8cBgoIAvnz9v8ICgX89vX49QECAQEAAQEAAf//////////Ev79AAEBBAUHCAb++Pf5/AABGf4AAf8AAf39/f8AAQEAAf79/f3zAQABAQEBAAL/AAH///////8RAAMBAQMDAwH///7/AAEBEP7+/f7+/v7+//7//////vkAAQEAAQEAAQEAAv8AAf//AAH/AAEJAAEBAAEBAQEBAQEAAQEAAQEAAQEM///+/v7//v7+//7/////AAv/AAP/AwACAQABAQEAAQEBAAIBAAIB1/gIFwAB/QQCAAH9GmfkkPELDAIAAQEBAAX/AAH/////6gsJCAcGBAMAAf/8+/r4+PkAAQUXHAbi8wABBAABMTbtytT9BwIBAQABAQAD//4AA//++QMEBwYGBAMDB/z19vj4/BANExAC7ez6AAEPHxb55+Xx+gIBAQEAA/////8AAv//Efn9AgUFAwYHCP329Pf6/hwFBwX/+vb5AQgLBv749vfuAQIBAAEBAf///////wAB//8a/Pz+AQIFBQYD//v5+/0AARf+/wAB/v79/v8BAQAB//79/fABAQABAQEAAv8AAf////8AAf8TAAH/AAIBAwICAQAB////AAEBD/7+/v7+/v7+//////7///gBAAEBAAEBAAX//wAB//8KAAEBAAEBAQEBAAEBAQACAQABAQv////+/v7//v7///7/AAH//wACAQAI/wAB/wABAgABAQABAQABAQEAAQEAAQEAAwHV+gQKBAQEAgAB/Qo/+NnVBgwBAQEAAQEAA/34AgQBAAH+7ggJBwcGBAMAAf/8+/r4+fv/AQcGAf4AAQEBASAo/Ofe7wMCAQEBAAEBAAH//PsBAgIAAf8D+gIHBwUEAwH//fv5+fn9DwcKBv729v4CDBoSAAHy7PDxAQEBAQEAAf///f7/AQEAAhz0+QEEBAQDAwL++/n6+/4aAwMC/vv6/AEICgYAAfv4+OkBAQEBAQAB/////v8AAf8AAf8g+/r+AAECAwQEAv/9+/z+ARb+/v/+/v7+AAEBAQAB///9/u4BAQEAAQEAAv8AAf//AAH///8W////AAEBAgIBAQAB/wAB/wEBDv7+/v7+/v/+//////////gAAQEBAAEBAAX//wAB//8JAQABAQABAQEAAQEBAAEBAAEBAAEBC/7///7//v7//v///////wAEAQAG/wAC/wABAQEAAQEAAQEAAQEAAQEAAQEABLAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AKQ==";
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

const setupLoop = instrument((s) => {
  const {
    values: v,
    box,
    disc,
    paint,
    panel,
    black,
    ink,
    silver,
    side,
    bright,
  } = s;
  const x = -1.33;
  panel.label("LOOP", 3.99, -2.66, 0.38, undefined, "right");
  panel.label("DIRECT DRIVE", 4, -2.23, 0.138, undefined, "right");
  disc(3.01, 0.11, ink, x, 0.055, 0);
  disc(2.91, 0.18, silver, x, 0.17, 0, "vinyl");
  const record = disc(2.83, 0.055, black, x, 0.295, 0, "vinyl");
  const grooves = paint(5.63, 5.63, 0, 0.031, 0, record);
  const g = grooves.ctx;
  for (let i = 0; i < 134; i++) {
    const r = 1.035 + i * 0.013;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.lineWidth = i % 27 === 0 ? 0.018 : 0.005;
    g.strokeStyle = i % 27 === 0 ? "#090a0c" : "rgba(156,157,156,.32)";
    g.stroke();
  }
  const gloss = paint(5.62, 5.62, x, 0.334, 0);
  const c = gloss.ctx;
  const shine = c.createConicGradient(0.65, 0, 0);
  for (let i = 0; i <= 8; i++)
    shine.addColorStop(i / 8, i % 4 === 1 ? "#ffffff38" : "#ffffff00");
  c.fillStyle = shine;
  c.beginPath();
  c.arc(0, 0, 2.79, 0, Math.PI * 2);
  c.fill();
  disc(0.963, 0.021, bright, 0, 0.058, 0, "vinyl", record);
  const label = paint(1.93, 1.93, 0, 0.074, 0, record);
  label.label("33 ⅓", 0, 0.44, 0.12);
  label.label("✳", 0, 0.68, 0.16);
  disc(0.083, 0.16, silver, x, 0.413, 0, "vinyl");
  const pivot = disc(0.5, 0.28, side, 1.97, 0.19, -2.12, "arm");
  disc(0.39, 0.3, silver, 0, 0.18, 0, "arm", pivot);
  box(0.2, 0.14, 3.58, 0.07, silver, 0, 0.43, 1.24, "arm", pivot);
  box(0.45, 0.37, 0.65, 0.08, ink, 0, 0.43, -0.34, "arm", pivot);
  box(0.36, 0.24, 0.65, 0.065, ink, 0, 0.385, 3.04, "arm", pivot);
  box(0.085, 0.22, 0.12, 0.025, black, 0, 0.18, 3.2, "arm", pivot);
  box(0.1, 0.1, 2.62, 0.04, black, 3.62, 0.033, 0.12);
  s.target(1.12, 0.32, 2.66, 3.62, 0.16, 0.12, "pitch");
  const slider = box(0.85, 0.26, 0.43, 0.06, side, 3.62, 0.16, 0, "pitch");
  box(0.79, 0.06, 0.33, 0.03, silver, 0, 0.144, 0, "", slider);
  box(0.71, 0.017, 0.031, 0, ink, 0, 0.181, 0, "", slider);
  for (let i = 0; i <= 20; i++)
    box(
      i % 5 ? 0.09 : 0.19,
      0.012,
      0.014,
      0,
      side,
      3.05,
      0.016,
      -1.04 + i * 0.116,
    );
  panel.label("PITCH", 3.62, -1.42, 0.13);
  const cue = s.keycap(2.28, 2.43, 0.74, 0.78, "cue", bright);
  paint(0.69, 0.55, 0, 0.11, 0, cue).label("CUE", 0, 0, 0.15);
  let angle = 0,
    lastAngle = 0,
    drag = false,
    velocity = 0,
    lastLabel = "",
    cueDown = false;
  const tau = Math.PI * 2;
  const position = () => Number(v.position) / 100;
  const pitch = (n: number) => {
    s.set({ speed: Math.min(150, Math.max(50, Math.round(n))) });
    syncAudio();
  };
  let track: HTMLAudioElement | undefined,
    url = "";
  function positionTrack() {
    if (track && Number.isFinite(track.duration))
      track.currentTime = track.duration * position();
  }
  function releaseTrack() {
    if (!track) return;
    track.pause();
    track.onloadedmetadata = null;
    track.onerror = null;
    track.removeAttribute("src");
    track.load();
    track = undefined;
  }
  function transport(run: boolean) {
    if (!track) return;
    const current = track;
    if (run)
      void current.play().catch(() => {
        if (track === current && s.running && current.paused) s.play(false);
      });
    else current.pause();
  }
  function syncAudio() {
    const src = String(v.audioSrc || "");
    if (src !== url) {
      releaseTrack();
      url = src;
      if (url) {
        track = new Audio();
        track.loop = true;
        track.preservesPitch = false;
        track.onloadedmetadata = positionTrack;
        track.onerror = () => s.play(false);
        track.src = src;
        transport(s.running);
      }
    }
    if (track) {
      track.playbackRate = Number(v.speed) / 100;
      track.muted = !v.sound;
    }
  }
  s.onTransport(transport);
  syncAudio();
  function seek(p: number) {
    velocity = 0;
    s.set({ position: Math.round(100 * ((p + 1) % 1)) });
    angle = -position() * tau;
    positionTrack();
  }
  angle = -position() * tau;
  let playhead = angle;
  return {
    draw(dt) {
      if (lastLabel !== v.label) {
        label.ctx.clearRect(-0.95, -0.86, 1.9, 0.75);
        lastLabel = String(v.label);
        label.label(
          lastLabel,
          0,
          -0.41,
          Math.min(0.24, 2.48 / Math.max(1, lastLabel.length)),
        );
      }
      if (!drag) {
        velocity +=
          ((s.running ? (-tau * Number(v.speed)) / 180 : 0) - velocity) *
          (1 - Math.exp(-dt * 8));
        angle += velocity * dt;
      }
      record.rotation.y = angle;
      slider.position.z = 1.28 - (Number(v.speed) - 50) * 0.0232;
      cue.position.y = cueDown ? 0.08 : 0.16;
      const target = s.running
        ? -0.32 - 0.42 * ((-angle / (tau * 8) + 1000) % 1)
        : -0.031;
      pivot.rotation.y += (target - pivot.rotation.y) * (1 - Math.exp(-dt * 6));
      pivot.position.y +=
        ((s.running ? 0.15 : 0.29) - pivot.position.y) *
        (1 - Math.exp(-dt * 8));
    },
    dispose: releaseTrack,
    sync() {
      syncAudio();
      const next = -position() * tau;
      if (next !== playhead && !drag) {
        positionTrack();
        angle = next;
        playhead = next;
      }
    },
    down({ part, x: mx, z }) {
      if (part === "arm") s.play();
      if (part === "pitch") pitch(50 + (1.28 - z) / 0.0232);
      if (part === "cue") {
        cueDown = true;
        seek(0);
      }
      if (part === "vinyl") {
        lastAngle = Math.atan2(z, mx - x);
        drag = true;
        velocity = 0;
      }
    },
    move({ part, x: mx, z }) {
      if (part === "pitch") pitch(50 + (1.28 - z) / 0.0232);
      if (drag) {
        const a = Math.atan2(z, mx - x),
          delta = Math.atan2(Math.sin(a - lastAngle), Math.cos(a - lastAngle));
        angle -= delta;
        lastAngle = a;
        if (Math.abs(delta) > 0.04)
          s.note(240 + Math.abs(delta) * 420, 0.065, 0.045, "triangle", 90);
      }
    },
    up() {
      if (drag) {
        seek((((-angle / tau) % 1) + 1) % 1);
        drag = false;
        playhead = angle;
      }
      cueDown = false;
    },
    key(k) {
      if (k === "ArrowUp" || k === "ArrowDown")
        pitch(Number(v.speed) + (k === "ArrowUp" ? 5 : -5));
      if (k === "ArrowLeft" || k === "ArrowRight")
        seek(position() + (k === "ArrowRight" ? 0.05 : -0.05));
      if (k === "cue") seek(0);
    },
    stepLength: () => (0.285 * 100) / Number(v.speed),
    beat() {
      if (drag || track) return;
      const notes = [220, 329.63, 415.3, 493.88, 293.66, 369.99, 440, 329.63];
      const i = Math.floor(((-angle / tau) * 8 + 8000) % 8);
      const hz = (notes[i] * Number(v.speed)) / 100;
      s.note(hz, 0.58, 0.17, "triangle");
      s.note(hz / 2, 0.72, 0.17);
    },
  };
});
export default function LoopDeck({
  label = "Side A",
  speed = 100,
  position = 0,
  sound = true,
  audioSrc = "",
  ...events
}: InstrumentProps & {
  audioSrc?: string;
  label?: string;
  speed?: number;
  position?: number;
  sound?: boolean;
}) {
  return (
    <InstrumentFrame
      {...events}
      setup={setupLoop}
      settings={{ label, speed, position, sound, audioSrc }}
      description="Loop. Spin the vinyl, drag the pitch fader or tap the arm. Space plays, up and down adjust speed, left and right cue the record."
    />
  );
}
