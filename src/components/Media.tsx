"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ImagePlus, Music2, Video, X } from "lucide-react";
import type { Item, MediaInput, MediaValues, Config } from "@/lib/catalog";

type Asset = { key: MediaInput["key"]; file: File; url: string };
type Files = Record<string, Asset[]>;
const MediaStore = createContext<{
  files: Files;
  replace: (slug: string, key: MediaInput["key"] | null, files: File[]) => void;
} | null>(null);

export function MediaProvider({ children }: { children: React.ReactNode }) {
  const [files, setFiles] = useState<Files>({});
  const current = useRef<Files>({});
  function replace(slug: string, key: MediaInput["key"] | null, files: File[]) {
    const next = (current.current[slug] ?? []).filter((asset) => {
      if (key && asset.key !== key) return true;
      URL.revokeObjectURL(asset.url);
      return false;
    });
    if (key)
      for (const file of files)
        next.push({ key, file, url: URL.createObjectURL(file) });
    current.current = { ...current.current, [slug]: next };
    setFiles(current.current);
  }
  useEffect(
    () => () => {
      for (const file of Object.values(current.current).flat())
        URL.revokeObjectURL(file.url);
    },
    [],
  );
  return (
    <MediaStore.Provider value={{ files, replace }}>
      {children}
    </MediaStore.Provider>
  );
}
export function useMedia(item: Item) {
  const store = useContext(MediaStore)!;
  const assets = store.files[item.slug] ?? [];
  const values: MediaValues = {};
  for (const { key, url } of assets) {
    if (key === "images") (values.images ??= []).push(url);
    else values[key] = url;
  }
  return {
    assets,
    values,
    clear: () => store.replace(item.slug, null, []),
    replace: (key: MediaInput["key"], files: File[]) =>
      store.replace(item.slug, key, files),
  };
}

async function checkFile(file: File, kind: MediaInput["kind"]) {
  const type = kind === "images" ? "image" : kind;
  if (!file.type.startsWith(type + "/") || !file.size)
    throw Error("Choose a valid " + type + " file.");
  const max = type === "image" ? 16 : 100;
  if (file.size > max * 1024 * 1024)
    throw Error("Choose a file under " + max + " MB.");
  const src = URL.createObjectURL(file);
  try {
    if (type === "image") {
      const img = new Image();
      img.src = src;
      await img.decode();
      if (img.naturalWidth * img.naturalHeight > 48000000) throw Error();
    } else {
      const el = document.createElement(type);
      try {
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => reject(), 12000);
          el.onloadedmetadata = () => {
            clearTimeout(timer);
            resolve();
          };
          el.onerror = () => {
            clearTimeout(timer);
            reject();
          };
          el.preload = "metadata";
          el.src = src;
        });
      } finally {
        el.removeAttribute("src");
        el.load();
      }
    }
  } catch {
    throw Error(
      type === "audio"
        ? "Unsupported audio. Try MP3 or 16-bit WAV."
        : type === "video"
          ? "Unsupported video. Try MP4 or WebM."
          : "Can’t open this image. Try a JPEG or PNG under 48 MP.",
    );
  } finally {
    URL.revokeObjectURL(src);
  }
}

function MediaField({
  field,
  item,
  change,
}: {
  field: MediaInput;
  item: Item;
  change: (patch: Config) => void;
}) {
  const { assets, replace } = useMedia(item);
  const { key, label, kind } = field,
    files = assets.filter((a) => a.key === key);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const multiple = kind === "images";
  const maxImages = ["product-swatch", "contact-sheet"].includes(item.slug)
    ? 4
    : 6;
  const pair = ["split-print", "exposure-blend"].includes(item.slug);
  const Icon = kind === "audio" ? Music2 : kind === "video" ? Video : ImagePlus;
  const request = useRef(0);
  const latest = useRef(change);
  useEffect(() => {
    latest.current = change;
  }, [change]);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function choose(input: FileList | null) {
    if (!input?.length || busy) return;
    const list = Array.from(input);
    if (pair && list.length !== 2)
      return setError(
        item.slug === "exposure-blend"
          ? "Choose two images to blend."
          : "Choose two images to compare.",
      );
    if (list.length > (multiple ? maxImages : 1))
      return setError(
        multiple ? `Choose up to ${maxImages} images.` : "Choose one file.",
      );
    const id = ++request.current;
    setError("");
    setBusy(true);
    try {
      for (const file of list) await checkFile(file, kind);
      if (id !== request.current) return;
      replace(key, list);
      const patch: Config = {};
      if (item.slug === "crt-television") {
        patch.channel = key === "videoSrc" ? 2 : 1;
        patch.on = true;
      }
      if (item.slug === "mechanical-safe") patch.open = true;
      if (item.slug === "credit-card" || item.slug === "foil-card")
        patch.defaultFlipped = false;
      if (item.slug === "swing-pass") patch.back = false;
      if (item.slug === "film-strip") patch.defaultValue = 0;
      if (item.slug === "loop-deck") patch.sound = true;
      if (Object.keys(patch).length) latest.current(patch);
    } catch (e) {
      if (id === request.current) setError((e as Error).message);
    } finally {
      if (id === request.current) setBusy(false);
    }
  }
  return (
    <div className="asset-field">
      <label
        className="asset-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void choose(e.dataTransfer.files);
        }}
      >
        <input
          type="file"
          aria-label={label}
          multiple={multiple}
          accept={(multiple ? "image" : kind) + "/*"}
          disabled={busy}
          onChange={(e) => {
            void choose(e.currentTarget.files);
            e.currentTarget.value = "";
          }}
        />
        <Icon size={16} />
        <span>{label}</span>
        <span>
          {busy
            ? "Opening…"
            : files.length
              ? "Replace"
              : pair
                ? "Add 2"
                : multiple
                  ? `Add 1–${maxImages}`
                  : "Add"}
        </span>
      </label>
      {!!files.length && (
        <div className="asset-list">
          {kind.startsWith("image") ? (
            files.map(({ url, file }) => (
              <img src={url} key={url} title={file.name} alt="" />
            ))
          ) : (
            <span>{files[0].file.name}</span>
          )}
          <button
            aria-label={"Remove " + label}
            onClick={() => {
              replace(key, []);
              if (item.slug === "film-strip")
                latest.current({ defaultValue: 0 });
              setError("");
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function MediaFields({
  item,
  change,
}: {
  item: Item;
  change: (patch: Config) => void;
}) {
  if (!item.media) return null;
  return (
    <div className="asset-controls">
      {item.media.map((field) => (
        <MediaField key={field.key} item={item} field={field} change={change} />
      ))}
      <small>Local preview only · Files stay on this device</small>
    </div>
  );
}
