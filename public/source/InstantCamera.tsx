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
  "OgEBAAsBAAcBABf/AAf/AAT/AAP/7gABAgECAgICAgICAgECAgECAQEBAgEBAAEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v/+/v/+/v7+/v7+/f7+/RoBAAMBAAUBAAgBABH/AAL//wACAQAH/wAE/wAD/wABxwCPOQEAAQEABwEABQEACQEADf8ACf8ABf8AA/8AAu7/AQECAgICAgICAgIBAgECAQIBAQEBAQEBAAEBAAEBAAP/AAL//wAB/////v///v/+//7+/v7+/v7+/v7+/v3+/hwAAgEABAEABQEAGP////8AAgEAAQEACP8AA/8AAv/IAI84AQACAQAEAQAEAQAGAQAZ/wAG/wAE/wAD//D+/wEBAgICAgICAgICAgIBAgECAQEBAQEBAAEBAAEBAAP/AAH/AAH//////////v/+/v/+/v7+/v7+/v3+/v3+//8cAQADAQAFAQAGAQAT///9/f8AAQECAQABAQABAQAG/wAD/wACyACPOAACAQADAQADAQAFAQAGAQAS/wAH/wAE/wAD/wAD8f7+/wEBAgIDAgICAgICAgECAQIBAQIBAQABAQEAAwH/AAL/AAH///////7//v/+/v/+/v7+/f7+/v3+/v3//wABHQADAQADAQAFAQAIAQAM/wAB//z8+/4BAgICAQIBAAEBAQABAf8AA/8AAv8AAckAjzcAAgEAAgEAAwEAAwEABAEACgEAB/8ACf8ABf8AA/8AA/8AAfT9/v7/AQECAwICAgICAgICAgECAQIBAQEBAQABAQAF/wAB//////////7//v7+/v7+/v7+/f79/v79//8BARsAAgEAAgEABAEABQEAE//9+/n6/gEDAgICAgICAgIBAAP/AAL/AAL/ygCPNgABAQACAQACAQADAQADAQAGAQAV/wAF/wAD/wAD/wAC///4/f3+/v8BAQIDAgIDAgICAgIBAgECAQEBAQEBAAIBAAH/AAL/AAH////+///+/v/+/v7+/f7+/f7+/f79//8AAQICGAEAAQEAAQEAAwEABAEABgEADv/++/n3+/8BAgECAwIDBAQCAgAE/wAC/wAB/8sAjzUBAAIBAAIBAAIBAAMBAAQBAAcBAAz/AAf/AAT/AAP/AAH/AAH//v/9/f39/v7/AQECAwICAwICAgICAQIBAgEBAQEBAAIBAAL/AAH/AAH///7///7//v7+/v7+/f7+/f79/f7+AAICAgMTAQEBAQEAAgEAAwEABAEAEv/8+ff5/f8BAAEBAQICBAYFBAIB/wAC/wAC/wACywCPNAEAAgEAAQEAAwEAAgEAAwEABQEAFP8ABf8AA/8AAv8AAf/+//79BP39/v39/v8AAQICAgMCAwICAgICAQIBAgEBAQABAQAG/////////v/+/v7+/v79/v3+/f79/v7/AQICAwMNAQIBAQEBAQABAQABAQADAQAFAQAN//36+Pf7AAYBAQQHCAQCAQAB/wAC/wAB/wACzACPMwEAAgEAAQEAAgEAAgEAAwEAAwEABwEACv8AB/8AA/8AA/8AAf/+//79/f4L/f79/f39/f8AAQICAwIDAgICAgICAgECAQEBAQACAQAC/wAB//8AAf7///7+//7+/v3+/f79/v39/v4AAQEBAwMDAwYBAQICAgEBAQEBAAEBAAEBAAQBAA/++/j3+v4BAQAB/wAEBAgIBAMAAv8AAv8AAf8AAf/OAI8yAAEBAAEBAAEBAAIBAAIBAAIBAAMBAAUBABD/AAX/AAP/AAH/AAH//v79/f7+/xD9/v39/fz9/v4AAQICAwIDAgIDAgECAgEBAgEAAQEAAQEAAv8AAf///////v/+/v7+/v3+/f79/f79//8BAgMDAwQCAAEBAQECAQICAQECAQEBAAEBAAEBAAYBAAj///359/j9AQEABP8AAgQHCAUCAAL/AAL/AAH/AAH/zwCPMAEBAAIBAAEBAAEBAAIBAAIBAAIBAAQBABT/AAP/AAP/AAH///3+/f3+//8AARP9/v39/f38/P3/AAECAgMCAwICAgICAgECAQEBAAEBAAT//wAB//7//v/+/v79/v79/v39/f7+AAEBAwMDAwQDAv0AAgEBAQEBAQICAQICAQEBAQAEAQAK//769/j7AAEBAQEAAv8AAwMHBwUCAAL/AAH/AAH/AAH/AAHQAI8vAAEBAQABAQABAQACAQABAQACAQACAQAEAQAGAQAF/wAH/wAD/wAC/wAB///+/fz9/gAB/wEAART+/v3+/fz8/Pz9/wABAgMCAwICAgICAgECAQEBAQAF/wAB///+//7//v79/v79/v39/v3+AAEBAwMEAwQDAwL7AAUBAAEBAQECAgICAgIBAQADAQAK//z49vr/AAECAQEAAf8AAv8AAQMHBwQCAAH/AAH/AAH/AAH/AAH/0gCPLQEAAQEAAQEBAAEBAAIBAAEBAAIBAAIBAAMBAAYBAAb/AAb/AAP/AAL/AAH//v39/P4AAwEAARX+/v3+/f38/Pv8/f8CAgIDAgIDAgECAgEBAQEBAAEBAAL/AAH//////v/+/v7+/f79/v3+/f7/AQIEBAMEAwMDAvoAAv8ABgEAAQECAgMDAwEBAAIBAAr/+/b2/AEBAQIBAAH/AAH/AAICBgcEAQAC/wAB/wAB/wAB///UAI8rAQABAQEAAQEAAQEAAQEAAQEAAQEAAgEAAgEAAwEABgEAA/8AB/8AA/8AAv8AAf///v39/f8AAgEAAQEW/v79/v39/Pz8+/z/AAECAwIDAgICAgICAQEBAQEBAAP/AAH//////v/+/v79/v79/v39/v7/AgMEBAQDAwMDAvkAAv8ABP8ABAEBAgQEAwEAAwEACf/79ff9AQIBAgAE/wACAgUGAwIAAf8AAf//AAH/AAH//9YAjygBAQEAAQEBAAEBAAEBAQABAQACAQABAQACAQADAQAP/wAD/wAC/wAB/wAB/wAB/v39//8AAQEAAgEX/v79/v39/fz7/Pz9AQICAwMCAgICAgIBAgEBAQAF/wAB//7//v/+/v79/v3+/f3+/f4AAQIDBQMEAwMDAgP4AAL/AAT/AAP/AAICBAQDAQEABQEABv779vj+AQECAQEAAv8AAf8AAQIFBQMBAAH/AAH//wAB//8AAf/YAI8mAQABAQEBAAEBAQABAQABAQEAAQEAAgEAAQEAAwEABAEAB/8ABP8AA/8AAf8AAv//AAH+/v7/AAIBAAIBF/7+/v79/f38/Pv8/gABAgMDAgMCAgICAgIBAQEBAQAE//////7//v7+/f7+/f39/v39/gABAgQEBAMDAwMCAvgAAv8ABf8AA/8AAQEDAwMBAQACAQAJ//v3+P8BAQIBAQAB/wAC/wABAQQFAgH/AAH/AAH///8AAf//2wCPIgEBAQEBAAEBAQEAAQEBAAEBAAEBAAEBAAEBAAIBAAQBAAn/AAT/AAH/AAL/AAH/AAH///////8BAAEBAAEBAAEY/v7+/v39/fz8/Pz9AQIDAgMDAgIDAgIBAgEBAQABAQAC/wAB///+//7+/v7+/f3+/f39/f3+AAECBAQEAwMDAgMC9wAD/wAE/wAD/wABAQICAgEBAAIBAAn//Pf5AAEBAQECAQAB/wAB/wACAQMDAgAC//8AAf////8AAf/eAI8eAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAgEAAQEABAEAB/8AA/8AAv8AAv8AAf//AAH//wAB/wABAQEAAQEAAQEAARj+//7+/f39/fz7/P4AAQIDAwMDAgMCAgICAQECAAEBAAEB/wAB//////7+/v7+/v39/f79/f39/QABAwMEBAMDAwICAvcAA/8ABf8AA/8AAQECAQEAAQEAAwEAB//8+fr/AQIBAgAE/wAB/wECAgEAAv////8AAf/////iAI8aAQEBAQEBAQEBAQABAQEBAAEBAQABAQABAQACAQACAQAK/wAD/wAB/wAB/wAB/wAB//8AAf8AAQEBAQEBAQABAQABGP/+/v7+/f39/Pv8/gECAwMDAgMDAgICAgIBAQEBAAT////+//7+/f79/v39/f39/f3+/wMEBAMDAwIDAgL2AAT/AAT/AAP/AAQBAAEBAAIBAAn8+vsAAQEBAgEBAAL/AAL/AAEBAQAC/////////////+cAjxUBAQEBAQEBAQEBAQEBAQABAQEAAQEBAAEBAAIBAAMBAAf/AAP/AAH/AAH/AAH//wAB////AAEBAgIDAQEBAAEBAAEZ/v/+/v79/f38/Pz9AQIDAwMDAwIDAgICAgECAQABAQAC///////+/v79/v39/v39/P39/f7/AwQDBAMDAgICAvYABP8ABf8AA//+//8AAQEAAQEAAwEABv/++/0AAQEBAgEBAAL/AAH/AAL/AAH////////+///////sAI8PAQEBAQIBAQEBAQEBAQEAAQEBAQABAQEAAQEAAQEAAwEABv8AA/8AAf8AAf8AAf//AAH/////AAECAwUDAgEBAAEBAAEZ//7+/v7+/f38/Pz9AQIEAwMDAgMDAgICAgIBAQEABP///v/+/v79/v39/f39/fz9/f0AAQMEAwQDAgIDAgH2AAX/AAX/AAL+/vz+AAIBAAEBAAIBAAf+/f4BAQECAQEAAf8AAv8AAf/+/v7+/v////////7///IAjwsAAQEAAQEBAgEBAQEBAQEBAQEBAAEBAQEAAQEAAQEAAgEACP8AAv8AAf8AAf//AAH//////wACAwUHBAIBAQABAQABGf/+//7+/f78/fv9/QEDAwMDAwMDAgMCAgICAQEBAQAB/wAB/////v7+/f79/f39/f39/P39/QABAwMEAwMDAgICAfYABv8ABf8AAf78+/z/AAEBAAEBAAEBAAQBAAH/AAL/AAEBAQECAQEAAv8AAf8AAf7++/z9//7///////////cAjwn/AAIBAQEBAQEBAQEBAQEBAQEBAAEBAQABAQABAQADAQAF/wAC/wAB/wAB//8AAf///////wABAQQHCAUCAgACAQABGf/+//7+/v39/Pz8/gECBAMDAwMDAwMCAgICAQEBAQAC//////7+/v3+/f39/fz9/fz9/P4AAQIEBAMCAwICAgH2AAf/AAX//vv5+v8AAgEBAAIBAAYBAAEBAQIBAgQCAQAC//7+//78+vr9/v/+//////////wAjwn+/wACAQEBAgEBAQEBAQEBAQEBAAEBAQABAQABAQACAQAG/wAC/wAB/wAB//8AAf///////wABAQQJCQUDAQACAQABGf/+//7+/v39/fz8/gABAwQDAwMEAwIDAwICAgEBAQEAAv////7//f7+/f39/f38/fz9/P39AAEDAwQDAwICAgIB9gAI/wAE//77+Pn+AAEBAAEBAAEBAAIBAAUBAgIDAwYHBAEAAf/++/z9/Pv4+f3+/v///////////gCPCv7//wEAAQIBAQEBAQECAQEBAQEAAQEBAQABAQABAQACAQAG/wAC/wAB/wAB////AAH///////8BBQkJBQMBAAEBAAIZ//7//v7+/v38/Pz+AQMDBAMDBAMDAgMCAwECAQEBAAL////+/v7+/f39/f38/f38/P38/gABAgQDAwMCAgICAfYACv8AAv/++/j5/gABAQEAAQEAAgEABgECAwYICQYEAAL//Pr7+/r3+Pn+/v///v////////4Ajwv+//8BAQEBAQIBAQEBAQECAQABAQEBAQABAQABAQABAQAI/wAB/wAB/wAB////AAH////+/wABAQQJCQUDAQABAQACGf7///7+/v79/Pz9/gABAwQDBAMDBAMCAwMCAgECAQAE//7+/v7+/f39/fz9/fz8/fz8/gABAgQDAwMCAgIBAvYAC/8AAv77+Pn+AAEBAQABAQABAQAHAQEDCQwIBAIAAf/+/Pr7+vf3+P3+/v////7///////0Ajw3+/gACAQECAQECAQEBAQIBAQEBAAEBAQEAAQEAAQEACv8AAf8AAf///wAB///////+AAEBBAkIBgIBAAEBAAIY///+//7+/v38/fz+AQIEBAMEAwMDAwMDAgICAQEBAAH/AAH//v/9/v79/f38/fz9/P38/P39AAECBAMDAwICAQIC9gAN//77+Pr+AQABAQEAAgEAAwEAAf8AAgECCQsGAgAC//36+vz7+Pn9/v7////+///+///+/QCPDv7//wEBAQECAQECAQEBAgEBAQEBAAEBAQABAQABAQACAQAE/wAC/wAB/wAB//8AAf////////4AAgUICQUCAQEAAxj//v///v79/vz8/f4BAgQEAwQDBAMDAwIDAgECAQABAf8AAf/+/v7+/f39/f38/fz8/fz8/P4AAQIEAwMCAgICAgH3AA3//vz4+v4BAQABAQABAQACAQAF/wABAQQHAwAD/v36/P39/f3///7///7//v///v/+/ACPEP7+AAIBAgECAQECAQECAQEBAQEBAQABAQEAAQEAAgEABv8AAv8AAf//AAH//////////gACBAkIBQMAAQEAAxf////+/v7+/f38/P4BAwQEAwQDBAMDAwMCAgIBAQEAAv////7+/f39/f39/P38/Pz9/Pz9AAEDAwQDAgICAgEB+AADAQAD/wAG/vv5+v8AAQEAAQEBAAIBAAf/AAEBAQH//wAB//79/v///v///v///v/+///+//7++wCPEf7//wEBAQIBAgECAQECAQEBAQEBAQEAAQEAAQEAAQEACP8AAf8AAf8AAf///////////gACBAgIBQMBAAQW/////v/+/f78/fz+AQMEAwQEAwMEAwMDAgICAgYRCvrw9v3+/v39/f39/P38/fz8/Pz9/QABAgQDAwICAgIBAvgAAQEACv8AAf78+Pv/AAEBAQABAQABAQAJ/wAB/wAB/wAB/////////v////7///7//v/+//7+/voAjxP+/gACAgECAQIBAgEBAgEBAQEBAQEBAAEBAQABAQAEAf8ABP8AAf//AAH///////////7/AQQHCQUCAQADARQAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICARYnFPzk3PL+/f79/f38/fz9/Pz8/fz8/QABAwMDAwMCAQICAfkBAAz///v5+/8AAQEBAAEBAAEBAAMBAAH/AAP/AAH/AAH//wAB///////+/////v/+//7//v/+/v7++QCPFP7//wEBAgECAgEBAgECAQEBAQEBAQEBAAEBAAEBAAIBAAT/AAL/AAH/AAH////////////+/wEDCAgFAgEAAwETAAH+///+/v79/fz8/gEDBAQEAwQDBAMDAwICAgIgMBn/5dPh+/79/f39/fz9/Pz8/fz8/P0AAQMDBAIDAgECAgH6AQAN/vz5+/8AAQEBAAEBAAEBAAIBAAL/AAP/AAH/AAH//wAB///////+///+///+//7+//7//v7+9wCPFv7+AAEBAQIBAgECAQIBAQIBAQEBAQEBAQABAQABAQACAQAF/wAB/wAB/wAB/////////////v8AAQQGCAUCAQEAAxMAAf7///7+/v39/Pz+AQMEBAMEBAMDBAMCAwICAR4xGwAB5dPh+v3+/f39/fz8/fz8/fz8/P0AAQMDAwMDAgECAgH7AAEBAAP/AAj+/Pr7AAIBAQEAAQEAAwEAA/8AAv8AAv///wAB///////+///+//7//v/+//7+/v7+9gCPF/7/AAICAQIBAgIBAgEBAgEBAQEBAQEBAAEBAAEBAAEBAAb/AAL//wAB///////////+//8AAQIEBgUDAgEBAAIU//////7+/f78/fz+AQMEAwQEAwQDAwMDAgMBAhApGgAB5dnu/f79/v38/f38/P38/Pz9/P0AAQIEAwMCAgICAQL6AAX/////AAEBAAP//fz9AAIBAQEAAQEAAgEABP8AA/8AAf///wAB//////7////+//7//v7//v7//v3+9QCPGf7//wEBAgECAgECAQIBAgEBAQEBAQEBAAEBAQACAQAG/wAC//8AAf///////////v////8CBAMDAwIBAAEBGf////7+/v79/fz9/gEDAwQEAwQDAwMDAwIDAQIEFBYAAerr+/7+/v39/fz9/P38/P38/Pz+/wMEAwMCAgICAQH2/wABAQAB//7+/v8BAAEBAQAC////AQABAQEBAAEBAAIBAAT/AAP/AAH///8AAf////7////+//7//v/+/v/+/v7+/vMAjxr+/wACAgECAgECAgECAQECAQEBAQEBAQABAQEAAgEABv8AAv//AAH//////////v///v/+AAIBAQICAQABAST//v///v7+/fz9/P4BAwMEBAMEAwMDAwMCAgIBAQQJAAH3+//+/v3+/f38/f38/P38/Pz9/QABAgQDAwMCAQICAev/AAEBAAL+//8AAQECAQEBAQABAQEAAQEBAQEAAQEAAQMJAfz5//8AA/8AAf////8AAf/+//////7//v/+/v/+/v7//f7+8gCPG//+AAEBAQICAQICAQIBAgEBAgEBAQEBAQABAQABAQABAQAG/wAC//8AAf////////7///7//v/+////AAL/AAEBLv////7+/v79/fz8/gEDAwQEAwMEAwMDAgMCAQIBAAEBAAH//v/+/v79/f39/fz9/P38/P38/QABAwMEAgMCAgIBAuAAAgEBAQEAAQEBAQIBAgEBAQEBAQEBAQABAQEDFhoH/v39AAH///767+35///////////+//7//v/+/v/+/v7+/f7xAI8d/v8AAgIBAgICAQICAQECAQECAQEBAQABAQEAAQEAAQEABv8AAf8AAf//AAH//////v////7//v7//v7//v///wABMv////7+/v79/fz8/gEDAwQDBAMDAwMDAgMCAQIBAAP////+/v79/v39/P39/P38/P38/QABAwMEAwICAgICAdwAAQECAQICAQIBAgECAQECAQEBAQEBAQABAQETLh4JAQAC/wAB//7259bl//////////7//v/+//7//v7+/v7+/v3wAI8e//4AAQEBAgICAQICAQIBAgEBAQECAAEBAQEBAAEBAAIBAAT/AAL/AAH///8AAf///v////7//v/+/v/+/v7//v8BMf/+//7//f79/fz8/gECBAMEAwMDAwMDAgICAgEBAQAC/////v7+/f79/f38/f38/fz8/f0AAQMDBAMCAgICAgHdAQEBAgICAQICAQIBAgEBAgEBAQEBAAEBAQQmMx0JAgAF/fbl0NT8///////+///+//7+//7+/v/+/v3+/u4AjyD+//8BAgECAgIBAgIBAgEBAgEBAQEBAQEAAQEAAQEAAgEAAv8AA///AAH///////////7//v/+/v/+/v7//v4AAi///v/+/v7+/fz8/f0BAwMEAwMDAwMDAwICAgECAAEBAAL////+//3+/v39/f38/f38/fz8/gABAgQDAwMCAgICAeAAAQECAgECAgIBAgECAQIBAQECAQABAQEBAQUuMxwKAQAF/vbn0M34/////v////7//v/+/v7//v7+/v79/u0AjyH+/wACAgICAQICAgECAQIBAQIBAQEBAQABAQEAAQEACP8AAf//AAH///////7///7//v/+/v7//v7+//8AAS3//v/+/v79/f38/P4AAQMDBAMDAwMDAwICAgIBAgABAQAC//////7+/v39/v39/P39/P38/f0AAQMDBAMDAgICAgLhAAEBAgICAgECAgECAQIBAgEBAQEBAQEAAQEGMDMbCQIABf7259DN9v///////v///v/+/v/+/v7+/v7+/f7sAI8i/v8AAQEBAgICAgECAgECAQIBAQEBAQEBAQEAAQEAAQEABv8AAf8AAf///wAB//7////+//7//v7//v7+/v7//wABK//+//7+/v39/Pz8/gECAwQDAwMDAgMCAwECAQIAAQEAAv/////+/v7+/f39/f39/f38/fz+AAECBAQDAgMCAgIC4wABAgECAgICAQICAQIBAgEBAgEBAQEAAQEBBi8yGwoBAAX+9ufRzPj//////v///v/+/v/+/v7//v79/v796wCPI/7/AAEBAQICAgICAQICAQIBAQIBAQEBAQEAAQEBAAIBAAT/AAL//wAB/////////v///v/+/v/+/v7+/v/+/wABKf/+/v/9/v39/Pz8/gECAwQDAwIDAwICAwECAQEBAAEB/wAB/////v7+/v3+/f39/f39/P39/QABAgQEAwMEAgMBAeUBAQIBAgICAgECAgECAQIBAQEBAQEBAQABBi8yGgoBAAX+9ufRzPn///////7//v/+//7+/v/+/v7+/f796gCPJP/+AAEBAgECAgICAgECAQIBAgEBAQICAQEAAQEAAgEABf8AAf8AAf///wAB//7////+///+/v/+/v7+/v/+/gACJv7//v7+/f78/fv8/gECAwMDAwMDAgICAgICAQEBAAT///7//v7+/v39/v39/fz9/f39AAEDAwQDAwoJCAAB/dsBAQICAgECAgIBAgIBAgEBAQIBAQEAAQEBBi4xGgkCAAX+9ufRzfr////+///+//7//v7//v7+/v7+/f796QCPJf/+AAEBAgICAQICAgIBAgECAQEECgwIAwABAQAH//v39vz//wAB///////+///+//7//v7+/v/+/v7+AAIj//7+/v7+/fz9+/z+AAEDAwMDAgMDAgICAgIBAgABAQEAAf8AAf/////+/v7+/f79/f39/f39/f0AAQMDBAQDEBYTB/+2AQECAgICAQICAgECAQIBAgEBAQEBAQEAAQYuMBoJAgAF/vbn0s75//////7///7//v7+//7+/v7+/v3+/egAjyb//gABAQICAgIBAgICAQIBAgEFDxgTCwMBAAf//vjt5vT/AAH//////////v///v7//v7+//7+/v7+AAIh//7+/v79/fz8/Pz+AAECAwMDAwIDAgICAgIBAQEBAAP/AAH///7//v7+/f79/f79/f39/f0AAQIEBAQDGB8cDgWSAQECAgICAgECAgECAgEBAgEBAQEBAQEBBS4vGgkCAAX+9ufTzvr+//////7//v/+/v/+/v7+/v7+/f795wCPJ//+AAEBAgICAgECAgIBAgIBAwoZHBUKAwEAB//+9une7f////8AAf7//////v/+/v/+/v7//v7+/v4AAh/+/v7+/v39/Pz8/P0BAgMCAwMCAwICAgIBAQEBAQAE//////7//v79/v3+/f39/f39/gABAgQEBAMdJSETCnsBAQICAgICAQICAgECAQIBAQECAQEAAQEBBiwvGgkCAAX+9ufT0Pn///7///7//v/+/v/+/v7+/v7+/f795gCPKP7/AAEBAgICAQICAgIBAgIBAw0dHhUKAgEAB//99+fc6v7//wAB/////v///v/+//7+/v7+//7+/v7/AAEd/v7+/v79/fz8+/z+AAECAwMCAwIDAgIBAgIBAQEAAQEAAv8AAf///v/+/v7+/v3+/f79/f39/gABAgQEAwQfKiMWDm4BAQICAgICAQICAgECAQIBAQIBAQEBAAEBBiwuGgkCAAX+9ufU0fj////+//7//v/+/v/+/v7+/v7+/f3+5QCPKf7/AAEBAgECAgICAgIBAgIBAw4eHhUJAwAJ/fbn2+r+/wAB//////7///7//v7//v7+/v7+/v/+/wABG/7+/v3+/fz9+/z8/gABAgMDAgMCAgICAgECAQEBAAIB/wAB/wAB//7//v/+/v79/v3+/f39/f4AAQIDBAQEHSsnGRBpAQECAgIBAgICAgIBAgECAQECAQEBAQEAAQYpLRoJAgACAQAB//726NbS+P////7//v/+//7+//7+/v7+/v3+/f7kAI8q/v8AAQEBAgICAgICAgECAgEDDh4eFAkDAAn99ujb6v7/AAH//////v///v/+/v/+/v7+/v7+/v//AAEY/v7+/f79/Pz8/Pz/AQIDAgMCAgICAgIBAgEBAAEBAAT/AAH///7//v7+/v79/v3+/f39/v8BAwQEAxooKh0SagABAgECAgICAgICAQICAQIBAQIBAQEBAQABBiMqGAkDAAX+9+nX1/r////+//7//v/+/v7//v7+/v3+/v395ACPK/7/AAICAgICAgICAQICAQIDDh4dFAkDAAn99ujc6v7/AAH////+///+//7//v7//v7+/v7+/v//AAEV/v7+/f39/fz8/P4AAQICAwMCAgMCAgECAQIBAQABAQAE/wAB//7///7+/v7+/v3+/f39/v3+AAECAwMEESYrIBZwAAEBAgICAgICAgECAgECAgEBAgEBAQEBAAEEGiMWCAIABf757Nzg/f///v///v/+/v/+/v7+/v7+/v79/v3jAI8r//4AAQECAgICAgECAgIBAgIDDh0dFAkDAAn99ujd6v7///////////7//v/+/v7+//7+/f7//v8AART9/v79/f38/f3+AAEBAgMCAwIDAgICAQIBAQIAAQEBAAP/AAH///////7+/v7+/v3+/f79/f3+/gABAgMDCxsrIxl9AQECAgICAgIBAgICAQIBAgEBAgEBAQABAQIOGREGAf8ABP/78ubt/v/+///+//7//v7//v7+/v7+/v3+/f7iAI8s/v8AAQEBAgICAgICAgECAgEEDh0cFAkCAQAH//326d3r/v/////////+//7//v7//v7+/v7+/v7//wABEf79/f79/f39/gABAgICAwIDAgICAgICAQECAQABAQEAA/8AAf///////v7//v79/v79/f79/f79//8CAgYNJiUekQABAQICAgICAgICAgECAQIBAgEBAQEBAQEBBQsJAwAB/wAB/wEAAf/++fT4/v/////+//7+//7+/v/+/v79/v79/v3iAI8t/v//AQICAgICAgECAgIBAgQOGxsTCAMACfz26eDt/QAB///////+//7//v/+/v7//v7+/f7//v8AAQ/+/f3+/f3+/wABAQIDAgMCAgIDAQICAgEBAQEBAQAG///////+/v/+/v79/v79/v39/v3+/v8BAgUXIyCtAQECAgICAgICAQICAQICAQECAQEBAQEBAAECAgMBAAH/AAP/AAH//v39//////7//v/+/v/+/v7+/v7+/v3+/f7hAI8t/v8AAQEBAgICAgICAgECAgIEDBgYEQgCAAn89+rk8f7//////////v/+//7+//7+/v7+/v7+//8AAQz+/f3+/f7/AQECAwICAwICAgICAgIBAQIBAQABAQACAf8AAv///////v/+/v7+/v7+/f79/v3+/f7+/wABAgkVIM4AAQECAgICAgICAgIBAgECAQIBAQIBAQABAQEAAQEBAAX/AAH/AAH///////7///7//v7//v7+/v7+/v7+/v39/uEAjy7+/gABAQECAgICAgICAgECAgMIEhUOBgIACP/+9+3s+P4AAf/////+///+//7+//7+/v7+/v7+/v//AAEK/v39/v4AAgICAgMCAgMCAgICAQICAQEBAQEBAAEBAAT/AAH//////v/+/v/+/v79/v79/v3+/f79/v8BAQgW7QABAgECAgMBAgICAgIBAgECAQIBAQEBAQEAAQEAAQEABf8AAf8AAf////////7///7//v7+//7+/v7+/v3+/f794QCPLv7//wECAgICAgIBAgICAQICBAoOCgQBAAUBAAP++vT1/QAB/////////v///v7//v7+//7+/f7+//7/AQf+/f7+AAEBAQICAwICAwICAgIBAgIBAQIBAQABAQEABf8AAf///////v/+/v/+/v79/v79/v79/v3+/v8AAQEIAgEBAgICAgICAgECAgIBAgECAQEBAQEBAQEAAQEAB/8AAf///////////v/+//7+//7+/v7+/v7+/f79/uAAjy7+/wACAgICAgICAgECAgIBAgIDBgUCAQABAQACAQAF/vv9/wAB//////////7//v/+/v7//v7+/v7+/v4AAgX+/v4AAQEBAgIDAgICAgICAgICAQIBAQIBAQABAQABAQAE/wAB///////+//7//v7+/v7+/v79/v79/v3+/v8AAQEKAAEBAgICAgICAgIBAgIBAgECAQEBAgEAAQEBAAEBAAIBAAH/AAL/AAH/AAH//////v///v/+/v/+/v7+/v7+/v79/v3+4ACPL/7+AAICAgICAgICAQICAgECAQICAgEBAQABAQEAAgEABP///wAB//////////7//v/+/v7//v7+/v7+/v4AAgP+/wABAQECAgIDAgICAgICAgECAQIBAQEBAQEAAQEABv//AAH///7///7//v7+//7+/v3+/v79/v79/v7/AAEKAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgICAgECAgIBAgECAQEBAQEBAQABAQABAQAE/wAB/wAB//////////7//v/+/v7//v7+/v7+/v4AAgL/AAICAgICAgICAgICAgIBAgIBAQIBAQEAAQEBAAf/AAH///////7//v/+/v/+/v7+/v79/v7+/f79/v8KAAEBAgICAgICAgIBAgIBAgECAQECAQEBAAEBAAEBAAEBAAP/AAL//wAB//////7///7//v7//v7+/v7+/v7+/v39/uAAjy/+/gACAgICAgIBAgICAgECAgEBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v///v7//v7+/v7+/v7+//4AAgEAAQEBAgIDAgICAgECAgICAQIBAQIBAQEBAAEBAQAH/wAB/////////v/+//7+//7+/v7+/v7+/f7+/f7+CAABAQICAgICAgIBAgICAQIBAgEBAQIAAQEBAQABAQACAQAB/wAC/wAB/wAB//////7///7//v7//v7+/v7+/v7+/f79/uAAjy/+/gACAQICAgICAgICAQICAQIBAQECAQEAAQEBAAEBAAb/AAH//wAB///+/////v/+/v7//v7+/v7+/v7//wECAAECAgICAgICAgIBAgICAQIBAQIBAQEBAQABAQABAQAF/wAB/wAB/////////v/+//7+//7+/v7+/v7+/v79/v0GAAEBAQICAgICAgICAgECAQIBAgEBAQEBAQABAQABAQAG/wAB///////////+//7//v7+//7+/v7+/v3+/v3+4ACPL/7+/wEBAQICAgICAgICAQIBAgECAQEBAQEAAQEBAAMB/wAD//8AAf///////v/+//7+//7+/v7+/v7+/v8AAgQBAgICAgICAgICAQICAQIBAQIBAQEBAQABAQEAAgEAA/8AAv//AAH///////7///7//v7//v7+/v/+/v79/v79AgABAQICAgICAgIBAgICAQIBAgEBAQEBAQEBAAEBAAIBAAH/AAL/AAH/AAH////+/////v/+/v/+/v7+/v7+/v79/v794QCPL/3//wABAQECAgICAgICAgECAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////////v/+//7+//7+/v7+/v7+/v8AAQEGAgICAgIBAgICAQIBAgECAQECAQEBAAEBAQEAAgEABf8AAv///wAB///+/////v/+//7//v7+//7+/v7+/f7+AAEBAgICAgICAgIBAgIBAgECAQECAQEAAQEBAQACAQAD/wAC//8AAf/////+///+//7+//7+/v7+/v7+/v79/v7hAI85AAEBAAQBAAUBAAn+/f39+/z9/wEDAwIB//4AAQMEBAMCAQAC/wAF/wAE/wAB///+/AgBAQABAQABAQABAQAG/v8AAgEADP///v79/v///wAB/v7+/v7+/wAEAQADAQECAwMDAwL+/fz9/f7//wAFAQECAgMEAgMBAQABAQECAQEBAQAM////AQICAQAE/wAB/wAB/wAB////xgCPOAEAAwEABAEABgEABP/8+/v8/f4AAQMFBAQCAf/9+/4CBQQDAQAF/wAE/wAD/wAB/v39CgEBAAEBAQABAQABAQAE///9/wEBAAEBAAv////+////AAH//v79/f39////AAQBAAECAgMEAwMC/v39/f3+////AAP/AAMBAQIDAgICAAEBAAECAgMCAgEBAAz/AAICAQAF/wAB/wAB/wAB/wAB/8cAjzgAAgEABAEABAEACP/8+fn8/wIEBgUEAwIAAf/8+vn/BAYEAgEAAf8ABP8ABP8AAv/+/f0LAQIBAQABAQABAQACAQAC//79/gABAgEADv8AAf//AAL///3+/Pz9/f/+AAH/AAMCAwMFBAICAfv9/f3+/v//AAP/AAT/AQABAgEBAQEAAQEBAgMEAgMCAQEACf8AAwEABv8AAv8AAf8AAv/IAI83AAEBAAMBAAQBAAUBAAT++/n5/gMFBQYEAwIBAAH+/fr3+wIHBQMBAAP/AAT/AAP/AAH//v39DQEBAgEBAAEBAAIBAAT+/Pz/AwIABQEABf8ABv8AAv///f39/P39/v/+/wABAQMEBQQDAgEAAfn9/f3//gAB/wAC/wAD/wAGAQABAQACAQEDAwMEAwMCAQAD/wAO/wAC/wAC/wADyACPNgEAAwEAAwEABAEAB//7+fwAAQYFBQQCAgEAAv/9+/j4/wUHAwIABv8AA/8AAv///v79DQECAgEBAAEBAAUB///8+/4CAwEBAA7/AAX///79/f39/f3+/v8DBAUFAwIBAAL3/v39/gAB/wAB/wAE/wAD/wAH/wEAAQICAwQFBQMBAAn/AAj/AAL/AAP/AALJAI82AAMBAAIBAAQBAAQBAAT//Pz+AwQFAwIBAQAD///8+ff7AwcFAgEAAv8AA/8AA/8AAf////39DgECAgEBAQADAQAE//36/AEEAgEAEv8AAv////7+/f39/P7/AwUFAwMAAQH/AAH3/f79////AAT/AAT/AAP/AAP/AAQBAgQGBwQCAAX/AAj/AAT/AAL/AAP/AAHKAI81AAIBAAIBAAMBAAQBAAf+/gEDAwMCAAIBAAH/AAL//vr4+AABBgYDAQAE/wAC/wAD/wAB//7+/Q4BAgICAQACAQAH/fv5/wUEAQAU/wAC/////v78/f0AAQMEBAIBAAP/9v7+/f//AAP/AAT/AAT/AAL/AAL/AAUDCAgFAQAJ/wAF/wAE/wAC/wAD/8sAjzQAAgEAAgEAAgEAAwEABQEAA/8BAQMCAgAI///8+ff9BAYEAQAF/wAC/wAC/wAB//7+/g4BAgIBAgABAQAI//v4/QQFAgAW/wAC/////f3+AQIDAQEBAAH/AAH/9v7+/v//AAH/AAT/AAT/AAP/AAL/AAL/AAMCCAkEAgAE/wAH/wAE/wAC/wAD/wAC/8wAjzMAAgEAAgEAAgEAAwEAAwEABQEBAgIBAQEAB/8AAf379/oAAQYEAwAF/wAC/wAC/wAB//7//g4BAQICAgABAQAJ/Pj6AwYDAQAM/wAJ/wAD//7//wABAQEBAAP/AAL0//7+//8ABP8ABf8AA/8AA/8AAv8AAf8AAQIICAUBAAf/AAX/AAP/AAP/AAL/AAL/zQCPMQEAAQEAAgEAAgEAAgEAAwEABQEAAQEBAgECAQAJ/vz5+P0DBgMBAf8AAv8AAv8AAv8AAf/+/wABDQEBAgIBAQEACf35+AABCAQBAA//AAj/AAL/AAH/AAIBAAH/AAP/AAH0////////AAL/AAT/AAT/AAP/AAL/AAL/AAECBwgEAQAJ/wAE/wAD/wAC/wAC/wAB/wABzgCPMAABAQABAQACAQABAQACAQADAQAEAQADAQECAQIBAQAF/wAB//779/oAAQYEAgH/AAL/AAL/AAH/AAH/AAH//wILAQEBAgIBAQAI//769v4JBQIAEf8AB/8AA/8ABf8AAv8AAfQBAAH///////8AAf8AAf8ABP8ABP8AAv8AAv8AAgEHCAMBAQAB/wAH/wAD/wAC/wAC/wAC/wAB/wAB/9AAjy4BAAEBAAEBAAEBAAIBAAIBAAIBAAQBAAQBAQICAgEAB////Pn4/gQFAgAE/wAB/wAB/wAC//8AAQEDCgABAQECAgEBAAb////++/f8CQcCABP/AAb/AAT/AAT/AAL/9QICAQAB//7+///+////AAL/AAP/AAP/AAL/AAL/AgYHBAEAA/8ABv8AA/8AAv8AAv8AAf8AAf8AAf8AAdEAjywBAQABAQABAQACAQABAQACAQACAQAEAQAEAQECAgIBAAf//vr5/AIEAgAD/wAB/wAB/wAB/wAB/wACAgMKAAEBAQIBAgEAAf8AAv////7+/f35/QgIAwAU/wAG/wAE/wAD/wAC//UEBAMC//7//v/+/f7//v///wAB/wAD/wAD/wAC/wEGBgQBAAP/AAX/AAP/AAL/AAH/AAL/AAH/AAH/AAH/0wCPKgEBAAEBAAEBAAEBAAEBAAIBAAEBAAMBAAMBAAQBAQICAgEAB/78+vwAAQICAAH/AAL/AAH/AAH/AAH//wABAQEDDAABAQEBAgEAAv/////+/f38/f38AAEJCgQBAAn/AAv/AAX/AAT/AAP/AAH/8gUGBQQBAAH////+/f7+/v3+/v/+AAH/AAH/AAL/AAL/AAEBBQYDAAj/AAP/AAL/AAL/AAH/AAH/AAH/AAH/AAH/1QCPKAEAAQEAAQEBAAEBAAEBAAEBAAIBAAEBAAMBAAUBAAICAQICAQEABf7++/z/AQAD/wAB/wAB/wAB//8AAf8AAgECEAEAAgEBAf///f/+/vz8/fz8/QABAgsMBQIADP8ACf8ABf8ABP8AAv8AAu4EBwYGAwIAAf8AAf///v7+/f7+/vz+//7//wAB/wAC/wACBAYCAQAF/wAD/wAC/wAC/wAB/wAB/wAB/wAB/wAB//8AAdcAjyUBAAEBAQEAAQEAAQEBAAEBAAIBAAEBAAIBAAgBAAEBAgICAgABAf8AAf///vz9//8AA/8AAf//AAH/AAH//wAB/wACARUBAAT//v38/P7+/Pz9/v7/AgULCwYCAA7/AAj/AAX/AAP/AAP/AAHqAwYHBwYDAQAE//////7//f39//39/f//////AAIDBQIAB/8AA/8AAv8AAf8AAf8AAf//AAH/AAH///8AAdoAjyIBAAEBAQEAAQEBAAEBAAEBAQABAQADAQACAQAB/wAB/wACAQACAQMCAwEAAv///v7+/v8AAf8AAf8AAf//AAH//wAB//8AAf//AAIaAQAD//78+/r6/f7//gEBAQEDBggIBQEAEP8AB/8ABP8ABP8AAv8AAeYCBAcIBwUDAQAH/wAB/v/+//39/f7+/P7//wABAQMBAQAB/wAE/wAC/wAC/wAB/wAB/wAB//8AAf//AAH/////3gCPHgEBAAEBAQEBAAEBAQABAQEAAQEABgEAAf///wAEAQECAwMBAAH////+/////wAB/wAB/wAB//8AAf///wAB//////8AASAABf39+vn5+wABAgEEAwMCAwQFBAIBABH/AAf/AAT/AAP/AAP/4QIDBggJBwQBAQACAQAG/wAB///+///9/P0AAf/9/f8AB/8AAv8AAf8AAf8AAf8AAf8AAf///wAB//////8AAeEAjxkBAQEBAQEBAQABAQEBAAEBAAEB//8AAwEAAv//AAEBAAIBAAEBAwIB/wAB////AAH/AAH/AAH//wAB//8AAf////8AAf///////yUAAgEAAv/++/r6/AABAwMEBAMBAQMCAQEAE/8ABv8ABf8AA/8AAv/dAQIFCAoIBgIBAQACAQADAQAF/wAB///+/gAB//z5+/0AAv8AA/8AAv8AAf8AAf8AAf//AAH/////AAH////////mAI8UAQEBAQEBAQEBAQEAAQEBAAEBAAH/AAMBAQADAQACAQAB/v4CAwAD/wAB/wAC//8AAf//AAH/////AAH///////////8qAAEBAAX+/fz8AAEDAwICAgEAAQEBABb/AAb/AAT/AAP/AAL/1wICAwcJCgcEAgEAAQEAAQEBAAIBAAj/AAH//fz4+fz+AAT/AAH/AAL//wAB/wAB/////wAB////////////6wCPDgEBAQEBAQEBAQEBAQEBAQABAQIBAAEBAQABAQABAQACAQAC/PsBAwEAAf8AAv8AAf//AAH//wAB////////////////////MAABAQAEAf////4AAQECAQEAAQEABgEAB/8AC/8ABv8ABP8AA////tQBAgIFCAkIBQMBAQECAgIAAQEAAgEAAQEABf/++/n5+f0AAf8AA/8AAf8AAf8AAf//AAH///8AAf////////////7/8QCPCQABAQEBAQEBAQEBAQEBAQEBAwQCAgABAQEAAQEAAQEAAgH/+/n/AgH/AAL/AAH//wAB////AAH/////////////////AAI0AAEBAAMBAAT/AAIBAQAHAQAL/wAK/wAF/wAE/wAD//780gECAQMFBgcFAgIBAgQEAwEBAAEBAgICAAEBAAH///38+fj6/f8AAv8AAv8AAf8AAf8AAf//AAH////////////////////1AI8FAAIBAAEBAQEBAQEBAQABAQEDBQYEAgEBAAEBAAEBAAEBAAP79/wAA/8AAf8AAf//AAH/////////AAH///////8AAf8AAQEBNgEAAwEABwEABwEAD/8ACf8ABf8ABP8AAf/+/fvUAQEBAgICBAMCAQECBAUEAgABAQIDBQMBAAEB//77+vn7/v8AAv8AA/8AAf8AAf8AAf///wAB///////////////+///4AI8DAAH/AAEBAAEBAAEBAQEBAAEBAQEDCAgFAwEAAQEAAQEAAQEAAQEAAf/79fr+AAL/AAH/AAH///8AAf///////wAB////AAH/AAMBAQI2AQADAQAFAQAIAQAR/wAI/wAF/wAE/////Pv72AIBAQEBAgEBAgEBAQIDAgEBAQIDBQMCAAP+/Pz9//8ABf8AAv8AAf//AAH//wAB///////////////+///++QCPA///AAMBAQABAQEBAQEAAQIDCQkGAgEBAAEBAAEBAAEBAAP69fj+AAL/AAH//wAB////////AAH//////wAB/wADAQECAjUBAAIBAAUBAAgBABP/AAj/AAX/AAL///79+/z+2gECAQIBAQEBAQEBAgEBAQEBAAEBAgIBAQEBAAL//gAH/wAC/wAB/wAB//8AAf////8AAf////7///////7//vgAjwT+AAH/AAIBAQEBAAEBAQIBAQMJCgUDAQABAQEAAQEAAgEAAf/79Pn+AAH/AAH/AAH/////AAH//////////////wADAQICAjQBAAIBAAUBAAcBABX/AAf/AAX/AAH///37+/wAAQTYAgECAQEBAgEBAQEBAQEBAQEBAQABAQEBAAEBAAIBAAj/AAL/AAH/AAH/AAH//////////////////v///v/2AI8F/v8AAwEBAQEBAQEBAQIDCQkGAgEBAQABAQABAQACAf/69fn+AAL/AAH///8AAf///////v////////8AAwECAgIzAQACAQAEAQAHAQAX/wAH/wAE/wAB/vz6+voAAQUI1QICAQIBAQECAQEBAQEBAQEBAQEAAQEBAAEBAAEBAAIBAAj/AAH/AAH/AAH/AAH////////////////+///+//71AI8G/v//AQABAQEBAQIBAQEBAgMJCQYCAQEAAQEAAQEAAQEAAv/79Pr//wAC//8AAf/////////+/////v///wADAQICAjMAAwEABAEABwEAF/8AB/8ABP///fr3+P0DCgnTAgICAQIBAQECAQEBAQEBAQEBAQEAAQEAAQEAAQEAAQEACf8AAv8AAf//AAH///////////////7///7//v70AI8H/v//AQABAQECAQECAQEBAgMICgUDAQABAQABAQABAQABAQAB//r1+QAC/wAB/wAB///////////+///+//////8AAgIBAwIxAAIBAAUBAAYBABn/AAb/AAT//vz59vn+BgoJ1AICAQIBAQIBAQIBAQEBAQEBAQEBAAEBAAEBAQACAQAJ/wAC/wAB//8AAf/////////////+///+//7//vIAjwj+//8BAAECAQECAQECAQECAwgKBQIBAQABAQEAAgEAA/r0+gAD/wAB/////////////v///v/+////AAICAgICMAACAQAEAQAHAQAZ/wAH/wAD///8+ff4/gUJCdYCAgIBAgEBAgEBAgEBAQEBAQEBAAEBAQABAQEAAgEACf8AAv8AAf//AAH////////////+/////v/+/v7xAI8J/v8AAgEBAQIBAgECAQIBBAcJBgIBAAEBAQABAQACAQAB//r1+gABAf8AAf/////////////+//7///7//v8AAQEBAgIDLgACAQAEAQAGAQAb/wAG/wAD///++vn3/AIICdkCAwECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQEAAgEACv8AAf8AAf//AAH///////////7////+//7//v7vAI8L/v4AAgECAQIBAgECAQIBBAcJBQIBAQEAAQEAAQEAAgH/+vT7AQAB/wAB//8AAf////7////+//7//v/+////AQECAwItAAIBAAQBAAYBABv/AAb/AAT///z6+Pn+BQnfAgICAQIBAgECAQEBAgEBAQEBAQABAQEAAQEBAAIBAAMB/wAF/wAB/wAB////AAH////////+/////v/+//7+/u4Ajwz+/gACAgECAQIBAgIBAgEEBwkFAgEBAAEBAAEBAAEBAAL/+vX7AQAC//8AAf///////v///v/+//7+//7/AAICAgICLAACAQAEAQAGAQAb/wAG/wAE/wAB/vv5+PsCB+QCAwECAgEBAgECAQEBAQIBAQEAAQEBAQABAQEAAgEAAwEAAf8ABP8AAf8AAf///wAB///////+/////v///v7//v7sAI8N/v//AQECAQICAQICAQIBBAcIBQMBAAEBAAEBAAEBAAEBAAH/+vT8AQAC/wAB/////////v///v/+/v/+/v///wEBAgIDKgACAQAEAQAGAQAb/wAG/wAE/wAB//37+fj+A+oDAgICAQIBAgEBAgEBAQEBAQEBAQEBAAEBAAEBAAEBAAMBAAH/AAP/AAL//wAB/////wAB//7//////v///v/+/v7+6wCPD/7+AAICAQICAQICAQIBAgMICAUCAQEAAQEBAAIBAAP69PwBAAL/AAH////////+///+/v/+//7+/v8AAgECAwIpAAIBAAQBAAYBABv/AAb/AAT/AAL+/fr4+v/vAgICAgIBAgECAQECAQEBAQEBAQEBAQABAQABAQABAQADAQAB/wAD/wAB/wAB/wAB//////////////7///7//v/+/v7pAI8Q/v4AAQEBAgECAgICAQIBAgMHCQUCAQABAQEAAQEAAgEAAf/69fwBAAL/AAH////////+//7//v/+/v7//v4AAgICAgIoAAIBAAQBAAYBABv/AAb/AAT/AAL//vz5+PzwAwICAgECAQIBAgEBAQIBAQEBAQEBAAEBAQABAQABAQAJ/wAB/wAB//8AAf///////////v///v/+//7+/v7oAI8R/v//AQECAgICAgECAgECAwcIBQIBAQEAAQEAAQEAAgH/+vT9AQAC/wAB///////+///+//7+//7+/v7//wEBAgIDJgACAQAEAQAGAQAb/wAG/wAE/wAD/v37+fnvAwICAgIBAgECAQIBAQECAQEBAQEAAQEBAQABAQACAQAH/wAC/wAB////AAH///////7////+//7//v/+/v7mAI8S/v8AAgICAgECAgICAQICAwcIBQIBAQABAQABAQABAQAC//r1/QEAAv//AAH////+///+//7//v7//v7+/gACAQIDAiUAAgEABAEABgEAG/8ABv8ABP8AA//+/Pr47gIDAgECAgECAQIBAQIBAQEBAQEBAQEBAAEBAAEBAAEBAAf/AAH/AAH/AAH//////////////v///v/+//7+/v7lAI8U/v4AAQEBAgICAgICAQICAQQGCAQCAQEBAQABAQACAQAB//v3/AAD/////////////v/+/v/+/v7+/v//AAECAgICJAACAQAEAQAHAQAZ/wAH/wAE/wAD///9+/nrAgMCAgIBAgECAQIBAQIBAQEBAQEBAQABAQEAAQEAAgEABf8AAv8AAf//AAH///////////7///7//v/+/v7+/uQAjxX+//8BAgIBAgICAgICAQIDBQYEAgEBAQABAQEAAgEAAf/8+v3/AAH/AAH//////////v/+//7+/v/+/v7+/wEBAgIDIgACAQAFAQAGAQAZ/wAG/wAF/wAD/wAB/vz75wMCAgICAgECAQIBAQIBAQIBAQEBAQABAQEAAQEAAQEAAgEAA/8AAv8AAf8AAf//AAH///////7////+//7//v/+/v7+4gCPFv7//wECAgICAgICAQICAQMDBAICAQEAAQEBAAEBAAT+/f//AAH//wAB//////7///7//v7//v7+/v7+/wEBAgIDIQADAQAEAQAGAQAZ/wAG/wAF/wAD/wAB//794wMCAwECAgECAgECAQECAQEBAQEBAQEBAAEBAQACAQAH/wAC//8AAf////////////7///7//v/+/v7+/uEAjxf+/wABAQECAgICAgICAQICAQICAgEBAQABAQEAAQEAAgEAAf8AAf8AAf8AAf///////////v/+//7+/v7+/v7//wABAQIDAh8BAAIBAAQBAAcBABf/AAf/AAT/AAT/AAL//uEDAwICAQICAQIBAgECAQECAQEBAQEBAAEBAQABAQACAQAF/wAC/wAB//8AAf////////7///7///7+//7+/v7+4ACPGP7/AAEBAQICAgICAgICAQICAQECAQEBAQABAQEAAQEABv8AAf//AAH//////v///v/+/v7//v7+/v7/AAEBAgMCHgEAAgEABQEABwEAFf8AB/8ABf8ABP8AAv8AAeECAwICAgECAgECAQIBAQIBAQEBAQEBAQEAAQEAAQEAAwEAAf8AA/8AAf8AAf////////////7///7//v/+/v/9/v7fAI8a/v4AAQEBAgMCAgIBAgICAQIBAgEBAQEBAQEAAQEACP8AAf/////////+//7//v7//v7+/v7+/wABAQIDAh0BAAIBAAUBAAcBABT/AAj/AAX/AAP/AAP/AAHiAgMCAgICAQIBAgIBAQIBAQECAQEBAQABAQEAAQEAAQEAB/8AAf8AAf//AAH///////7///7///7//v7//v79/t4Ajxv+/gABAQICAgICAgIBAgICAQIBAQEBAQEBAQABAQABAQAE/wAB/wAB///////////+//7+//7+/v7+/v7/AAEBAgMCHAEAAwEABQEABwEAEv8ACP8ABf8ABP8AA/8AAeMCAwICAgIBAgIBAgECAQECAQEBAQEBAQEAAQEAAQEAAwEAAv8AAv8AAf8AAf///////////v///v/+//7+//7+/f7dAI8c/f8AAQEBAwICAgICAgECAgECAQECAQEBAAEBAQABAQAG/wAB//8AAf////7///7//v/+/v7+/v7+/v8AAQECAwIbAQADAQAFAQAJAQAP/wAJ/wAF/wAE/wAC/wAC5AIDAgICAgECAgECAQIBAgEBAQEBAQEBAQEAAQEAAgEABv8AAf8AAf/////////////+///+/v/+//7+/v793ACPHP7/AAEBAQIDAgICAgIBAgIBAgEBAgEBAQABAQEAAQEABv8AAf//AAH////+///+//7//v7+/v7+/v7/AAEBAgMCGgABAQADAQAFAQAJAQAN/wAJ/wAF/wAE/wAD/wAC5QIDAgICAgIBAgECAgEBAgEBAgEBAQEAAQEBAQABAQAHAQAC/////////////v////7//v/+/v/+/v79/tsAjx3+/wACAgICAwICAgIDAwIBAgACAQEBAQABAQEAAQEABv8AAf8AAf/////+///+//7+//7+/v7+/f7/AQECAwIZAAEBAAMBAAYBAAsBAAf/AAv/AAb/AAT/AAP/AAH/5gMDAgICAgIBAgIBAgECAQEBAgEBAQEBAAEBAQABAQACAQADAQYDAQAC/Pr7/v/////+///+//7//v7//v7+/f7aAI8e/v4AAQECAgICAgIDBw8NBQAB/vf1/AEBAQABAQEAAQEABv8AAf//AAH////+///+//7+/v/+/v79/v7/AAECAgIDGAABAQAEAQAGAQAd/wAG/wAE/wAD/wAC/+cDAwICAgIBAgICAQIBAgEBAgEBAQEBAQEAAQEBAAIBAAQGEA0EAf/79PH1/f////7///7//v/+/v/+/v79/tkAjx/+/gABAQICAgICAwwbHBEFAfvw5ur8AAEBAQEBAAIBAAT/AAL///8AAf7////+//7//v7+/v7+/v7+/wABAQMCAxcAAgEABAEABgEAG/8ABv8ABf8AA/8AAv/oAwIDAgICAQICAQICAQIBAQIBAQEBAQEBAQABAQABAQAEAQ4aEwcBAAH88+ro9f7///7///7//v7//v7//v3+/tgAjx/+//8BAgICAwMLHyYbDwYAAfnv4t3t/wEBAQABAQACAQAC/wAC/wAB//////////7//v7//v7+/v7+/f/+AQECAwIXAAIBAAQBAAcBABn/AAf/AAT/AAP/AAP/6QIDAgMCAQICAgECAQIBAgECAQEBAQEBAQEAAQEAAQEABAMUIBUJAv/99Oni7Pr///7///7//v7//v7+/v7+/tcAjyD+/gABAQICAgIGGSskGQ0FAAH47uHY5PsBAQABAQABAQAG/wAB/wAB//////7///7//v7+/v/+/f7+/v8AAQICAgMVAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB6QMDAgICAgICAQICAQIBAgEBAgEBAQEBAQEAAQEAAQEABAQXIRcJAgAB/fXq4eb4/v/+//7//v/+/v/+/v7+/v3XAI8h/f//AQICAgMKJCwiFgwF/vjt4Nbg+gEBAQABAQABAQAE/wAB/wAB//////////7//v7//v7+/v7+/f7/AQECAwMUAQACAQAFAQAIAQAT/wAI/wAF/wAD/wAD/wAB6gMCAwICAgIBAgIBAgIBAgEBAgEBAQEBAQABAQEAAQEABAQXIRcJAwAB/fbr4eX2/v7///7//v7//v7//v7+/f7WAI8h/v4AAQEBAwICECkqHxUKBP/37ODW4PoBAAEBAQABAQAG/wAB//8AAf////7///7+//7+/v7+/v7+/v8AAQICAwIUAAEBAAIBAAUBAAkBAA//AAn/AAX/AAT/AAL/AALqAwMCAwIBAgICAQICAQIBAgEBAgEBAQEBAAEBAQACAQADBBQfFgoDAAH99+zk5fb9///+//7//v/+/v7+/v7+/tUAjyH+//8BAgICAhMqKB0TCgP+9uzh2OP5AQEAAQEBAAMB/wAD//8AAf///////wMC/wAB/Pn7/v79/v7+/wABAgIDAxMAAQEAAwEABQEACwEACf8AC/8ABf8ABP8AA/8AAusDAgMCAgICAgECAgECAQIBAgEBAQECAAEBAQEAAQEAAQEAAwMPGhYKAwAB/vjv5uj2/v/+//7//v/+/v/+/v7+/f7VAI8i/f//AQICAgMUJyYbEAkC/fbr4Nzq+wEBAQABAQACAQAC/wAC/wAB////////CBILBAAB+/Ds8/z+/f7+/wEBAwIDEwACAQADAQAGAQAd/wAG/wAE/wAD/wAC/+wDAwICAgICAgICAQIBAgECAQIBAQEBAQEBAAEBAAEBAAMBAQcTEwoDAf768uzu+P7+///+/v/+//7+/v7+/v7+1ACPIv7+/wECAgIDEyMiFw4GAfz06eLj9AABAQEBAAEBAAEBAAT/AAH/AAH//////wMYHhEGAvvx5+Xr+P39/v8BAQMDAhMAAgEABAEABgEAG/8ABv8ABP8ABP8AAv/tAwIDAgICAgECAgIBAgECAQIBAQIBAQEAAQEBAQACAQAEAgcMBwMB/v339Pb8/v/+//7//v/+/v/+/v79/v7UAI8i/v7/AQICAgQQGxsRCwX/+fPq5/P+AQEBAQABAQACAQAC/wAC/wAB//////8KJSMTCAL89Onk4+nz/f3/AQICAwMRAQACAQAEAQAHAQAX/wAH/wAE/wAE/wAC/wAB7QMDAgICAgICAgECAgECAQIBAgEBAQEBAQEAAQEAAQEAAgEAAf8AAQEDAgH////9/P3+//7//v/+//7+//7+/v7+/f7UAI8i/v7/AQICAgMLEREMBgL++PXz9/4BAQEBAAEBAQAI//8AAf///wABECwkFQkD/fTs5eHi6/f8/wECAgMDEQEAAwEABAEACAEAE/8ACP8ABf8AA/8AA/8AAe0DAwICAgICAgICAQICAQIBAQIBAQEBAQEBAQABAQABAQAF/wAC/wAB//////7////+//7//v7//v7+/v7+/v7TAI8i/v7/AQEDAgMGBgYFAwAB//79/wACAgEBAAEBAQABAQAG/wAB//8AAf//AAETMCUVCgP99u7m4N/l8/z/AQICAwMRAAEBAAMBAAUBAAkBAA3/AAn/AAX/AAT/AAP/AALtAwMCAwICAQICAgECAgECAQIBAQIBAQEBAAEBAQABAQAH/wAB//8AAf/////+///+//7//v/+/v7+//3+/v7TAI8i/v7/AQECAgIDAgIBAgICAQIBAgEBAQEBAQABAQACAQAC/wAC/wAB/////wABFTAmFQoE/vbv5+De4vH8/wECAgMDEQACAQADAQAGAQAc/wAH/wAE/wAD/wAC/+4DAwIDAgIBAgICAgECAQIBAgEBAgEBAQEAAQEBAAEBAAf/AAH//wAB//////7///7//v/+//7+/v7//f7+/tMAjyL+/v8AAQIBAwICAgICAgECAgECAQEBAQEBAQEAAgEABP8AAv//////ARMuJRULBP/38Oji3eLw+wABAQICAwMRAAMBAAQBAAYBABf/AAj/AAX/AAP/AAP/7gMDAgICAgICAgIBAgIBAgECAQECAQEBAQABAQEAAQEAB/8AAf//AAH//////v///v/+//7+//7+/v7+/v7+0wCPIv3+/wEBAQIDAgICAgIBAgIBAgEBAQEBAQEAAQEAAQEABP8AAv//////AAEPKiQWCwT/+fHp49/j8fwAAQECAgMDEAEAAwEABQEACAEAEf8AAv//AAIBAAf/AAT/AAP/AAHuAwMCAgICAgICAQICAQIBAgECAQEBAQEBAQEBAAIBAAX/AAH/AAH///////////7//v/+//7+//7+/v7+/v7TAI8h/v7/AAEBAQICAgICAgICAgECAQIBAQEBAQEAAQEAAgEAAv8AAv8AAf//////CSQhFQwF//nz6+Tg5fX/AAECAgIDAxAAAQEABAEABgEAGP////8AAgEAAQEACP8AA/8AA+4DAgICAgICAgICAgECAQICAQECAQEBAQEBAQABAQACAQAD/wAC//8AAf////////7//v/+//7+//7+/v7+/v7/0wCPOwEBAAcBAAz/AAP/AAL/AAHuAQQEBAQDAwMDAgICAQEAAv///v7+/v38/fz8/Pz8+xoAAQEAAgEAAwEACf8AAf8ABf8AAf8AAf/HAO85AAEBAAEBAAIBAAIBAA3/AAL/AAH/AAH/8P4CBAQEBAQDAwMCAgEBAAL///7+/v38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AwMBAAP/9/cNAQAH/wAD/wAB/wAC/wAB//QAAf/+/v//AAL/AAH//wAB/wABDAgBAAH/AAL/AAH/AAH//////9AA7ywBAgEBAAEBAQABAQABAQABAQIEAgAD/fP+BgAB//////8BBQkBAgMC///+/fn3EAIACf8AAv8AAv8AAf//8wcG//z9/P3+//8AAf//AAIJBwEAAf8AAv//AAH////////TAO8oAQECAQEBAQABAQEAAgEAAQMDAwAC//n6AQAB/////v8BBA4BAQL+/fz4+fkDFgYABf8ABP8AAv8AAf8AAf//7gkNBgAB//38+vz7/f7//wABBwYAA/8AAf///////////tgA7yECAgEBAgEBAQABAQH//wABAQMFAv/++/3//////v/+/wEZAQAB/fnz+/0BAgoQBQAH/wAD/wAC/wAB/wAB/+UFDg4EAQAC//79/Pr7+/4CAwAD//8AAf///v///v/+3gDvGAICAgICAQIAAf8AAQH//wEAAQEFAf/+//////7+//7+/v8kAQH/+/T7BgcEBAMBAAj/AAP/AAH/AAH/AAH+3QMLEgoDAAEBAAEBAAL+/v399Pv/AAH//wAB/v///v/+/v7+5wDvDgECAgICAgICAwIBAQEBAAH5AAEC///////+/v7+/v7+/zAAAQEAAv7+AwIBAAMBAAL/AAX/AAP/AAH/AAH/+9UCBhAOBQIFAgEBAQEAAf338vkAAf///////v/+/v7+/f/xAO8FAAEBAQICAQIEDAcBAQEBAAH29wAB///+//7+/v/+/v8AAQM1AQABAQACAQAEAQAG/wAE/wAC/wAB///899YCAwQGAwQHBgIGBwH/9/X7AAH/AAH////+//7+/v79/v74AO8E/v8BAQICAgUSCAECAQABAfTx/////v/+/v7+/gACAwQ0AQABAQABAQADAQAK/wAD/wAC//77+P/XBAIDAgMCAgICAgMCAf7/AAP///////7+/v79/v39+ADvBv3/AQICAwIFEggCAQEBAAH08////v7+/v7+/f7/AQMFMQEBAAIBAAMBAAr/AAP/AAL++PIBD9EDBAIDAgMCAgIBAgEBAAEBAAL/AAH///7//v7+/f79/f31AO8I/f8BAwMCAwUSBwIBAQEAAfT0AAH+//7+/v39/v3+AQQELwEBAAIBAAIBAAz/AAL/AAL88/IIEtAEBAMCAwIDAgIBAgEBAQAE/////v/+/v79/f78/fIA7wv8/wIDAwMDBhAIAQEBAQAB9PUAAf///v3+/f39/f4BBAQsAQEAAQEAAwEADP8AA/8AAf748QABENcEBAMDAwIDAgIBAgEBAQAE/////v/+/v3+/f38/e8A7w78/wIEAwMEBRAHAgEBAQAB9PYAAf/+/v79/f39/P4BBAQpAQEAAQEAAwEADP8AA/8AAf/99fUJ4gQEAwMDAwIDAgECAQEBAAEB/wAB/////v/+/f79/f39/OwA7xH8/wMDBAMDBg8HAgEBAQAB9PcAAf/+/v79/f38/f0AAQQFJgEBAAEBAAMBAAz/AAP/AAH///vz++wFBAQDAwIDAgICAgEBAQABAf8AAf////7+/v79/v38/fzpAO8T/AABAwMEBAMFEAYCAQEBAAH0+AAB//7+/v39/P38/QABBAUjAQEAAQEAAwEADP8AA/8AAf8AAf738+8FBAQDAwMCAwICAQIBAQAE/////v7+/f79/f38/OYA7xb8/wQEAwQEBQwGAgEBAQAB+Pn///7+/f39/fz8/AEEBCEBAQACAQACAQAM/wAC/wAC/wAB//z16QYEBAMDAwMCAgICAQIAAQEAAv8AAf7//v7+/v39/fz8/eMA7xj8AAEDBAQEBAMFAwIBAQEAAf///v/+/v39/f38/PwAAQQFHgEBAAIBAAMBAAr/AAP/AAL/AAH///ziBQUDBAMDAwIDAgECAQEAAQH/AAH///7//v3+/f39/Pz84QDvG/z/BAQEBAMEAwICAgEBAAP//v7+/f39/Pz8/AABBAUcAQABAQABAQADAQAK/wAD/wAB/wAC////4QYEBAMEAwIDAwIBAgEBAQAC/////v/9/v3+/fz9+/zfAO8d/P8EBAQEBAMDAwIBAgEAAv////7+/f38/fz7/AABBAUaAQABAQACAQAEAQAH/wAD/wAC/wAB/wAB///jBgQEBAMDAwMCAgICAQEBAAL////+/v7+/f39/fz8/NwA7x78AAEEBAQECAMBAQICAQEAAv////7+/f38/fv8/AABBAUYAAEBAAEBAAIBAAUBAAL/AAX/AAL/AAL/AAH//+UGBAQEAwMDAwMCAgIBAQEAAQEIA/z1/P79/f39/fz8+9sA7yD8AAEDBQUpLgfpz/wBAgEAAv////79/vz9/Pz8/AABBAUVAQEAAQEAAwEADP8AA/8AAf8AAf8AAf/mBgUEBAMDBAIDAgICAQEBAAEKLg394Nr7/f39/f38+/zZAO8h/AABAwUeUCcF5LjhAgEBAAP//v7+/f38/Pz8/AABBAUUAQEAAgEAAwEACv8AA/8AAv8AAf8AAf/oBgUEAwQDAwMDAgICAgEAAhQ5Ef7jxfP9/f39/Pz8/NcA7yL8/wQENUshA+G23QIBAQAD/v/+/f/+/Pr8+/wBBAUTAQABAQACAQAEAQAG/wAE/wAC/wAB/wAB///qBgUEBAMEAwMDAgICAQEBAAEQNRP+58nx/f39/P38+/zWAO8j/P8DBTZBG//evesCAQEBAAH///7+/yMV+9nj+vwAAQUFEgABAQABAQACAQAO/wAC/wAC/wAB///rBgUEBAMEAwMDAgICAgEAAQEEIBEAAe7d9v39/fz9/Pv81QDvI/z/AwYkKxD43uEAAQIBAQH/AAH//v4KSx7+3cXY+QEFBRABAAEBAAEBAAMBAAr/AAP/AAL/AAH/AAH/6wYFBQMEBAMDAwICAgIBAAEB/wIC//z7/f39/P38/Pz81ADvJPv/AwQKCQT+/wEDAQIBAAL////+EVYhAAHixcTxAQUFEAABAQABAQACAQAFAQAD/wAE/wAD/wAB/wAB///tBgUEBAMEAwMDAwICAQEBAAL////+/v39/f38/fz7/NQA7yP7/wIFBAQEAwMDAgIBAQAD//7+D1IiAufIwfACBQYOAQABAQABAQADAQAJ/wAB/wAF/wAB/wAB/+0GBAUDBAQDAwMDAgIBAQEAAv////79/v39/fz8/Pz81ADvI/v+AQQEBAQDBAICAgIAAQEAAf///v4MOR0E79vP6gEFBQ8AAQEAAgEAAgEACv/8/gIBAQAE/wAB/+4FBAQEBAQDAwMDAgIBAQEAAv////7+/f39/fz8/Pz91ADvPAIB//8BAAb/AAH///AECAcGBQMC//78+/n4+PgYAQEAAQEABf//AAL//gICAf//AQEABf/////zAwYHBgYFAwAB/fr6+fn6AAEMAQEBAAEBAAP//gAD//8CAQADAQABAQAD//8AAf7/+gIGBwgICAUB/Pj3+PoAAQnzAQEBAQAD/////wAD/wABAQABAQABAQEABf//AAH/CgMFBwgJCAUB/Pr4+fsAAQTiAQEBAQAD//////8AAf//AAEBAAEBAQEAAgEABxkDBAUGBQQDAf79/Pz8/f7dAQEBAAEBAAL/AAH//wAB////AAIBAAEBAAEBAAIBAAEBAQEBAhsCAgMCAwECAAH///7+/v794gABAQABAQAG/wAB//8AAfwBAAMBAAEBAQEBAQECAgEUAgEBAQEAAQEAAf8AAf////7/6wABAQAJ/wAC//ACAQEBAAEBAAT//wAB/v34+QYJCAYEA//9+/n39/cCFQIBAQEAAQEAAvz3BQQAAf/+AQIBAQABAQABAQAC/wAB/////Pr8AwgHBgUD//37+ff5/xP5AgIBAQABAQAB//z6AgMBAAH+AQIBAQABAQEAA/8AAf/+/v7//gMGBwcGAwH8+vn6/AgV4AICAQEAAQH///39AAEBAQAB/wABAQIAAQEBAQAE//8AAf7/DAABBAQHBwcEAf36+vsAAQQI2gECAQEBAAH///7///8AAv8BAAEBAQEBAAIBAAYBFwIDBAUFBAMAAf/9/Pz+/gAB3gEBAAEBAQAC/wAB////////AQABAQABAQACAQABAQABAQECAQIZAQIDAgICAQAC/v/+/f7+5QABAQEAAQEABf////8AAfwAAwEAAQEAAQEBAgECAQIBEwEBAQEBAQAD/////v//7gADAQAG/wAC/wAB6gICAQEBAQAE///+/PoJ9fcGCggGA//8+vf29gEU/gMFAgIAAQEAAf/u9AITBf/9AAEDAQIBAQABAQAC/////vz9Bvj6BAgHBgIAAfz79/b8CyjaAwMCAgEAAv709wMLBP/+AAEDAQIBAQEAA/////3+/gf7/QMHBwUCAAH9+/r8AhIcywECAgIBAAL9+vwBAwIAAf8BAQIBAQEAAQEAAv8AAf////8Q/gABAwUFBQQAAf77/P4ECQnTAQEBAQEB///9/v8AA/4DAQEBAAEBAQACAQAEAQEXAAECAgQEBAIB//39/v8AAt8BAQEBAAEBAAH/AAH///7///8BAQACAQABAQACAQEBAQIBAhcBAQICAgIBAAL+//7+/v7oAQEAAQEBAQAD/////////AAEAQABAQEBAgECAgECEAEBAQEBAQAC/wAB//7///7xAAEBAAEBAAIBAAH/AAL//wAB/+IDAwIBAQEBAAL///75+QEW9/PzCAkHAwAB+/n29QIUE+r/AQMIBQABAfrpA/8QBP79AAEDAgICAQEAAQH/AAH+/vv8/xP49fgGCAYDAAH8/PfzBBgvxAABAQMFBAEAAfrw/gILBP79AQIDAQICAQAD///+/f7/Efr6/QQIBQMAAfz7+f0LGRu+AAECAQMCAf/8+P0CBAL//wECAQIBAQEBAAL/////AAIW/P4AAQMEBAP//vz9AggLCc0BAQECAQH//v3//wAB////BQABAQEBAQABAQAEAQEBARj/AAEBAwMDAgAB//7+/wABAQHgAQEBAgEBAAL///7//v7/AgACAQABAQACAQEAAQIBAgICFAEBAQIBAgEAAf////7+//7sAQEBAQIBAAP//v///v/7AAQBAQABAQIBAgIBAgINAQEBAQEAAQEAAf///////v/0AAEBAAEBAQABAQAB/wAB////AAH/1QQDAwMCAQEAAf///v78AQIZ+PXvBwsHBAAB+/f09AgQDe4AAf//AgYBAAH68gT/BwAB/fwBBAMDAgIBAQAC//7+/QABAhj59vQECQgE//v79PQHFivGAAL/AgQBAAH79QIAAQUAAf38BAICAwICAQEAAf////7/AAEBGvn4+gIIBwQAAfz49/0OGRi+AQABAQECAwAB/Pr9AAEBAf/+BAEBAgECAQEAAf8AAf8AAf8BAR76+/4BBAQDAAH9+/0ECAsJzQEBAQIBAQH+/v7+/v7//ggAAQEBAQEAAQEAAwEAAQECAhr+//8BAgMBAAH//v8AAQECAeECAQIDAgIBAAH//f79/v7+AgACAQABAQABAQABAQEBAgICAxEAAQEAAQECAQAD///+//7/8AEBAgICAQEB//7//v7+//kAAwEAAQEBAQECAgECAgIKAQEBAQABAQAC/wAB//7////3AAEBAQEBAAEBAAL////////D/wUFAwQCAQAB//79/QoIAhr69vEIDQkF//r18/IIDAfzAAL/+/kCAAH//wX++Pj8/QcBAwQDAwIBAAL+/f8HBgMa+vb1BQwJBQAB+fbz9QUQEeMBAAH/+/wAAQH+AQX8+fr7/goBAgIDAgIBAAL+/wABAwQCIff4+QIJCQUAAfn29vwKEBDRAgAB//4AAQID/v4AAfz7/Pz+DAABAQICAQIBAAL/AAIBAgIl+fn8AAEFBgT//Pn8AQcJB9QCAQICAwIBAf/8/Pv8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9P8AAf8AAf8AAf8AAf////8AAf8AARQBAgICAwEBAAL//v7+/v7yAQEBAQEBAQEBAQEBAAEBAfL/AAP/AAH/AAH/AAH//wAC/xQBAQEBAQEAA////////t0CAAEBAAL99/cJCgL/AAH89woCAQH/AAEB/vf4/f7/AQQHBvn3AgkIAwEBAAMDAf79/QEBAQAB//38/QMFAgAB/vz6CQIBAf8AAv75+/3+/gEEBQT7/AEFBQMCAQH/AQIB/v38AgEBAAL+//8BAQH//v39BwIBAAH/AAL+/P3+//8AAQICAv/+AQICAgICAAIBAQAB///7AQEBAQAB/wAE/////v8DAQEABP///////wADAQEAAgEBAQEBAAEBAAL/AAH/Af8AAgEAA/8AAf8AAf///wABAQEAAgEAA/8AAv//AAH/AAEBAAEBAQABAQABAQAF/wAB/wv+//7///8AAf8AAf8AAf8AAf8AAQMABf8AA/8AAv8ABAEAAQEAAgEACBD//v7+//7//////wAEBP8AAf8AAf8AAf8AEQEAAQEAAQEAAQH6AQEBAQAB8QYL9wEF///99Q8FAwH7AAT+/fX3Ag4D/Pf6//8DAgkKAv8AAQH+//7/AgEBAAL5AgX8AAEDAAH+/fkNAwMAAf3/AQAB/v79+fsBCAL9+/r+AQMDBQgCAAIB//7+/QICAQAC/wAD/wH//v3+CgIBAAH//wAC/v7+/f4BAgH+/v7+AQICAwQCAAIB///+/AIBAQEABf/////+/wYBAQEAA////////wAC//4BAAIBAAEBAgEBAAP///8DAAH/AAf///8AAf//BAABAQABAQAE/wAB//8AAf///wEBAAEBAAEBAAEBAAP/AAH/AAEN/v7//v///wAB//8AAf8AAwT/AAf/AAL/AAH/AAQBAAIBAAMBAAUS/v7+/v7+//////8ABAT/AAH/AAH/AAH/ABEBAAEBAAEBAQAB9QICAQEBAAEHAfzvC////f0LBQQB/vcFAAT++gED//f6/f////4AARMEAAH//////v8CAQIBAAIFAvz3BAAB/v3/CgQEAAH++gQAAv///vwAAQP/+P39/v7/AAEDDQQAAf/////+/QMBAgEAAgIB//wAAf/+/gABCwIBAAH//gEB/////v4AAQH/+QH//v//AQMFAwEAAf////3+AgEBAQEAAQEAAf/////+/wABCAEBAQAE/wAB//4AAf////sBAQACAQABAQIBAAP//v8G/wAB/wAF////AAH//wABBgABAQABAQAF////AAH///0AAQEBAQABAQACAf8AAv8AAf8R/v3+//7/////AAH/AAH/AAIFAAf/AAL/AAH/AAH//wABAQACAQABAQAFAQABARL//f7+/v7+////AAH/AAMEAAH//wAB/wAC/wAPAQABAQABAQEAAQHuAwIBAgEBBQMAAfIC///+BgcDBf/79A4ABP/////+8gv/+fv+//8OA/////7+/f8DAgIBAQIEA/73AAH//v8DCgMC//z7CAEAAv///wAB//7zBwL9/P39AAEKAwAB//7//v3/AgICAQECAgL+/P7//gABAQwBAf/+AAEDAQAC///////+9QQDAAH+/v4AAQQDAAL+//3+AQEBAgEBAQABAf/+/v///wELAQABAQACAQH/AAH////////2AwECAAL/AAEBAQAC//7//gz+//8AAf8AA/////8AAf8AAQgBAQABAQABAQAC//8AAf/////6AQEBAAEBAAEBAAP/AAL/AAEU/f79/v7//////wAB/wADBQAJ/wAB/wAB/wAB/gACAQACAQACAQACAQABAQABFP7+/v79/v7//v8AAf8AAwQAAf8AAf8AAf8AAf8ADgEAAQEAAQEBAAEBAeEEAwMCAQACBgP6+/79/QYTAfnv/gwRAAP/AAH////95g8VAv/79vgBAf/+/v78/f8EAwICAgABAgMC+/z9/v8FEgAB/ff+BgsBAAL//wAB//796gwPAwAB/Pn6/wAC/v79/f0DAwIBAgECAQL//P3+/wABAxIAAf/+/gIEAgAC/wAB///+/u0IBwQB/v38/gAC//79/v0HAAEBAQIBAQEAAf7+/v//AQEOAQEAAgEBAQAC/////v//8gMDAgIAAf///wAB/////v//Ef7+/gAB/wAC//////8AAwoBAQABAQABAQAD///////++QABAQIBAAIBAAL/AAH/AAMY/f39/f7+//////8ABAYACf//AAH/AAH//gADAQABAQACAQACAQEAAQEV/v7+/f79/v7///8ABAT//wAB/wAB/wAD/wAEAQAD/wABAQACAQABAQEBAQABAc4BBAUEBgMB+QAB/v38/PwCLAIAAf0EAQEAAf8AAv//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+/n7+fn7Cf4JEQr99vv//P78/Pn/BBMCAQABAQABAQAC/wAB/////v7rBwIGBgUDBAYF+/b5+vn+GAEFCAX++Pj8/gAB/vv8/v8LAQEBAQEAA/8AAf///v/+9wICAwQEBQYGA/34+fv9AAEe/f8AAv/8/P3+//7+/v7/AAEBAQEBAAEBAAL/////////AgABAQECAwMEAwH//f7+AAEBF/79/v39/v3+/v7///////0AAQEAAQEABf//AAH//wABBQEAAQEBAQECAQEAAgEAAQEAARH+//7+/f7+/f7//v8AAf//AAP/AAX/AAYDAAMBAAEBAQEAAQEBAAEBAALX+QcPG+4CAgAB/fz6+Pf/CRUCAQABAQACAf8AAv//AAH+/+MKCQcGBQQCAhPy8vn5+Pn//RInGePp/v/+/fv4+P8GFQIBAAEBAAb//////uYICQcGBQUCChj05/T5+fsLBhUbDvHm9PwBAwAB+PX7AhABAQEAAQEABP8AAf///v7wAwYGBgQFBxAP+Ozw+Pr+GQQJCgb89PT7AgT/+/n7/AQCAQEBAAEBAAH/AAH///////4AAgEDAwUFCAkF/fb2+f0AARz+/wEAAf78/P3/AAH//f39/vwBAQEAAQEABP///////ggBAAEBAgIEBAMB//3+/gABART+/f79/v79/v7//v/////7AAEBAAIBAAP/AAH/AAH//wABBwABAQEBAQECAQABAQACAQABAQ///v7+/v7+/f/+//4AAf//AAH/AAj/AAUCAQACAQEAAQEBAAEBAQACAQAB2PkKayyi3gIAAf77/fX3/wkSAQEBAAEBAAT/AAH////+5wsICAYGBAIOSuy1+Pn4+AIBKD0dzM76/gEGD+7q+QUQAgEBAAEBAAT//wAB///+6ggJBwYFBQMaL/HQ6Pf4+w4OHR4N693v/QcQCPTs8/0JAQEBAQAF/wAB/////vkCAgYFBQYIFhT55+r0+v8bBgoLBPry9PwGCAL69/f7/AEBAQEBAAP/AAH///7//gkAAf8BAwQGCAoG/fb2+PwAARr/AAL//v38/gAC//79/f33AQABAQEBAAP//wAB///+/w0AAgEBAgQDAwL//f7+AAEBEv7+/v3+/v3//v7///7///oAAQEAAgEABP8AAf//AAH/CAEBAAEBAQIBAQEAAgEAAgEO/v/+/v7+/v7+///+/wAB//8ACv8AA/8DAAEBAAEBAAEBAQABAQEAAQEAA9n4DmYZpu4CAAH+B0rYvf4KDgEBAQEABf8AAf////7qCwkHBwYEAgMn99f5+Pj5AQEsNRLN2P0AAQEiKufM6AUMAQEBAAEBAAT/AAH////+8AgHBgcFBAQMH/jg7/f4+hAQHBkH6uHy/w4bEfTl6fcCAQEBAQABAQAB/wAB//8AAf///gX9AQQFBQUHDxD87e70+f8cBgoIAvnz9v8ICgX89vX49QECAQEAAQEAAf//////////Ev79AAEBBAUHCAb++Pf5/AABGf4AAf8AAf39/f8AAQEAAf79/f3zAQABAQEBAAL/AAH///////8RAAMBAQMDAwH///7/AAEBEP7+/f7+/v7+//7//////vkAAQEAAQEAAQEAAv8AAf//AAH/AAEJAAEBAAEBAQEBAQEAAQEAAQEAAQEM///+/v7//v7+//7/////AAv/AAP/AwACAQABAQEAAQEBAAIBAAIB1/gIFwAB/QQCAAH9GmfkkPELDAIAAQEBAAX/AAH/////6gsJCAcGBAMAAf/8+/r4+PkAAQUXHAbi8wABBAABMTbtytT9BwIBAQABAQAD//4AA//++QMEBwYGBAMDB/z19vj4/BANExAC7ez6AAEPHxb55+Xx+gIBAQEAA/////8AAv//Efn9AgUFAwYHCP329Pf6/hwFBwX/+vb5AQgLBv749vfuAQIBAAEBAf///////wAB//8a/Pz+AQIFBQYD//v5+/0AARf+/wAB/v79/v8BAQAB//79/fABAQABAQEAAv8AAf////8AAf8TAAH/AAIBAwICAQAB////AAEBD/7+/v7+/v7+//////7///gBAAEBAAEBAAX//wAB//8KAAEBAAEBAQEBAAEBAQACAQABAQv////+/v7//v7///7/AAH//wACAQAI/wAB/wABAgABAQABAQABAQEAAQEAAQEAAwHV+gQKBAQEAgAB/Qo/+NnVBgwBAQEAAQEAA/34AgQBAAH+7ggJBwcGBAMAAf/8+/r4+fv/AQcGAf4AAQEBASAo/Ofe7wMCAQEBAAEBAAH//PsBAgIAAf8D+gIHBwUEAwH//fv5+fn9DwcKBv729v4CDBoSAAHy7PDxAQEBAQEAAf///f7/AQEAAhz0+QEEBAQDAwL++/n6+/4aAwMC/vv6/AEICgYAAfv4+OkBAQEBAQAB/////v8AAf8AAf8g+/r+AAECAwQEAv/9+/z+ARb+/v/+/v7+AAEBAQAB///9/u4BAQEAAQEAAv8AAf//AAH///8W////AAEBAgIBAQAB/wAB/wEBDv7+/v7+/v/+//////////gAAQEBAAEBAAX//wAB//8JAQABAQABAQEAAQEBAAEBAAEBAAEBC/7///7//v7//v///////wAEAQAG/wAC/wABAQEAAQEAAQEAAQEAAQEAAQEABLAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AKQ==";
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

