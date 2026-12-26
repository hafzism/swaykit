import type { Item } from "./catalog";

export const groups = {
  "3D": {
    Workshop:
      "drill-press sewing-machine hydraulic-press tape-measure piston-engine bench-vise",
    Science:
      "lab-microscope prism-optics beam-balance observatory wave-scope wind-tunnel",
    Sports:
      "ten-pin putt-course hoop-shot table-football dart-flight goal-keeper",
    Puzzles:
      "marble-jump four-line tile-slide memory-lights pair-match peg-code",
    Play: "race-circuit magnet-fishing hamster-pop ring-toss peg-drop dice-tray pocket-billiards pinball-table air-hockey roll-alley retro-handheld claw-machine puzzle-cube tilt-maze capsule-machine",
    Desktop:
      "number-padlock rotary-telephone pencil-sharpener label-maker pocket-calculator newton-cradle kitchen-timer desk-lamp desktop-fan mechanical-keyboard mechanical-safe flip-counter",
    Studio:
      "rubber-stamp film-projector drawing-tablet film-slate drafting-compass receipt-printer photo-gallery instant-camera crt-television swing-pass",
    Sound:
      "brass-metronome rotary-radio morse-key mix-console pulse-sequencer loop-deck",
    Kinetic:
      "domino-run spin-top balance-beam gear-train kinetic-mobile form-instrument solar-orrery newton-cradle",
  },
  UI: {
    Shop: "cart-receipt loyalty-book coupon-tear price-plan product-swatch parcel-route gift-wrap shipping-meter",
    Messages: "post-box reaction-tray ballot-box message-drawer",
    Forms:
      "signature-slip phone-line domain-mail choice-stamps seat-map shortcut-recorder token-mask priority-stack",
    Design:
      "hue-field gradient-card ink-mixer contrast-test focal-point corner-radius shadow-box pixel-tile",
    Time: "date-span weekday-strip duration-drum slot-picker birthday-card month-carousel focus-clock time-offset",
    Input:
      "pigment-deck axis-pad memo-pad inbox-drop tag-rack iris-password relay-code tuning-radio tape-input lens-search range-slider reel-select latch-checkbox quantity-stepper rotary-dial combination-input rail-slider",
    Actions:
      "copy-stamp ribbon-save service-bell scratch-ticket keycap-button rocker-switch press-button slide-switch hold-button",
    Navigation:
      "path-crumbs file-tree command-palette split-pane speed-dial tab-shelf sort-header list-transfer queue-list departure-board magnetic-dock ticket-pager transit-steps drawer-accordion folio-tabs segment-keys",
    Feedback:
      "hourglass-loader cell-progress marquee-rating turbine-spinner vault-modal label-tooltip pager-toast analog-gauge",
    Charts:
      "hour-matrix price-trace stack-bars waterfall-flow speed-bins scatter-plane slope-comparison age-pyramid pipe-chart orbit-donut chart-recorder signal-radar streak-grid",
    Tools:
      "fraction-wheel scale-ruler tip-split exchange-board byte-counter aspect-lock percent-finder angle-square lap-timer world-clock spirit-level unit-converter slide-caliper trail-compass flip-date-picker dial-time-picker",
    Media:
      "clip-trimmer wave-player vinyl-loop caption-card film-strip darkroom-print split-print photo-loupe",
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
