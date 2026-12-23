"use client";
import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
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
  "OgEBAAsBAAcBABf/AAf/AAT/AAP/7gABAgECAgICAgICAgECAgECAQEBAgEBAAEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v/+/v/+/v7+/v7+/f7+/RoBAAMBAAUBAAgBABH/AAL//wACAQAH/wAE/wAD/wABxwCPOQEAAQEABwEABQEACQEADf8ACf8ABf8AA/8AAu7/AQECAgICAgICAgIBAgECAQIBAQEBAQEBAAEBAAEBAAP/AAL//wAB/////v///v/+//7+/v7+/v7+/v7+/v3+/hwAAgEABAEABQEAGP////8AAgEAAQEACP8AA/8AAv/IAI84AQACAQAEAQAEAQAGAQAZ/wAG/wAE/wAD//D+/wEBAgICAgICAgICAgIBAgECAQEBAQEBAAEBAAEBAAP/AAH/AAH//////////v/+/v/+/v7+/v7+/v3+/v3+//8cAQADAQAFAQAGAQAT///9/f8AAQECAQABAQABAQAG/wAD/wACyACPOAACAQADAQADAQAFAQAGAQAS/wAH/wAE/wAD/wAD8f7+/wEBAgIDAgICAgICAgECAQIBAQIBAQABAQEAAwH/AAL/AAH///////7//v/+/v/+/v7+/f7+/v3+/v3//wABHQADAQADAQAFAQAIAQAM/wAB//z8+/4BAgICAQIBAAEBAQABAf8AA/8AAv8AAckAjzcAAgEAAgEAAwEAAwEABAEACgEAB/8ACf8ABf8AA/8AA/8AAfT9/v7/AQECAwICAgICAgICAgECAQIBAQEBAQABAQAF/wAB//////////7//v7+/v7+/v7+/f79/v79//8BARsAAgEAAgEABAEABQEAE//9+/n6/gEDAgICAgICAgIBAAP/AAL/AAL/ygCPNgABAQACAQACAQADAQADAQAGAQAV/wAF/wAD/wAD/wAC///4/f3+/v8BAQIDAgIDAgICAgIBAgECAQEBAQEBAAIBAAH/AAL/AAH////+///+/v/+/v7+/f7+/f7+/f79//8AAQICGAEAAQEAAQEAAwEABAEABgEADv/++/n3+/8BAgECAwIDBAQCAgAE/wAC/wAB/8sAjzUBAAIBAAIBAAIBAAMBAAQBAAcBAAz/AAf/AAT/AAP/AAH/AAH//v/9/f39/v7/AQECAwICAwICAgICAQIBAgEBAQEBAAIBAAL/AAH/AAH///7///7//v7+/v7+/f7+/f79/f7+AAICAgMTAQEBAQEAAgEAAwEABAEAEv/8+ff5/f8BAAEBAQICBAYFBAIB/wAC/wAC/wACywCPNAEAAgEAAQEAAwEAAgEAAwEABQEAFP8ABf8AA/8AAv8AAf/+//79BP39/v39/v8AAQICAgMCAwICAgICAQIBAgEBAQABAQAG/////////v/+/v7+/v79/v3+/f79/v7/AQICAwMNAQIBAQEBAQABAQABAQADAQAFAQAN//36+Pf7AAYBAQQHCAQCAQAB/wAC/wAB/wACzACPMwEAAgEAAQEAAgEAAgEAAwEAAwEABwEACv8AB/8AA/8AA/8AAf/+//79/f4L/f79/f39/f8AAQICAwIDAgICAgICAgECAQEBAQACAQAC/wAB//8AAf7///7+//7+/v3+/f79/v39/v4AAQEBAwMDAwYBAQICAgEBAQEBAAEBAAEBAAQBAA/++/j3+v4BAQAB/wAEBAgIBAMAAv8AAv8AAf8AAf/OAI8yAAEBAAEBAAEBAAIBAAIBAAIBAAMBAAUBABD/AAX/AAP/AAH/AAH//v79/f7+/xD9/v39/fz9/v4AAQICAwIDAgIDAgECAgEBAgEAAQEAAQEAAv8AAf///////v/+/v7+/v3+/f79/f79//8BAgMDAwQCAAEBAQECAQICAQECAQEBAAEBAAEBAAYBAAj///359/j9AQEABP8AAgQHCAUCAAL/AAL/AAH/AAH/zwCPMAEBAAIBAAEBAAEBAAIBAAIBAAIBAAQBABT/AAP/AAP/AAH///3+/f3+//8AARP9/v39/f38/P3/AAECAgMCAwICAgICAgECAQEBAAEBAAT//wAB//7//v/+/v79/v79/v39/f7+AAEBAwMDAwQDAv0AAgEBAQEBAQICAQICAQEBAQAEAQAK//769/j7AAEBAQEAAv8AAwMHBwUCAAL/AAH/AAH/AAH/AAHQAI8vAAEBAQABAQABAQACAQABAQACAQACAQAEAQAGAQAF/wAH/wAD/wAC/wAB///+/fz9/gAB/wEAART+/v3+/fz8/Pz9/wABAgMCAwICAgICAgECAQEBAQAF/wAB///+//7//v79/v79/v39/v3+AAEBAwMEAwQDAwL7AAUBAAEBAQECAgICAgIBAQADAQAK//z49vr/AAECAQEAAf8AAv8AAQMHBwQCAAH/AAH/AAH/AAH/AAH/0gCPLQEAAQEAAQEBAAEBAAIBAAEBAAIBAAIBAAMBAAYBAAb/AAb/AAP/AAL/AAH//v39/P4AAwEAARX+/v3+/f38/Pv8/f8CAgIDAgIDAgECAgEBAQEBAAEBAAL/AAH//////v/+/v7+/f79/v3+/f7/AQIEBAMEAwMDAvoAAv8ABgEAAQECAgMDAwEBAAIBAAr/+/b2/AEBAQIBAAH/AAH/AAICBgcEAQAC/wAB/wAB/wAB///UAI8rAQABAQEAAQEAAQEAAQEAAQEAAQEAAgEAAgEAAwEABgEAA/8AB/8AA/8AAv8AAf///v39/f8AAgEAAQEW/v79/v39/Pz8+/z/AAECAwIDAgICAgICAQEBAQEBAAP/AAH//////v/+/v79/v79/v39/v7/AgMEBAQDAwMDAvkAAv8ABP8ABAEBAgQEAwEAAwEACf/79ff9AQIBAgAE/wACAgUGAwIAAf8AAf//AAH/AAH//9YAjygBAQEAAQEBAAEBAAEBAQABAQACAQABAQACAQADAQAP/wAD/wAC/wAB/wAB/wAB/v39//8AAQEAAgEX/v79/v39/fz7/Pz9AQICAwMCAgICAgIBAgEBAQAF/wAB//7//v/+/v79/v3+/f3+/f4AAQIDBQMEAwMDAgP4AAL/AAT/AAP/AAICBAQDAQEABQEABv779vj+AQECAQEAAv8AAf8AAQIFBQMBAAH/AAH//wAB//8AAf/YAI8mAQABAQEBAAEBAQABAQABAQEAAQEAAgEAAQEAAwEABAEAB/8ABP8AA/8AAf8AAv//AAH+/v7/AAIBAAIBF/7+/v79/f38/Pv8/gABAgMDAgMCAgICAgIBAQEBAQAE//////7//v7+/f7+/f39/v39/gABAgQEBAMDAwMCAvgAAv8ABf8AA/8AAQEDAwMBAQACAQAJ//v3+P8BAQIBAQAB/wAC/wABAQQFAgH/AAH/AAH///8AAf//2wCPIgEBAQEBAAEBAQEAAQEBAAEBAAEBAAEBAAEBAAIBAAQBAAn/AAT/AAH/AAL/AAH/AAH///////8BAAEBAAEBAAEY/v7+/v39/fz8/Pz9AQIDAgMDAgIDAgIBAgEBAQABAQAC/wAB///+//7+/v7+/f3+/f39/f3+AAECBAQEAwMDAgMC9wAD/wAE/wAD/wABAQICAgEBAAIBAAn//Pf5AAEBAQECAQAB/wAB/wACAQMDAgAC//8AAf////8AAf/eAI8eAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAgEAAQEABAEAB/8AA/8AAv8AAv8AAf//AAH//wAB/wABAQEAAQEAAQEAARj+//7+/f39/fz7/P4AAQIDAwMDAgMCAgICAQECAAEBAAEB/wAB//////7+/v7+/v39/f79/f39/QABAwMEBAMDAwICAvcAA/8ABf8AA/8AAQECAQEAAQEAAwEAB//8+fr/AQIBAgAE/wAB/wECAgEAAv////8AAf/////iAI8aAQEBAQEBAQEBAQABAQEBAAEBAQABAQABAQACAQACAQAK/wAD/wAB/wAB/wAB/wAB//8AAf8AAQEBAQEBAQABAQABGP/+/v7+/f39/Pv8/gECAwMDAgMDAgICAgIBAQEBAAT////+//7+/f79/v39/f39/f3+/wMEBAMDAwIDAgL2AAT/AAT/AAP/AAQBAAEBAAIBAAn8+vsAAQEBAgEBAAL/AAL/AAEBAQAC/////////////+cAjxUBAQEBAQEBAQEBAQEBAQABAQEAAQEBAAEBAAIBAAMBAAf/AAP/AAH/AAH/AAH//wAB////AAEBAgIDAQEBAAEBAAEZ/v/+/v79/f38/Pz9AQIDAwMDAwIDAgICAgECAQABAQAC///////+/v79/v39/v39/P39/f7/AwQDBAMDAgICAvYABP8ABf8AA//+//8AAQEAAQEAAwEABv/++/0AAQEBAgEBAAL/AAH/AAL/AAH////////+///////sAI8PAQEBAQIBAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAwEABv8AA/8AAf8AAf8AAf//AAH/////AAECAwUDAgEBAAEBAAEZ//7+/v7+/f38/Pz9AQIEAwMDAgMDAgICAgIBAQEABP///v/+/v79/v39/f39/fz9/f0AAQMEAwQDAgIDAgH2AAX/AAX/AAL+/vz+AAIBAAEBAAIBAAf+/f4BAQECAQEAAf8AAv8AAf/+/v7+/v////////7///IAjwsAAQEAAQEBAgEBAQEBAQEBAQEBAAEBAQEAAQEAAQEAAgEACP8AAv8AAf8AAf//AAH//////wACAwUHBAIBAQABAQABGf/+//7+/f78/fv9/QEDAwMDAwMDAgMCAgICAQEBAQAB/wAB/////v7+/f79/f39/f39/P39/QABAwMEAwMDAgICAfYABv8ABf8AAf78+/z/AAEBAAEBAAEBAAQBAAH/AAL/AAEBAQECAQEAAv8AAf8AAf7++/z9//7///////////cAjwn/AAIBAQEBAQEBAQEBAQEBAQEBAAEBAQABAQABAQADAQAF/wAC/wAB/wAB//8AAf///////wABAQQHCAUCAgACAQABGf/+//7+/v39/Pz8/gECBAMDAwMDAwMCAgICAQEBAQAC//////7+/v3+/f39/fz9/fz9/P4AAQIEBAMCAwICAgH2AAf/AAX//vv5+v8AAgEBAAIBAAYBAAEBAQIBAgQCAQAC//7+//78+vr9/v/+//////////wAjwn+/wACAQEBAgEBAQEBAQEBAQEBAAEBAQABAQABAQACAQAG/wAC/wAB/wAB//8AAf///////wABAQQJCQUDAQACAQABGf/+//7+/v39/fz8/gABAwQDAwMEAwIDAwICAgEBAQEAAv////7//f7+/f39/f38/fz9/P39AAEDAwQDAwICAgIB9gAI/wAE//77+Pn+AAEBAAEBAAEBAAIBAAUBAgIDAwYHBAEAAf/++/z9/Pv4+f3+/v///////////gCPCv7//wEAAQIBAQEBAQECAQEBAQEAAQEBAQABAQABAQACAQAG/wAC/wAB/wAB////AAH///////8BBQkJBQMBAAEBAAIZ//7//v7+/v38/Pz+AQMDBAMDBAMDAgMCAwECAQEBAAL////+/v7+/f39/f38/f38/P38/gABAgQDAwMCAgICAfYACv8AAv/++/j5/gABAQEAAQEAAgEABgECAwYICQYEAAL//Pr7+/r3+Pn+/v///v////////4Ajwv+//8BAQEBAQIBAQEBAQECAQABAQEBAQABAQABAQABAQAI/wAB/wAB/wAB////AAH////+/wABAQQJCQUDAQABAQACGf7///7+/v79/Pz9/gABAwQDBAMDBAMCAwMCAgECAQAE//7+/v7+/f39/fz9/fz8/fz8/gABAgQDAwMCAgIBAvYAC/8AAv77+Pn+AAEBAQABAQABAQAHAQEDCQwIBAIAAf/+/Pr7+vf3+P3+/v////7///////0Ajw3+/gACAQECAQECAQEBAQIBAQEBAAEBAQEAAQEAAQEACv8AAf8AAf///wAB///////+AAEBBAkIBgIBAAEBAAIY///+//7+/v38/fz+AQIEBAMEAwMDAwMDAgICAQEBAAH/AAH//v/9/v79/f38/fz9/P38/P39AAECBAMDAwICAQIC9gAN//77+Pr+AQABAQEAAgEAAwEAAf8AAgECCQsGAgAC//36+vz7+Pn9/v7////+///+///+/QCPDv7//wEBAQECAQECAQEBAgEBAQEBAAEBAQABAQABAQACAQAE/wAC/wAB/wAB//8AAf////////4AAgUICQUCAQEAAxj//v///v79/vz8/f4BAgQEAwQDBAMDAwIDAgECAQABAf8AAf/+/v7+/f39/f38/fz8/fz8/P4AAQIEAwMCAgICAgH3AA3//vz4+v4BAQABAQABAQACAQAF/wABAQQHAwAD/v36/P39/f3///7///7//v///v/+/ACPEP7+AAIBAgECAQECAQECAQEBAQEBAQABAQEAAQEAAgEABv8AAv8AAf//AAH//////////gACBAkIBQMAAQEAAxf////+/v7+/f38/P4BAwQEAwQDBAMDAwMCAgIBAQEAAv////7+/f39/f39/P38/Pz9/Pz9AAEDAwQDAgICAgEB+AADAQAD/wAG/vv5+v8AAQEAAQEBAAIBAAf/AAEBAQH//wAB//79/v///v///v///v/+///+//7++wCPEf7//wEBAQIBAgECAQECAQEBAQEBAQEAAQEAAQEAAQEACP8AAf8AAf8AAf///////////gACBAgIBQMBAAQW/////v/+/f78/fz+AQMEAwQEAwMEAwMDAgICAgYRCvrw9v3+/v39/f39/P38/fz8/Pz9/QABAgQDAwICAgIBAvgAAQEACv8AAf78+Pv/AAEBAQABAQABAQAJ/wAB/wAB/wAB/////////v////7///7//v/+//7+/voAjxP+/gACAgECAQIBAgEBAgEBAQEBAQEBAAEBAQABAQAEAf8ABP8AAf//AAH///////////7/AQQHCQUCAQADARQAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICARYnFPzk3PL+/f79/f38/fz9/Pz8/fz8/QABAwMDAwMCAQICAfkBAAz///v5+/8AAQEBAAEBAAEBAAMBAAH/AAP/AAH/AAH//wAB///////+/////v/+//7//v/+/v7++QCPFP7//wEBAgECAgEBAgECAQEBAQEBAQEBAAEBAAEBAAIBAAT/AAL/AAH/AAH////////////+/wEDCAgFAgEAAwETAAH+///+/v79/fz8/gEDBAQEAwQDBAMDAwICAgIgMBn/5dPh+/79/f39/fz9/Pz8/fz8/P0AAQMDBAIDAgECAgH6AQAN/vz5+/8AAQEBAAEBAAEBAAIBAAL/AAP/AAH/AAH//wAB///////+///+///+//7+//7//v7+9wCPFv7+AAEBAQIBAgECAQIBAQIBAQEBAQEBAQABAQABAQACAQAF/wAB/wAB/wAB/////////////v8AAQQGCAUCAQEAAxMAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICAR4xGwAB5dPh+v3+/f39/fz8/fz8/fz8/P0AAQMDAwMDAgECAgH7AAEBAAP/AAj+/Pr7AAIBAQEAAQEAAwEAA/8AAv8AAv///wAB///////+///+//7//v/+//7+/v7+9gCPF/7/AAICAQIBAgIBAgEBAgEBAQEBAQEBAAEBAAEBAAEBAAb/AAL//wAB///////////+//8AAQIEBgUDAgEBAAIU//////7+/f78/fz+AQMEAwQEAwQDAwMDAgMBAhApGgAB5dnu/f79/v38/f38/P38/Pz9/P0AAQIEAwMCAgICAQL6AAX/////AAEBAAP//fz9AAIBAQEAAQEAAgEABP8AA/8AAf///wAB//////7////+//7//v7//v7//v3+9QCPGf7//wEBAgECAgECAQIBAgEBAQEBAQEBAAEBAQACAQAG/wAC//8AAf///////////v////8CBAMDAwIBAAEBGf////7+/v79/fz9/gEDAwQEAwQDAwMDAwIDAQIEFBYAAerr+/7+/v39/fz9/P38/P38/Pz+/wMEAwMCAgICAQH2/wABAQAB//7+/v8BAAEBAQAC////AQABAQEBAAEBAAIBAAT/AAP/AAH///8AAf////7////+//7//v/+/v/+/v7+/vMAjxr+/wACAgECAgECAgECAQECAQEBAQEBAQABAQEAAgEABv8AAv//AAH//////////v///v/+AAIBAQICAQABAST//v///v7+/fz9/P4BAwMEBAMEAwMDAwMCAgIBAQQJAAH3+//+/v3+/f38/f38/P38/Pz9/QABAgQDAwMCAQICAev/AAEBAAL+//8AAQECAQEBAQABAQEAAQEBAQEAAQEAAQMJAfz5//8AA/8AAf////8AAf/+//////7//v/+/v/+/v7//f7+8gCPG//+AAEBAQICAQICAQIBAgEBAgEBAQEBAQABAQABAQABAQAG/wAC//8AAf////////7///7//v/+////AAL/AAEBLv////7+/v79/fz8/gEDAwQEAwMEAwMDAgMCAQIBAAEBAAH//v/+/v79/f39/fz9/P38/P38/QABAwMEAgMCAgIBAuAAAgEBAQEAAQEBAQIBAgEBAQEBAQEBAQABAQEDFhoH/v39AAH///767+35///////////+//7//v/+/v/+/v7+/f7xAI8d/v8AAgIBAgICAQICAQECAQECAQEBAQABAQEAAQEAAQEABv8AAf8AAf//AAH//////v////7//v7//v7//v///wABMv////7+/v79/fz8/gEDAwQDBAMDAwMDAgMCAQIBAAP////+/v79/v39/P39/P38/P38/QABAwMEAwICAgICAdwAAQECAQICAQIBAgECAQECAQEBAQEBAQABAQETLh4JAQAC/wAB//7259bl//////////7//v/+//7//v7+/v7+/v3wAI8e//4AAQEBAgICAQICAQIBAgEBAQECAAEBAQEBAAEBAAIBAAT/AAL/AAH///8AAf///v////7//v/+/v/+/v7//v8BMf/+//7//f79/fz8/gECBAMEAwMDAwMDAgICAgEBAQAC/////v7+/f79/f38/f38/fz8/f0AAQMDBAMCAgICAgHdAQEBAgICAQICAQIBAgEBAgEBAQEBAAEBAQQmMx0JAgAF/fbl0NT8///////+///+//7+//7+/v/+/v3+/u4AjyD+//8BAgECAgIBAgIBAgEBAgEBAQEBAQEAAQEAAQEAAgEAAv8AA///AAH///////////7//v/+/v/+/v7//v4AAi///v/+/v7+/fz8/f0BAwMEAwMDAwMDAwICAgECAAEBAAL////+//3+/v39/f38/f38/fz8/gABAgQDAwMCAgICAeAAAQECAgECAgIBAgECAQIBAQECAQABAQEBAQUuMxwKAQAF/vbn0M34/////v////7//v/+/v7//v7+/v79/u0AjyH+/wACAgICAQICAgECAQIBAQIBAQEBAQABAQEAAQEACP8AAf//AAH///////7///7//v/+/v7//v7+//8AAS3//v/+/v79/f38/P4AAQMDBAMDAwMDAwICAgIBAgABAQAC//////7+/v39/v39/P39/P38/f0AAQMDBAMDAgICAgLhAAEBAgICAgECAgECAQIBAgEBAQEBAQEAAQEGMDMbCQIABf7259DN9v///////v///v/+/v/+/v7+/v7+/f7sAI8i/v8AAQEBAgICAgECAgECAQIBAQEBAQEBAQEAAQEAAQEABv8AAf8AAf///wAB//7////+//7//v7//v7+/v7//wABK//+//7+/v39/Pz8/gECAwQDAwMDAgMCAwECAQIAAQEAAv/////+/v7+/f39/f39/f38/fz+AAECBAQDAgMCAgIC4wABAgECAgICAQICAQIBAgEBAgEBAQEAAQEBBi8yGwoBAAX+9ufRzPj//////v///v/+/v/+/v7//v79/v796wCPI/7/AAEBAQICAgICAQICAQIBAQIBAQEBAQEAAQEBAAIBAAT/AAL//wAB/////////v///v/+/v/+/v7+/v/+/wABKf/+/v/9/v39/Pz8/gECAwQDAwIDAwICAwECAQEBAAEB/wAB/////v7+/v3+/f39/f39/P39/QABAgQEAwMEAgMBAeUBAQIBAgICAgECAgECAQIBAQEBAQEBAQABBi8yGgoBAAX+9ufRzPn///////7//v/+//7+/v/+/v7+/f796gCPJP/+AAEBAgECAgICAgECAQIBAgEBAQICAQEAAQEAAgEABf8AAf8AAf///wAB//7////+///+/v/+/v7+/v/+/gACJv7//v7+/f78/fv8/gECAwMDAwMDAgICAgICAQEBAAT///7//v7+/v39/v39/fz9/f39AAEDAwQDAwoJCAAB/dsBAQICAgECAgIBAgIBAgEBAQIBAQEAAQEBBi4xGgkCAAX+9ufRzfr////+///+//7//v7//v7+/v7+/f796QCPJf/+AAEBAgICAQICAgIBAgECAQEECgwIAwABAQAH//v39vz//wAB///////+///+//7//v7+/v/+/v7+AAIj//7+/v7+/fz9+/z+AAEDAwMDAgMDAgICAgIBAgABAQEAAf8AAf/////+/v7+/f79/f39/f39/f0AAQMDBAQDEBYTB/+2AQECAgICAQICAgECAQIBAgEBAQEBAQEAAQYuMBoJAgAF/vbn0s75//////7///7//v7+//7+/v7+/v3+/egAjyb//gABAQICAgIBAgICAQIBAgEFDxgTCwMBAAf//vjt5vT/AAH//////////v///v7//v7+//7+/v7+AAIh//7+/v79/fz8/Pz+AAECAwMDAwIDAgICAgIBAQEBAAP/AAH///7//v7+/f79/f79/f39/f0AAQIEBAQDGB8cDgWSAQECAgICAgECAgECAgEBAgEBAQEBAQEBBS4vGgkCAAX+9ufTzvr+//////7//v/+/v/+/v7+/v7+/f795wCPJ//+AAEBAgICAgECAgIBAgIBAwoZHBUKAwEAB//+9une7f////8AAf7//////v/+/v/+/v7//v7+/v4AAh/+/v7+/v39/Pz8/P0BAgMCAwMCAwICAgIBAQEBAQAE//////7//v79/v3+/f39/f39/gABAgQEBAMdJSETCnsBAQICAgICAQICAgECAQIBAQECAQEAAQEBBiwvGgkCAAX+9ufT0Pn///7///7//v/+/v/+/v7+/v7+/f795gCPKP7/AAEBAgICAQICAgIBAgIBAw0dHhUKAgEAB//99+fc6v7//wAB/////v///v/+//7+/v7+//7+/v7/AAEd/v7+/v79/fz8+/z+AAECAwMCAwIDAgIBAgIBAQEAAQEAAv8AAf///v/+/v7+/v3+/f79/f39/gABAgQEAwQfKiMWDm4BAQICAgICAQICAgECAQIBAQIBAQEBAAEBBiwuGgkCAAX+9ufU0fj////+//7//v/+/v/+/v7+/v7+/f3+5QCPKf7/AAEBAgECAgICAgIBAgIBAw4eHhUJAwAJ/fbn2+r+/wAB//////7///7//v7//v7+/v7+/v/+/wABG/7+/v3+/fz9+/z8/gABAgMDAgMCAgICAgECAQEBAAIB/wAB/wAB//7//v/+/v79/v3+/f39/f4AAQIDBAQEHSsnGRBpAQECAgIBAgICAgIBAgECAQECAQEBAQEAAQYpLRoJAgACAQAB//726NbS+P////7//v/+//7+//7+/v7+/v3+/f7kAI8q/v8AAQEBAgICAgICAgECAgEDDh4eFAkDAAn99ujb6v7/AAH//////v///v/+/v/+/v7+/v7+/v//AAEY/v7+/f79/Pz8/Pz/AQIDAgMCAgICAgIBAgEBAAEBAAT/AAH///7//v7+/v79/v3+/f39/v8BAwQEAxooKh0SagABAgECAgICAgICAQICAQIBAQIBAQEBAQABBiMqGAkDAAX+9+nX1/r////+//7//v/+/v7//v7+/v3+/v395ACPK/7/AAICAgICAgICAQICAQIDDh4dFAkDAAn99ujc6v7/AAH////+///+//7//v7//v7+/v7+/v//AAEV/v7+/f39/fz8/P4AAQICAwMCAgMCAgECAQIBAQABAQAE/wAB//7///7+/v7+/v3+/f39/v3+AAECAwMEESYrIBZwAAEBAgICAgICAgECAgECAgEBAgEBAQEBAAEEGiMWCAIABf757Nzg/f///v///v/+/v/+/v7+/v7+/v79/v3jAI8r//4AAQECAgICAgECAgIBAgIDDh0dFAkDAAn99ujd6v7///////////7//v/+/v7+//7+/f7//v8AART9/v79/f38/f3+AAEBAgMCAwIDAgICAQIBAQIAAQEBAAP/AAH///////7+/v7+/v3+/f79/f3+/gABAgMDCxsrIxl9AQECAgICAgIBAgICAQIBAgEBAgEBAQABAQIOGREGAf8ABP/78ubt/v/+///+//7//v7//v7+/v7+/v3+/f7iAI8s/v8AAQEBAgICAgICAgECAgEEDh0cFAkCAQAH//326d3r/v/////////+//7//v7//v7+/v7+/v7//wABEf79/f79/f39/gABAgICAwIDAgICAgICAQECAQABAQEAA/8AAf///////v7//v79/v79/f79/f79//8CAgYNJiUekQABAQICAgICAgICAgECAQIBAgEBAQEBAQEBBQsJAwAB/wAB/wEAAf/++fT4/v/////+//7+//7+/v/+/v79/v79/v3iAI8t/v//AQICAgICAgECAgIBAgQOGxsTCAMACfz26eDt/QAB///////+//7//v/+/v7//v7+/f7//v8AAQ/+/f3+/f3+/wABAQIDAgMCAgIDAQICAgEBAQEBAQAG///////+/v/+/v79/v79/v39/v3+/v8BAgUXIyCtAQECAgICAgICAQICAQICAQECAQEBAQEBAAECAgMBAAH/AAP/AAH//v39//////7//v/+/v/+/v7+/v7+/v3+/f7hAI8t/v8AAQEBAgICAgICAgECAgIEDBgYEQgCAAn89+rk8f7//////////v/+//7+//7+/v7+/v7+//8AAQz+/f3+/f7/AQECAwICAwICAgICAgIBAQIBAQABAQACAf8AAv///////v/+/v7+/v7+/f79/v3+/f7+/wABAgkVIM4AAQECAgICAgICAgIBAgECAQIBAQIBAQABAQEAAQEBAAX/AAH/AAH///////7///7//v7//v7+/v7+/v7+/v39/uEAjy7+/gABAQECAgICAgICAgECAgMIEhUOBgIACP/+9+3s+P4AAf/////+///+//7+//7+/v7+/v7+/v//AAEK/v39/v4AAgICAgMCAgMCAgICAQICAQEBAQEBAAEBAAT/AAH//////v/+/v/+/v79/v79/v3+/f79/v8BAQgW7QABAgECAgMBAgICAgIBAgECAQIBAQEBAQEAAQEAAQEABf8AAf8AAf////////7///7//v7+//7+/v7+/v3+/f794QCPLv7//wECAgICAgIBAgICAQICBAoOCgQBAAUBAAP++vT1/QAB/////////v///v7//v7+//7+/f7+//7/AQf+/f7+AAEBAQICAwICAwICAgIBAgIBAQIBAQABAQEABf8AAf///////v/+/v/+/v79/v79/v79/v3+/v8AAQEIAgEBAgICAgICAgECAgIBAgECAQEBAQEBAQEAAQEAB/8AAf///////////v/+//7+//7+/v7+/v7+/f79/uAAjy7+/wACAgICAgICAgECAgIBAgIDBgUCAQABAQACAQAF/vv9/wAB//////////7//v/+/v7//v7+/v7+/v4AAgX+/v4AAQEBAgIDAgICAgICAgICAQIBAQIBAQABAQABAQAE/wAB///////+//7//v7+/v7+/v79/v79/v3+/v8AAQEKAAEBAgICAgICAgIBAgIBAgECAQEBAgEAAQEBAAEBAAIBAAH/AAL/AAH/AAH//////v///v/+/v/+/v7+/v7+/v79/v3+4ACPL/7+AAICAgICAgICAQICAgECAQICAgEBAQABAQEAAgEABP///wAB//////////7//v/+/v7//v7+/v7+/v4AAgP+/wABAQECAgIDAgICAgICAgECAQIBAQEBAQEAAQEABv//AAH///7///7//v7+//7+/v3+/v79/v79/v7/AAEKAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgICAgECAgIBAgECAQEBAQEBAQABAQABAQAE/wAB/wAB//////////7//v/+/v7//v7+/v7+/v4AAgL/AAICAgICAgICAgICAgIBAgIBAQIBAQEAAQEBAAf/AAH///////7//v/+/v/+/v7+/v79/v7+/f79/v8KAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgIBAgICAgECAgEBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v///v7//v7+/v7+/v7+//4AAgEAAQEBAgIDAgICAgECAgICAQIBAQIBAQEBAAEBAQAH/wAB/////////v/+//7+//7+/v7+/v7+/f7+/f7+CAABAQICAgICAgIBAgICAQIBAgEBAQIAAQEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v7//v7+/v7+/v7+/f79/uAAjy/+/gACAQICAgICAgICAQICAQIBAQECAQEAAQEBAAEBAAb/AAH//wAB///+/////v/+/v7//v7+/v7+/v7//wECAAECAgICAgICAgIBAgICAQIBAQIBAQEBAQABAQABAQAF/wAB/wAB/////////v/+//7+//7+/v7+/v7+/v79/v0GAAEBAQICAgICAgICAgECAQIBAgEBAQEBAQABAQABAQAG/wAB///////////+//7//v7+//7+/v7+/v3+/v3+4ACPL/7+/wEBAQICAgICAgICAQIBAgECAQEBAQEAAQEBAAMB/wAD//8AAf///////v/+//7+//7+/v7+/v7+/v8AAgQBAgICAgICAgICAQICAQIBAQIBAQEBAQABAQEAAgEAA/8AAv//AAH///////7///7//v7//v7+/v/+/v79/v79AgABAQICAgICAgIBAgICAQIBAgEBAQEBAQEBAAEBAAIBAAH/AAL/AAH/AAH////+/////v/+/v/+/v7+/v7+/v79/v794QCPL/3//wABAQECAgICAgICAgECAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v/+//7+//7+/v7+/v7+/v8AAQEGAgICAgIBAgICAQIBAgECAQECAQEBAAEBAQEAAgEABf8AAv///wAB///+/////v/+//7//v7+//7+/v7+/f7+AAEBAgICAgICAgIBAgIBAgECAQECAQEAAQEBAQACAQAD/wAC//8AAf/////+///+//7+//7+/v7+/v7+/v79/v7hAI85AAEBAAQBAAUBAAn+/f39+/z9/wEDAwIB//4AAQMEBAMCAQAC/wAF/wAE/wAB///+/AgBAQABAQABAQABAQAG/v8AAgEADP///v79/v///wAB/v7+/v7+/wAEAQADAQECAwMDAwL+/fz9/f7//wAFAQECAgMEAgMBAQABAQECAQEBAQAM////AQICAQAE/wAB/wAB/wAB////xgCPOAEAAwEABAEABgEABP/8+/v8/f4AAQMFBAQCAf/9+/4CBQQDAQAF/wAE/wAD/wAB/v39CgEBAAEBAQABAQABAQAE///9/wEBAAEBAAv////+////AAH//v79/f39////AAQBAAECAgMEAwMC/v39/f3+////AAP/AAMBAQIDAgICAAEBAAECAgMCAgEBAAz/AAICAQAF/wAB/wAB/wAB/wAB/8cAjzgAAgEABAEABAEACP/8+fn8/wIEBgUEAwIAAf/8+vn/BAYEAgEAAf8ABP8ABP8AAv/+/f0LAQIBAQABAQABAQACAQAC//79/gABAgEADv8AAf//AAL///3+/Pz9/f/+AAH/AAMCAwMFBAICAfv9/f3+/v//AAP/AAT/AQABAgEBAQEAAQEBAgMEAgMCAQEACf8AAwEABv8AAv8AAf8AAv/IAI83AAEBAAMBAAQBAAUBAAT++/n5/gMFBQYEAwIBAAH+/fr3+wIHBQMBAAP/AAT/AAP/AAH//v39DQEBAgEBAAEBAAIBAAT+/Pz/AwIABQEABf8ABv8AAv///f39/P39/v/+/wABAQMEBQQDAgEAAfn9/f3//gAB/wAC/wAD/wAGAQABAQACAQEDAwMEAwMCAQAD/wAO/wAC/wAC/wADyACPNgEAAwEAAwEABAEAB//7+fwAAQYFBQQCAgEAAv/9+/j4/wUHAwIABv8AA/8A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BwYDAQAE//////7//f39//39/f//////AAIDBQIAB/8AA/8AAv8AAf8AAf8AAf//AAH/AAH///8AAdoAjyIBAAEBAQEAAQEBAAEBAAEBAQABAQADAQACAQAB/wAB/wACAQACAQMCAwEAAv///v7+/v8AAf8AAf8AAf//AAH//wAB//8AAf//AAIaAQAD//78+/r6/f7//gEBAQEDBggIBQEAEP8AB/8ABP8ABP8AAv8AAeYCBAcIBwUDAQAH/wAB/v/+//39/f7+/P7//wABAQMBAQAB/wAE/wAC/wAC/wAB/wAB/wAB//8AAf//AAH/////3gCPHgEBAAEBAQEBAAEBAQABAQEAAQEABgEAAf///wAEAQECAwMBAAH////+/////wAB/wAB/wAB//8AAf///wAB//////8AASAABf39+vn5+wABAgEEAwMCAwQFBAIBABH/AAf/AAT/AAP/AAP/4QIDBggJBwQBAQACAQAG/wAB///+///9/P0AAf/9/f8AB/8AAv8AAf8AAf8AAf8AAf8AAf///wAB//////8AAeEAjxkBAQEBAQEBAQABAQEBAAEBAAEB//8AAwEAAv//AAEBAAIBAAEBAwIB/wAB////AAH/AAH/AAH//wAB//8AAf////8AAf///////yUAAgEAAv/++/r6/AABAwMEBAMBAQMCAQEAE/8ABv8ABf8AA/8AAv/dAQIFCAoIBgIBAQACAQADAQAF/wAB///+/gAB//z5+/0AAv8AA/8AAv8AAf8AAf8AAf//AAH/////AAH////////mAI8UAQEBAQEBAQEBAQEAAQEBAAEBAAH/AAMBAQADAQACAQAB/v4CAwAD/wAB/wAC//8AAf//AAH/////AAH///////////8qAAEBAAX+/fz8AAEDAwICAgEAAQEBABb/AAb/AAT/AAP/AAL/1wICAwcJCgcEAgEAAQEAAQEBAAIBAAj/AAH//fz4+fz+AAT/AAH/AAL//wAB/wAB/////wAB////////////6wCPDgEBAQEBAQEBAQEBAQEBAQABAQIBAAEBAQABAQABAQACAQAC/PsBAwEAAf8AAv8AAf//AAH//wAB////////////////////MAABAQAEAf////4AAQECAQEAAQEABgEAB/8AC/8ABv8ABP8AA////tQBAgIFCAkIBQMBAQECAgIAAQEAAgEAAQEABf/++/n5+f0AAf8AA/8AAf8AAf8AAf//AAH///8AAf////////////7/8QCPCQABAQEBAQEBAQEBAQEBAQEBAwQCAgABAQEAAQEAAQEAAgH/+/n/AgH/AAL/AAH//wAB////AAH/////////////////AAI0AAEBAAMBAAT/AAIBAQAHAQAL/wAK/wAF/wAE/wAD//780gECAQMFBgcFAgIBAgQEAwEBAAEBAgICAAEBAAH///38+fj6/f8AAv8AAv8AAf8AAf8AAf//AAH////////////////////1AI8FAAIBAAEBAQEBAQEBAQABAQEDBQYEAgEBAAEBAAEBAAEBAAP79/wAA/8AAf8AAf//AAH/////////AAH///////8AAf8AAQEBNgEAAwEABwEABwEAD/8ACf8ABf8ABP8AAf/+/fvUAQEBAgICBAMCAQECBAUEAgABAQIDBQMBAAEB//77+vn7/v8AAv8AA/8AAf8AAf8AAf///wAB///////////////+///4AI8DAAH/AAEBAAEBAAEBAQEBAAEBAQEDCAgFAwEAAQEAAQEAAQEAAQEAAf/79fr+AAL/AAH/AAH///8AAf///////wAB////AAH/AAMBAQI2AQADAQAFAQAIAQAR/wAI/wAF/wAE/////Pv72AIBAQEBAgEBAgEBAQIDAgEBAQIDBQMCAAP+/Pz9//8ABf8AAv8AAf//AAH//wAB///////////////+///++QCPA///AAMBAQABAQEBAQEAAQIDCQkGAgEBAAEBAAEBAAEBAAP69fj+AAL/AAH//wAB////////AAH//////wAB/wADAQECAjUBAAIBAAUBAAgBABP/AAj/AAX/AAL///79+/z+2gECAQIBAQEBAQEBAgEBAQEBAAEBAgIBAQEBAAL//gAH/wAC/wAB/wAB//8AAf////8AAf////7///////7//vgAjwT+AAH/AAIBAQEBAAEBAQIBAQMJCgUDAQABAQEAAQEAAgEAAf/79Pn+AAH/AAH/AAH/////AAH//////////////wADAQICAjQBAAIBAAUBAAcBABX/AAf/AAX/AAH///37+/wAAQTYAgECAQEBAgEBAQEBAQEBAQEBAQABAQEBAAEBAAIBAAj/AAL/AAH/AAH/AAH//////////////////v///v/2AI8F/v8AAwEBAQEBAQEBAQIDCQkGAgEBAQABAQABAQACAf/69fn+AAL/AAH///8AAf///////v////////8AAwECAgIzAQACAQAEAQAHAQAX/wAH/wAE/wAB/vz6+voAAQUI1QICAQIBAQECAQEBAQEBAQEBAQEAAQEBAAEBAAEBAAIBAAj/AAH/AAH/AAH/AAH////////////////+///+//71AI8G/v//AQABAQEBAQIBAQEBAgMJCQYCAQEAAQEAAQEAAQEAAv/79Pr//wAC//8AAf/////////+/////v///wADAQICAjMAAwEABAEABwEAF/8AB/8ABP///fr3+P0DCgnTAgICAQIBAQECAQEBAQEBAQEBAQEAAQEAAQEAAQEAAQEACf8AAv8AAf//AAH///////////////7///7//v70AI8H/v//AQABAQECAQECAQEBAgMICgUDAQABAQABAQABAQABAQAB//r1+QAC/wAB/wAB///////////+///+//////8AAgIBAwIxAAIBAAUBAAYBABn/AAb/AAT//vz59vn+BgoJ1AICAQIBAQIBAQIBAQEBAQEBAQEBAAEBAAEBAQACAQAJ/wAC/wAB//8AAf/////////////+///+//7//vIAjwj+//8BAAECAQECAQECAQECAwgKBQIBAQABAQEAAgEAA/r0+gAD/wAB/////////////v///v/+////AAICAgICMAACAQAEAQAHAQAZ/wAH/wAD///8+ff4/gUJCdYCAgIBAgEBAgEBAgEBAQEBAQEBAAEBAQABAQEAAgEACf8AAv8AAf//AAH////////////+/////v/+/v7xAI8J/v8AAgEBAQIBAgECAQIBBAcJBgIBAAEBAQABAQACAQAB//r1+gABAf8AAf/////////////+//7///7//v8AAQEBAgIDLgACAQAEAQAGAQAb/wAG/wAD///++vn3/AIICdkCAwECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQEAAgEACv8AAf8AAf//AAH///////////7////+//7//v7vAI8L/v4AAgECAQIBAgECAQIBBAcJBQIBAQEAAQEAAQEAAgH/+vT7AQAB/wAB//8AAf////7////+//7//v/+////AQECAwItAAIBAAQBAAYBABv/AAb/AAT///z6+Pn+BQnfAgICAQIBAgECAQEBAgEBAQEBAQABAQEAAQEBAAIBAAMB/wAF/wAB/wAB////AAH////////+/////v/+//7+/u4Ajwz+/gACAgECAQIBAgIBAgEEBwkFAgEBAAEBAAEBAAEBAAL/+vX7AQAC//8AAf///////v///v/+//7+//7/AAICAgICLAACAQAEAQAGAQAb/wAG/wAE/wAB/vv5+PsCB+QCAwECAgEBAgECAQEBAQIBAQEAAQEBAQABAQEAAgEAAwEAAf8ABP8AAf8AAf///wAB///////+/////v///v7//v7sAI8N/v//AQECAQICAQICAQIBBAcIBQMBAAEBAAEBAAEBAAEBAAH/+vT8AQAC/wAB/////////v///v/+/v/+/v///wEBAgIDKgACAQAEAQAGAQAb/wAG/wAE/wAB//37+fj+A+oDAgICAQIBAgEBAgEBAQEBAQEBAQEBAAEBAAEBAAEBAAMBAAH/AAP/AAL//wAB/////wAB//7//////v///v/+/v7+6wCPD/7+AAICAQICAQICAQIBAgMICAUCAQEAAQEBAAIBAAP69PwBAAL/AAH////////+///+/v/+//7+/v8AAgECAwIpAAIBAAQBAAYBABv/AAb/AAT/AAL+/fr4+v/vAgICAgIBAgECAQECAQEBAQEBAQEBAQABAQABAQABAQADAQAB/wAD/wAB/wAB/wAB//////////////7///7//v/+/v7pAI8Q/v4AAQEBAgECAgICAQIBAgMHCQUCAQABAQEAAQEAAgEAAf/69fwBAAL/AAH////////+//7//v/+/v7//v4AAgICAgIoAAIBAAQBAAYBABv/AAb/AAT/AAL//vz5+PzwAwICAgECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQABAQAJ/wAB/wAB//8AAf///////////v///v/+//7+/v7oAI8R/v//AQECAgICAgECAgECAwcIBQIBAQEAAQEAAQEAAgH/+vT9AQAC/wAB///////+///+//7+//7+/v7//wEBAgIDJgACAQAEAQAGAQAb/wAG/wAE/wAD/v37+fnvAwICAgIBAgECAQIBAQECAQEBAQEAAQEBAQABAQACAQAH/wAC/wAB////AAH///////7////+//7//v/+/v7mAI8S/v8AAgICAgECAgICAQICAwcIBQIBAQABAQABAQABAQAC//r1/QEAAv//AAH////+///+//7//v7//v7+/gACAQIDAiUAAgEABAEABgEAG/8ABv8ABP8AA//+/Pr47gIDAgECAgECAQIBAQIBAQEBAQEBAQEBAAEBAAEBAAEBAAf/AAH/AAH/AAH//////////////v///v/+//7+/v7lAI8U/v4AAQEBAgICAgICAQICAQQGCAQCAQEBAQABAQACAQAB//v3/AAD/////////////v/+/v/+/v7+/v//AAECAgICJAACAQAEAQAHAQAZ/wAH/wAE/wAD///9+/nrAgMCAgIBAgECAQIBAQIBAQEBAQEBAQABAQEAAQEAAgEABf8AAv8AAf//AAH///////////7///7//v/+/v7+/uQAjxX+//8BAgIBAgICAgICAQIDBQYEAgEBAQABAQEAAgEAAf/8+v3/AAH/AAH//////////v/+//7+/v/+/v7+/wEBAgIDIgACAQAFAQAGAQAZ/wAG/wAF/wAD/wAB/vz75wMCAgICAgECAQIBAQIBAQIBAQEBAQABAQEAAQEAAQEAAgEAA/8AAv8AAf8AAf//AAH///////7////+//7//v/+/v7+4gCPFv7//wECAgICAgICAQICAQMDBAICAQEAAQEBAAEBAAT+/f//AAH//wAB//////7///7//v7//v7+/v7+/wEBAgIDIQADAQAEAQAGAQAZ/wAG/wAF/wAD/wAB//794wMCAwECAgECAgECAQECAQEBAQEBAQEBAAEBAQACAQAH/wAC//8AAf////////////7///7//v/+/v7+/uEAjxf+/wABAQECAgICAgICAQICAQICAgEBAQABAQEAAQEAAgEAAf8AAf8AAf8AAf///////////v/+//7+/v7+/v7//wABAQIDAh8BAAIBAAQBAAcBABf/AAf/AAT/AAT/AAL//uEDAwICAQICAQIBAgECAQECAQEBAQEBAAEBAQABAQACAQAF/wAC/wAB//8AAf////////7///7///7+//7+/v7+4ACPGP7/AAEBAQICAgICAgICAQICAQECAQEBAQABAQEAAQEABv8AAf//AAH//////v///v/+/v7//v7+/v7/AAEBAgMCHgEAAgEABQEABwEAFf8AB/8ABf8ABP8AAv8AAeECAwICAgECAgECAQIBAQIBAQEBAQEBAQEAAQEAAQEAAwEAAf8AA/8AAf8AAf////////////7///7//v/+/v/9/v7fAI8a/v4AAQEBAgMCAgIBAgICAQIBAgEBAQEBAQEAAQEACP8AAf/////////+//7//v7//v7+/v7+/wABAQIDAh0BAAIBAAUBAAcBABT/AAj/AAX/AAP/AAP/AAHiAgMCAgICAQIBAgIBAQIBAQECAQEBAQABAQEAAQEAAQEAB/8AAf8AAf//AAH///////7///7///7//v7//v79/t4Ajxv+/gABAQICAgICAgIBAgICAQIBAQEBAQEBAQABAQABAQAE/wAB/wAB///////////+//7+//7+/v7+/v7/AAEBAgMCHAEAAwEABQEABwEAEv8ACP8ABf8ABP8AA/8AAeMCAwICAgIBAgIBAgECAQECAQEBAQEBAQEAAQEAAQEAAwEAAv8AAv8AAf8AAf///////////v///v/+//7+//7+/f7dAI8c/f8AAQEBAwICAgICAgECAgECAQECAQEBAAEBAQABAQAG/wAB//8AAf////7///7//v/+/v7+/v7+/v8AAQECAwIbAQADAQAFAQAJAQAP/wAJ/wAF/wAE/wAC/wAC5AIDAgICAgECAgECAQIBAgEBAQEBAQEBAQEAAQEAAgEABv8AAf8AAf/////////////+///+/v/+//7+/v793ACPHP7/AAEBAQIDAgICAgIBAgIBAgEBAgEBAQABAQEAAQEABv8AAf//AAH////+///+//7//v7+/v7+/v7/AAEBAgMCGgABAQADAQAFAQAJAQAN/wAJ/wAF/wAE/wAD/wAC5QIDAgICAgIBAgECAgEBAgEBAgEBAQEAAQEBAQABAQAHAQAC/////////////v////7//v/+/v/+/v79/tsAjx3+/wACAgICAwICAgIDAwIBAgACAQEBAQABAQEAAQEABv8AAf8AAf/////+///+//7+//7+/v7+/f7/AQECAwIZAAEBAAMBAAYBAAsBAAf/AAv/AAb/AAT/AAP/AAH/5gMDAgICAgIBAgIBAgECAQEBAgEBAQEBAAEBAQABAQACAQADAQYDAQAC/Pr7/v/////+///+//7//v7//v7+/f7aAI8e/v4AAQECAgICAgIDBw8NBQAB/vf1/AEBAQABAQEAAQEABv8AAf//AAH////+///+//7+/v/+/v79/v7/AAECAgIDGAABAQAEAQAGAQAd/wAG/wAE/wAD/wAC/+cDAwICAgIBAgICAQIBAgEBAgEBAQEBAQEAAQEBAAIBAAQGEA0EAf/79PH1/f////7///7//v/+/v/+/v79/tkAjx/+/gABAQICAgICAwwbHBEFAfvw5ur8AAEBAQEBAAIBAAT/AAL///8AAf7////+//7//v7+/v7+/v7+/wABAQMCAxcAAgEABAEABgEAG/8ABv8ABf8AA/8AAv/oAwIDAgICAQICAQICAQIBAQIBAQEBAQEBAQABAQABAQAEAQ4aEwcBAAH88+ro9f7///7///7//v7//v7//v3+/tgAjx/+//8BAgICAwMLHyYbDwYAAfnv4t3t/wEBAQABAQACAQAC/wAC/wAB//////////7//v7//v7+/v7+/f/+AQECAwIXAAIBAAQBAAcBABn/AAf/AAT/AAP/AAP/6QIDAgMCAQICAgECAQIBAgECAQEBAQEBAQEAAQEAAQEABAMUIBUJAv/99Oni7Pr///7///7//v7//v7+/v7+/tcAjyD+/gABAQICAgIGGSskGQ0FAAH47uHY5PsBAQABAQABAQAG/wAB/wAB//////7///7//v7+/v/+/f7+/v8AAQICAgMVAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB6QMDAgICAgICAQICAQIBAgEBAgEBAQEBAQEAAQEAAQEABAQXIRcJAgAB/fXq4eb4/v/+//7//v/+/v/+/v7+/v3XAI8h/f//AQICAgMKJCwiFgwF/vjt4Nbg+gEBAQABAQABAQAE/wAB/wAB//////////7//v7//v7+/v7+/f7/AQECAwMUAQACAQAFAQAIAQAT/wAI/wAF/wAD/wAD/wAB6gMCAwICAgIBAgIBAgIBAgEBAgEBAQEBAQABAQEAAQEABAQXIRcJAwAB/fbr4eX2/v7///7//v7//v7//v7+/f7WAI8h/v4AAQEBAwICECkqHxUKBP/37ODW4PoBAAEBAQABAQAG/wAB//8AAf////7///7+//7+/v7+/v7+/v8AAQICAwIUAAEBAAIBAAUBAAkBAA//AAn/AAX/AAT/AAL/AALqAwMCAwIBAgICAQICAQIBAgEBAgEBAQEBAAEBAQACAQADBBQfFgoDAAH99+zk5fb9///+//7//v/+/v7+/v7+/tUAjyH+//8BAgICAhMqKB0TCgP+9uzh2OP5AQEAAQEBAAMB/wAD//8AAf///////wMC/wAB/Pn7/v79/v7+/wABAgIDAxMAAQEAAwEABQEACwEACf8AC/8ABf8ABP8AA/8AAusDAgMCAgICAgECAgECAQIBAgEBAQECAAEBAQEAAQEAAQEAAwMPGhYKAwAB/vjv5uj2/v/+//7//v/+/v/+/v7+/f7VAI8i/f//AQICAgMUJyYbEAkC/fbr4Nzq+wEBAQABAQACAQAC/wAC/wAB////////CBILBAAB+/Ds8/z+/f7+/wEBAwIDEwACAQADAQAGAQAd/wAG/wAE/wAD/wAC/+wDAwICAgICAgICAQIBAgECAQIBAQEBAQEBAAEBAAEBAAMBAQcTEwoDAf768uzu+P7+///+/v/+//7+/v7+/v7+1ACPIv7+/wECAgIDEyMiFw4GAfz06eLj9AABAQEBAAEBAAEBAAT/AAH/AAH//////wMYHhEGAvvx5+Xr+P39/v8BAQMDAhMAAgEABAEABgEAG/8ABv8ABP8ABP8AAv/tAwIDAgICAgECAgIBAgECAQIBAQIBAQEAAQEBAQACAQAEAgcMBwMB/v339Pb8/v/+//7//v/+/v/+/v79/v7UAI8i/v7/AQICAgQQGxsRCwX/+fPq5/P+AQEBAQABAQACAQAC/wAC/wAB//////8KJSMTCAL89Onk4+nz/f3/AQICAwMRAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB7QMDAgICAgICAgECAgECAQIBAgEBAQEBAQEAAQEAAQEAAgEAAf8AAQEDAgH////9/P3+//7//v/+//7+//7+/v7+/f7UAI8i/v7/AQICAgMLEREMBgL++PXz9/4BAQEBAAEBAQAI//8AAf///wABECwkFQkD/fTs5eHi6/f8/wECAgMDEQEAAwEABAEACAEAE/8ACP8ABf8AA/8AA/8AAe0DAwICAgICAgICAQICAQIBAQIBAQEBAQEBAQABAQABAQAF/wAC/wAB//////7////+//7//v7//v7+/v7+/v7TAI8i/v7/AQEDAgMGBgYFAwAB//79/wACAgEBAAEBAQABAQAG/wAB//8AAf//AAETMCUVCgP99u7m4N/l8/z/AQICAwMRAAEBAAMBAAUBAAkBAA3/AAn/AAX/AAT/AAP/AALtAwMCAwICAQICAgECAgECAQIBAQIBAQEBAAEBAQABAQAH/wAB//8AAf/////+///+//7//v/+/v7+//3+/v7TAI8i/v7/AQECAgIDAgIBAgICAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////wABFTAmFQoE/vbv5+De4vH8/wECAgMDEQACAQADAQAGAQAc/wAH/wAE/wAD/wAC/+4DAwIDAgIBAgICAgECAQIBAgEBAgEBAQEAAQEBAAEBAAf/AAH//wAB//////7///7//v/+//7+/v7//f7+/tMAjyL+/v8AAQIBAwICAgICAgECAgECAQEBAQEBAQEAAgEABP8AAv//////ARMuJRULBP/38Oji3eLw+wABAQICAwMRAAMBAAQBAAYBABf/AAj/AAX/AAP/AAP/7gMDAgICAgICAgIBAgIBAgECAQECAQEBAQABAQEAAQEAB/8AAf//AAH//////v///v/+//7+//7+/v7+/v7+0wCPIv3+/wEBAQIDAgICAgIBAgIBAgEBAQEBAQEAAQEAAQEABP8AAv//////AAEPKiQWCwT/+fHp49/j8fwAAQECAgMDEAEAAwEABQEACAEAEf8AAv//AAIBAAf/AAT/AAP/AAHuAwMCAgICAgICAQICAQIBAgECAQEBAQEBAQEBAAIBAAX/AAH/AAH///////////7//v/+//7+//7+/v7+/v7TAI8h/v7/AAEBAQICAgICAgICAgECAQIBAQEBAQEAAQEAAgEAAv8AAv8AAf//////CSQhFQwF//nz6+Tg5fX/AAECAgIDAxAAAQEABAEABgEAGP////8AAgEAAQEACP8AA/8AA+4DAgICAgICAgICAgECAQICAQECAQEBAQEBAQABAQACAQAD/wAC//8AAf////////7//v/+//7+//7+/v7+/v7/0wCPOwEBAAcBAAz/AAP/AAL/AAHuAQQEBAQDAwMDAgICAQEAAv///v7+/v38/fz8/Pz8+xoAAQEAAgEAAwEACf8AAf8ABf8AAf8AAf/HAO85AAEBAAEBAAIBAAIBAA3/AAL/AAH/AAH/8P4CBAQEBAQDAwMCAgEBAAL///7+/v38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AwMBAAP/9/cNAQAH/wAD/wAB/wAC/wAB//QAAf/+/v//AAL/AAH//wAB/wABDAgBAAH/AAL/AAH/AAH//////9AA7ywBAgEBAAEBAQABAQABAQABAQIEAgAD/fP+BgAB//////8BBQkBAgMC///+/fn3EAIACf8AAv8AAv8AAf//8wcG//z9/P3+//8AAf//AAIJBwEAAf8AAv//AAH////////TAO8oAQECAQEBAQABAQEAAgEAAQMDAwAC//n6AQAB/////v8BBA4BAQL+/fz4+fkDFgYABf8ABP8AAv8AAf8AAf//7gkNBgAB//38+vz7/f7//wABBwYAA/8AAf///////////tgA7yECAgEBAgEBAQABAQH//wABAQMFAv/++/3//////v/+/wEZAQAB/fnz+/0BAgoQBQAH/wAD/wAC/wAB/wAB/+UFDg4EAQAC//79/Pr7+/4CAwAD//8AAf///v///v/+3gDvGAICAgICAQIAAf8AAQH//wEAAQEFAf/+//////7+//7+/v8kAQH/+/T7BgcEBAMBAAj/AAP/AAH/AAH/AAH+3QMLEgoDAAEBAAEBAAL+/v399Pv/AAH//wAB/v///v/+/v7+5wDvDgECAgICAgICAwIBAQEBAAH5AAEC///////+/v7+/v7+/zAAAQEAAv7+AwIBAAMBAAL/AAX/AAP/AAH/AAH/+9UCBhAOBQIFAgEBAQEAAf338vkAAf///////v/+/v7+/f/xAO8FAAEBAQICAQIEDAcBAQEBAAH29wAB///+//7+/v/+/v8AAQM1AQABAQACAQAEAQAG/wAE/wAC/wAB///899YCAwQGAwQHBgIGBwH/9/X7AAH/AAH////+//7+/v79/v74AO8E/v8BAQICAgUSCAECAQABAfTx/////v/+/v7+/gACAwQ0AQABAQABAQADAQAK/wAD/wAC//77+P/XBAIDAgMCAgICAgMCAf7/AAP///////7+/v79/v39+ADvBv3/AQICAwIFEggCAQEBAAH08////v7+/v7+/f7/AQMFMQEBAAIBAAMBAAr/AAP/AAL++PIBD9EDBAIDAgMCAgIBAgEBAAEBAAL/AAH///7//v7+/f79/f31AO8I/f8BAwMCAwUSBwIBAQEAAfT0AAH+//7+/v39/v3+AQQELwEBAAIBAAIBAAz/AAL/AAL88/IIEtAEBAMCAwIDAgIBAgEBAQAE/////v/+/v79/f78/fIA7wv8/wIDAwMDBhAIAQEBAQAB9PUAAf///v3+/f39/f4BBAQsAQEAAQEAAwEADP8AA/8AAf748QABENcEBAMDAwIDAgIBAgEBAQAE/////v/+/v3+/f38/e8A7w78/wIEAwMEBRAHAgEBAQAB9PYAAf/+/v79/f39/P4BBAQpAQEAAQEAAwEADP8AA/8AAf/99fUJ4gQEAwMDAwIDAgECAQEBAAEB/wAB/////v/+/f79/f39/OwA7xH8/wMDBAMDBg8HAgEBAQAB9PcAAf/+/v79/f38/f0AAQQFJgEBAAEBAAMBAAz/AAP/AAH///vz++wFBAQDAwIDAgICAgEBAQABAf8AAf////7+/v79/v38/fzpAO8T/AABAwMEBAMFEAYCAQEBAAH0+AAB//7+/v39/P38/QABBAUjAQEAAQEAAwEADP8AA/8AAf8AAf738+8FBAQDAwMCAwICAQIBAQAE/////v7+/f79/f38/OYA7xb8/wQEAwQEBQwGAgEBAQAB+Pn///7+/f39/fz8/AEEBCEBAQACAQACAQAM/wAC/wAC/wAB//z16QYEBAMDAwMCAgICAQIAAQEAAv8AAf7//v7+/v39/fz8/eMA7xj8AAEDBAQEBAMFAwIBAQEAAf///v/+/v39/f38/PwAAQQFHgEBAAIBAAMBAAr/AAP/AAL/AAH///ziBQUDBAMDAwIDAgECAQEAAQH/AAH///7//v3+/f39/Pz84QDvG/z/BAQEBAMEAwICAgEBAAP//v7+/f39/Pz8/AABBAUcAQABAQABAQADAQAK/wAD/wAB/wAC////4QYEBAMEAwIDAwIBAgEBAQAC/////v/9/v3+/fz9+/zfAO8d/P8EBAQEBAMDAwIBAgEAAv////7+/f38/fz7/AABBAUaAQABAQACAQAEAQAH/wAD/wAC/wAB/wAB///jBgQEBAMDAwMCAgICAQEBAAL////+/v7+/f39/fz8/NwA7x78AAEEBAQECAMBAQICAQEAAv////7+/f38/fv8/AABBAUYAAEBAAEBAAIBAAUBAAL/AAX/AAL/AAL/AAH//+UGBAQEAwMDAwMCAgIBAQEAAQEIA/z1/P79/f39/fz8+9sA7yD8AAEDBQUpLgfpz/wBAgEAAv////79/vz9/Pz8/AABBAUVAQEAAQEAAwEADP8AA/8AAf8AAf8AAf/mBgUEBAMDBAIDAgICAQEBAAEKLg394Nr7/f39/f38+/zZAO8h/AABAwUeUCcF5LjhAgEBAAP//v7+/f38/Pz8/AABBAUUAQEAAgEAAwEACv8AA/8AAv8AAf8AAf/oBgUEAwQDAwMDAgICAgEAAhQ5Ef7jxfP9/f39/Pz8/NcA7yL8/wQENUshA+G23QIBAQAD/v/+/f/+/Pr8+/wBBAUTAQABAQACAQAEAQAG/wAE/wAC/wAB/wAB///qBgUEBAMEAwMDAgICAQEBAAEQNRP+58nx/f39/P38+/zWAO8j/P8DBTZBG//evesCAQEBAAH///7+/yMV+9nj+vwAAQUFEgABAQABAQACAQAO/wAC/wAC/wAB///rBgUEBAMEAwMDAgICAgEAAQEEIBEAAe7d9v39/fz9/Pv81QDvI/z/AwYkKxD43uEAAQIBAQH/AAH//v4KSx7+3cXY+QEFBRABAAEBAAEBAAMBAAr/AAP/AAL/AAH/AAH/6wYFBQMEBAMDAwICAgIBAAEB/wIC//z7/f39/P38/Pz81ADvJPv/AwQKCQT+/wEDAQIBAAL////+EVYhAAHixcTxAQUFEAABAQABAQACAQAFAQAD/wAE/wAD/wAB/wAB///tBgUEBAMEAwMDAwICAQEBAAL////+/v39/f38/fz7/NQA7yP7/wIFBAQEAwMDAgIBAQAD//7+D1IiAufIwfACBQYOAQABAQABAQADAQAJ/wAB/wAF/wAB/wAB/+0GBAUDBAQDAwMDAgIBAQEAAv////79/v39/fz8/Pz81ADvI/v+AQQEBAQDBAICAgIAAQEAAf///v4MOR0E79vP6gEFBQ8AAQEAAgEAAgEACv/8/gIBAQAE/wAB/+4FBAQEBAQDAwMDAgIBAQEAAv////7+/f39/fz8/Pz91ADvPAIB//8BAAb/AAH///AECAcGBQMC//78+/n4+PgYAQEAAQEABf//AAL//gICAf//AQEABf/////zAwYHBgYFAwAB/fr6+fn6AAEMAQEBAAEBAAP//gAD//8CAQADAQABAQAD//8AAf7/+gIGBwgICAUB/Pj3+PoAAQnzAQEBAQAD/////wAD/wABAQABAQABAQEABf//AAH/CgMFBwgJCAUB/Pr4+fsAAQTiAQEBAQAD//////8AAf//AAEBAAEBAQEAAgEABxkDBAUGBQQDAf79/Pz8/f7dAQEBAAEBAAL/AAH//wAB////AAIBAAEBAAEBAAIBAAEBAQEBAhsCAgMCAwECAAH///7+/v794gABAQABAQAG/wAB//8AAfwBAAMBAAEBAQEBAQECAgEUAgEBAQEAAQEAAf8AAf////7/6wABAQAJ/wAC//ACAQEBAAEBAAT//wAB/v34+QYJCAYEA//9+/n39/cCFQIBAQEAAQEAAvz3BQQAAf/+AQIBAQABAQABAQAC/wAB/////Pr8AwgHBgUD//37+ff5/xP5AgIBAQABAQAB//z6AgMBAAH+AQIBAQABAQEAA/8AAf/+/v7//gMGBwcGAwH8+vn6/AgV4AICAQEAAQH///39AAEBAQAB/wABAQIAAQEBAQAE//8AAf7/DAABBAQHBwcEAf36+vsAAQQI2gECAQEBAAH///7///8AAv8BAAEBAQEBAAIBAAYBFwIDBAUFBAMAAf/9/Pz+/gAB3gEBAAEBAQAC/wAB////////AQABAQABAQACAQABAQABAQECAQIZAQIDAgICAQAC/v/+/f7+5QABAQEAAQEABf////8AAfwAAwEAAQEAAQEBAgECAQIBEwEBAQEBAQAD/////v//7gADAQAG/wAC/wAB6gICAQEBAQAE///+/PoJ9fcGCggGA//8+vf29gEU/gMFAgIAAQEAAf/u9AITBf/9AAEDAQIBAQABAQAC/////vz9Bvj6BAgHBgIAAfz79/b8CyjaAwMCAgEAAv709wMLBP/+AAEDAQIBAQEAA/////3+/gf7/QMHBwUCAAH9+/r8AhIcywECAgIBAAL9+vwBAwIAAf8BAQIBAQEAAQEAAv8AAf////8Q/gABAwUFBQQAAf77/P4ECQnTAQEBAQEB///9/v8AA/4DAQEBAAEBAQACAQAEAQEXAAECAgQEBAIB//39/v8AAt8BAQEBAAEBAAH/AAH///7///8BAQACAQABAQACAQEBAQIBAhcBAQICAgIBAAL+//7+/v7oAQEAAQEBAQAD/////////AAEAQABAQEBAgECAgECEAEBAQEBAQAC/wAB//7///7xAAEBAAEBAAIBAAH/AAL//wAB/+IDAwIBAQEBAAL///75+QEW9/PzCAkHAwAB+/n29QIUE+r/AQMIBQABAfrpA/8QBP79AAEDAgICAQEAAQH/AAH+/vv8/xP49fgGCAYDAAH8/PfzBBgvxAABAQMFBAEAAfrw/gILBP79AQIDAQICAQAD///+/f7/Efr6/QQIBQMAAfz7+f0LGRu+AAECAQMCAf/8+P0CBAL//wECAQIBAQEBAAL/////AAIW/P4AAQMEBAP//vz9AggLCc0BAQECAQH//v3//wAB////BQABAQEBAQABAQAEAQEBARj/AAEBAwMDAgAB//7+/wABAQHgAQEBAgEBAAL///7//v7/AgACAQABAQACAQEAAQIBAgICFAEBAQIBAgEAAf////7+//7sAQEBAQIBAAP//v///v/7AAQBAQABAQIBAgIBAgINAQEBAQEAAQEAAf///////v/0AAEBAAEBAQABAQAB/wAB////AAH/1QQDAwMCAQEAAf///v78AQIZ+PXvBwsHBAAB+/f09AgQDe4AAf//AgYBAAH68gT/BwAB/fwBBAMDAgIBAQAC//7+/QABAhj59vQECQgE//v79PQHFivGAAL/AgQBAAH79QIAAQUAAf38BAICAwICAQEAAf////7/AAEBGvn4+gIIBwQAAfz49/0OGRi+AQABAQECAwAB/Pr9AAEBAf/+BAEBAgECAQEAAf8AAf8AAf8BAR76+/4BBAQDAAH9+/0ECAsJzQEBAQIBAQH+/v7+/v7//ggAAQEBAQEAAQEAAwEAAQECAhr+//8BAgMBAAH//v8AAQECAeECAQIDAgIBAAH//f79/v7+AgACAQABAQABAQABAQEBAgICAxEAAQEAAQECAQAD///+//7/8AEBAgICAQEB//7//v7+//kAAwEAAQEBAQECAgECAgIKAQEBAQABAQAC/wAB//7////3AAEBAQEBAAEBAAL////////D/wUFAwQCAQAB//79/QoIAhr69vEIDQkF//r18/IIDAfzAAL/+/kCAAH//wX++Pj8/QcBAwQDAwIBAAL+/f8HBgMa+vb1BQwJBQAB+fbz9QUQEeMBAAH/+/wAAQH+AQX8+fr7/goBAgIDAgIBAAL+/wABAwQCIff4+QIJCQUAAfn29vwKEBDRAgAB//4AAQID/v4AAfz7/Pz+DAABAQICAQIBAAL/AAIBAgIl+fn8AAEFBgT//Pn8AQcJB9QCAQICAwIBAf/8/Pv8/P4LAAEBAQEBAQAEAQEBAgMc/f7+AAEBAgIAAf7+/gEBAQHmAgIDBAQDAgH+/Pz8/P3+AQEAAQEAAQEBAAIBAQECAgMCDwADAQABAQAD/////v//9AICAgMCAwEAAf/+/v3+/f/3AAEBAAEBAAEBAQEBAgIBAgICBwEBAAEBAQAE///+////+wABAQIBAQEAAQH//////v//vvoDBgUDAwIAAf/9/fwUCwEZ/PfyCQ8LBv/49PHxBwoG9QAC//jxAgEBFQ3v5fb7/Q78AgUEBAICAAH//v3/DgoCHPn39gcNDAz+8/Py9AQJBvMCAAH++vQAAQECDwnz7Pb7/RH+AQMEAwICAAH+//4CBwUDKfT2+QMKDgz+9PH0+QQICeYCAAH//f4DBQABA//49fb7/hMAAQECAgICAQAC/gACAwMDLPf3+wABBgkG//n2+f8DBgXfAgMCBAUHBQH9+ff4+vv9DQABAQECAQIAAv//AAEBAgMDHf39/f8BAwL//vz+AAEBAQHqAgQEBgYGBAH9+/n6+/v+/wEBAAEBAQEBAAIBAQICAwIMAAP/AQAD////////AAH4AgMDAwQDAQH+/v38/f3+9gABAQABAQEAAQEBAgECAgIBAgQBAQABAQAE/wAB///+////AQEBAgEBAQAC//7//v7/w/oEBgYEAwIAAf/9/PsSCgEW/PjzCRANLv3S8vDwBwoF9wEAAvnzAwEAAf/9+/r5+voQ/AIGBQYFAv/8/fz/DAkCIvP49wYOEyL+3ezx8wQIBfUCAAL69wEGAv77+fj5+vwR/gEEBQUDAgAB/f79AQYFAjPw8/gEDBQT/+zs8fgCBQbsAgEAAgUMDQL59PL09fn9FgABAQMDBAMB//79/QECBAMy9fb5AAEHDAgAAfb09v0BBAPnAwMEBwsOCgL59PL09/r8CwECAgMDAgH//v7+AQEDAx78/P3+AQMCAAH9/P3/AAEBAe8DBQYICQgFAfz59/j5+/z+AQEBAgEBAQADAQECAwIK/wAB/wAB/wAD//////8AAf/9AgMEBAUDAwAB//z8/Pz9/fQBAQABAQEBAQEBAgIBAgECAQEAAQEABf//AAH/////AgEBAgIBAgEAAf///v7+//7H+wQHBgUDAgAB//38+gUKARv8+PIKEAwvAAHO8/DwBgoG8gH+AAH//QQJ+v37+/r5+PkR/AMGBgYFAv/9/fz8BAYCK/D49wUNFCIAAdvs8fMDCQjuAQAC/wEVJwLs3u/5+fn7Ev8CBQYFBQP//vv8/QABAwI87fL3Ag0UFP/r6/L4BAUE6gECAgkOHRsD7+Po8PX4+xQAAQMEBwcFAf76+vv+AQMDNfX19/8HDAgAAfb09/0DAgPnAwUGDRIUDgP27uzw9Pr8CQECBAUEBAAB//z8/f8BAwMc/Pz8/QEDAv/9/P7/AAEBAAH0AwYICQsKBwH7+PX2+Pr8+wECAQIDAQEAAf//AQECAgIH//8AAf//AAL/////AAH//wABAQMDBAUFBAMAAf/8/Pv8/P3yAQEBAQEBAQEBAgECAQEC/wACAQAD/wAB//8AAf////8FAgECAgICAQAB///+/v7+/sv7BQgGBQQCAAH+/fv6+fkELPv38gkODAb/+PTx8QcLBeL+BwcGBClaBNqe+vr59/kR/AQHBgYFAgAB/fz7+/r9Azbv9/YEDA0M//Py8vYICAfh/wQGBQ05OwThwNr2+fj7Ev8EBwoLCAL79/j6+/z/Aj/t8fYCCg4LAAHz8vT9CwkE2QABBAgNGishA+va3Ov1+fsQAQQICwsHAvv29vj7/wEDM/T19/4FCAcAAfj3+wEGBAHiAwYJERcXEQL16+nt8/j9BQMDBQYGBQH9+/r7/gABAgQY/Pv8/QABAgL//v3+AAEBAQAB9gQGCQsMCwcB/Pb19ff6+/kCAQMCAgIBAAH//wACAgICAwAB/////wAB/wAB/////wAB//8GAwMFBQUEAwAB//z7+/z8/fEBAQEBAQIBAQEBAQIBAQH9AAb/AAH/AAH/////AAEIAgECAgICAQAB///+/v7+/s77BggHCQgC/vn8+/r4+AABJ/r28QcNCQX/+vbz8gkcD80CCAcHBDBaBNuX+fn59/gR/QQIDBoQAffp9vr6+PoBMe/29QMLCQUAAfr28/kYIQ+0AQYHBxE9OwThv9X1+Pf7EwABBQoTGA8C9eru9fn7/QE57fL2AAEICQX/+vf6BRgTBbwBBQsPHiwhA+zZ2ej2+fwOAwULDg8KAvny8PX5/gABAiz19ff+AwUEAAH7+/8HCQYC2gIHDBIXGBAD9evp7PP5/gEDBAYHBwUB/fr5+f0AAQEEE/z7/P0AAQEB///+AAEBAQEAAfgEBwkLDAsHAfv39fb3+vz2AgICAwICAQAB//4AAgIBAgAC//////8AAf///wAB//8AAf8JAwQEBQUEAwAB/v38+/z8/PEBAQEBAgEBAQEBAQECAQH6AAX/AAH/AAH///8AAf//DAECAgIBAgEAAf///v7+/v7S+wYICVEYAAHzsfj7+fj4/x359PAGCwgDAAH79/X1E1wucQEJCAYFK1gE2535+fj3+BL8BgkeNRYB8svm+fn4+v8j8/T1AwoHBP/+9/T7LTsZhQEHBwcRNzgF4sLZ9fn5+RMBBQ4cHxEC9OLj8/j6/f8r7/T4AAEGBwP//Pn9DB8cB6sBBgoOHCgfA+3c2+v2/QEGAwcNEBAKAvnw7/L3/f8CI/X3+f4CBAEAAf39AgkMCALWAwcMERUWDgP27evu9fwAAfwDBAYIBgUB/fr4+vz/AQMN/Pz9/v8BAAH///8BAQIBAAH7BAYJCgsKBgH8+Pb3+Pv89QEDAgMCAgAC////AQEBAv3/////AAH//wAB////AAH/AAH/DAMDBAUEBAIB/v38/Pz9/PABAgEBAQIBAQEBAQEBAQH4AAP/AAL/AAH//wAB//8AAf8OAQICAQIBAQAC/v/+/v7+1PsGCAtQFwAB8rP4+vn4+AABEvf0+woKBgMAAfz49vX9Skh8AggIBwUNMQLp1fr59/f4Ev0FCx8zFAHyzub4+Pj6/xX19v0ICAYD//359vkbOSWNAQcIBwseJwPq2er2+fz9DAEGDx0cEAH05OXx+Pr9/xr0+P0DBgUD//z6/QcaHQ6uAQUJDhQdGAPx5OXw+P4J/gMHDBAPCQH58u/y+Pz/ARj3+fwBAwIB/v7+AQcMCQTYAwcKDxIRDAL48e/x+P4C+AMFBQcGBAH9+vn6/P8BAwf9/f3/AAP///8AAQICAQAB/gQFCAkKCAUB/Pr4+Pr7/fQCAgICAgIB//8AAf8AAQECAvkAAf////8AAf//AAH//wAB/wAB/w4DAwQEAwQCAAH//f39/P398AEBAQECAQEBAQEBAQEBAfYAAv8AAv8AAf8AAf//AAH//wABEAECAQIBAQEAAf////7//v7W+gYICSwOAAH22/v6+fj3AQn3/wkJCAUCAAH8+vj29vthqQEJCAcGAwIAAf37+vn39vgU/AQKFiIOAfXg8fn5+PkAAQr4/wcJCAQBAAH8+/j3AR8vrQEHBwgHCgwC9/L29/n7AQoAAQYOFhYMAAH36+z09/r8AQ35/wMFBgUB/vz7/P4OFxO/AQUJCg0RDgL28PDz+wIL+gMGCw0MBwAB+vXy9Pn8/wEO+vwAAQMEAv/+/f0AAQMJCQXgAwYIDA0NCQH69fT1+gEE9gMDBQYFAwH9+/v6/f8BAgP9/v4AAQEAAf///v8AAQECAQABAQQFBggHBwQB/fv6+fz8/vQBAgICAgEBAAH//wACAQIB+P//AAH//wAB//8AAf///wAB/wABEAMDAwMDAwEB//79/f39/vABAQEBAgEBAQEBAQEBAQAB9AAE/wAB/wAB/wAB//8AAf8AARECAQECAQEAA////v/+/9b6BQgIBwQDAAH9/Pr59/gBA/8JCAcGBAIAAf37+vj39gP/AQkIBwYDAgAB/fv6+ff2+RT8AwkLDgcC+/f5+fn5+gABAwABBggIBgQB//37+vj6AAEb3gABBwcHBgYDAAH9+vj4+fsECf8ECw4OCAAB+vT09vn6/AEH/wQGCAYD/v38/fv7AgoS1gEFCAgJCAcB+vf39/sEDfoCBQgKCQUAAfz39vb6/f8BB/0BAwUFAf39/Pz+AQQHBukDBAcJCggGAfz59/n8AgX3AgMEBAQDAAH+/Pz7/QACA/7+/wABAQEAAf///v7/AAEBAQEEAwQFBgYFBAAB/v37+/z+/vUBAgICAQEBAAH/AAMBAQL1AAH//wAB/wAB//8AAf///wAB/wABEgICAwMCAgIAAf///v3+/v3xAQEBAQEBAQEBAQEBAQEB8/8AA/8AAf8AAf8AAf//AAH/AAETAQEBAgEAAQEAAf8AAf/+///+1voCCAcGBQIAAf78+vn4+gIECAcHBQUDAf/+/fv5+fn2AQABBwgHBQQC//77+vn39/wT/AIGCAcFAv/8/Pr5+fwBBAYHCAkJA/r9/f37+vn7/fsAAQQHBwUFAgAB/fv6+Pn9Bwn+AwcICAUB/Pr5+fr6/QEGAwgJCggB+vn7/Pz8/QEF7QEEBgcHBQMAAf36+vr8Aw78AQQGBwUEAAH9+vn5+/3/AgMBBAUGBAH8+/v8/f8BAwT0AgQFBgcGBAAB/vv6+/4CBvkBAwMDAwIAAf/9/P3+/wEC/P8AAQEBAQAB//7+/v//AAEBAAEIAgQEBAUDAwAB//39/f3+//YBAgECAQEABQEAAQIB9P8AAf8AAf8AAf8AAf////8AAf8AARQBAgICAwEBAAL//v7+/v7yAQEBAQEBAQEBAQEBAAEBAfL/AAP/AAH/AAH/AAH//wAC/xQBAQEBAQEAA////////t0CAAEBAAL99/cJCgL/AAH89woCAQH/AAEB/vf4/f7/AQQHBvn3AgkIAwEBAAMDAf79/QEBAQAB//38/QMFAgAB/vz6CQIBAf8AAv75+/3+/gEEBQT7/AEFBQMCAQH/AQIB/v38AgEBAAL+//8BAQH//v39BwIBAAH/AAL+/P3+//8AAQICAv/+AQICAgICAAIBAQAB///7AQEBAQAB/wAE/////v8DAQEABP///////wADAQEAAgEBAQEBAAEBAAL/AAH/Af8AAgEAA/8AAf8AAf///wABAQEAAgEAA/8AAv//AAH/AAEBAAEBAQABAQABAQAF/wAB/wv+//7///8AAf8AAf8AAf8AAf8AAQMABf8AA/8AAv8ABAEAAQEAAgEACBD//v7+//7//////wAEBP8AAf8AAf8AAf8AEQEAAQEAAQEAAQH6AQEBAQAB8QYL9wEF///99Q8FAwH7AAT+/fX3Ag4D/Pf6//8DAgkKAv8AAQH+//7/AgEBAAL5AgX8AAEDAAH+/fkNAwMAAf3/AQAB/v79+fsBCAL9+/r+AQMDBQgCAAIB//7+/QICAQAC/wAD/wH//v3+CgIBAAH//wAC/v7+/f4BAgH+/v7+AQICAwQCAAIB///+/AIBAQEABf/////+/wYBAQEAA////////wAC//4BAAIBAAEBAgEBAAP///8DAAH/AAf///8AAf//BAABAQABAQAE/wAB//8AAf///wEBAAEBAAEBAAEBAAP/AAH/AAEN/v7//v///wAB//8AAf8AAwT/AAf/AAL/AAH/AAQBAAIBAAMBAAUS/v7+/v7+//////8ABAT/AAH/AAH/AAH/ABEBAAEBAAEBAQAB9QICAQEBAAEHAfzvC////f0LBQQB/vcFAAT++gED//f6/f////4AARMEAAH//////v8CAQIBAAIFAvz3BAAB/v3/CgQEAAH++gQAAv///vwAAQP/+P39/v7/AAEDDQQAAf/////+/QMBAgEAAgIB//wAAf/+/gABCwIBAAH//gEB/////v4AAQH/+QH//v//AQMFAwEAAf////3+AgEBAQEAAQEAAf/////+/wABCAEBAQAE/wAB//4AAf////sBAQACAQABAQIBAAP//v8G/wAB/wAF////AAH//wABBgABAQABAQAF////AAH///0AAQEBAQABAQACAf8AAv8AAf8R/v3+//7/////AAH/AAH/AAIFAAf/AAL/AAH/AAH//wABAQACAQABAQAFAQABARL//f7+/v7+////AAH/AAMEAAH//wAB/wAC/wAPAQABAQABAQEAAQHuAwIBAgEBBQMAAfIC///+BgcDBf/79A4ABP/////+8gv/+fv+//8OA/////7+/f8DAgIBAQIEA/73AAH//v8DCgMC//z7CAEAAv///wAB//7zBwL9/P39AAEKAwAB//7//v3/AgICAQECAgL+/P7//gABAQwBAf/+AAEDAQAC///////+9QQDAAH+/v4AAQQDAAL+//3+AQEBAgEBAQABAf/+/v///wELAQABAQACAQH/AAH////////2AwECAAL/AAEBAQAC//7//gz+//8AAf8AA/////8AAf8AAQgBAQABAQABAQAC//8AAf/////6AQEBAAEBAAEBAAP/AAL/AAEU/f79/v7//////wAB/wADBQAJ/wAB/wAB/wAB/gACAQACAQACAQACAQABAQABFP7+/v79/v7//v8AAf8AAwQAAf8AAf8AAf8AAf8ADgEAAQEAAQEBAAEBAeEEAwMCAQACBgP6+/79/QYTAfnv/gwRAAP/AAH////95g8VAv/79vgBAf/+/v78/f8EAwICAgABAgMC+/z9/v8FEgAB/ff+BgsBAAL//wAB//796gwPAwAB/Pn6/wAC/v79/f0DAwIBAgECAQL//P3+/wABAxIAAf/+/gIEAgAC/wAB///+/u0IBwQB/v38/gAC//79/v0HAAEBAQIBAQEAAf7+/v//AQEOAQEAAgEBAQAC/////v//8gMDAgIAAf///wAB/////v//Ef7+/gAB/wAC//////8AAwoBAQABAQABAQAD///////++QABAQIBAAIBAAL/AAH/AAMY/f39/f7+//////8ABAYACf//AAH/AAH//gADAQABAQACAQACAQEAAQEV/v7+/f79/v7///8ABAT//wAB/wAB/wAD/wAEAQAD/wABAQACAQABAQEBAQABAc4BBAUEBgMB+QAB/v38/PwCLAIAAf0EAQEAAf8AAv//AAH++dgFGgoHAwL56v3+/f38+/4DAQMEBAYDAAH7//79/P3+BiMBAAH+AgIBAAT////9/NwJEQkGAgAB+vH8/v79/Pz+BwEDAwMEAgAB/v39/f4AAQEEGgH//wEBAgEAAv8AAf/+/f7mBgkGBAH//Pn9/v7+/f3/Df4AAQEDAgL///79/v8AAQECEwEBAAIBAQEAAv////7//u0DBAMDAQAB/v7+///+/v8AARj9/f7///8AAf7/////AAEBAAEMAAEBAQEAAQEAA//////+//YBAQIBAQAE/wAEARr9/f39/f7+/v///wADAQUAAwEABf///wAB/wAB/v8BAAIBAAEBAAEBAAEBAAEBAQEV/v7+/f79/v7+//8ABAMAAf//AAH/AAL/AAcBAAH/AAMBAAEBAAEBAQEBAQHE/AIECBkDAe73/fz8/AEIMQEBAQABAQAE/wAB//70BNAGBgUFBAT/AAH//v38+/v7Af0BBQkSBAAB8vj8/fz9AQYuAQEAAQEAAQEAA/////35AtQFCAYFAwP+/v7+/f37+/4F/gEFBwoE//j6/f0B/gABAyQAAQEAAQEBAAEBAAH/AAH///39AAHdBAYGBAMB//z+/v39/f3+E/3+AQMEAv/9/P3+/wABAQIYAQEAAQEBAAEBAAH/AAH//v/+/+kCBAMDAgH//v/+/v/+/wABHfz9/f////7//v7//wEAAQEMAQEBAQABAQAD/////v//9QEBAQIBAQAE/wADARz9/f39/f3+/v7/AAH/AAIBBAEAAwEAA/8AAf///wAB//8ABAEBAAEBAAEBAAEBAQEBFv7+/f79/f3+/////wADA///AAH/AAL/AAP/AAIBAAEBAAYBAAEBAQEBAQEAAcn6AwYKFwMB7vr8+/v6AQkrAQEBAQAF/wAB//rtFs4IBgYFAwMCAAH//v37+/r6/vwCBgsSBQAB8vj8+/v7AgYrAQEBAAEBAAT/AAH++/cJ0wYHBQUEAgIAAf/+/fz6+/wC/QEFCgwE//j4/Pz8/gEEJgEBAAEBAQAE///+/f0B2wQFBgQDAwEAAf/+/Pz8/P8V/P4AAQQEAv/7/P38/gABAgIYAQEBAQEABP///v/+/+kCAwMDAwEBAAH///3+/v8AAR/8/f3+///+/f7+//8AAgEMAQEAAQEBAQAC///////+//YBAQECAgEBAQAB//8AAwEd/f39/P39/v7+////AAMEAAMBAAEBAAH/AAH/AAH///8AAf8AAgEAAQEBAQEAAQEAAQEBAQEV/v7+/f39/v7+/gAB/wAB/wABAgAB/wAB/wAC/wAD/wACAQABAv8AAwEAAQEAAQEBAQEBAAEBzfkFBwoWAwHv/Pz6+vkAAQklAgABAQEABf8AAf//8gPcCQcHBQQDAgAB//39+/r6+v37AwkMDwQB8vr8+/n7AQYlAQEBAQAF/wAB//34Ad0HBwYFBAMCAAH/AAH7+vv5/AP8AQcKCwT/9/r7+/v9AQQiAQEBAAEBAAT////9/QAB3wUFBgQEAwIB//78+/z7/hb9/gIDBAH9/Pv8/f7/AQEWAQIBAAEBAAT////+/v/sAQMDBAMDAgEAAf79/f3+AAEg/f3+//7+/v39/v7/AAMJAQEBAQABAQAC/wAB//7///75AQEBAgIDAQIAAf////8BARz9/f38/f79/v7+//8AAwEAAQEAAgEABP///wAB//8CAAMBAQEBAQEBAAEBAAEBART+/v79/v39/v7///8AAf8AAQEAAf8AAf8AAv8ACAIABAEAAQEBAQABAQEBAAEB0PoGCAoSAwLz+/z6+fgAAQkfAQEBAQAF/wAB///88+gJCAcFBQMCAAH//fz7+vn6/PwECQ0MAwAB9/r8/Pj5AAEHHwEBAQABAQAE/wAB//78++MIBwcFBQMCAAH//f37+fr7B/0CCQcIAf/6+fz7+/0AAQMcAQEBAAEBAAT////+/f/lBQYFBQUDAwEAAf37+/v7/hb+AgQEAf38/Pz9/f39AAEBEQECAQABAQAE/////v/+8AIDAwQEBAQDAf37+/3+AAEf/f7////9/P3+/v7//v8AAQUBAQEBAAEBAAL/AAH//v///v4AAQECAgIDAwIB//7+/wABARr9/f39/v39/v7+////AAH/AAQBAAEBAAH/AAH/AAH//wAB/wMBAAEBAAECAQEBAQABAQABAQABARL//v7+/f79/v7+//8AAf8AA/8AAv8ABP8ABQMAAwEAAQEAAQEBAQEAAQEAAQHT+gYJBwYEAv/+/Pr4+P8JGgEBAQABAQAE/wAB/////OEKCAcGBAQCAAH//fz7+fn5/P0GCwgGAAL+/v799Pn/BxoBAQEAAQEABP//AAH//v3jCAgHBgQFAQIC+/n7+fn7Cf4JEQr99vv//P78/Pn/BBMCAQABAQABAQAC/wAB/////v7rBwIGBgUDBAYF+/b5+vn+GAEFCAX++Pj8/gAB/vv8/v8LAQEBAQEAA/8AAf///v/+9wICAwQEBQYGA/34+fv9AAEe/f8AAv/8/P3+//7+/v7/AAEBAQEBAAEBAAL/////////AgABAQECAwMEAwH//f7+AAEBF/79/v39/v3+/v7///////0AAQEAAQEABf//AAH//wABBQEAAQEBAQECAQEAAgEAAQEAARH+//7+/f7+/f7//v8AAf//AAP/AAX/AAYDAAMBAAEBAQEAAQEBAAEBAALX+QcPG+4CAgAB/fz6+Pf/CRUCAQABAQACAf8AAv//AAH+/+MKCQcGBQQCAhPy8vn5+Pn//RInGePp/v/+/fv4+P8GFQIBAAEBAAb//////uYICQcGBQUCChj05/T5+fsLBhUbDvHm9PwBAwAB+PX7AhABAQEAAQEABP8AAf///v7wAwYGBgQFBxAP+Ozw+Pr+GQQJCgb89PT7AgT/+/n7/AQCAQEBAAEBAAH/AAH///////4AAgEDAwUFCAkF/fb2+f0AARz+/wEAAf78/P3/AAH//f39/vwBAQEAAQEABP///////ggBAAEBAgIEBAMB//3+/gABART+/f79/v79/v7//v/////7AAEBAAIBAAP/AAH/AAH//wABBwABAQEBAQECAQABAQACAQABAQ///v7+/v7+/f/+//4AAf//AAH/AAj/AAUCAQACAQEAAQEBAAEBAQACAQAB2PkKayyi3gIAAf77/fX3/wkSAQEBAAEBAAT/AAH////+5wsICAYGBAIOSuy1+Pn4+AIBKD0dzM76/gEGD+7q+QUQAgEBAAEBAAT//wAB///+6ggJBwYFBQMaL/HQ6Pf4+w4OHR4N693v/QcQCPTs8/0JAQEBAQAF/wAB/////vkCAgYFBQYIFhT55+r0+v8bBgoLBPry9PwGCAL69/f7/AEBAQEBAAP/AAH///7//gkAAf8BAwQGCAoG/fb2+PwAARr/AAL//v38/gAC//79/f33AQABAQEBAAP//wAB///+/w0AAgEBAgQDAwL//f7+AAEBEv7+/v3+/v3//v7///7///oAAQEAAgEABP8AAf//AAH/CAEBAAEBAQIBAQEAAgEAAgEO/v/+/v7+/v7+///+/wAB//8ACv8AA/8DAAEBAAEBAAEBAQABAQEAAQEAA9n4DmYZpu4CAAH+B0rYvf4KDgEBAQEABf8AAf////7qCwkHBwYEAgMn99f5+Pj5AQEsNRLN2P0AAQEiKufM6AUMAQEBAAEBAAT/AAH////+8AgHBgcFBAQMH/jg7/f4+hAQHBkH6uHy/w4bEfTl6fcCAQEBAQABAQAB/wAB//8AAf///gX9AQQFBQUHDxD87e70+f8cBgoIAvnz9v8ICgX89vX49QECAQEAAQEAAf//////////Ev79AAEBBAUHCAb++Pf5/AABGf4AAf8AAf39/f8AAQEAAf79/f3zAQABAQEBAAL/AAH///////8RAAMBAQMDAwH///7/AAEBEP7+/f7+/v7+//7//////vkAAQEAAQEAAQEAAv8AAf//AAH/AAEJAAEBAAEBAQEBAQEAAQEAAQEAAQEM///+/v7//v7+//7/////AAv/AAP/AwACAQABAQEAAQEBAAIBAAIB1/gIFwAB/QQCAAH9GmfkkPELDAIAAQEBAAX/AAH/////6gsJCAcGBAMAAf/8+/r4+PkAAQUXHAbi8wABBAABMTbtytT9BwIBAQABAQAD//4AA//++QMEBwYGBAMDB/z19vj4/BANExAC7ez6AAEPHxb55+Xx+gIBAQEAA/////8AAv//Efn9AgUFAwYHCP329Pf6/hwFBwX/+vb5AQgLBv749vfuAQIBAAEBAf///////wAB//8a/Pz+AQIFBQYD//v5+/0AARf+/wAB/v79/v8BAQAB//79/fABAQABAQEAAv8AAf////8AAf8TAAH/AAIBAwICAQAB////AAEBD/7+/v7+/v7+//////7///gBAAEBAAEBAAX//wAB//8KAAEBAAEBAQEBAAEBAQACAQABAQv////+/v7//v7///7/AAH//wACAQAI/wAB/wABAgABAQABAQABAQEAAQEAAQEAAwHV+gQKBAQEAgAB/Qo/+NnVBgwBAQEAAQEAA/34AgQBAAH+7ggJBwcGBAMAAf/8+/r4+fv/AQcGAf4AAQEBASAo/Ofe7wMCAQEBAAEBAAH//PsBAgIAAf8D+gIHBwUEAwH//fv5+fn9DwcKBv729v4CDBoSAAHy7PDxAQEBAQEAAf///f7/AQEAAhz0+QEEBAQDAwL++/n6+/4aAwMC/vv6/AEICgYAAfv4+OkBAQEBAQAB/////v8AAf8AAf8g+/r+AAECAwQEAv/9+/z+ARb+/v/+/v7+AAEBAQAB///9/u4BAQEAAQEAAv8AAf//AAH///8W////AAEBAgIBAQAB/wAB/wEBDv7+/v7+/v/+//////////gAAQEBAAEBAAX//wAB//8JAQABAQABAQEAAQEBAAEBAAEBAAEBC/7///7//v7//v///////wAEAQAG/wAC/wABAQEAAQEAAQEAAQEAAQEAAQEABLAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AKQ==";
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

