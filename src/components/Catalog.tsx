"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X, Play } from "lucide-react";
import { Header, Footer } from "./Shell";
import {
  catalog,
  sections,
  playgroundPath,
  type Item,
  type Config,
} from "@/lib/catalog";
import Renderer from "./Renderer";
import { groups, matches } from "@/lib/collections";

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

export function Collection({
  category,
  home = false,
}: {
  category: Item["category"];
  home?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const section = sections.find((s) => s.category === category)!;
  const [group, setGroup] = useState("All");
  const options: Record<string, string> = groups[category];
  useEffect(() => {
    if (home) return;
    function read() {
      const params = new URLSearchParams(location.search);
      const tag = params.get("group") ?? "";
      setGroup(Object.hasOwn(groups[category], tag) ? tag : "All");
      setQuery(params.get("q")?.slice(0, 80) ?? "");
      setActive(null);
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [category, home]);
  const filters = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = filters.current;
    const selected = row?.querySelector("button[aria-pressed=true]");
    if (!row || !selected) return;
    const item = selected.getBoundingClientRect();
    const view = row.getBoundingClientRect();
    if (item.left < view.left || item.right > view.right)
      row.scrollLeft += item.left - view.left - (view.width - item.width) / 2;
  }, [group]);
  function filter(tag: string, term: string) {
    setGroup(tag);
    setQuery(term);
    setActive(null);
    const url = new URL(location.href);
    if (tag === "All") url.searchParams.delete("group");
    else url.searchParams.set("group", tag);
    if (term) url.searchParams.set("q", term);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }
  const selected = options[group]?.split(" ");
  const items = catalog.filter(
    (i) =>
      i.category === category &&
      (!selected || selected.includes(i.slug)) &&
      matches(i, query),
  );
  const Heading = home ? "h2" : "h1";
  return (
    <section
      id={category === "3D" ? "collection" : "ui"}
      className="catalog-layout"
    >
      <div className="library-heading">
        <Heading>
          {section.name}
          <sup>{String(items.length).padStart(2, "0")}</sup>
        </Heading>
        {home ? (
          <Link href={section.path} className="text-link">
            View all <ArrowUpRight size={15} />
          </Link>
        ) : (
          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Filter by name or tag"
              maxLength={80}
              aria-label={"Search " + section.name}
              value={query}
              onChange={(e) => {
                filter(group, e.target.value);
              }}
            />
            {query && (
              <button
                aria-label="Clear search"
                onClick={() => filter(group, "")}
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
      {!home && (
        <div
          ref={filters}
          role="group"
          aria-label={"Filter " + section.name}
          className="library-filters"
        >
          {["All", ...Object.keys(options)].map((tag) => (
            <button
              key={tag}
              aria-pressed={tag === group}
              onClick={() => filter(tag, query)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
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
      {!items.length && (
        <div className="empty-state" role="status">
          No matches.{" "}
          <button className="text-link" onClick={() => filter("All", "")}>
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
