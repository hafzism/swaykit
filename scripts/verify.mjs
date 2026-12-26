import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

import { verifyKit } from "./verify-kit.mjs";
import { verifyFields } from "./verify-fields.mjs";
import { verifyTray } from "./verify-games.mjs";
import "./verify-studio.mjs";
import { loadModule } from "./source.mjs";
import { packageVersion, registryOrigin } from "./package.mjs";

const hosts = {
  VERCEL_URL: "build.example.com",
  VERCEL_PROJECT_PRODUCTION_URL: "public.example.com",
};
assert.equal(
  registryOrigin({ ...hosts, VERCEL_ENV: "production" }),
  "https://public.example.com",
);
assert.equal(
  registryOrigin({ ...hosts, VERCEL_ENV: "preview" }),
  "https://build.example.com",
);
assert.equal(
  registryOrigin({
    ...hosts,
    SWAYKIT_REGISTRY_ORIGIN: "https://cdn.example.com",
  }),
  "https://cdn.example.com",
);
assert.equal(registryOrigin({}), "http://localhost:3001");

const {
  catalog,
  library,
  mediaExamples,
  parseConfig,
  usageCode,
  playgroundPath,
  selectionOptions,
  installCommand,
  installPrompt,
  featured,
} = await loadModule("src/lib/catalog.ts");
const metadata = JSON.parse(await readFile("public/npm/swaykit", "utf8"));
const version = packageVersion(
  JSON.parse(await readFile("package.json", "utf8")),
);
assert.equal(metadata["dist-tags"].latest, version);
const manifest = metadata.versions[version];
const tarball = new URL(manifest.dist.tarball);
assert.equal(tarball.origin, new URL(registryOrigin()).origin);
assert.equal(installCommand, "npm install swaykit");
assert.equal(tarball.pathname, `/npm/swaykit-${version}.tgz`);
const archive = await readFile("public" + tarball.pathname);
const packed = JSON.parse(
  execFileSync("tar", ["-xOzf", "-", "package/package.json"], {
    input: archive,
  }),
);
assert.equal(packed.name, "swaykit");
assert.equal(packed.version, version);
assert.ok(!packed.private && !packed.scripts);
assert.equal(
  packed.repository.url,
  "git+https://github.com/hafzism/swaykit.git",
);
const declarations = execFileSync("tar", ["-xOzf", "-", "package/index.d.ts"], {
  input: archive,
  encoding: "utf8",
});
assert.equal(
  declarations,
  library
    .map(
      ({ component, slug }) =>
        `export { default as ${component} } from "./registry/${slug}.js";\n`,
    )
    .join(""),
  "The declaration entry point should only contain component exports",
);
assert.equal(
  manifest.dist.integrity,
  "sha512-" + createHash("sha512").update(archive).digest("base64"),
);
// Exercise the actual package, including rewritten ESM imports, with the
// project's installed dependencies. No browser globals should be needed here.
const unpacked = await mkdtemp("./.verify-package-");
try {
  execFileSync("tar", ["-xzf", "-", "-C", unpacked], { input: archive });
  const root = pathToFileURL(unpacked + "/package/");
  const installed = await import(new URL(packed.exports["."].default, root));
  for (const { slug, component } of library) {
    const entry = await import(
      new URL(packed.exports["./" + slug].default, root)
    );
    assert.ok(entry.default, slug);
    assert.equal(installed[component], entry.default, slug);
  }
  const renderField = (component, props = {}) =>
    renderToStaticMarkup(
      createElement(installed[component], { name: "field", ...props }),
    ).replace(/<style>.*?<\/style>/gs, "");
  verifyFields(renderField);
  verifyKit(renderField);
  assert.match(
    renderField("BoardingPass", { value: 1 }),
    /aria-pressed="true"/,
  );
  assert.match(renderField("CoffeeDose", { value: 15, ratio: 14 }), /210g/);
  assert.match(
    renderField("MapPin", { value: 3042 }),
    /aria-valuetext="42, 30"/,
  );
  assert.match(renderField("PlateLoader"), /Add two/);
  assert.match(renderField("TaskPad"), /Clear checked tasks/);
  assert.match(renderField("IntervalCoach"), /role="status"/);
  assert.equal(
    (
      renderField("ContactSheet", { value: 13 }).match(
        /aria-pressed="true"/g,
      ) ?? []
    ).length,
    3,
  );
  assert.match(renderField("ExpenseSplit", { value: 7, total: 10 }), /3\.34/);
  assert.match(
    renderField("CartReceipt", { unitPrice: 4, quantity: 3 }),
    /12\.00/,
  );
  assert.match(renderField("GiftWrap", { open: true }), /aria-expanded="true"/);
  assert.match(renderField("BallotBox", { value: 1 }), /aria-pressed="true"/);
  assert.doesNotMatch(renderField("CouponTear"), /STUDIO20/);
  verifyTray(await import(new URL("lib/tray-physics.js", root)));
  assert.match(
    renderField("TicketPager", { pages: 3, value: 10 }),
    /<b>03<\/b>/,
  );
  assert.match(renderField("ServiceBell", { disabled: true }), /disabled=""/);
  assert.match(
    renderField("RibbonSave", { saved: true }),
    /aria-pressed="true"/,
  );
  assert.match(
    renderField("MagneticDock", { value: "Photos" }),
    /aria-label="Photos" aria-current="page"/,
  );
  assert.match(
    renderField("DepartureBoard", { options: ["Old", "New"], value: "New" }),
    /Departures, New/,
  );
  assert.match(renderField("CopyStamp"), /npm install swaykit/);
  assert.match(renderField("ScratchTicket"), /Scratch or reveal/);
  assert.equal(
    renderField("QueueList", { options: ["One", "Two", "Two"] }).match(
      /<li[ >]/g,
    )?.length,
    2,
  );
  assert.match(
    renderField("FilmStrip", { images: ["a.png", "b.png"], value: 8 }),
    /02 \/ 02/,
  );
  assert.match(renderField("PhotoLoupe", { zoom: 16 }), /6×/);
  assert.match(renderField("DarkroomPrint", { value: -4 }), /-2.0 EV/);
  assert.match(
    renderField("SplitPrint", { vertical: true, value: 800 }),
    /aria-orientation="vertical".*value="100"/,
  );
  const charge = renderField("CellProgress", { label: "Upload", value: 130 });
  assert.match(charge, /role="progressbar"/);
  assert.match(charge, /aria-label="Upload"/);
  assert.match(charge, /aria-valuenow="100"/);
  assert.doesNotMatch(charge, /<button/);
  assert.match(renderField("CellProgress"), /<button/);
  for (const component of ["HourglassLoader", "TurbineSpinner"]) {
    const passive = renderField(component, {
      interactive: false,
      label: "Saving",
    });
    assert.match(passive, /role="status"/);
    assert.match(passive, /aria-label="Saving"/);
    assert.doesNotMatch(passive, /<button/);
    assert.match(renderField(component), /<button/);
  }
  const stars = renderField("MarqueeRating", { defaultValue: 2.5 });
  assert.match(stars, /type="range"/);
  assert.match(stars, /name="field"/);
  assert.match(stars, /step="0.5"/);
  assert.match(stars, /aria-valuetext="2.5 out of 5 stars"/);
  assert.match(
    renderField("MarqueeRating", { value: 2.5, step: 1 }),
    /value="3"/,
  );
  const interval = renderField("RangeSlider", {
    min: 0,
    max: 5,
    step: 0.5,
    low: 2.1,
    high: 10,
  });
  assert.equal(interval.match(/name="field"/g)?.length, 2);
  assert.match(interval, /value="2"/);
  assert.match(interval, /value="5"/);
  const checkbox = renderField("LatchCheckbox");
  assert.match(checkbox, /type="checkbox"[^>]*checked=""/);
  assert.match(checkbox, /value="on"/);
  assert.match(renderField("LatchCheckbox", { value: "yes" }), /value="yes"/);
  assert.match(
    renderField("QuantityStepper", { max: 12, value: 99 }),
    /aria-valuenow="12"/,
  );
  const options = ["One, two", "Three", "Three"];
  const steps = renderField("TransitSteps", { options, value: "Three" });
  assert.equal(steps.match(/<button/g)?.length, 2);
  assert.equal(steps.match(/aria-current="step"/g)?.length, 1);
  assert.match(steps, /One, two.*aria-current="step".*Three/);
  assert.match(renderField("ReelSelect", { options }), /value="One, two"/);
  const keys = renderField("SegmentKeys", { options, value: "Three" });
  assert.equal(keys.match(/type="radio"/g)?.length, 2);
  assert.equal(keys.match(/checked=""/g)?.length, 1);
  const text = renderField("TapeInput", { type: "email", maxLength: 42 });
  assert.match(text, /<input[^>]*name="field"/);
  assert.match(text, /type="email"/);
  assert.match(text, /maxlength="42"/i);
  const search = renderField("LensSearch", { value: "Cairo", disabled: true });
  assert.match(search, /<input[^>]*disabled/);
  assert.match(search, /role="combobox"/);
  assert.match(search, /value="Cairo"/);
  const date = renderField("FlipDatePicker", {
    value: "2028-03-01",
    max: "2028-02-29",
  });
  assert.match(date, /name="field"[^>]*value="2028-02-29"/);
  const clock = renderField("DialTimePicker", { value: "00:05" });
  assert.match(clock, /name="field"[^>]*value="00:05"/);
  assert.equal(clock.match(/role="spinbutton"/g)?.length, 2);
  const tabs = renderField("FolioTabs", {
    options,
    value: "Three",
    children: ["First page", "Second page"],
  });
  assert.equal(tabs.match(/role="tab"/g)?.length, 2);
  assert.equal(tabs.match(/aria-selected="true"/g)?.length, 1);
  assert.equal(tabs.match(/role="tabpanel"/g)?.length, 2);
  assert.match(tabs, /First page.*Second page/);
  const drawers = renderField("DrawerAccordion", {
    value: "third",
    children: ["Mail", "Notes", "Calendar"],
  });
  assert.equal(drawers.match(/role="region"/g)?.length, 3);
  assert.equal(drawers.match(/aria-expanded="true"/g)?.length, 1);
  assert.equal(drawers.match(/aria-hidden="false"/g)?.length, 1);
  assert.match(drawers, /aria-hidden="false"[^>]*>.*Calendar/);
  assert.doesNotMatch(
    renderField("DrawerAccordion", { value: "none" }),
    /aria-expanded="true"/,
  );
  const vault = renderField("VaultModal", { title: "Publish changes?" });
  assert.match(vault, /aria-haspopup="dialog"/);
  assert.match(vault, /<dialog .*aria-labelledby="[^"]+"/);
  assert.match(vault, /Publish changes\?/);
  assert.equal(vault.match(/type="button"/g)?.length, 3);
  const tip = renderField("LabelTooltip", {
    text: "Copy this page",
    children: createElement(
      "button",
      { "aria-describedby": "details" },
      "Copy",
    ),
  });
  const tipId = tip.match(/aria-describedby="details ([^"]+)"/)?.[1];
  assert.ok(tipId && tip.includes('id="' + tipId + '">Copy this page'));
  assert.equal(tip.match(/<button/g)?.length, 1);
  assert.match(renderField("PagerToast"), /role="status"/);
  assert.doesNotMatch(
    renderField("PagerToast", { showTrigger: false }),
    /<button/,
  );
  console.log(
    "Verified packed drawers, dialog, custom tooltip target and live region.",
  );
  console.log("Verified form markup and bounds in the packed controls.");
  const { capsuleDrum } = await import(new URL("lib/capsule-physics.js", root));
  const drum = capsuleDrum();
  const count = drum.balls.length;
  assert.ok(count > 1);
  assert.equal(drum.advance(1 / 60), false);
  drum.shake(5, 1);
  assert.ok(drum.advance(1 / 60));
  for (const fps of [30, 60, 120]) {
    const available = new Set(drum.balls.map((ball) => ball.color));
    assert.ok(available.has(drum.vend()));
    for (let i = 0; i < 3 * fps; i++) drum.advance(1 / fps);
    assert.equal(drum.advance(1 / fps), false, "The drum should settle");
    assert.equal(drum.balls.length, count);
    for (const ball of drum.balls) {
      assert.ok(
        ball.position.length() < 2.02,
        "Capsules stay inside the globe",
      );
      assert.ok(Math.abs(ball.rotation.length() - 1) < 1e-6);
    }
  }
  console.log("Verified packed component imports and capsule refill physics.");
} finally {
  await rm(unpacked, { recursive: true, force: true });
}
for (const item of featured) {
  const poster = await readFile("public/models/" + item.slug + ".webp");
  assert.equal(poster.toString("ascii", 8, 12), "WEBP");
}
const { squareFrame, filmProgress } = await loadModule(
  "src/lib/instant-film.ts",
);
const camera = catalog.find((i) => i.slug === "instant-camera");
assert.deepEqual(squareFrame(1600, 1200, 1), { left: 200, top: 0, size: 1200 });
assert.deepEqual(squareFrame(1200, 1600, 3), {
  left: 400,
  top: 600,
  size: 400,
});
assert.equal(squareFrame(1920, 1080, 0).size, 1080);
assert.equal(squareFrame(1920, 1080, 12).size, 360);
assert.equal(filmProgress(0).feed, 0);
assert.equal(filmProgress(0.82).lift, 0);
assert.equal(filmProgress(1.2).feed, 1);
assert.equal(filmProgress(1.75).done, false);
assert.equal(filmProgress(2.6).done, true);
assert.equal(filmProgress(2.6).reveal, 1);
const withPhoto = {
  ...camera.defaults,
  photo: "private",
  src: "blob:local",
  stream: "media",
};
assert.deepEqual(parseConfig(camera, withPhoto), camera.defaults);
assert.ok(!installPrompt(camera, withPhoto).includes("blob:local"));
console.log(
  "Verified instant camera framing, print timing and photo isolation.",
);

