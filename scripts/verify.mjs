import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import ts from "typescript";

import { loadModule } from "./source.mjs";
const {
  catalog,
  mediaExamples,
  parseConfig,
  usageCode,
  playgroundPath,
  installCommand,
  installPrompt,
  featured,
} = await loadModule("src/lib/catalog.ts");
const metadata = JSON.parse(await readFile("public/npm/swaykit", "utf8"));
const { version } = JSON.parse(await readFile("package.json", "utf8"));
assert.equal(metadata["dist-tags"].latest, version);
const manifest = metadata.versions[version];
const tarball = new URL(manifest.dist.tarball);
const install = installCommand(tarball.origin, version);
assert.equal(install, "npm install " + tarball.href);
const archive = await readFile("public" + tarball.pathname);
assert.equal(
  manifest.dist.integrity,
  "sha512-" + createHash("sha512").update(archive).digest("base64"),
);
for (const item of featured) {
  const poster = await readFile("public/models/" + item.slug + ".webp");
  assert.equal(poster.toString("ascii", 8, 12), "WEBP");
}
const type = catalog.find((item) => item.slug === "kinetic-type");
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
  catalog.map((item) => item.slug),
);
assert.equal(new Set(catalog.map((item) => item.slug)).size, catalog.length);
const files = new Map();
for (const item of catalog) {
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
  assert.deepEqual(registry.dependencies, item.dependencies);
  assert.ok(manifest.exports["./" + item.slug]?.types);
  for (const dep of item.dependencies) assert.ok(manifest.dependencies[dep]);
  assert.ok(!/from ["'](?:@\/|\.)/.test(source), "No local imports");
  assert.deepEqual(parseConfig(item, null), item.defaults);
  assert.ok(sizes[item.slug] > 0);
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
    const prompt = installPrompt(item, restored, install);
    assert.ok(prompt.includes(install));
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