// Start the audio context in a pointer or keyboard handler, never during render.
export function arcadeSound() {
  let context: AudioContext | undefined;
  function start(enabled: boolean) {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch {
      // Browsers may disable Web Audio for embedded content.
    }
  }
  function play(
    notes: number[],
    duration = 0.085,
    type: OscillatorType = "triangle",
  ) {
    if (!context) return;
    const audio = context;
    notes.forEach((note, i) => {
      const tone = audio.createOscillator(),
        gain = audio.createGain();
      const time = audio.currentTime + i * duration;
      tone.type = type;
      tone.frequency.value = note;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(
        type === "square" ? 0.022 : 0.09,
        time + 0.006,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 1.6);
      tone.connect(gain).connect(audio.destination);
      tone.start(time);
      tone.stop(time + duration * 1.7);
    });
  }
  function close() {
    void context?.close().catch(() => {});
    context = undefined;
  }
  return { start, play, close };
}

const radius = 0.504;
const boundary = 2.45 - radius;
const floor = -1.49 + radius;
const ceiling = 2.01 - radius;

// A fixed step keeps the collision response independent of the display refresh rate.
export function capsuleDrum() {
  let seed = 73;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const balls = Array.from({ length: 48 }, (_, i) => ({
    position: new THREE.Vector3(
      (random() - 0.5) * 3,
      (random() - 0.5) * 3,
      (random() - 0.5) * 3,
    ),
    rotation: new THREE.Quaternion().setFromEuler(
      new THREE.Euler(random() * 6, random() * 6, random() * 6),
    ),
    velocity: new THREE.Vector3(),
    spin: new THREE.Vector3(),
    color: i % 7,
  }));
  const delta = new THREE.Vector3(),
    twist = new THREE.Vector3(),
    turn = new THREE.Quaternion();
  const step = 1 / 90;
  function tick() {
    for (const b of balls) {
      b.velocity.y -= 21 * step;
      b.velocity.multiplyScalar(0.993);
      b.position.addScaledVector(b.velocity, step);
      b.spin.multiplyScalar(0.972);
      const a = b.spin.length();
      if (a > 0.01)
        b.rotation.premultiply(
          turn.setFromAxisAngle(twist.copy(b.spin).divideScalar(a), a * step),
        );
    }
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i],
          p = b.position,
          v = b.velocity;
        for (let j = 0; j < i; j++) {
          const other = balls[j];
          delta.subVectors(other.position, p);
          const d2 = delta.lengthSq();
          if (d2 >= 4 * radius * radius || d2 < 1e-9) continue;
          const d = Math.sqrt(d2);
          delta.divideScalar(d);
          const overlap = (radius * 2 - d) * 0.5;
          p.addScaledVector(delta, -overlap);
          other.position.addScaledVector(delta, overlap);
          const speed = v.dot(delta) - other.velocity.dot(delta);
          if (speed > 0) {
            const impulse = speed * (speed > 1.5 ? 0.73 : 0.5);
            v.addScaledVector(delta, -impulse);
            other.velocity.addScaledVector(delta, impulse);
            if (speed > 1) {
              twist.crossVectors(delta, v).multiplyScalar(0.18);
              b.spin.add(twist);
              other.spin.sub(twist);
            }
          }
        }
        if (p.lengthSq() > boundary ** 2) {
          delta.copy(p).normalize();
          p.copy(delta).multiplyScalar(boundary);
          const speed = v.dot(delta);
          if (speed > 0) v.addScaledVector(delta, -1.41 * speed);
        }
        if (p.y < floor || p.y > ceiling) {
          const side = p.y < floor ? -1 : 1;
          p.y = side === -1 ? floor : ceiling;
          if (v.y * side > 0) v.y *= -0.4;
          v.x *= 0.96;
          v.z *= 0.96;
        }
      }
  }
  for (let i = 0; i < 126; i++) tick();
  let left = 0,
    accumulator = 0;
  function shake(x: number, power: number) {
    for (const b of balls) {
      b.velocity.set(
        x + (random() - 0.5) * 8 * power,
        (3 + random() * 6) * power,
        (random() - 0.5) * 9 * power,
      );
      b.spin
        .set(random() - 0.5, random() - 0.5, random() - 0.5)
        .multiplyScalar(15 * power);
    }
    left = 2;
  }
  function vend() {
    // The hidden carousel samples one of the capsules touching its floor.
    const row = balls.filter((b) => b.position.y < floor + 0.2);
    const b = row.length
      ? row[Math.floor(Math.random() * row.length)]
      : balls.reduce((a, b) => (a.position.y < b.position.y ? a : b));
    const color = b.color;
    // Feed the replacement from the cap while the other capsules tumble.
    b.position.set(0, ceiling, 0);
    b.color = Math.floor(random() * 7);
    shake(0, 0.46);
    return color;
  }
  return {
    balls,
    shake,
    vend,
    advance(dt: number) {
      if (left <= 0) return false;
      accumulator += dt;
      while (accumulator >= step) {
        tick();
        accumulator -= step;
      }
      left -= dt;
      return true;
    },
  };
}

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