const { keyboardLayout, editKey, paintKey, paintKeys, paintSlot } =
  await loadModule("src/lib/keyboard-layout.ts");
for (const [compact, alternate, violet] of [
  [false, false],
  [false, false, true],
  [true, false],
  [true, true],
]) {
  const caps = keyboardLayout(compact, alternate, violet);
  assert.equal(new Set(caps.map((k) => k.code)).size, caps.length);
  for (const cap of caps)
    assert.ok(
      paintSlot(cap.code) >= 0 && paintSlot(cap.code) < paintKeys.length,
      cap.code,
    );
  for (let y = -2; y <= 2; y++) {
    const row = caps.filter((k) => k.y === y);
    let left = compact ? -5 : -8;
    for (const key of row) {
      assert.equal(key.x - key.width / 2, left);
      left += key.width;
    }
    assert.equal(left, compact ? 5 : 8);
  }
}
const keyboard = catalog.find((i) => i.slug === "mechanical-keyboard");
const violetKeys = keyboardLayout(false, false, true);
assert.equal(violetKeys.find((k) => k.x === 7.5 && k.y === 0).code, "PageUp");
assert.equal(
  violetKeys.find((k) => k.x === 7.5 && k.y === -1).code,
  "PageDown",
);
assert.equal(paintKey("", "PageUp", 8), paintKey("", "Home", 8));
assert.equal(parseConfig(keyboard, { paint: "8" }).paint, "8");
const caps = keyboardLayout(false);
const key = (code) => caps.find((c) => c.code === code);
const typeAt = (
  text,
  code,
  shift = false,
  lock = false,
  start = text.length,
  end = start,
) => editKey({ value: text, start, end }, key(code), shift, lock);
assert.equal(typeAt("", "KeyQ", true).value, "Q");
assert.equal(typeAt("", "KeyQ", true, true).value, "q");
assert.equal(typeAt("", "Digit1", true).value, "!");
assert.equal(typeAt("a😀", "Backspace").value, "a");
assert.equal(typeAt("one two", "KeyA", false, false, 4, 7).value, "one a");
assert.equal(typeAt("abc\nde", "ArrowUp").start, 2);
assert.equal(typeAt("abc", "Enter").value, "abc\n");
assert.equal(typeAt("a".repeat(500), "Space").value.length, 500);
const painted = paintKey(paintKey("", "KeyS", 7), "Enter", 1);
assert.equal(parseConfig(keyboard, { paint: painted }).paint, painted);
assert.equal(parseConfig(keyboard, { paint: "7".repeat(71) }).paint, "");
assert.equal(parseConfig(keyboard, { paint: "99" }).paint, "");
assert.equal(paintKey(paintKey(painted, "KeyS", 0), "Enter", 0), "");
assert.ok(
  !installPrompt(keyboard, { typed: "private input" }).includes(
    "private input",
  ),
);
const { keyImpact } = await loadModule("src/lib/key-sound.ts");
for (const profile of ["thock", "clicky", "silent"]) {
  const sample = keyImpact(48000, profile, false, false);
  assert.ok(sample.every(Number.isFinite));
  assert.ok(sample.some((s) => Math.abs(s) > 0.08));
  assert.ok(sample.slice(-240).every((s) => Math.abs(s) < 0.001));
}
console.log(
  "Verified keyboard layouts, editing, paint, prompt isolation and switch sounds.",
);
const type = catalog.find((item) => item.slug === "kinetic-type");
const { moveCalendarDate } = await loadModule("src/lib/calendar-date.ts");
assert.equal(moveCalendarDate("2028-01-31", 0, 1), "2028-02-29");
assert.equal(moveCalendarDate("2028-02-29", 0, 12), "2029-02-28");
assert.equal(moveCalendarDate("2026-12-31", 1), "2027-01-01");
assert.equal(moveCalendarDate("2026-03-08", 1), "2026-03-09");
assert.equal(moveCalendarDate("0001-01-01", -1), "0001-01-01");
assert.equal(moveCalendarDate("9999-12-31", 1), "9999-12-31");
for (const [slug, valid, invalid] of [
  ["flip-date-picker", ["", "2028-02-29"], ["2027-02-29", "0000-01-01"]],
  ["dial-time-picker", ["00:00", "23:59"], ["24:00", "12:60", "7:08"]],
]) {
  const item = catalog.find((entry) => entry.slug === slug);
  for (const defaultValue of valid)
    assert.equal(
      parseConfig(item, { defaultValue }).defaultValue,
      defaultValue,
    );
  for (const defaultValue of invalid)
    assert.deepEqual(parseConfig(item, { defaultValue }), item.defaults);
}
for (const slug of ["tape-input", "lens-search"]) {
  const item = catalog.find((entry) => entry.slug === slug);
  const draft = { value: "private", query: "private", defaultValue: "private" };
  assert.deepEqual(parseConfig(item, draft), item.defaults);
  for (const format of [installPrompt, usageCode, playgroundPath])
    assert.ok(!format(item, draft).includes("private"));
}
for (const slug of [
  "segment-keys",
  "reel-select",
  "folio-tabs",
  "transit-steps",
]) {
  const item = catalog.find((entry) => entry.slug === slug);
  const field = item.controls.find((c) => c.key === "defaultValue");
  const options = " small,medium, small , , Large ";
  const config = parseConfig(item, { options, defaultValue: "Large" });
  assert.deepEqual(selectionOptions(field, config), [
    "small",
    "medium",
    "Large",
  ]);
  assert.equal(config.defaultValue, "Large");
  assert.equal(
    parseConfig(item, { ...config, options: "A,B" }).defaultValue,
    "A",
  );
  assert.equal(parseConfig(item, { options: "" }).defaultValue, "");
}
const cell = catalog.find((i) => i.slug === "cell-progress");
assert.equal(parseConfig(cell, { defaultValue: -1 }).defaultValue, 0);
assert.equal(parseConfig(cell, { defaultValue: 101 }).defaultValue, 100);
assert.doesNotMatch(
  installPrompt(cell, { interactive: false }),
  /onValueChange/,
);
const rating = catalog.find((i) => i.slug === "marquee-rating");
assert.equal(
  parseConfig(rating, { defaultValue: 2.5, step: 1 }).defaultValue,
  3,
);
assert.equal(parseConfig(rating, { defaultValue: 6 }).defaultValue, 5);
for (const slug of ["hourglass-loader", "turbine-spinner"]) {
  const item = catalog.find((i) => i.slug === slug);
  assert.equal(parseConfig(item, { size: 24 }).size, 44);
  assert.equal(parseConfig(item, { size: 12, interactive: false }).size, 24);
}
const interval = catalog.find((i) => i.slug === "range-slider");
assert.equal(
  parseConfig(interval, { defaultLow: 90, defaultHigh: 20 }).defaultHigh,
  90,
);
const latch = catalog.find((i) => i.slug === "latch-checkbox");
assert.equal(parseConfig(latch, { indeterminate: true }).defaultChecked, false);
for (const slug of ["vault-modal", "label-tooltip", "pager-toast"]) {
  const item = catalog.find((i) => i.slug === slug);
  const transient = {
    open: true,
    defaultOpen: true,
    onConfirm: "event",
    showTrigger: false,
  };
  assert.deepEqual(parseConfig(item, transient), item.defaults);
}
const pager = catalog.find((i) => i.slug === "pager-toast");
assert.equal(parseConfig(pager, { duration: -1 }).duration, 0);
assert.equal(parseConfig(pager, { duration: 120000 }).duration, 12000);
const invalid = parseConfig(type, {
  text: "a".repeat(300),
  size: -50,
  duration: Infinity,
  stagger: 99,
  distance: -1,
  font: "unknown",
  outline: "true",
});
assert.deepEqual(invalid, {
  ...type.defaults,
  text: "a".repeat(100),
  size: 24,
  stagger: 0.2,
  distance: 0,
});
const pulse = catalog.find((item) => item.slug === "pulse-sequencer");
assert.equal(
  parseConfig(pulse, { pattern: "bad" }).pattern,
  pulse.defaults.pattern,
);
const sizes = JSON.parse(await readFile("public/npm/sizes.json", "utf8"));
assert.deepEqual(
  Object.keys(sizes),
  library.map((item) => item.slug),
);
assert.equal(new Set(catalog.map((item) => item.slug)).size, catalog.length);
const { groups, matches, initialBrowse, readBrowse, writeBrowse, browseItems } =
  await loadModule("src/lib/collections.ts");
