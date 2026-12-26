import type { Item } from "./catalog";

export const groups = {
  "3D": {
    Play: "hamster-pop ring-toss peg-drop dice-tray pocket-billiards pinball-table air-hockey roll-alley retro-handheld claw-machine puzzle-cube tilt-maze capsule-machine",
    Desktop:
      "rotary-telephone pencil-sharpener label-maker pocket-calculator newton-cradle kitchen-timer desk-lamp desktop-fan mechanical-keyboard mechanical-safe flip-counter",
    Studio:
      "drawing-tablet film-slate drafting-compass receipt-printer photo-gallery instant-camera crt-television swing-pass",
    Sound: "mix-console pulse-sequencer loop-deck",
    Kinetic: "kinetic-mobile form-instrument solar-orrery newton-cradle",
  },
  UI: {
    Input:
      "pigment-deck axis-pad memo-pad inbox-drop tag-rack iris-password relay-code tuning-radio tape-input lens-search range-slider reel-select latch-checkbox quantity-stepper rotary-dial combination-input rail-slider",
    Actions:
      "copy-stamp ribbon-save service-bell scratch-ticket keycap-button rocker-switch press-button slide-switch hold-button",
    Navigation:
      "queue-list departure-board magnetic-dock ticket-pager transit-steps drawer-accordion folio-tabs segment-keys",
    Feedback:
      "hourglass-loader cell-progress marquee-rating turbine-spinner vault-modal label-tooltip pager-toast analog-gauge",
    Charts: "pipe-chart orbit-donut chart-recorder signal-radar streak-grid",
    Tools:
      "lap-timer world-clock spirit-level unit-converter slide-caliper trail-compass flip-date-picker dial-time-picker",
    Media: "film-strip darkroom-print split-print photo-loupe",
    Display: "credit-card foil-card kinetic-type",
  },
};
export function matches(item: Item, query: string) {
  const norm = (s: string) =>
    s.toLowerCase().replace(/['’]/g, "").replace(/[-_/]/g, " ");
  const haystack = norm(
    [
      item.name,
      item.slug,
      item.component,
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
