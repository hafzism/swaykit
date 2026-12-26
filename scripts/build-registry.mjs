import { buildPackage } from "./package.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import { loadModule, standalone } from "./source.mjs";

const { library } = await loadModule("src/lib/catalog.ts");
const dependencies = await buildPackage(library);
await mkdir("public/r", { recursive: true });
await mkdir("public/source", { recursive: true });
for (const item of library) {
  const source = await standalone(item.slug);
  const file = item.component + ".tsx";
  const registry = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.slug,
    type: "registry:component",
    title: item.name,
    description: item.hint,
    dependencies: item.dependencies.map(
      (name) => name + "@" + dependencies[name],
    ),
    files: [
      {
        path: item.slug + ".tsx",
        type: "registry:component",
        target: "components/swaykit/" + file,
        content: source,
      },
    ],
  };
  await writeFile(
    "public/r/" + item.slug + ".json",
    JSON.stringify(registry, null, 2) + "\n",
  );
  await writeFile("public/source/" + file, source);
}