for (const [category, filters] of Object.entries(groups)) {
  const assigned = new Set(
    Object.values(filters).flatMap((labels) => labels.split(" ")),
  );
  assert.deepEqual(
    assigned,
    new Set(catalog.filter((i) => i.category === category).map((i) => i.slug)),
    category,
  );
}
for (const i of catalog)
  assert.ok(matches(i, i.name) && matches(i, i.slug), i.name);
// Old public imports survive curation. Legacy items are never suggested.
const retired = library.filter((i) => !catalog.includes(i));
assert.ok(retired.some((i) => i.slug === "token-mask"));
assert.ok(retired.every((i) => !featured.includes(i)));
const uiItems = catalog.filter((i) => i.category === "UI");
const params = new URLSearchParams(
  "group=Photography&group=Travel&group=Travel&group=not-real&feature=Photo&feature=unknown&order=A%E2%80%93Z&view=list&show=new",
);
const filter = readBrowse(params, "UI");
assert.deepEqual(filter.groups.sort(), ["Photography", "Travel"]);
assert.deepEqual(filter.features, ["Photo"]);
const selected = browseItems(uiItems, filter, new Set());
assert.ok(
  selected.some((i) => i.slug === "map-pin") &&
    selected.some((i) => i.slug === "contact-sheet"),
);
assert.ok(selected.every((i) => i.fresh && i.media?.length));
assert.deepEqual(
  selected,
  [...selected].sort((a, b) => a.name.localeCompare(b.name, "en")),
);
writeBrowse(params, initialBrowse);
assert.equal(params.size, 0);
writeBrowse(params, filter);
const loaded = readBrowse(params, "UI");
assert.deepEqual(browseItems(uiItems, loaded, new Set()), selected);
assert.deepEqual(
  browseItems(
    uiItems,
    { ...initialBrowse, scope: "saved" },
    new Set(["map-pin", "token-mask"]),
  ).map((i) => i.slug),
  ["map-pin"],
);
console.log(
  "Verified catalog filters, restored URLs and hidden legacy entries.",
);
const pagerItem = catalog.find((i) => i.slug === "ticket-pager");
assert.equal(
  parseConfig(pagerItem, { pages: 2, defaultValue: 40 }).defaultValue,
  2,
);
const parsed = (slug, props) =>
  parseConfig(
    catalog.find((i) => i.slug === slug),
    props,
  );
