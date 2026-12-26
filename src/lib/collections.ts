import type { Item } from "./catalog";

export const groups = {
  "3D": {
    Transport:
      "harbor-tug cable-tram steam-locomotive rally-truck rescue-helicopter",
    Aerospace:
      "orbital-satellite launch-tower lunar-rover jet-turbofan flight-horizon",
    Construction:
      "tower-crane tracked-excavator cement-mixer scissor-lift quarry-hauler",
    Infrastructure:
      "drawbridge rail-crossing floodgate coastal-beacon wind-farm",
    Optics: "iris-lens slide-viewer kaleidoscope theatre-light photo-enlarger",
    Print: "typewriter letterpress pattern-roller screen-print ticket-punch",
    Craft: "pottery-wheel table-loom thread-winder paper-fan cam-bird",
    Vintage: "abacus nixie-clock lift-gate oil-lantern zoetrope",
    Workshop:
      "drill-press sewing-machine hydraulic-press tape-measure piston-engine bench-vise",
    Science:
      "lab-microscope prism-optics beam-balance observatory wave-scope wind-tunnel",
    Sports: "ten-pin putt-course hoop-shot table-football dart-flight",
    Puzzles:
      "marble-jump four-line tile-slide memory-lights pair-match peg-code",
    Play: "magnet-fishing hamster-pop ring-toss peg-drop dice-tray pocket-billiards pinball-table air-hockey roll-alley retro-handheld claw-machine puzzle-cube tilt-maze capsule-machine",
    Desktop:
      "number-padlock rotary-telephone pencil-sharpener label-maker pocket-calculator kitchen-timer desk-lamp desktop-fan mechanical-keyboard mechanical-safe flip-counter",
    Studio:
      "rubber-stamp film-projector drawing-tablet film-slate drafting-compass receipt-printer photo-gallery instant-camera crt-television swing-pass",
    Sound:
      "brass-metronome rotary-radio morse-key mix-console pulse-sequencer loop-deck",
    Kinetic:
      "domino-run spin-top balance-beam gear-train kinetic-mobile form-instrument solar-orrery newton-cradle",
  },
  UI: {
    Travel:
      "boarding-pass rail-map baggage-scale passport-book flight-path hotel-nights map-pin parking-meter",
    Kitchen:
      "coffee-dose pizza-builder scoop-stack serving-card spice-scale measuring-jug toast-dial hob-selector",
    Finance:
      "coin-jar spending-limit payment-fan expense-split envelope-budget order-book roundup-switch cash-counter",
    Photography:
      "contact-sheet print-turner vignette-mask gradient-map crop-guide blind-reveal frame-shop exposure-blend",
    Productivity:
      "task-pad sprint-board workload-bars week-planner overlap-clock repeat-rule quadrant-board version-tape",
    Developer:
      "json-inspector easing-curve grid-template viewport-ruler box-model flex-align step-motion request-builder",
    Editing:
      "font-cabinet type-scale tracking-proof case-converter find-replace markup-bar text-layout reading-meter",
    Data: "column-picker row-selector rule-filter sort-chain density-switch access-grid csv-preview cell-editor",
    Fitness:
      "interval-coach plate-loader pace-split rep-counter route-incline lap-board court-score trail-goal",
    Shop: "cart-receipt loyalty-book coupon-tear price-plan product-swatch parcel-route gift-wrap shipping-meter",
    Messages: "post-box reaction-tray ballot-box message-drawer",
    Forms:
      "signature-slip phone-line domain-mail choice-stamps seat-map shortcut-recorder",
    Design:
      "hue-field gradient-card ink-mixer contrast-test focal-point corner-radius shadow-box pixel-tile",
    Time: "date-span weekday-strip duration-drum slot-picker focus-clock",
    Input:
      "pigment-deck axis-pad memo-pad inbox-drop tag-rack iris-password relay-code tuning-radio tape-input lens-search range-slider reel-select latch-checkbox quantity-stepper rotary-dial combination-input rail-slider",
    Actions:
      "copy-stamp ribbon-save service-bell scratch-ticket keycap-button rocker-switch press-button slide-switch hold-button",
    Navigation:
      "path-crumbs file-tree command-palette split-pane speed-dial tab-shelf list-transfer queue-list departure-board magnetic-dock ticket-pager transit-steps drawer-accordion folio-tabs segment-keys",
    Feedback:
      "hourglass-loader cell-progress marquee-rating turbine-spinner vault-modal label-tooltip pager-toast analog-gauge",
    Charts:
      "hour-matrix price-trace stack-bars waterfall-flow speed-bins scatter-plane age-pyramid pipe-chart orbit-donut chart-recorder signal-radar streak-grid",
    Tools:
      "fraction-wheel scale-ruler tip-split aspect-lock angle-square lap-timer world-clock spirit-level unit-converter slide-caliper trail-compass flip-date-picker dial-time-picker",
    Media:
      "clip-trimmer wave-player vinyl-loop caption-card film-strip darkroom-print split-print photo-loupe",
    Display: "credit-card foil-card kinetic-type",
  },
};
const groupIndex = new Map<string, string>();
for (const section of Object.values(groups)) {
  for (const [name, slugs] of Object.entries(section)) {
    for (const slug of slugs.split(" ")) groupIndex.set(slug, name);
  }
}

