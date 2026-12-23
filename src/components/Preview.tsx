"use client";
import { useEffect, useState } from "react";
import {
  catalog,
  parseConfig,
  type Item,
  type Config,
  type MediaValues,
} from "@/lib/catalog";
import Renderer from "./Renderer";

function send(type: string, value?: unknown) {
  if (window.parent !== window)
    window.parent.postMessage(
      { type: "swaykit:" + type, value },
      location.origin,
    );
}
export default function Preview() {
  const [view, setView] = useState<{
    item: Item;
    config: Config;
    theme: string;
    replay: number;
    media: MediaValues;
  }>();
  const [action, setAction] = useState<{ name: string }>();
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return;
      const data = e.data;
      if (data?.type === "swaykit:command" && typeof data.name === "string") {
        setAction({ name: data.name });
        return;
      }
      if (data?.type !== "swaykit:config") return;
      const item = catalog.find((i) => i.slug === data.slug);
      if (!item) return;
      // A reset remounts the scene. Never replay the previous transport command.
      setAction(undefined);
      const media: MediaValues = {};
      const ownBlob = (url: unknown): url is string =>
        typeof url === "string" &&
        url.startsWith("blob:" + location.origin + "/");
      for (const { key } of item.media ?? []) {
        const value = data.media?.[key];
        if (key === "images") {
          if (Array.isArray(value))
            media.images = value.filter(ownBlob).slice(0, 6);
        } else if (ownBlob(value)) media[key] = value;
      }
      setView({
        media,
        item,
        config: parseConfig(item, data.config),
        theme: data.theme === "dark" ? "dark" : "light",
        replay: Number(data.replay) || 0,
      });
    };
    const key = (event: KeyboardEvent) => {
      // A native dialog handles Escape after the keydown bubbles to window.
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector("dialog:modal")
      )
        send("exit");
    };
    window.addEventListener("message", listen);
    window.addEventListener("keydown", key);
    send("ready");
    return () => {
      window.removeEventListener("message", listen);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (view?.item.category !== "3D") return;
    let start = 0,
      frames = 0,
      last = 0;
    const hook = () =>
      document
        .querySelector("[data-instrument] canvas")
        ?.setAttribute("data-meter", "");
    hook();
    const watch = new MutationObserver(hook);
    watch.observe(document.body, { childList: true, subtree: true });
    const sample = () => {
      const now = performance.now();
      if (!start || now - last > 600) {
        start = now;
        frames = 0;
      }
      last = now;
      frames++;
      if (now - start > 500) {
        send("fps", Math.round(((frames - 1) * 1000) / (now - start)));
        frames = 1;
        start = now;
      }
    };
    document.addEventListener("scene-frame", sample);
    return () => {
      watch.disconnect();
      document.removeEventListener("scene-frame", sample);
    };
  }, [view?.item.slug]);
  return (
    <main
      className="preview-document"
      data-theme={view?.theme}
      data-kind={view?.item.category}
    >
      {view?.item.category === "3D" && (
        <img
          className="studio-poster"
          alt=""
          src={"/models/" + view.item.slug + ".webp"}
        />
      )}
      {view && (
        <Renderer
          key={view.item.slug + view.replay}
          item={view.item}
          config={view.config}
          replay={view.replay}
          media={view.media}
          onCameraFile={(file) => send("camera-file", file)}
          action={action}
          onChange={(v) => send("change", v)}
          onPlaying={(v) => send("playing", v)}
        />
      )}
    </main>
  );
}
