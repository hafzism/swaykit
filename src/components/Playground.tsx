"use client";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  SlidersHorizontal,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Play,
  Share2,
  Smartphone,
  Sun,
  Tablet,
  Bookmark,
  ChevronDown,
} from "lucide-react";
import { Header, Footer } from "./Shell";
import {
  parseConfig,
  usageCode,
  playgroundPath,
  catalog,
  sections,
  installCommand,
  installPrompt,
  type Config,
  type Item,
} from "@/lib/catalog";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMedia } from "./Media";
import { Controls } from "./Controls";
const SaveDialog = dynamic(() => import("./Saved").then((m) => m.SaveDialog));
type Tab = "Usage" | "Source" | "AI prompt" | "Install";
export default function Playground({
  source,
  item,
  bytes,
}: {
  bytes: number;
  source: string;
  item: Item;
}) {
  const router = useRouter();
  const media = useMedia(item),
    assetKey = JSON.stringify(media.values);
  const [saving, setSaving] = useState(false),
    [panel, setPanel] = useState(false),
    [fps, setFps] = useState<number | null>(null);
  const meterTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const storageKey = "swaykit:" + item.slug;
  const { defaults, presets } = item;
  const [replay, setReplay] = useState(0),
    [playing, setPlaying] = useState(false);

  const [settings, setConfig] = useState<Config>({ ...defaults }),
    [tab, setTab] = useState<Tab>("Usage"),
    [theme, setTheme] = useState("light"),
    [device, setDevice] = useState("desktop"),
    [fullscreen, setFullscreen] = useState(false),
    [notice, setNotice] = useState(""),
    [copied, setCopied] = useState(false),
    [saved, setSaved] = useState(false);
  // A saved strip can refer to local frames that aren't present after a reload.
  const lastFrame = (media.values.images?.length || 3) - 1;
  const config = useMemo(
    () =>
      item.slug === "film-strip" && Number(settings.defaultValue) > lastFrame
        ? { ...settings, defaultValue: lastFrame }
        : settings,
    [settings, item.slug, lastFrame],
  );
  const frame = useRef<HTMLIFrameElement>(null),
    shell = useRef<HTMLDivElement>(null),
    noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notify = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  };
  useEffect(() => {
    const params = new URLSearchParams(window.location.search),
      preset = params.get("preset"),
      shared = params.get("config");
    if (preset && Object.hasOwn(presets, preset))
      setConfig({ ...defaults, ...presets[preset] });
    else if (shared) {
      try {
        setConfig(parseConfig(item, JSON.parse(shared)));
      } catch {
        notify(
          "That shared configuration could not be loaded. Defaults restored.",
        );
      }
    } else {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          setConfig(parseConfig(item, JSON.parse(stored)));
          setSaved(true);
        }
      } catch {
        /* The playground works without storage. */
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      clearTimeout(meterTimer.current);
    };
  }, [item, storageKey, defaults, presets]);
  const sendConfig = () =>
    frame.current?.contentWindow?.postMessage(
      {
        type: "swaykit:config",
        slug: item.slug,
        config,
        theme,
        replay,
        media: media.values,
      },
      window.location.origin,
    );
  useEffect(() => {
    sendConfig();
  }, [config, theme, replay, item, assetKey]);
  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.activeElement as HTMLElement | null,
      previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () =>
      Array.from(
        shell.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, iframe, summary, [tabindex="0"]',
        ) || [],
      ).filter((el) => el.getClientRects().length > 0);
    shell.current
      ?.querySelector<HTMLElement>('[aria-label="Exit fullscreen"]')
      ?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusable(),
        first = items[0],
        last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [fullscreen]);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      const { type, value } = event.data ?? {};
      if (type === "swaykit:ready") sendConfig();
      if (
        type === "swaykit:camera-file" &&
        item.slug === "instant-camera" &&
        (value === null ||
          (value instanceof File && value.type.startsWith("image/")))
      )
        media.replace("imageSrc", value ? [value] : []);
      if (type === "swaykit:exit") setFullscreen(false);
      if (type === "swaykit:fps" && typeof value === "number") {
        setFps(value);
        clearTimeout(meterTimer.current);
        meterTimer.current = setTimeout(() => setFps(null), 1250);
      }
      if (type === "swaykit:playing") setPlaying(value === true);
      if (type === "swaykit:change") {
        const next = parseConfig(item, value);
        if (JSON.stringify(next) !== JSON.stringify(config)) change(next);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [config, theme, replay, item, assetKey]);
  function change(next: Config) {
    setSaved(false);
    setConfig(next);
  }
  const command = (name: string) =>
    frame.current?.contentWindow?.postMessage(
      { type: "swaykit:command", name },
      location.origin,
    );
  const usage = usageCode(item, config, false, media.values);
  const dependencies = item.dependencies.length
    ? "npm install " + item.dependencies.join(" ")
    : "React only";
  const prompt = installPrompt(item, config, media.values);
  const code = {
    Source: source,
    Usage: usage,
    "AI prompt": prompt,
    Install: installCommand,
  }[tab];
  const copy = async (text: string, isCode = true) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(isCode);
      notify(
        isCode
          ? "Copied to clipboard."
          : media.assets.length
            ? "Link copied. Files stay on this device."
            : "Share link copied.",
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(
        "Clipboard unavailable. Select and copy the text in the code panel.",
      );
    }
  };
  const share = () => {
    const url = new URL(playgroundPath(item, config), location.origin);
    copy(url.href, false);
  };
  const reset = () => {
    media.clear();
    setConfig({ ...defaults });
    setPlaying(false);
    setReplay((r) => r + 1);
    setSaved(false);
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    notify("Settings reset.");
  };
  return (
    <>
      <Header current={item.category} />
      <main id="main">
        <div className="playground-heading">
          <div className="playground-title-row">
            <div className="component-picker">
              <h1>{item.name}</h1>
              <select
                aria-label="Choose component"
                value={item.slug}
                onChange={(e) =>
                  router.push("/components/" + e.target.value + "/")
                }
              >
                {!catalog.some((c) => c.slug === item.slug) && (
                  <option value={item.slug}>{item.name}</option>
                )}
                {sections.map((section) => (
                  <optgroup key={section.category} label={section.name}>
                    {catalog
                      .filter((c) => c.category === section.category)
                      .map((c) => (
                        <option value={c.slug} key={c.slug}>
                          {c.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown size={19} aria-hidden="true" />
            </div>
            <div className="playground-actions">
              <button className="button" onClick={share}>
                <Share2 size={13} />
                Share
              </button>
              <button
                className="button button-black"
                onClick={() => setSaving(true)}
              >
                {saved ? <Check size={13} /> : <Bookmark size={13} />}{" "}
                {saved ? "Saved" : "Save"}
              </button>
            </div>
          </div>
        </div>
        <div
          ref={shell}
          className={`playground-shell ${fullscreen ? "fullscreen" : ""} ${panel ? "panel-open" : ""}`}
          role={fullscreen ? "dialog" : undefined}
          aria-modal={fullscreen ? true : undefined}
          aria-label={fullscreen ? "Fullscreen preview" : undefined}
        >
          <div className="preview-column">
            <div className="preview-toolbar">
              <span className="mono">Preview</span>
              <div className="toolbar-group">
                {[
                  { id: "desktop", Icon: Monitor },
                  { id: "tablet", Icon: Tablet },
                  { id: "mobile", Icon: Smartphone },
                ].map(({ id, Icon }) => (
                  <button
                    key={id}
                    aria-label={`${id} preview`}
                    aria-pressed={device === id}
                    onClick={() => setDevice(id)}
                  >
                    <Icon size={15} />
                  </button>
                ))}
                <span className="toolbar-divider" />
                <button
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                  aria-label={`Switch preview to ${theme === "light" ? "dark" : "light"} mode`}
                >
                  {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
                </button>
                <button
                  onClick={() => {
                    setFullscreen(!fullscreen);
                    setPanel(false);
                  }}
                  aria-label={
                    fullscreen ? "Exit fullscreen" : "Fullscreen preview"
                  }
                >
                  {fullscreen ? (
                    <Minimize2 size={15} />
                  ) : (
                    <Maximize2 size={15} />
                  )}
                </button>
                {fullscreen && (
                  <button
                    aria-label="Edit fullscreen controls"
                    aria-expanded={panel}
                    aria-pressed={panel}
                    onClick={() => setPanel(!panel)}
                  >
                    <SlidersHorizontal size={16} />
                  </button>
                )}
              </div>
            </div>
            <div className="preview-canvas" data-theme={theme}>
              <iframe
                ref={frame}
                src="/preview/"
                allow={
                  item.slug === "instant-camera" ? "camera 'self'" : undefined
                }
                title={item.name + " live preview"}
                className="preview-iframe"
                style={{
                  width:
                    device === "mobile"
                      ? 375
                      : device === "tablet"
                        ? 768
                        : "100%",
                }}
                onLoad={sendConfig}
              />
            </div>
            <div className="preview-footer">
              <span>{item.hint}</span>
              {item.category === "3D" && (
                <span
                  className="frame-meter"
                  title="Frames rendered per second during animation"
                >
                  <i data-live={fps !== null} />
                  {fps === null ? "Idle" : fps + " FPS"}
                </span>
              )}
              {item.slug === "kinetic-type" && (
                <button
                  className="text-link"
                  onClick={() => setReplay((r) => r + 1)}
                >
                  <Play size={12} />
                  Replay
                </button>
              )}
            </div>
          </div>
          <div className="code-section">
            <div className="code-toolbar">
              <div
                className="code-tabs"
                role="tablist"
                aria-label="Component code"
              >
                {(["Usage", "Source", "AI prompt", "Install"] as Tab[]).map(
                  (t) => (
                    <button
                      key={t}
                      role="tab"
                      id={`tab-${t.replace(" ", "-")}`}
                      aria-controls="code-panel"
                      aria-selected={tab === t}
                      tabIndex={tab === t ? 0 : -1}
                      onClick={() => {
                        setTab(t);
                        setCopied(false);
                      }}
                      onKeyDown={(e) => {
                        const tabs: Tab[] = [
                          "Usage",
                          "Source",
                          "AI prompt",
                          "Install",
                        ];
                        if (
                          ["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                            e.key,
                          )
                        ) {
                          e.preventDefault();
                          const idx =
                            e.key === "Home"
                              ? 0
                              : e.key === "End"
                                ? 3
                                : (tabs.indexOf(t) +
                                    (e.key === "ArrowRight" ? 1 : 3)) %
                                  4;
                          setTab(tabs[idx]);
                          document
                            .getElementById(
                              `tab-${tabs[idx].replace(" ", "-")}`,
                            )
                            ?.focus();
                        }
                      }}
                    >
                      {t}
                    </button>
                  ),
                )}
              </div>
              <button
                className="copy-button"
                onClick={() => copy(code)}
                aria-label={`Copy ${tab.toLowerCase()}`}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}{" "}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre
              className="code-content"
              data-wrap={tab === "AI prompt" || tab === "Install"}
              role="tabpanel"
              id="code-panel"
              aria-labelledby={`tab-${tab.replace(" ", "-")}`}
              tabIndex={0}
            >
              <code>{code}</code>
            </pre>
            <div className="code-description">
              {tab === "Source"
                ? item.component + ".tsx · " + dependencies
                : tab === "Usage"
                  ? `Run Install first. For a source copy, import from "./${item.component}".`
                  : tab === "Install"
                    ? "Run in your project, then copy Usage."
                    : "Includes the install command and your settings."}
              {media.assets.length > 0 &&
                (tab === "Usage" || tab === "AI prompt") && (
                  <p>Replace the sample paths with your own files.</p>
                )}
              <span
                className="module-size"
                title="Gzipped JavaScript for this component and its local imports, excluding third-party packages"
              >
                {(bytes / 1000).toFixed(1)} kB gzip · Excludes dependencies
              </span>
              {tab === "Source" && (
                <button
                  className="text-link"
                  onClick={() =>
                    copy(
                      `npx shadcn@latest add ${location.origin}/r/${item.slug}.json`,
                    )
                  }
                >
                  Copy shadcn command <Copy size={12} />
                </button>
              )}
            </div>
          </div>
          <aside className="control-panel" aria-label="Component customisation">
            <Controls
              key={item.slug + replay}
              item={item}
              config={config}
              change={change}
              playing={playing}
              command={command}
              reset={reset}
            />
          </aside>
        </div>
      </main>
      <Footer />
      {saving && (
        <SaveDialog
          item={item}
          config={config}
          close={(ok) => {
            setSaving(false);
            if (ok) {
              setSaved(true);
              notify("Preset saved in this browser.");
            }
          }}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