export function groupOf(item: Item) {
  return groupIndex.get(item.slug) ?? "";
}

export function matches(item: Item, query: string) {
  if (!query.trim()) return true;
  const norm = (s: string) =>
    s.toLowerCase().replace(/['’]/g, "").replace(/[-_/]/g, " ");
  const haystack = norm(
    [
      item.name,
      item.slug,
      item.component,
      groupOf(item),
      item.category === "3D" ? "3D elements" : "UI components",
      ...item.tags,
      ...item.dependencies,
    ].join(" "),
  );
  return norm(query)
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export const capabilities = [
  "Photo",
  "Video",
  "Audio",
  "Sound effects",
  "Editable text",
  "No dependencies",
] as const;
export type Capability = (typeof capabilities)[number];
export function supports(item: Item, option: Capability) {
  switch (option) {
    case "Photo":
      return !!item.media?.some(
        (m) => m.kind === "image" || m.kind === "images",
      );
    case "Video":
      return !!item.media?.some((m) => m.kind === "video");
    case "Audio":
      return !!item.media?.some((m) => m.kind === "audio");
    case "Sound effects":
      return item.controls.some((c) => c.key === "sound");
    case "Editable text":
      return item.controls.some((c) => c.type === "text");
    case "No dependencies":
      return item.dependencies.length === 0;
  }
}
export const sortOrders = ["Featured", "Newest", "A–Z", "Z–A"] as const;
export type Browse = {
  query: string;
  groups: string[];
  features: Capability[];
  scope: "all" | "new" | "saved";
  order: (typeof sortOrders)[number];
  list: boolean;
};
export const initialBrowse: Browse = {
  query: "",
  groups: [],
  features: [],
  scope: "all",
  order: "Featured",
  list: false,
};
export function readBrowse(
  params: URLSearchParams,
  category: Item["category"],
): Browse {
  const chosen = params.getAll("group");
  const features = params.getAll("feature");
  const scope = params.get("show");
  return {
    query: params.get("q")?.slice(0, 80) ?? "",
    groups: Object.keys(groups[category]).filter((g) => chosen.includes(g)),
    features: capabilities.filter((f) => features.includes(f)),
    scope: scope === "saved" || scope === "new" ? scope : "all",
    order: sortOrders.find((o) => o === params.get("order")) ?? "Featured",
    list: params.get("view") === "list",
  };
}
export function writeBrowse(params: URLSearchParams, filters: Browse) {
  for (const key of ["q", "group", "feature", "show", "order", "view"])
    params.delete(key);
  if (filters.query) params.set("q", filters.query);
  for (const group of filters.groups) params.append("group", group);
  for (const feature of filters.features) params.append("feature", feature);
  if (filters.scope !== "all") params.set("show", filters.scope);
  if (filters.order !== "Featured") params.set("order", filters.order);
  if (filters.list) params.set("view", "list");
}
const highlights = [
  "instant-camera",
  "form-instrument",
  "capsule-machine",
  "steam-locomotive",
  "lab-microscope",
  "typewriter",
  "mechanical-keyboard",
  "tower-crane",
  "pinball-table",
  "rotary-telephone",
  "photo-enlarger",
  "sewing-machine",
  "solar-orrery",
  "flight-horizon",
  "air-hockey",
  "pottery-wheel",
  "wind-farm",
  "retro-handheld",
  "departure-board",
  "boarding-pass",
  "axis-pad",
  "signature-slip",
  "hourglass-loader",
  "easing-curve",
  "credit-card",
  "pipe-chart",
  "vault-modal",
  "ink-mixer",
  "foil-card",
  "coffee-dose",
  "memo-pad",
  "film-strip",
  "drawer-accordion",
  "task-pad",
  "command-palette",
  "contrast-test",
];
const ranks = new Map(highlights.map((slug, i) => [slug, i]));
export function browseItems(items: Item[], filter: Browse, saved: Set<string>) {
  const filtered = items.filter(
    (i) =>
      (filter.scope === "all" ||
        (filter.scope === "saved" ? saved.has(i.slug) : i.fresh)) &&
      (!filter.groups.length || filter.groups.includes(groupOf(i))) &&
      filter.features.every((option) => supports(i, option)) &&
      matches(i, filter.query),
  );
  if (filter.order === "Newest")
    return filtered.sort((a, b) => Number(!!b.fresh) - Number(!!a.fresh));
  if (filter.order === "Featured")
    return filtered.sort(
      (a, b) => (ranks.get(a.slug) ?? 1000) - (ranks.get(b.slug) ?? 1000),
    );
  return filtered.sort(
    (a, b) =>
      a.name.localeCompare(b.name, "en") * (filter.order === "A–Z" ? 1 : -1),
  );
}
