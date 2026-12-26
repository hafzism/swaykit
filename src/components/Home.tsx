"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  Check,
  Copy,
  ChevronDown,
  Play,
  Pause,
} from "lucide-react";
import { Header, Footer } from "./Shell";
import {
  featured as all,
  playgroundPath,
  installCommand,
  type Config,
} from "@/lib/catalog";
import { useMedia } from "./Media";
import { Controls } from "./Controls";
import Renderer from "./Renderer";
import { Collection } from "./Catalog";

const order = [
  "capsule-machine",
  "film-slate",
  "steam-locomotive",
  "iris-lens",
  "tower-crane",
  "typewriter",
  "lab-microscope",
  "mechanical-keyboard",
  "ten-pin",
  "kitchen-timer",
  "crt-television",
  "sewing-machine",
  "air-hockey",
  "rally-truck",
  "pottery-wheel",
  "cable-tram",
  "instant-camera",
  "newton-cradle",
  "magnet-fishing",
  "solar-orrery",
  "wind-tunnel",
  "drafting-compass",
  "roll-alley",
];
const featured = [...all].sort(
  (a, b) =>
    (order.indexOf(a.slug) === -1 ? order.length : order.indexOf(a.slug)) -
    (order.indexOf(b.slug) === -1 ? order.length : order.indexOf(b.slug)),
);
function Install() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 2200);
    return () => clearTimeout(t);
  }, [message]);
  return (
    <button
      className="studio-install"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(installCommand);
          setMessage("Copied");
        } catch {
          setMessage("Select to copy");
        }
      }}
      aria-label="Copy npm install swaykit"
    >
      <span>{installCommand}</span>
      {message === "Copied" ? <Check size={15} /> : <Copy size={14} />}
      <small aria-live="polite">{message}</small>
    </button>
  );
}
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
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reel = strip.current;
    if (!reel) return;
    const target = reel.querySelector<HTMLElement>("[aria-pressed=true]");
    if (target)
      reel.scrollTo({
        left: target.offsetLeft - (reel.clientWidth - target.clientWidth) / 2,
        behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [index]);
  const change = (v: Config) =>
    setSettings((prev) =>
      prev.map((current, i) => (i === index ? v : current)),
    );
  function select(direction: number) {
    setPlaying(false);
    setAction(undefined);
    setControls(false);
    const next = (index + direction + featured.length) % featured.length;
    setIndex(next);
    window.history.replaceState(null, "", "#" + featured[next].slug);
  }
  useEffect(() => {
    function sync() {
      const target = featured.findIndex(
        (entry) => "#" + entry.slug === location.hash,
      );
      if (target >= 0) {
        setIndex(target);
        setControls(false);
        setPlaying(false);
        setAction(undefined);
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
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
          className="showcase edition"
          aria-label="Featured 3D components"
        >
          <h1 className="imprint">
            <span>swaykit</span>
          </h1>
          {item.slug === "capsule-machine" && (
            <div className="studio-intro">
              <div>
                Interactive React
                <br />
                components.
              </div>
              <Install />
            </div>
          )}
          <div className="studio-stage" key={item.slug + resetCount}>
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
            <div className="now-playing" aria-live="polite">
              <label className="studio-picker">
                <span className="track-count">
                  {String(index + 1).padStart(2, "0")} / {featured.length}
                </span>
                <strong>{item.name}</strong>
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
              <span className="studio-gesture">{item.hint}</span>
            </div>
            <div className="instrument-switch">
              <button
                aria-label="Previous component"
                onClick={() => select(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <div
                className="model-reel"
                ref={strip}
                role="group"
                aria-label="Featured elements"
                onKeyDown={(e) => {
                  const next =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? featured.length - 1
                        : e.key === "ArrowLeft"
                          ? (index + featured.length - 1) % featured.length
                          : e.key === "ArrowRight"
                            ? (index + 1) % featured.length
                            : null;
                  if (next === null || e.altKey || e.ctrlKey || e.metaKey)
                    return;
                  e.preventDefault();
                  select(next - index);
                  e.currentTarget
                    .querySelectorAll("button")
                    [next].focus({ preventScroll: true });
                }}
              >
                {featured.map((entry, i) => (
                  <button
                    key={entry.slug}
                    title={entry.name}
                    aria-label={"Show " + entry.name}
                    aria-pressed={index === i}
                    tabIndex={index === i ? 0 : -1}
                    onClick={() => select(i - index)}
                  >
                    <img
                      src={"/models/" + entry.slug + ".webp"}
                      alt=""
                      width="54"
                      height="44"
                      loading={i < 4 ? "eager" : "lazy"}
                    />
                  </button>
                ))}
              </div>
              <button aria-label="Next component" onClick={() => select(1)}>
                <ArrowRight size={18} />
              </button>
            </div>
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
