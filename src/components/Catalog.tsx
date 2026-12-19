"use client";
import { useState } from "react";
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

export function Specimen({
  initial,
  title,
  item,
  active,
  activate,
}: {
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
  const demo = (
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
    <article className="specimen">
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
  const items = catalog.filter(
    (i) =>
      i.category === category &&
      [i.name, i.component, section.name, ...i.tags, ...i.dependencies]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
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
              placeholder="Search"
              aria-label={"Search " + section.name}
              value={query}
              onChange={(e) => {
                setActive(null);
                setQuery(e.target.value);
              }}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="specimen-grid">
        {(home ? items.slice(0, 6) : items).map((item) => (
          <Specimen
            key={item.slug}
            item={item}
            active={active === item.slug}
            activate={setActive}
          />
        ))}
      </div>
      {!items.length && (
        <div className="empty-state" role="status">
          No matches.{" "}
          <button className="text-link" onClick={() => setQuery("")}>
            Clear search <X size={14} />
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
