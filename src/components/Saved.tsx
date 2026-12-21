"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, X, Trash2 } from "lucide-react";
import { catalog, playgroundPath, type Config, type Item } from "@/lib/catalog";
import { removeItem, saveItem, savedItems } from "@/lib/saved";
import { Specimen } from "./Catalog";

export function SaveDialog({
  item,
  config,
  close,
}: {
  item: Item;
  config: Config;
  close: (saved: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [collections, setCollections] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    try {
      setCollections([...new Set(savedItems().map((r) => r.collection))]);
    } catch {
      setError("Storage unavailable. Use Share to keep your settings.");
    }
    return () => el.close();
  }, []);
  return (
    <dialog
      className="save-dialog"
      ref={ref}
      aria-labelledby="save-title"
      onCancel={() => close(false)}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          try {
            saveItem(
              item,
              config,
              String(fields.get("name")),
              String(fields.get("collection")),
            );
            close(true);
          } catch {
            setError("Couldn’t save in this browser. Try Share instead.");
          }
        }}
      >
        <header>
          <h2 id="save-title">Save preset</h2>
          <button
            className="bare-icon"
            type="button"
            aria-label="Close"
            onClick={() => close(false)}
          >
            <X size={19} />
          </button>
        </header>
        <label className="control-field">
          <span className="control-label">Name</span>
          <input
            name="name"
            type="text"
            defaultValue={item.name}
            maxLength={48}
            onFocus={(e) => e.target.select()}
            required
          />
        </label>
        <label className="control-field">
          <span className="control-label">Collection</span>
          <input
            type="text"
            name="collection"
            placeholder="Favourites"
            maxLength={30}
            list="collections"
          />
        </label>
        <datalist id="collections">
          {[...new Set(["Favourites", ...collections])].map((name) => (
            <option value={name} key={name} />
          ))}
        </datalist>
        <p className="muted" role="status">
          {error || "Settings stay in this browser. Local files are excluded."}
        </p>
        <footer>
          <Link className="text-link" href="/saved/">
            View saved <ArrowUpRight size={14} />
          </Link>
          <button className="button button-black" type="submit">
            <Bookmark size={14} /> Save preset
          </button>
        </footer>
      </form>
    </dialog>
  );
}

export function SavedCollection() {
  const [list, setList] = useState<ReturnType<typeof savedItems>>([]);
  const [active, setActive] = useState<string | null>(null),
    [filter, setFilter] = useState(""),
    [error, setError] = useState(""),
    [ready, init] = useState(false);
  const [confirm, setConfirm] = useState("");
  useEffect(() => {
    const refresh = () => {
      try {
        setList(savedItems());
        setError("");
      } catch {
        setError("Storage is unavailable in this browser.");
      }
      init(true);
    };
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  const collections = [...new Set(list.map((r) => r.collection))];
  const selected = collections.includes(filter) ? filter : "";
  const rows = list.filter((r) => !selected || r.collection === selected);
  return (
    <section className="catalog-layout">
      <div className="library-heading">
        <h1>
          Saved<sup>{String(rows.length).padStart(2, "0")}</sup>
        </h1>
        {!!list.length && (
          <select
            className="collection-select"
            aria-label="Filter collection"
            value={selected}
            onChange={(e) => {
              setFilter(e.target.value);
              setConfirm("");
              setActive(null);
            }}
          >
            <option value="">All collections</option>
            {collections.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {ready && !error && !list.length && (
        <div className="empty-state">
          Save a preset from any playground.{" "}
          <Link href="/components/" className="text-link">
            Explore 3D elements <ArrowUpRight size={15} />
          </Link>
        </div>
      )}
      <div className="specimen-grid">
        {rows.map((record) => {
          const item = catalog.find((i) => i.slug === record.slug)!;
          return (
            <div key={record.id} className="saved-item">
              <Specimen
                item={item}
                active={active === record.id}
                activate={(slug) => setActive(slug ? record.id : null)}
                initial={record.config}
                title={record.name}
              />
              <div className="saved-caption">
                <span>
                  {item.name} · {record.collection}
                </span>
                {confirm === record.id ? (
                  <>
                    <button
                      className="text-link"
                      onClick={() => setConfirm("")}
                    >
                      Cancel
                    </button>
                    <button
                      className="text-link"
                      onClick={() => {
                        try {
                          setList(removeItem(record.id));
                          setConfirm("");
                        } catch {
                          setError("Couldn’t remove this preset.");
                        }
                      }}
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <button
                    className="bare-icon"
                    aria-label={"Remove " + record.name}
                    onClick={() => setConfirm(record.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