for (const slug of ["clip-trimmer", "vinyl-loop"])
  assert.equal(parsed(slug, { from: 97, to: 1 }).to, 98);
assert.equal(
  parsed("product-swatch", { options: "A,, B", defaultValue: 3 }).defaultValue,
  1,
);
assert.equal(
  parsed("loyalty-book", { defaultValue: 12, goal: 8 }).defaultValue,
  8,
);
for (const slug of [
  "typewriter",
  "request-builder",
  "csv-preview",
  "json-inspector",
  "cell-editor",
  "case-converter",
  "phone-line",
  "domain-mail",
  "signature-slip",
  "post-box",
  "token-mask",
  "command-palette",
  "iris-password",
  "relay-code",
  "memo-pad",
  "tag-rack",
  "inbox-drop",
  "rotary-telephone",
  "label-maker",
]) {
  const item = library.find((i) => i.slug === slug);
  const draft = {
    query: "private-test",
    value: "private-test",
    files: "private-test",
    password: "private-test",
    digitsTyped: "private-test",
    typed: "private-test",
  };
  for (const format of [installPrompt, usageCode, playgroundPath])
    assert.ok(!format(item, draft).includes("private-test"));
}
const { scrambleTurns, undoTurns } = await loadModule("src/lib/cube-turns.ts");
const scramble = scrambleTurns(50);
const { Vector3 } = await import("three");
for (let x = -1; x < 2; x++)
  for (let y = -1; y < 2; y++)
    for (let z = -1; z < 2; z++) {
      const start = new Vector3(x, y, z),
        piece = start.clone();
      for (const turn of [...scramble, ...undoTurns(scramble)]) {
        const unit = new Vector3();
        unit[turn.axis] = 1;
        if (piece[turn.axis] === turn.slice)
          piece.applyAxisAngle(unit, (turn.direction * Math.PI) / 2).round();
      }
      assert.ok(piece.equals(start));
    }
