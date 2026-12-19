"use client";
import * as React from "react";
import {
  InstrumentFrame,
  type InstrumentProps,
  type Settings,
} from "../lib/instrument-frame";
import { instantCameraModel, type CameraIO } from "../lib/instant-camera-model";
import { cameraSample } from "../lib/camera-sample";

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
