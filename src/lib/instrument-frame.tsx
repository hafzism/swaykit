"use client";
import { useEffect, useRef, useState } from "react";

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