export function squareFrame(width: number, height: number, zoom: number) {
  const size = Math.min(width, height) / Math.max(1, Math.min(3, zoom));
  return { left: (width - size) / 2, top: (height - size) / 2, size };
}

export function frameImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  zoom: number,
  mirrored: boolean,
  size: number,
  inset = 0,
) {
  const frame =
    source instanceof HTMLVideoElement
      ? squareFrame(source.videoWidth, source.videoHeight, zoom)
      : squareFrame(source.naturalWidth, source.naturalHeight, zoom);
  if (
    !frame.size ||
    (source instanceof HTMLVideoElement
      ? source.readyState < 2
      : !source.complete)
  )
    return false;
  ctx.save();
  // Fill transparent pixels rather than blending them over a previous photo.
  ctx.fillStyle = "#faf9f4";
  ctx.fillRect(inset, inset, size, size);
  if (mirrored) {
    ctx.translate(size + 2 * inset, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    source,
    frame.left,
    frame.top,
    frame.size,
    frame.size,
    inset,
    inset,
    size,
    size,
  );
  ctx.restore();
  return true;
}

// Expose only a centre crop. Drawing the source strips EXIF and location data.
export function exposeFilm(
  source: HTMLImageElement | HTMLVideoElement,
  mirror: boolean,
  values: Settings,
) {
  const sheet = document.createElement("canvas");
  sheet.width = 1000;
  sheet.height = 1200;
  const g = sheet.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#faf9f4";
  g.fillRect(0, 0, 1000, 1200);
  if (!frameImage(g, source, Number(values.zoom), mirror, 900, 50)) return;
  const pixels = g.getImageData(50, 50, 900, 900);
  const data = pixels.data;
  const warm = values.film === "warm",
    mono = values.film === "mono";
  // Dye response, gentle lens falloff and correlated grain on the print only.
  for (let i = 0; i < data.length; i += 4) {
    const x = (((i / 4) % 900) - 450) / 450,
      y = (Math.floor(i / 3600) - 450) / 450;
    const d = x * x + y * y;
    const light = 1 - d * 0.062 + (values.flash ? 0.16 / (1 + d * 2) : 0);
    const noise = (Math.random() - 0.5) * Number(values.grain) * 0.32;
    const r = data[i],
      b = data[i + 2],
      green = data[i + 1];
    const grey = 0.26 * r + 0.63 * green + 0.11 * b;
    data[i] = (mono ? grey : warm ? r * 0.96 + 12 : r) * light + noise + 3;
    data[i + 1] =
      (mono ? grey : warm ? green * 0.94 + 3 : green) * light + noise + 3;
    data[i + 2] = (mono ? grey : warm ? b * 0.82 + 4 : b) * light + noise + 3;
  }
  g.putImageData(pixels, 50, 50);
  g.strokeStyle = "#15131233";
  g.lineWidth = 2;
  g.strokeRect(50, 50, 900, 900);
  g.fillStyle = "#28292a";
  g.textAlign = "center";
  g.font = "italic 58px Georgia,serif";
  g.fillText(String(values.caption).slice(0, 32), 500, 1088, 860);
  return sheet;
}

export function filmProgress(seconds: number) {
  const progress = (start: number, length: number) =>
    Math.min(1, Math.max(0, (seconds - start) / length));
  const lift = progress(1.06, 0.84);
  return {
    feed: progress(0.19, 0.92),
    lift: lift * lift * (3 - 2 * lift),
    reveal: progress(1.15, 1.36),
    shutter: progress(0.07, 0.09),
    done: seconds >= 2.52,
  };
}

export function shutterSound() {
  let audio: AudioContext | undefined;
  return {
    shoot() {
      if (!window.AudioContext) return;
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") void audio.resume().catch(() => {});
        const rate = audio.sampleRate,
          buffer = audio.createBuffer(1, Math.floor(rate * 1.16), rate);
        const data = buffer.getChannelData(0);
        let phase = 0,
          low = 0;
        for (let i = 0; i < data.length; i++) {
          const t = i / rate,
            n = Math.random() * 2 - 1;
          low += 0.15 * (n - low);
          const snap =
            Math.exp(-t * 116) +
            (t > 0.082 ? 0.82 * Math.exp(-(t - 0.082) * 100) : 0);
          const motor = Math.max(
            0,
            Math.min(1, (t - 0.18) * 18, (1.13 - t) * 19),
          );
          phase +=
            (2 * Math.PI * (82 + motor * 30 + Math.sin(t * 24) * 1.6)) / rate;
          data[i] =
            (n * 0.42 + Math.sin(t * 1830) * 0.29) * snap +
            motor *
              (low * 0.104 +
                0.023 * Math.sin(phase) +
                0.012 * Math.sin(phase * 5));
        }
        const node = audio.createBufferSource();
        node.buffer = buffer;
        node.connect(audio.destination);
        node.start();
      } catch {
        /* Audio may be disabled by the host. */
      }
    },
    dispose() {
      if (audio) void audio.close().catch(() => {});
      audio = undefined;
    },
  };
}

