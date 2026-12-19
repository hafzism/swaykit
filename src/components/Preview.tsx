"use client";
import { useEffect, useState } from "react";
import {
  catalog,
  parseConfig,
  type Item,
  type Config,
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
      setView({
        item,
        config: parseConfig(item, data.config),
        theme: data.theme === "dark" ? "dark" : "light",
        replay: Number(data.replay) || 0,
      });
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") send("exit");
    };
    window.addEventListener("message", listen);
    window.addEventListener("keydown", key);
    send("ready");
    return () => {
      window.removeEventListener("message", listen);
      window.removeEventListener("keydown", key);
    };
  }, []);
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
          action={action}
          onChange={(v) => send("change", v)}
          onPlaying={(v) => send("playing", v)}
        />
      )}
    </main>
  );
}
