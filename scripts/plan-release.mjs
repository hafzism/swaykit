import { execFileSync } from "node:child_process";
import { appendFile } from "node:fs/promises";

const registry = "https://registry.npmjs.org/";
function npm(...args) {
  return execFileSync(
    "npm",
    [...args, "--prefer-online", "--registry=" + registry],
    {
      encoding: "utf8",
    },
  ).trim();
}

// Compare the files consumers receive at the same version. Archive timestamps,
// compression and changes to the private site alone must not trigger releases.
const latest = npm("view", "swaykit@latest", "version");
if (!/^\d+\.\d+\.\d+$/.test(latest)) {
  throw new Error("Expected a stable swaykit@latest version, got " + latest);
}
execFileSync(process.execPath, ["scripts/build-registry.mjs"], {
  env: { ...process.env, SWAYKIT_PACKAGE_VERSION: latest },
  stdio: "inherit",
});
const changes = npm(
  "diff",
  "--diff=swaykit@" + latest,
  "--diff=file:./public/npm/swaykit-" + latest + ".tgz",
  "--diff-name-only",
);
const [major, minor, patch] = latest.split(".");
const next = [major, minor, Number(patch) + 1].join(".");
const version = changes || process.argv.includes("--dry-run") ? next : latest;
console.log(
  changes ? "Changed package files\n" + changes : "No package changes.",
);
console.log("Published", latest, "· Build", version);
if (process.env.GITHUB_OUTPUT) {
  await appendFile(
    process.env.GITHUB_OUTPUT,
    `latest=${latest}\nversion=${version}\nchanged=${Boolean(changes)}\n`,
  );
}