const { arcadeGames } = await loadModule("src/lib/arcade-games.ts");
const audio = [];
const game = arcadeGames((notes) => audio.push(notes));
game.action();
game.frame(0.016, "screen");
assert.ok(game.running);
game.pause();
assert.ok(!game.running);
game.reset("stack");
game.action();
for (let i = 0; i < 51; i++) game.frame(1 / 60, "");
game.action();
assert.ok(game.running);
assert.deepEqual(audio.at(-1), [740, 988]);
console.log(
  "Verified cube move inversion, handheld pause, cartridge swap and scoring.",
);
const files = new Map();
for (const item of library) {
  const source = await readFile(
    "public/source/" + item.component + ".tsx",
    "utf8",
  );
  const registry = JSON.parse(
    await readFile("public/r/" + item.slug + ".json", "utf8"),
  );
  assert.equal(registry.files[0].content, source);
  assert.equal(
    registry.files[0].target,
    "components/swaykit/" + item.component + ".tsx",
  );
  assert.deepEqual(
    registry.dependencies,
    item.dependencies.map((name) => name + "@" + manifest.dependencies[name]),
  );
  assert.ok(manifest.exports["./" + item.slug]?.types);
  for (const dep of item.dependencies) assert.ok(manifest.dependencies[dep]);
  assert.ok(!/from ["'](?:@\/|\.)/.test(source), "No local imports");
  assert.deepEqual(parseConfig(item, null), item.defaults);
  assert.ok(sizes[item.slug] > 0);
  if (item.media?.length) {
    const url = "blob:https://example.com/private-test";
    const assets = Object.fromEntries(
      item.media.map(({ key, kind }) => [
        key,
        kind === "images" ? [url, url] : url,
      ]),
    );
    const withFiles = { ...item.defaults, ...assets };
    assert.deepEqual(parseConfig(item, withFiles), item.defaults);
    const usage = usageCode(item, withFiles, true, assets);
    const prompt = installPrompt(item, withFiles, assets);
    for (const text of [
      usage,
      prompt,
      decodeURIComponent(playgroundPath(item, withFiles)),
    ])
      assert.ok(!text.includes("private-test"));
    for (const { key } of item.media) {
      const path = JSON.stringify(mediaExamples(item, assets)[key]);
      assert.ok(
        usage.includes(key + "={" + path + "}") && prompt.includes(path),
      );
    }
    files.set("public/source/" + item.component + "Media.tsx", usage);
  }
  if (item.category === "3D") {
    const studio = parseConfig(item, {
      studioYaw: 320,
      studioZoom: 0,
      studioQuality: "invalid",
      studioLight: 120,
      studioShadows: false,
    });
    assert.deepEqual(
      [
        studio.studioYaw,
        studio.studioZoom,
        studio.studioQuality,
        studio.studioLight,
        studio.studioShadows,
      ],
      [40, 60, "auto", 120, false],
    );
  }
  const patches = [...Object.values(item.presets)];
  if (item === type)
    patches.push({ text: 'Quotes " and backslashes \\ and\nnewlines <>&' });
  for (const [i, patch] of patches.entries()) {
    const config = { ...item.defaults, ...patch };
    const url = new URL(playgroundPath(item, config), "https://example.com");
    const restored = parseConfig(
      item,
      JSON.parse(url.searchParams.get("config")),
    );
    assert.deepEqual(restored, config);
    const prompt = installPrompt(item, restored);
    assert.ok(prompt.includes(`\`${installCommand}\``));
    assert.ok(!prompt.includes(".tgz"));
    assert.ok(prompt.includes(JSON.stringify(restored)));
    assert.ok(prompt.includes("swaykit/" + item.slug));
    assert.ok(!prompt.includes(source) && prompt.length < 1000);
    assert.ok(
      usageCode(item, restored).includes('from "swaykit/' + item.slug + '"'),
    );
    const code = usageCode(item, restored, true);
    if (item === type)
      assert.ok(code.includes("text={" + JSON.stringify(config.text) + "}"));
    files.set("public/source/" + item.component + i + ".tsx", code);
  }
}
// Typecheck the generated usage for every preset against the standalone files.
const options = {
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
};
const host = ts.createCompilerHost(options);
const read = host.readFile;
host.readFile = (file) => files.get(file) ?? read(file);
const program = ts.createProgram([...files.keys()], options, host);
const errors = ts.getPreEmitDiagnostics(program);
assert.equal(errors.length, 0, ts.formatDiagnostics(errors, host));
console.log(
  "Verified standalone registry files, usage examples, config bounds and shared presets.",
);
const { PinField, surfaceHeight, fieldModes } = await loadModule(
  "src/lib/form-dynamics.ts",
);
const idlePointer = { x: 0, z: 0, down: false, active: false };
const lattice = new PinField(15, 15, 0.208),
  centre = 7 * 15 + 7;
lattice.impulse(0, 0, 8, 0.05);
assert.equal(lattice.height[centre + 3], 0);
for (let i = 0; i < 30; i++) lattice.step(1 / 120, idlePointer);
assert.ok(
  Math.abs(lattice.height[centre + 3]) > 0.001,
  "Pressure must propagate to neighbouring actuators",
);
for (let i = 0; i < 120 * 5; i++) lattice.step(1 / 120, idlePointer);
assert.ok(
  Math.max(...lattice.height.map(Math.abs)) < 0.001,
  "Released lattice must dissipate energy",
);
for (let i = 0; i < 500; i++) {
  lattice.impulse(Math.sin(i) * 2, Math.cos(i) * 2, 100);
  lattice.step(i % 2 ? 1 : 1 / 240, { x: 0, z: 0, down: true, active: true });
}
assert.ok(
  [...lattice.height, ...lattice.velocity].every(Number.isFinite),
  "Rapid presses and delayed frames must remain finite",
);
assert.ok(
  lattice.height.every((h) => Math.abs(h) <= 1.10001),
  "Actuator travel must stay inside mechanical bounds",
);
lattice.reset();
assert.ok(
  [...lattice.height, ...lattice.velocity].every((value) => value === 0),
  "Reset removes stored energy",
);
for (const mode of fieldModes) {
  for (let x = -4; x <= 4; x += 0.2) {
    const height = surfaceHeight(mode, x, x / 2, 19.2, 1);
    assert.ok(
      height >= 0 && height <= 1.21,
      "Every mode fits the actuator stroke",
    );
  }
}
console.log(
  "Verified FORM wave propagation, energy decay, bounded pressure, and reset.",
);

const { SteelBall, railsFor, goal, radius } = await loadModule(
  "src/lib/maze-physics.ts",
);
const routes = {
  switchback: [
    [-3, -1],
    [-3, 2.1],
    [-1.56, 2.1],
    [-1.56, -2.22],
    [0.93, -2.22],
    [0.93, 2.22],
    [2.9, 2.22],
    [2.9, -1.96],
  ],
  spiral: [
    [-3.36, 2.18],
    [3.36, 2.18],
  ],
  open: [
    [-3.36, 2.15],
    [0, 2.15],
    [0, -1.98],
  ],
};
for (const [layout, route] of Object.entries(routes)) {
  const ball = new SteelBall(),
    rails = railsFor(layout);
  for (const [x, y] of [...route, [goal.x, goal.y]]) {
    for (let i = 0; i < 210 && !ball.sunk; i++) {
      // Steer towards each waypoint using only tilt forces, never setting the ball position.
      const steer = (delta, speed) =>
        Math.min(25, Math.max(-25, delta * 26 - speed * 6));
      ball.step(
        1 / 60,
        steer(x - ball.x, ball.vx),
        steer(y - ball.y, ball.vy),
        rails,
        3,
      );
    }
  }
  assert.ok(ball.sunk, layout + " must be solvable");
  ball.restart();
  assert.deepEqual(ball, new SteelBall());
  for (let i = 0; i < 700; i++) {
    ball.step(
      0.05,
      36 * Math.sin(i * 0.09),
      36 * Math.cos(i * 0.13),
      rails,
      1.2,
    );
    for (const [x, y, w, h] of rails) {
      const distance = Math.hypot(
        Math.max(0, Math.abs(ball.x - x) - w / 2),
        Math.max(0, Math.abs(ball.y - y) - h / 2),
      );
      assert.ok(
        distance >= radius - 1e-5,
        layout + " marble must stay outside the walls",
      );
    }
    if (ball.sunk) ball.restart();
  }
}
console.log("Verified all maze routes, wall collisions, goals and restarts.");