export type CameraIO = {
  source?: HTMLVideoElement | HTMLImageElement;
  mirror: boolean;
  view: () => void;
  stop: () => void;
  output: (frame?: HTMLCanvasElement) => void;
  busy: (printing: boolean) => void;
};

export function instantCameraModel(io: CameraIO) {
  return objectStage(10.25, 8.65, (s) => {
    const {
      scene,
      group,
      finish,
      box,
      add,
      disc,
      plane,
      artwork,
      ink,
      rubber,
      chrome,
      hidden,
      values: v,
    } = s;
    const body = group(scene);
    body.rotation.order = "YXZ";
    const chalk = finish(0xf3ede1, 0.09, 0.34),
      lower = finish(0x24252a, 0.12, 0.42),
      metal = finish(0x55565b, 0.83, 0.24),
      red = finish(0xe32c17, 0.2, 0.25),
      glass = finish(0x16212e, 0.56, 0.1);
    const basic = (color: number) =>
      s.keep(new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const signal = basic(0x9fff87),
      off = basic(0x37281d),
      ivory = basic(0xf9f4e9);
    const rig = group(body);
    function face(
      parent: THREE.Group,
      r: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      part = "",
    ) {
      const m = disc(parent, r, d, mat, x, y, z, part);
      m.rotation.x = Math.PI / 2;
      return m;
    }
    function ring(
      parent: THREE.Group,
      r: number,
      thickness: number,
      z: number,
      mat: THREE.Material,
    ) {
      return add(
        parent,
        new THREE.TorusGeometry(r, thickness, 10, 96),
        mat,
        0,
        0,
        z,
      );
    }
    function lettering(
      parent: THREE.Group,
      label: string,
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      color: string,
      font = "bold 85px Arial",
    ) {
      const mark = artwork(640, 120);
      const c = mark.ctx;
      c.fillStyle = color;
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(label, 320, 60, 628);
      return plane(parent, w, h, mark.mat, x, y, z);
    }
    // Stacked injection-moulded shells, film door, chamfered shoulder and strap mounts.
    box(rig, 7.68, 4.4, 3.33, 0.45, chalk, 0, 0.78, -0.38, "body");
    box(rig, 7.6, 4.26, 0.69, 0.31, lower, 0, 0.77, -2.1, "body");
    box(rig, 7.69, 1.7, 5.12, 0.26, lower, 0, -1.96, 0.1, "body");
    box(rig, 7.64, 0.48, 5.02, 0.19, rubber, 0, -2.66, 0.1, "body");
    box(rig, 7.54, 0.17, 4.92, 0.08, ink, 0, -2.85, 0.1);
    const ramp = group(rig, 0, -1.01, 1.77);
    ramp.rotation.x = -1.135;
    box(ramp, 7.66, 1.94, 0.55, 0.22, chalk, 0, 0, 0, "body");
    box(rig, 7.63, 0.51, 1.45, 0.21, chalk, 0, -1.19, 1.88, "body");
    const shades = [0x2695cf, 0x42ab6d, 0xf7c224, 0xff721d, 0xe43432];
    shades.forEach((col, i) => {
      const mat = finish(col, 0.04, 0.48);
      const x = (i - 2) * 0.235;
      // Follow the sloped shoulder around the rounded lip of the door.
      const profile = [
        [-0.21, 1.294],
        [-0.468, 1.294],
        [-0.924, 2.266],
        [-0.924, 2.395],
      ];
      for (let j = 1; j <= 10; j++) {
        const a = (j * Math.PI) / 20;
        profile.push([
          -1.145 + 0.221 * Math.cos(a),
          2.395 + 0.221 * Math.sin(a),
        ]);
      }
      profile.push([-1.24, 2.616]);
      const geo = new THREE.PlaneGeometry(0.235, 1, 1, profile.length - 1);
      const pos = geo.attributes.position;
      profile.forEach(([y, z], row) => {
        pos.setXYZ(2 * row, x - 0.1175, y, z);
        pos.setXYZ(2 * row + 1, x + 0.1175, y, z);
      });
      geo.computeVertexNormals();
      add(rig, geo, mat);
    });
    box(rig, 7.4, 1.0, 0.29, 0.13, ink, 0, -2.036, 2.578, "body");
    box(rig, 6.68, 0.395, 0.129, 0.062, rubber, 0, -1.957, 2.712);
    box(rig, 6.33, 0.065, 0.07, 0.031, metal, 0, -1.848, 2.766);
    box(rig, 6.32, 0.06, 0.07, 0.024, lower, 0, -2.09, 2.766);
    for (const side of [-1, 1]) {
      for (const z of [-1.6, 1.68])
        disc(rig, 0.365, 0.18, rubber, side * 3.07, -2.94, z);
      box(rig, 0.21, 0.65, 0.6, 0.1, ink, side * 3.813, 0.84, -1.45, "body");
      const lug = add(
        rig,
        new THREE.TorusGeometry(0.283, 0.054, 8, 32),
        chrome,
        side * 3.987,
        0.73,
        -1.45,
      );
      lug.rotation.y = 0.63 * side;
      for (let i = 0; i < 10; i++)
        box(
          rig,
          0.037,
          0.53,
          0.04,
          0.018,
          ink,
          side * 3.841,
          -2.1,
          -1.39 + i * 0.196,
        );
      face(rig, 0.082, 0.029, metal, side * 3.497, -2.07, 2.734);
      box(
        rig,
        0.106,
        0.019,
        0.012,
        0,
        rubber,
        side * 3.497,
        -2.07,
        2.752,
      ).rotation.z = side * 0.72;
    }
    // Raised flash with a fluted diffuser, meter and linking status light.
    const flash = group(rig, -2.49, 1.99, 1.31);
    box(flash, 2.065, 1.255, 0.32, 0.145, lower, 0, 0, 0, "flash");
    box(flash, 1.94, 1.125, 0.204, 0.09, metal, 0, 0, 0.094);
    box(flash, 1.8, 0.994, 0.12, 0.058, chrome, 0, 0, 0.16);
    const diffuser = artwork(512, 256),
      dg = diffuser.ctx;
    const lensTint = dg.createLinearGradient(0, 0, 0, 256);
    for (const [t, c] of [
      [0, "#b6c1c1"],
      [0.16, "#fafffa"],
      [0.36, "#bcc1bb"],
      [0.47, "#8e918c"],
      [0.54, "#fcfcf4"],
      [0.61, "#d2d6cb"],
      [0.92, "#ffffff"],
      [1, "#acaca5"],
    ] as const)
      lensTint.addColorStop(t, c);
    dg.fillStyle = lensTint;
    dg.fillRect(0, 0, 512, 256);
    for (let x = 1; x < 512; x += 14) {
      dg.fillStyle = "#0002";
      dg.fillRect(x, 0, 4, 256);
      dg.fillStyle = "#fff9";
      dg.fillRect(x + 5, 0, 2, 256);
    }
    for (let y = 0; y < 256; y += 10) {
      dg.fillStyle = "#292c3029";
      dg.fillRect(0, y, 512, 2);
    }
    plane(flash, 1.729, 0.91, diffuser.mat, 0, 0, 0.223, "flash");
    const lamp = face(rig, 0.075, 0.07, signal, -3.32, 1.111, 1.32);
    lettering(
      rig,
      "FLASH",
      0.94,
      0.18,
      -2.633,
      1.105,
      1.31,
      "#535354",
      "bold 105px monospace",
    );
    const flare = s.pool(flash, 6.4, 5.3, 0, 0, 0.53, "#ffffff", 0);
    flare.material.blending = THREE.AdditiveBlending;
    const burst = new THREE.PointLight(0xfff8e8, 0, 12, 1.4);
    burst.position.set(0, 0.18, 1.4);
    flash.add(burst);
    // Shutter cap travels inside its fixed black collar.
    const button = group(rig, -2.52, 0.13, 1.29);
    face(button, 0.72, 0.12, ink, 0, 0, 0.044);
    face(button, 0.63, 0.185, rubber, 0, 0, 0.107);
    ring(button, 0.608, 0.026, 0.206, metal);
    const plunger = group(button);
    face(plunger, 0.547, 0.195, red, 0, 0, 0.23);
    const top = add(
      plunger,
      new THREE.SphereGeometry(0.548, 64, 32),
      red,
      0,
      0,
      0.325,
    );
    top.scale.z = 0.145;
    face(button, 0.805, 0.4, hidden, 0, 0, 0.257, "shutter");
    // Glass viewfinder and inlaid nameplate.
    const finder = group(rig, 2.581, 1.934, 1.302);
    box(finder, 1.6, 1.46, 0.36, 0.166, ink, 0, 0, 0, "finder");
    box(finder, 1.35, 1.197, 0.16, 0.076, metal, 0, 0, 0.128);
    box(finder, 1.22, 1.11, 0.14, 0.058, rubber, 0, 0, 0.173);
    const screen = artwork(320, 320);
    screen.ctx.fillStyle = "#1c2a35";
    screen.ctx.fillRect(0, 0, 320, 320);
    plane(finder, 0.98, 0.98, screen.mat, 0, 0, 0.247, "finder");
    for (const sign of [-1, 1]) {
      face(rig, 0.229, 0.068, ink, 2.54 + 0.36 * sign, 0.78, 1.337);
      face(rig, 0.162, 0.038, glass, 2.54 + 0.36 * sign, 0.78, 1.376);
      face(rig, 0.046, 0.012, chrome, 2.51 + 0.36 * sign, 0.813, 1.398);
    }
    box(rig, 1.965, 0.782, 0.071, 0.035, ink, 2.523, 0.013, 1.312);
    lettering(
      rig,
      "swaykit",
      1.817,
      0.5,
      2.52,
      0.122,
      1.351,
      "#fff",
      "bold 116px Arial",
    );
    lettering(
      rig,
      "I N S T A N T   0 1",
      1.65,
      0.186,
      2.52,
      -0.181,
      1.351,
      "#fdf7ea",
      "bold 56px monospace",
    );
    box(rig, 2.3, 0.038, 0.47, 0.015, ink, 1.688, 2.983, -0.395);
    const counter = artwork(640, 130);
    plane(rig, 2.18, 0.43, counter.mat, 1.69, 3.007, -0.395).rotation.x =
      -Math.PI / 2;
    for (let i = 0; i < 7; i++)
      disc(rig, 0.049, 0.024, metal, -2.85 + i * 0.155, 2.982, -0.33);
    // Telescoping barrel. The knurled ring turns while the optical stack extends.
    const socket = group(rig, 0, 0.93, 1.257);
    face(socket, 1.551, 0.22, ink, 0, 0, 0.089);
    face(socket, 1.481, 0.24, metal, 0, 0, 0.181);
    face(socket, 1.457, 0.23, rubber, 0, 0, 0.272);
    const lens = group(socket);
    face(lens, 1.321, 0.83, lower, 0, 0, -0.449);
    face(lens, 1.416, 0.427, ink, 0, 0, 0.087);
    const grip = group(lens);
    for (let i = 0; i < 84; i++) {
      const theta = (i * Math.PI) / 42;
      box(
        grip,
        0.046,
        0.063,
        0.327,
        0,
        lower,
        1.421 * Math.cos(theta),
        1.421 * Math.sin(theta),
        0.086,
      ).rotation.z = theta;
    }
    ring(lens, 1.351, 0.026, 0.296, chrome);
    face(lens, 1.3, 0.13, rubber, 0, 0, 0.29);
    const type = artwork(768, 768),
      g = type.ctx;
    g.translate(384, 384);
    g.fillStyle = "#f1f0e8";
    g.font = "bold 34px monospace";
    g.textAlign = "center";
    for (const [text, start] of [
      ["S W A Y K I T   •   O P T I C S", 0],
      ["1 : 2 . 8    3 5 – 1 0 5 m m", Math.PI],
    ] as const) {
      for (let i = 0; i < text.length; i++) {
        g.save();
        g.rotate(start + (i - (text.length - 1) / 2) * 0.072);
        g.fillText(text[i], 0, -309);
        g.restore();
      }
    }
    for (const a of [-1, 1]) {
      g.beginPath();
      g.arc(a * 321, 0, 8, 0, 2 * Math.PI);
      g.fill();
    }
    plane(lens, 2.63, 2.63, type.mat, 0, 0, 0.361);
    ring(lens, 0.954, 0.034, 0.372, metal);
    face(lens, 0.921, 0.044, glass, 0, 0, 0.357);
    for (let i = 0; i < 6; i++)
      ring(lens, 0.896 - 0.019 * i, 0.011, 0.389, ink);
    // Curved coating reflections and a seven-blade iris behind the front element.
    const optic = artwork(512, 512);
    const o = optic.ctx;
    o.translate(256, 256);
    const gradient = o.createRadialGradient(14, -38, 18, 0, 0, 254);
    for (const [r, colour] of [
      [0, "#06060b"],
      [0.44, "#070711"],
      [0.59, "#212039"],
      [0.7, "#161925"],
      [0.88, "#142f36"],
      [1, "#030308"],
    ] as const)
      gradient.addColorStop(r, colour);
    o.fillStyle = gradient;
    o.beginPath();
    o.arc(0, 0, 254, 0, Math.PI * 2);
    o.fill();
    for (let j = 0; j < 13; j++) {
      o.strokeStyle = j % 2 ? "#baeefe20" : "#101d32";
      o.lineWidth = 1.7;
      o.beginPath();
      o.arc(0, 0, 251 - j * 4, 0, Math.PI * 2);
      o.stroke();
    }
    plane(lens, 1.61, 1.61, optic.mat, 0, 0, 0.401);
    const iris = group(lens, 0, 0, 0.405);
    add(iris, new THREE.CircleGeometry(0.433, 7), basic(0x010205));
    const gleam = artwork(512, 512),
      c = gleam.ctx;
    c.translate(256, 256);
    for (const [r, x, y, col] of [
      [208, -111, -185, "#b1dff6bb"],
      [112, 135, 152, "#6c4bc188"],
      [64, -104, 29, "#2aada899"],
      [21, -59, -66, "#fff9"],
    ] as const) {
      const light = c.createRadialGradient(x, y, 1, x, y, r);
      light.addColorStop(0, col);
      light.addColorStop(1, "#ffffff00");
      c.fillStyle = light;
      c.beginPath();
      c.arc(0, 0, 241, 0, Math.PI * 2);
      c.fill();
    }
    c.lineWidth = 13;
    c.strokeStyle = "#ffffffa9";
    c.beginPath();
    c.arc(0, 0, 184, 3.74, 4.51);
    c.stroke();
    const highlight = plane(lens, 1.57, 1.57, gleam.mat, 0, 0, 0.415);
    highlight.renderOrder = 2;
    face(lens, 1.456, 0.61, hidden, 0, 0, 0.11, "lens");
    const mark = box(grip, 0.071, 0.138, 0.019, 0.005, ivory, 0, 1.3, 0.367);
    mark.rotation.z = 0.02;
    const floor = group(scene, 0, -3.23, -4);
    s.pool(floor, 11.94, 2.35, 0, 0, 0, "#191619", 0.34);
    s.pool(floor, 8.83, 1.1, 0, 0, 0.1, "#111112", 0.47);
    const paper = group(scene);
    const print = artwork(1000, 1200);
    const base = basic(0xfaf9f3);
    box(paper, 1, 1, 0.027, 0.012, base, 0, 0, 0, "print");
    const image = plane(paper, 1, 1, print.mat, 0, 0, 0.017, "print");
    const backing = s.pool(
      paper,
      1.29,
      1.28,
      0.014,
      -0.043,
      -0.11,
      "#07080b",
      0.46,
    );
    backing.renderOrder = -1;
    const emulsion = basic(0x28332e);
    emulsion.transparent = true;
    emulsion.depthWrite = false;
    const coating = plane(paper, 0.9, 0.75, emulsion, 0, 0.08333, 0.022);
    coating.renderOrder = 3;
    image.renderOrder = 2;
    paper.visible = false;
    const sounds = shutterSound();
    let started = 0,
      elapsed = -1,
      shots = 0,
      hasPrint = false,
      enlarged = false,
      held = 0;
    let zoom = Number(v.zoom),
      yaw = -0.32,
      pitch = 0.218,
      rock = 0,
      startZoom = zoom,
      originX = 0,
      originY = 0;
    let targetYaw = yaw,
      targetPitch = pitch,
      shift = 0,
      tilt = 0;
    let dx = 0,
      dy = 0,
      fromX = 0,
      fromY = 0;
    let oldSource: CameraIO["source"],
      lastZoom = -1,
      lastFrame = -1;
    const clamp = THREE.MathUtils.clamp;
    function sync() {
      chalk.color.set(
        v.finish === "graphite"
          ? 0x333339
          : v.finish === "mint"
            ? 0xaad2c2
            : v.finish === "coral"
              ? 0xec7052
              : 0xf2eee4,
      );
      lamp.material = v.flash ? signal : off;
      const g = counter.ctx;
      g.fillStyle = "#101116";
      g.fillRect(0, 0, 640, 130);
      g.fillStyle = "#ff8551";
      g.textAlign = "center";
      g.font = "bold 91px monospace";
      g.fillText("FILM   " + String(shots).padStart(2, "0"), 320, 93);
      counter.texture.needsUpdate = true;
    }
    function clear() {
      hasPrint = enlarged = false;
      elapsed = -1;
      paper.visible = false;
      dx = dy = 0;
      print.ctx.clearRect(0, 0, 1000, 1200);
      print.texture.needsUpdate = true;
      io.output();
      io.busy(false);
    }
    function take() {
      if (!io.source || elapsed >= 0) return;
      const frame = exposeFilm(io.source, io.mirror, v);
      if (!frame) return;
      if (v.sound) sounds.shoot();
      elapsed = 0;
      started = performance.now();
      shots++;
      hasPrint = false;
      enlarged = false;
      dx = dy = 0;
      io.busy(true);
      io.output(frame);
      print.ctx.drawImage(frame, 0, 0);
      print.texture.needsUpdate = true;
      sync();
    }
    function setZoom(z: number) {
      s.set({ zoom: clamp(Math.round(z * 10) / 10, 1, 3) });
    }
    function toggleFlash() {
      s.set({ flash: !v.flash });
      sync();
    }
    function frame() {
      const source = io.source;
      if (!source) {
        if (oldSource) {
          screen.ctx.fillStyle = "#101620";
          screen.ctx.fillRect(0, 0, 320, 320);
          screen.texture.needsUpdate = true;
          oldSource = undefined;
        }
        return false;
      }
      const live = source instanceof HTMLVideoElement;
      const changed =
        oldSource !== source ||
        v.zoom !== lastZoom ||
        (live && source.currentTime !== lastFrame);
      if (
        changed &&
        frameImage(screen.ctx, source, Number(v.zoom), io.mirror, 320)
      ) {
        oldSource = source;
        lastZoom = Number(v.zoom);
        lastFrame = live ? source.currentTime : 0;
        screen.texture.needsUpdate = true;
      }
      return live;
    }
    sync();
    return {
      sync,
      press(e) {
        originX = targetYaw;
        originY = targetPitch;
        startZoom = Number(v.zoom);
        fromX = dx;
        fromY = dy;
        if (e.part === "shutter") held = 1;
      },
      drag(e) {
        if (e.part === "lens") setZoom(startZoom + (e.dx + e.dy) * 0.65);
        if (e.part === "body") {
          targetYaw = clamp(originX + e.dx * 0.27, -0.84, 0.84);
          targetPitch = clamp(originY - e.dy * 0.19, -0.27, 0.52);
        }
        if (e.part === "print" && hasPrint) {
          dx = clamp(fromX + e.dx, -4.95, 0.42);
          dy = clamp(fromY + e.dy, -0.78, 2.15);
        }
      },
      release(e, cancelled) {
        held = 0;
        if (cancelled) return;
        if (e.part === "shutter") take();
        if (e.moved) return;
        if (e.part === "flash") toggleFlash();
        if (e.part === "finder") io.view();
        if (e.part === "lens")
          setZoom(startZoom >= 3 ? 1 : Math.floor(startZoom) + 1);
        if (e.part === "print" && hasPrint) {
          enlarged = !enlarged;
          dx = dy = 0;
        }
        if (e.part === "body") {
          targetYaw = -0.32;
          targetPitch = 0.218;
        }
      },
      key(name) {
        if (name === "source") lastZoom = -1;
        if (["shoot", "Enter", " "].includes(name)) take();
        if (name === "clear") clear();
        if (name === "flash") toggleFlash();
        if (name === "enlarge" && hasPrint) {
          enlarged = !enlarged;
          dx = dy = 0;
        }
        if (name === "Home") {
          targetYaw = -0.32;
          targetPitch = 0.218;
          setZoom(1);
        }
        if (name === "ArrowUp" || name === "ArrowRight")
          setZoom(Number(v.zoom) + 0.1);
        if (name === "ArrowDown" || name === "ArrowLeft")
          setZoom(Number(v.zoom) - 0.1);
      },
      draw(dt, press, reduced) {
        const live = frame();
        const running = elapsed >= 0;
        // Match the motor and exposure to wall time, including on slower GPUs.
        if (running)
          elapsed = reduced ? 3 : (performance.now() - started) / 1000;
        const p = filmProgress(hasPrint ? 3 : Math.max(0, elapsed));
        const approach = (n: number, t: number, k = 16) =>
          reduced ? t : THREE.MathUtils.damp(n, t, k, dt);
        zoom = approach(zoom, Number(v.zoom));
        yaw = approach(yaw, targetYaw);
        pitch = approach(pitch, targetPitch);
        tilt = approach(tilt, enlarged ? 1 : 0, 12);
        shift = approach(shift, running || hasPrint ? 1 : 0, 6);
        rock = approach(rock, held || (running ? 1 - p.shutter : 0), 36);
        plunger.position.z = -0.147 * rock;
        const flashPower =
          running && v.flash && !reduced
            ? Math.exp(-Math.max(0, elapsed - 0.049) * 24)
            : 0;
        burst.intensity = flashPower * 64;
        flare.material.opacity = flashPower;
        diffuser.mat.color.setScalar(v.flash ? 1 : 0.48);
        iris.scale.setScalar(1 - 0.97 * rock);
        iris.rotation.z = 0.82 * rock;
        body.rotation.set(pitch + 0.028 * rock, yaw, -0.031 - 0.016 * rock);
        body.scale.setScalar(1 - 0.32 * shift);
        body.position.set(0.14 - 1.97 * shift, 0.19 + 0.93 * shift, 0);
        floor.position.set(
          body.position.x,
          body.position.y - 3.37 * body.scale.x,
          -4,
        );
        floor.scale.setScalar(body.scale.x);
        lens.position.z = 0.383 + 0.304 * (zoom - 1);
        grip.rotation.z = 0.63 - (zoom - 1) * 1.56;
        highlight.position.x = -(yaw + 0.32) * 0.072;
        highlight.position.y = (pitch - 0.218) * 0.081;
        if (running || hasPrint) {
          const w = 5.24,
            h = w * 1.2;
          paper.visible = p.feed > 0;
          const ease = p.lift;
          // Slide a growing section of film out of the real slot. Once free,
          // swing it toward the viewer and let it settle beside the camera.
          const angle = -1.19 + Math.min(0.24, p.feed * 0.25) - pitch + 0.218;
          const start = body.localToWorld(new THREE.Vector3(0, -1.977, 2.793));
          const length = Math.max(0.001, p.feed) * h * body.scale.x;
          paper.quaternion.copy(body.quaternion);
          paper.rotateX(angle);
          const dir = new THREE.Vector3(0, -1, 0).applyQuaternion(
            paper.quaternion,
          );
          paper.position.copy(start).addScaledVector(dir, length / 2);
          const end = new THREE.Vector3(
            (2.259 + dx) * (1 - tilt),
            (-0.694 + dy) * (1 - tilt),
            8,
          );
          paper.position.lerp(end, ease);
          paper.position.z += 1.1 * Math.sin(ease * Math.PI);
          const swing = 0.141 * Math.sin(ease * Math.PI);
          paper.quaternion.slerp(
            new THREE.Quaternion().setFromEuler(
              new THREE.Euler(-swing, swing, -0.117 * (1 - tilt) - swing),
            ),
            ease,
          );
          const size = 4.19 + 1.96 * tilt;
          paper.scale.set(
            THREE.MathUtils.lerp(w * body.scale.x, size, ease),
            THREE.MathUtils.lerp(length, size * 1.2, ease),
            1,
          );
          backing.visible = ease > 0.31;
          backing.material.opacity = 0.46 * ease;
          coating.visible = p.feed > 0.21 && p.reveal < 1;
          // Only the already-ejected part of the emulsion sits below the slot.
          const visible = Math.min(0.75, Math.max(0, p.feed - 5 / 24));
          coating.scale.y = visible / (0.75 * Math.max(0.001, p.feed));
          coating.position.y =
            (5 / 24 + visible / 2) / Math.max(0.001, p.feed) - 0.5;
          emulsion.opacity = 1 - p.reveal;
          image.material.opacity = p.feed < 1 ? 0 : 1;
          if (running && p.done) {
            hasPrint = true;
            elapsed = -1;
            io.busy(false);
          }
        }
        return (
          live ||
          running ||
          !!press ||
          Math.abs(shift - Number(hasPrint)) > 0.001 ||
          Math.abs(rock - held) > 0.001 ||
          Math.abs(tilt - Number(enlarged)) > 0.001 ||
          Math.abs(zoom - Number(v.zoom)) > 0.001 ||
          Math.abs(yaw - targetYaw) + Math.abs(pitch - targetPitch) > 0.001
        );
      },
      deactivate() {
        io.stop();
      },
      dispose() {
        sounds.dispose();
      },
    };
  });
}

// Earthrise (AS08-14-2383), NASA / Bill Anders. Local demonstration frame.
// https://science.nasa.gov/resource/apollo-8s-iconic-earthrise/
export const cameraSample = "data:image/webp;base64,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";

export type InstantCameraProps = InstrumentProps & {
  finish?: "ivory" | "graphite" | "mint" | "coral";
  film?: "original" | "warm" | "mono";
  grain?: number;
  caption?: string;
  zoom?: number;
  flash?: boolean;
  sound?: boolean;
  imageSrc?: string;
  onFileChange?: (file: File | null) => void;
  onCapture?: (photo: Blob) => void;
};

const symbols = {
  camera: "M3 6.5h4L9 4h6l2 2.5h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  swap: "M3 11a9 9 0 0 1 16-5l2 3m0-5v5h-5M21 13a9 9 0 0 1-16 5l-2-3m0 5v-5h5",
  photo:
    "M3 3h18v18H3ZM3 17l5-5 4 4 4-6 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7z",
  noflash: "M3 3l18 18M9 9l-5 5h7l-1 8 5-6m2-3 3-4h-7l1-7-3 4",
  close: "M6 6l12 12M6 18 18 6",
  enlarge: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  save: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  discard: "M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};
function Icon({ name }: { name: keyof typeof symbols }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={symbols[name]} />
    </svg>
  );
}
type Mode = "sample" | "file" | "live" | "starting";
export default function InstantCamera({
  finish = "ivory",
  film = "original",
  grain = 32,
  caption = "",
  zoom = 1,
  flash = true,
  sound = true,
  onChange,
  onSnapshot,
  onCapture,
  action,
  imageSrc,
  onFileChange,
  ...studio
}: InstantCameraProps) {
  const [local, setLocal] = React.useState<Settings>({});
  const settings: Settings = {
    finish,
    film,
    grain,
    caption,
    zoom,
    flash,
    sound,
    ...local,
  };
  const change = (next: Settings) => {
    if (onChange) onChange(next);
    else setLocal({ zoom: next.zoom, flash: next.flash });
  };
  const [mode, setMode] = React.useState<Mode>("sample");
  const [message, say] = React.useState("");
  const [open, show] = React.useState(false);
  const [src, setSrc] = React.useState(cameraSample);
  const [mirror, flip] = React.useState(false);
  const [printing, busy] = React.useState(false);
  const [download, setDownload] = React.useState("");
  const [request, send] = React.useState<{ name: string }>();
  const command = React.useCallback((name: string) => send({ name }), []);
  React.useEffect(() => {
    if (action) send(action);
  }, [action]);
  const video = React.useRef<HTMLVideoElement>(null);
  const file = React.useRef<HTMLInputElement>(null);
  const sample = React.useRef<HTMLImageElement>(null);
  const stream = React.useRef<MediaStream | null>(null);
  const loading = React.useRef(false);
  const revision = React.useRef(0);
  const shot = React.useRef(0);
  const uploaded = React.useRef("");
  const io = React.useRef<CameraIO>({
    mirror: false,
    view: () => show((o) => !o),
    stop: () => {},
    output: () => {},
    busy,
  });
  const setup = React.useMemo(() => instantCameraModel(io.current), []);
  const stop = React.useCallback(() => {
    ++revision.current;
    loading.current = false;
    if (stream.current)
      for (const track of stream.current.getTracks()) track.stop();
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }, []);
  const discardFile = React.useCallback(() => {
    if (uploaded.current) URL.revokeObjectURL(uploaded.current);
    uploaded.current = "";
  }, []);
  const resetSource = React.useCallback(() => {
    stop();
    discardFile();
    setMode("sample");
    flip(false);
    setSrc(cameraSample);
    show(false);
    const img = sample.current;
    io.current.source =
      img?.complete && img.naturalWidth && img.src === cameraSample
        ? img
        : undefined;
    io.current.mirror = false;
    command("source");
  }, [stop, discardFile, command]);
  React.useEffect(() => {
    resetSource();
    if (imageSrc) {
      io.current.source = undefined;
      setSrc(imageSrc);
      setMode("file");
      show(true);
    }
  }, [imageSrc, resetSource]);
  React.useEffect(() => {
    const port = io.current;
    port.stop = () => {
      if (stream.current || loading.current) resetSource();
    };
    port.output = (sheet) => {
      const id = ++shot.current;
      setDownload("");
      show(false);
      if (!sheet) return;
      sheet.toBlob(
        (blob) => {
          if (shot.current !== id) return;
          if (!blob) {
            say("Couldn't save this print. Try again.");
            return;
          }
          setDownload(URL.createObjectURL(blob));
          onCapture?.(blob);
        },
        "image/jpeg",
        0.95,
      );
    };
  }, [onCapture, resetSource]);
  React.useEffect(
    () => () => {
      ++shot.current;
      stop();
      discardFile();
    },
    [stop, discardFile],
  );
  React.useEffect(
    () => () => {
      if (download) URL.revokeObjectURL(download);
    },
    [download],
  );
  React.useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => say(""), 4800);
    return () => clearTimeout(id);
  }, [message]);
  async function start(front: boolean) {
    stop();
    const id = revision.current;
    say("");
    setMode("starting");
    loading.current = true;
    io.current.source = undefined;
    command("source");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error("unavailable");
      const next = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: front ? "user" : "environment" },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
      });
      if (id !== revision.current || !video.current) {
        next.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = next;
      const player = video.current;
      const track = next.getVideoTracks()[0];
      track.onended = () => {
        if (id === revision.current) resetSource();
      };
      const facing = track.getSettings().facingMode;
      const mirrored = facing ? facing === "user" : front;
      player.srcObject = next;
      await player.play();
      if (id !== revision.current) return;
      loading.current = false;
      flip(mirrored);
      io.current.mirror = mirrored;
      io.current.source = player;
      setMode("live");
      show(true);
      command("source");
    } catch {
      if (id === revision.current) {
        resetSource();
        say(
          window.isSecureContext
            ? "Camera unavailable. Choose a photo or try the sample."
            : "Live camera needs HTTPS or localhost.",
        );
      }
    }
  }
  const viewScale = {
    transform:
      "scale(" +
      (mirror ? -1 : 1) * Number(settings.zoom) +
      "," +
      settings.zoom +
      ")",
  };
  const ready = !!download && !printing && !open;
  const live = mode === "live";
  const connecting = mode === "starting";
  const active = live || connecting;
  const snap = () => {
    if (!io.current.source) {
      say("Waiting for image…");
      return;
    }
    say("");
    command("shoot");
  };
  const toggleView = () => show((o) => !o);
  function tool(label: string, name: keyof typeof symbols, fn: () => void) {
    return (
      <button type="button" title={label} aria-label={label} onClick={fn}>
        <Icon name={name} />
      </button>
    );
  }
  return (
    <div data-sk-camera="" data-render={!!onSnapshot}>
      <style>{`
    [data-sk-camera]{width:100%;height:100%;min-height:246px;aspect-ratio:1.42;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;container-type:size;isolation:isolate;box-sizing:border-box}
    [data-sk-camera] [data-instrument]{min-height:0!important;aspect-ratio:auto!important;flex:0 1 min(105cqw,calc(100cqh - 62px))}
    [data-sk-camera][data-render=true] [data-instrument]{flex-basis:100%}
    [data-sk-camera] .sk-tray{position:relative;display:flex;gap:4px;align-items:center;justify-content:center;flex:none;height:62px;max-width:100%;box-sizing:border-box;z-index:3}
    [data-sk-camera] button,[data-sk-camera] a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;position:relative;flex:none;padding:0 8px;height:44px;min-width:44px;box-sizing:border-box;border-radius:30px;border:0;background:transparent;cursor:pointer;font:550 13px system-ui,sans-serif;touch-action:manipulation;transition:background-color .2s,transform .16s}
    [data-sk-camera] button:hover,[data-sk-camera] a:hover{background:#8882}
    [data-sk-camera] button:active,[data-sk-camera] a:active{transform:scale(.94)}
    [data-sk-camera] .sk-tray :focus-visible{outline:2px solid currentColor;outline-offset:1px}
    [data-sk-camera] canvas[data-pointer-focus=true]{outline:none}
    [data-sk-camera] .sk-fire{width:48px;height:48px;border:1.6px solid;margin:0 6px;padding:0}
    [data-sk-camera] .sk-fire:before{content:'';position:absolute;inset:4px;border-radius:100%;background:#e43b23;box-shadow:inset 0 1px 2px #fff6,inset 0 -2px 4px #640c005c;transition:transform .16s}
    [data-sk-camera] .sk-fire:active:before{transform:scale(.85)}
    [data-sk-camera] button:disabled{opacity:.5;cursor:wait}
    [data-sk-camera] .sk-finder{flex:none;display:grid;place-items:center;overflow:hidden;border:0;background:#111;border-radius:7px;width:34px;height:34px;outline:1px solid #80808060;position:relative;isolation:isolate}
    [data-sk-camera] .sk-finder img,[data-sk-camera] .sk-finder video{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;pointer-events:none}
    [data-sk-camera] .sk-finder img{background:#faf9f4}
    [data-sk-camera] .sk-finder[data-open=true]{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);width:min(88cqw,calc(100cqh - 84px),480px);height:auto;aspect-ratio:1;z-index:3;border:5px solid #161718;box-shadow:0 8px 44px #0003}
    [data-sk-camera] .sk-finder[data-open=true]:after{position:absolute;content:'';inset:8%;border:1px solid #fffd;mask:linear-gradient(90deg,#000 6%,transparent 6% 94%,#000 94%) intersect,linear-gradient(#000 6%,transparent 6% 94%,#000 94%);pointer-events:none}
    [data-sk-camera] .sk-watch{font-variant-numeric:tabular-nums;width:48px}
    [data-sk-camera] button[aria-expanded=true]{position:static;transform:none}
    [data-sk-camera] .sk-message{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);width:max-content;max-width:90cqw;box-sizing:border-box;border-radius:10px;padding:7px 12px;background:#1f1f20;color:white;text-align:center;font:500 12px/1.5 system-ui;pointer-events:none;z-index:5}
    [data-sk-camera] .sk-live{background:#e03e2517}
    [data-sk-camera] .sk-live:before{content:'';width:7px;height:7px;border-radius:100%;background:#e33920}
    @container(width<465px){[data-sk-camera] .sk-tray{gap:0}[data-sk-camera] .sk-long{display:none}[data-sk-camera] .sk-fire{margin:0 2px}}
    @container(width<285px){[data-sk-camera] .sk-tray{gap:0}[data-sk-camera] button,[data-sk-camera] a{padding:0 3px;min-width:39px;width:39px}[data-sk-camera] .sk-fire{width:42px;height:42px;margin:0 1px}}
    @media(prefers-reduced-motion:reduce){[data-sk-camera] button,[data-sk-camera] a,[data-sk-camera] .sk-fire:before{transition:none}}
    `}</style>
      <InstrumentFrame
        {...studio}
        setup={setup}
        settings={settings}
        action={request}
        onSnapshot={onSnapshot}
        onChange={change}
        description="Instant camera. Press the red shutter or Space to print. Drag the lens or use arrow keys to zoom. Tap the flash to toggle it. Drag the case to rotate."
      />
      {!onSnapshot && (
        <div className="sk-tray" role="group" aria-label="Camera controls">
          <input
            hidden
            ref={file}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const image = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (!image) return;
              if (
                !image.type.startsWith("image/") ||
                image.size > 16 * 1024 * 1024
              ) {
                say("Choose an image under 16 MB.");
                return;
              }
              if (onFileChange) {
                onFileChange(image);
                return;
              }
              stop();
              discardFile();
              say("");
              io.current.source = undefined;
              uploaded.current = URL.createObjectURL(image);
              flip(false);
              setMode("file");
              setSrc(uploaded.current);
              show(true);
            }}
          />
          {active ? (
            <button
              type="button"
              className="sk-live"
              onClick={() => {
                resetSource();
                if (imageSrc) {
                  setMode("file");
                  setSrc(imageSrc);
                }
              }}
              aria-label={connecting ? "Cancel camera" : "Stop camera"}
              title="Stop camera"
            >
              <Icon name="close" />
              <span className="sk-long">Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => start(false)}
              aria-label="Use device camera"
              title="Use device camera"
            >
              <Icon name="camera" />
              <span className="sk-long">Use camera</span>
            </button>
          )}
          {ready
            ? tool("Inspect print", "enlarge", () => command("enlarge"))
            : live
              ? tool("Switch camera", "swap", () => start(!mirror))
              : mode === "file" && open
                ? tool("Remove photo", "discard", () => {
                    resetSource();
                    onFileChange?.(null);
                  })
                : tool("Choose photo", "photo", () => file.current?.click())}
          <button
            type="button"
            className="sk-fire"
            onClick={snap}
            title="Take photo"
            aria-label="Take photo"
            disabled={printing || connecting}
          />
          {ready ? (
            <>
              <a
                href={download}
                download="swaykit-instant.jpg"
                title="Download print"
                aria-label="Download print"
              >
                <Icon name="save" />
                <span className="sk-long">Save</span>
              </a>
              {tool("Discard print", "discard", () => command("clear"))}
            </>
          ) : (
            <>
              {tool(
                settings.flash ? "Turn flash off" : "Turn flash on",
                settings.flash ? "bolt" : "noflash",
                () => command("flash"),
              )}
              <button
                type="button"
                className="sk-watch"
                aria-label={"Zoom " + settings.zoom + "×"}
                title="Change zoom"
                onClick={() =>
                  change({
                    ...settings,
                    zoom:
                      Number(settings.zoom) >= 3
                        ? 1
                        : Math.floor(Number(settings.zoom)) + 1,
                  })
                }
              >
                {settings.zoom}×
              </button>
            </>
          )}
          <button
            type="button"
            title={open ? "Close viewfinder" : "Open viewfinder"}
            aria-label={open ? "Close viewfinder" : "Open viewfinder"}
            onClick={toggleView}
            aria-expanded={open}
          >
            <span className="sk-finder" data-open={open}>
              <img
                crossOrigin="anonymous"
                src={src}
                alt=""
                ref={sample}
                style={{ ...viewScale, display: live ? "none" : "block" }}
                onError={() => {
                  if (mode === "file") {
                    resetSource();
                    onFileChange?.(null);
                    say("Choose another image.");
                  }
                }}
                onLoad={(e) => {
                  if (mode === "file" || mode === "sample") {
                    io.current.source = e.currentTarget;
                    io.current.mirror = false;
                    command("source");
                  }
                }}
              />
              <video
                ref={video}
                playsInline
                muted
                style={{ ...viewScale, opacity: live ? 1 : 0 }}
              />
            </span>
            {open && <Icon name="close" />}
          </button>
          <span
            aria-live="polite"
            className={
              message || printing || connecting ? "sk-message" : undefined
            }
            style={
              message || printing || connecting
                ? undefined
                : {
                    position: "absolute",
                    width: 1,
                    height: 1,
                    overflow: "hidden",
                    clipPath: "inset(50%)",
                  }
            }
          >
            {message ||
              (printing
                ? "Developing…"
                : connecting
                  ? "Waiting for camera…"
                  : ready
                    ? "Print ready"
                    : "")}
          </span>
        </div>
      )}
    </div>
  );
}
