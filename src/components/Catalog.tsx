"use client";
import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Search,
  X,
  Play,
  Component,
  ArrowDown,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowUpDown,
} from "lucide-react";
import { Header, Footer } from "./Shell";
import {
  catalog,
  sections,
  playgroundPath,
  type Item,
  type Config,
} from "@/lib/catalog";
import Renderer from "./Renderer";
import { savedItems } from "@/lib/saved";
import {
  groups,
  groupOf,
  capabilities,
  supports,
  browseItems,
  initialBrowse,
  readBrowse,
  writeBrowse,
  sortOrders,
  type Browse,
} from "@/lib/collections";

export function Specimen({
  defer = false,
  initial,
  title,
  item,
  active,
  activate,
}: {
  defer?: boolean;
  initial?: Config;
  title?: string;
  item: Item;
  active: boolean;
  activate: (slug: string | null) => void;
}) {
  const [config, setConfig] = useState<Config>(initial ?? item.defaults);
  const [replay, setReplay] = useState(0);
  const kinetic = item.slug === "kinetic-type";
  const model = item.category === "3D";
  // Once mounted, keep the example alive so a scroll never resets user input.
  const card = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(!defer);
  useEffect(() => {
    if (mounted) return;
    if (!defer || !card.current || !("IntersectionObserver" in window)) {
      setMounted(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          setMounted(true);
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(card.current);
    return () => observer.disconnect();
  }, [defer, mounted]);
  const demo = mounted && (
    <Renderer
      item={item}
      config={
        kinetic && !initial ? { ...config, text: "Hello✳", size: 100 } : config
      }
      onChange={setConfig}
      replay={replay}
    />
  );
  return (
    <article ref={card} className="specimen" onFocus={() => setMounted(true)}>
      {model ? (
        <div className={"specimen-stage model-stage " + item.slug}>
          <img
            src={`/models/${item.slug}.webp`}
            className="specimen-poster"
            alt=""
            loading="lazy"
            width={910}
            height={690}
          />
          <button
            className="model-trigger"
            aria-label={(active ? "Close " : "Play ") + item.name}
            aria-pressed={active}
            onClick={() => activate(active ? null : item.slug)}
          >
            <span>
              {active ? (
                <X size={16} />
              ) : (
                <Play size={15} fill="currentColor" />
              )}
            </span>
          </button>
          {active && demo}
        </div>
      ) : kinetic ? (
        <button
          className="specimen-stage live-stage kinetic-type"
          aria-label="Replay Kinetic Type"
          onClick={() => setReplay((n) => n + 1)}
        >
          {demo}
        </button>
      ) : (
        <div className={"specimen-stage live-stage " + item.slug}>{demo}</div>
      )}
      <Link
        prefetch={false}
        className="specimen-info"
        href={playgroundPath(
          item,
          config === item.defaults ? undefined : config,
        )}
      >
        {title ?? item.name} <ArrowUpRight size={18} />
      </Link>
    </article>
  );
}

function toggle<T>(set: T[], entry: T) {
  return set.includes(entry) ? set.filter((x) => x !== entry) : [...set, entry];
}
export function Collection({
  category,
  home = false,
}: {
  category: Item["category"];
  home?: boolean;
}) {
  const [filters, setFilters] = useState(initialBrowse);
  const [active, setActive] = useState<string | null>(null);
  const [saved, setSaved] = useState(new Set<string>());
  const [expanded, open] = useState(false);
  const panel = useId();
  const section = sections.find((s) => s.category === category)!;
  const pool = catalog.filter((i) => i.category === category);
  const items = browseItems(pool, filters, saved);
  const options = Object.entries(groups[category]);
  const labels = [...filters.groups, ...filters.features];
  useEffect(() => {
    if (home) return;
    function load() {
      setFilters(readBrowse(new URLSearchParams(location.search), category));
      setActive(null);
    }
    function sync() {
      try {
        setSaved(new Set(savedItems().map((s) => s.slug)));
      } catch {
        setSaved(new Set());
      }
    }
    load();
    sync();
    window.addEventListener("popstate", load);
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("popstate", load);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, [category, home]);
  function update(patch: Partial<Browse>) {
    const next = { ...filters, ...patch };
    setActive(null);
    setFilters(next);
    const url = new URL(location.href);
    writeBrowse(url.searchParams, next);
    window.history.replaceState(null, "", url);
  }
  const clear = () => update({ ...initialBrowse, list: filters.list });
  const Heading = home ? "h2" : "h1";
  return (
    <section
      id={category === "3D" ? "collection" : "ui"}
      className="catalog-layout"
    >
      <div className="library-heading">
        <Heading>
          {section.name}
          <sup aria-live="polite">{String(items.length).padStart(2, "0")}</sup>
        </Heading>
        {home ? (
          <Link href={section.path} className="text-link">
            View all <ArrowUpRight size={15} />
          </Link>
        ) : (
          <div className="search-box">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by name or tag"
              maxLength={80}
              aria-label={"Search " + section.name}
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
            />
            {filters.query && (
              <button
                aria-label="Clear search"
                onClick={() => update({ query: "" })}
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      {!home && (
        <div className="browse">
          <div className="browse-tools">
            <div role="group" aria-label="Show" className="browse-tabs">
              {(["all", "new", "saved"] as const).map((key, i) => (
                <button
                  key={key}
                  aria-pressed={filters.scope === key}
                  onClick={() => update({ scope: key })}
                >
                  {["All", "New", "Saved"][i]}
                </button>
              ))}
            </div>
            <button
              className="browse-open"
              onClick={() => open(!expanded)}
              aria-controls={panel}
              aria-expanded={expanded}
            >
              <SlidersHorizontal size={15} />
              Filters{labels.length > 0 && <small>{labels.length}</small>}
            </button>
            <label className="browse-order">
              <ArrowUpDown size={15} />
              {filters.order}
              <select
                aria-label="Sort by"
                value={filters.order}
                onChange={(e) =>
                  update({ order: e.target.value as Browse["order"] })
                }
              >
                {sortOrders.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <div className="browse-view" role="group" aria-label="Layout">
              <button
                aria-label="Grid view"
                aria-pressed={!filters.list}
                onClick={() => update({ list: false })}
              >
                <LayoutGrid size={17} />
              </button>
              <button
                aria-label="List view"
                aria-pressed={filters.list}
                onClick={() => update({ list: true })}
              >
                <List size={19} />
              </button>
            </div>
          </div>
          <div id={panel} hidden={!expanded} className="browse-panel">
            <div className="browse-title">
              Categories{" "}
              <button className="browse-clear" onClick={clear}>
                Reset all
              </button>
            </div>
            <div
              className="library-filters"
              role="group"
              aria-label="Categories"
            >
              {options.map(([name, slugs]) => (
                <button
                  key={name}
                  aria-pressed={filters.groups.includes(name)}
                  onClick={() =>
                    update({ groups: toggle(filters.groups, name) })
                  }
                >
                  {name}
                  <small>{slugs.split(" ").length}</small>
                </button>
              ))}
            </div>
            <div className="browse-title">Features</div>
            <div className="library-filters" role="group" aria-label="Features">
              {capabilities
                .filter((feat) => pool.some((i) => supports(i, feat)))
                .map((feat) => (
                  <button
                    key={feat}
                    aria-pressed={filters.features.includes(feat)}
                    onClick={() =>
                      update({ features: toggle(filters.features, feat) })
                    }
                  >
                    {feat}
                  </button>
                ))}
            </div>
            <button
              className="browse-done"
              onClick={() => {
                open(false);
                requestAnimationFrame(() => {
                  const toolbar = document.getElementById(panel)?.parentElement;
                  toolbar
                    ?.querySelector<HTMLButtonElement>(".browse-open")
                    ?.focus({ preventScroll: true });
                  toolbar?.scrollIntoView({ block: "nearest" });
                });
              }}
            >
              Show {items.length} {items.length === 1 ? "result" : "results"}{" "}
              <ArrowDown size={15} />
            </button>
          </div>
          {!expanded && labels.length > 0 && (
            <div className="browse-applied">
              {labels.map((label) => (
                <button
                  key={label}
                  onClick={() =>
                    update({
                      groups: filters.groups.filter((x) => x !== label),
                      features: filters.features.filter((x) => x !== label),
                    })
                  }
                  aria-label={"Remove " + label}
                >
                  {label}
                  <X size={14} />
                </button>
              ))}
              <button className="browse-clear" onClick={clear}>
                Reset all
              </button>
            </div>
          )}
        </div>
      )}
      {filters.list ? (
        <div className="browse-list">
          {items.map((item) => (
            <Link key={item.slug} prefetch={false} href={playgroundPath(item)}>
              {category === "3D" ? (
                <img
                  src={"/models/" + item.slug + ".webp"}
                  alt=""
                  loading="lazy"
                  width={88}
                  height={64}
                />
              ) : (
                <span className="browse-symbol">
                  <Component size={18} />
                </span>
              )}
              <strong>{item.name}</strong>
              <span>
                {groupOf(item)}
              </span>
              <small>{item.hint}</small>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="specimen-grid">
          {(home ? items.slice(0, 6) : items).map((item, index) => (
            <Specimen
              key={item.slug}
              item={item}
              defer={category === "UI" && index >= 6}
              active={active === item.slug}
              activate={setActive}
            />
          ))}
        </div>
      )}
      {!items.length && (
        <div className="empty-state" role="status">
          {filters.scope === "saved" && !pool.some((i) => saved.has(i.slug))
            ? "Save a preset in the playground to see it here."
            : "No matches."}{" "}
          <button className="text-link" onClick={clear}>
            Clear filters <X size={14} />
          </button>
        </div>
      )}
    </section>
  );
}
export default function Catalog({
  category = "3D",
}: {
  category?: Item["category"];
}) {
  return (
    <>
      <Header current={category} />
      <main id="main">
        <Collection category={category} />
      </main>
      <Footer />
    </>
  );
}
