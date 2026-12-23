"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  Hand,
  ChevronDown,
  Play,
  Pause,
} from "lucide-react";
import { Header, Footer } from "./Shell";
import { featured, playgroundPath, type Config } from "@/lib/catalog";
import { useMedia } from "./Media";
import { Controls } from "./Controls";
import Renderer from "./Renderer";
import { Collection } from "./Catalog";

export default function Home() {
  const [index, setIndex] = useState(0),
    [settings, setSettings] = useState(() => featured.map((i) => i.defaults)),
    [controls, setControls] = useState(false),
    [playing, setPlaying] = useState(false),
    [action, setAction] = useState<{ name: string }>();
  const [resetCount, setResetCount] = useState(0);
  const controlButton = useRef<HTMLButtonElement>(null);
  const item = featured[index],
    config = settings[index];
  const media = useMedia(item);
  const titles: Record<string, string> = {
    "solar-orrery": "Orbit",
    "capsule-machine": "Pop",
    "receipt-printer": "Print",
    "instant-camera": "Snap",
    "mechanical-keyboard": "Keys",
    "retro-handheld": "Play",
    "claw-machine": "Claw",
    "desktop-fan": "Fan",
    "mechanical-safe": "Safe",
    "puzzle-cube": "Cube",
    "photo-gallery": "Film",
    "crt-television": "Tune",
  };
  const change = (v: Config) =>
    setSettings((prev) =>
      prev.map((current, i) => (i === index ? v : current)),
    );
  function select(direction: number) {
    setPlaying(false);
    setAction(undefined);
    setControls(false);
    setIndex((index + direction + featured.length) % featured.length);
  }
  useEffect(() => {
    const target = featured.findIndex(
      (entry) => "#" + entry.slug === location.hash,
    );
    if (target >= 0) setIndex(target);
  }, []);
  useEffect(() => {
    if (!controls) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setControls(false);
        controlButton.current?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [controls]);
  return (
    <>
      <Header />
      <main id="main">
        <section
          id={item.slug}
          className="showcase"
          aria-label="Featured 3D components"
        >
          <div className="studio-stage" key={item.slug + resetCount}>
            <h1 className="backtype" aria-live="polite">
              {titles[item.slug] ?? item.name}
            </h1>
            <img
              alt=""
              className="studio-poster"
              src={"/models/" + item.slug + ".webp"}
              fetchPriority="high"
            />
            <Renderer
              item={item}
              config={config}
              media={media.values}
              onCameraFile={(file) =>
                media.replace("imageSrc", file ? [file] : [])
              }
              onChange={change}
              onPlaying={setPlaying}
              action={action}
            />
          </div>
          <div className="studio-foot">
            <div className="instrument-switch">
              <button
                aria-label="Previous component"
                onClick={() => select(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <label className="studio-picker">
                <span className="mono">
                  {String(index + 1).padStart(2, "0")}{" "}
                  <span>/ {String(featured.length).padStart(2, "0")}</span>
                </span>
                <ChevronDown size={14} aria-hidden="true" />
                <select
                  aria-label="Choose featured element"
                  value={index}
                  onChange={(e) => select(Number(e.target.value) - index)}
                >
                  {featured.map((entry, i) => (
                    <option key={entry.slug} value={i}>
                      {entry.name}
                    </option>
                  ))}
                </select>
              </label>
              <button aria-label="Next component" onClick={() => select(1)}>
                <ArrowRight size={18} />
              </button>
            </div>
            <span className="hint">
              <Hand size={15} strokeWidth={1.5} />
              {item.hint}
            </span>
            <div className="studio-buttons">
              {item.action === "play" && (
                <button
                  onClick={() => setAction({ name: "play" })}
                  aria-label={playing ? "Pause" : "Play"}
                >
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
              )}
              <button
                ref={controlButton}
                className="edit"
                aria-label="Controls"
                aria-expanded={controls}
                onClick={() => setControls(!controls)}
              >
                {controls ? <X size={16} /> : <SlidersHorizontal size={16} />}
                <span>Controls</span>
              </button>
              <Link
                className="get-code"
                prefetch={false}
                href={playgroundPath(item, config)}
              >
                Get code <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          {controls && (
            <div
              className="control-panel studio-panel"
              role="group"
              aria-label="Component settings"
            >
              <Controls
                item={item}
                config={config}
                change={change}
                reset={() => {
                  setAction(undefined);
                  setPlaying(false);
                  media.clear();
                  change(item.defaults);
                  setResetCount((n) => n + 1);
                }}
                command={(name) => setAction({ name })}
                playing={playing}
              />
            </div>
          )}
        </section>
        <Collection category="3D" home />
        <Collection category="UI" home />
      </main>
      <Footer />
    </>
  );
}
