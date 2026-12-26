import { library, parseConfig, type Config, type Item } from "./catalog";
type Saved = {
  id: string;
  name: string;
  collection: string;
  slug: string;
  config: Config;
};
const store = "swaykit:collections:v1";
export function savedItems(): Saved[] {
  const records: unknown = JSON.parse(localStorage.getItem(store) ?? "[]");
  if (!Array.isArray(records)) return [];
  return records.flatMap((row) => {
    const item = library.find((i) => i.slug === row?.slug);
    if (
      !item ||
      typeof row?.id !== "string" ||
      typeof row?.name !== "string" ||
      typeof row?.collection !== "string"
    )
      return [];
    return [
      {
        id: row.id,
        name: row.name.slice(0, 48),
        collection: row.collection.slice(0, 30),
        slug: item.slug,
        config: parseConfig(item, row.config),
      },
    ];
  });
}
export function saveItem(
  item: Item,
  config: Config,
  name: string,
  collection: string,
) {
  const record = {
    id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
    slug: item.slug,
    name: name.trim() || item.name,
    collection: collection.trim() || "Favourites",
    config: parseConfig(item, config),
  };
  localStorage.setItem(store, JSON.stringify([record, ...savedItems()]));
  try {
    localStorage.setItem("swaykit:" + item.slug, JSON.stringify(record.config));
  } catch {
    /* The collection remains available. */
  }
}
export function removeItem(id: string) {
  const all = savedItems(),
    removed = all.find((r) => r.id === id);
  const remaining = all.filter((r) => r.id !== id);
  localStorage.setItem(store, JSON.stringify(remaining));
  if (removed) {
    const key = "swaykit:" + removed.slug;
    if (localStorage.getItem(key) === JSON.stringify(removed.config)) {
      const latest = remaining.find((r) => r.slug === removed.slug);
      if (latest) localStorage.setItem(key, JSON.stringify(latest.config));
      else localStorage.removeItem(key);
    }
  }
  return remaining;
}
