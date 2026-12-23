import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { gzipSync } from "node:zlib";
import ts from "typescript";

export function packageVersion(root) {
  return process.env.SWAYKIT_PACKAGE_VERSION || root.version;
}

export function registryOrigin(env = process.env) {
  if (env.SWAYKIT_REGISTRY_ORIGIN) return env.SWAYKIT_REGISTRY_ORIGIN;
  // Generated deployment URLs can require sign-in, even in production.
  const host =
    env.VERCEL_ENV === "preview"
      ? env.VERCEL_URL
      : env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  return host ? "https://" + host : "http://localhost:3001";
}

// Emit only the components and the modules they import. The site stays private.
export async function buildPackage(catalog) {
  const root = JSON.parse(await readFile("package.json", "utf8"));
  const out = await mkdtemp(join(tmpdir(), "swaykit-"));
  const registry = "public/npm";
  try {
    const options = {
      rootDir: "src",
      outDir: out,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      declaration: true,
      skipLibCheck: true,
      noEmitOnError: true,
    };
    const host = ts.createCompilerHost(options);
    const program = ts.createProgram(
      catalog.map((i) => "src/registry/" + i.slug + ".tsx"),
      options,
      host,
    );
    const build = program.emit(undefined, (file, data, ...rest) => {
      // ESM consumers need file extensions, including in type declarations.
      const esm = data.replace(
        /((?:from |import\()")(\.\.?\/[^"]+)"/g,
        (_, prefix, path) =>
          prefix + path + (path.endsWith(".js") ? '"' : '.js"'),
      );
      host.writeFile(file, esm, ...rest);
    });
    if (build.emitSkipped)
      throw new Error(ts.formatDiagnostics(build.diagnostics, host));

    // Include shared modules once per entry. Measure the actual emitted JS, excluding external packages.
    const sizes = {};
    for (const { slug } of catalog) {
      const seen = new Set(),
        parts = [];
      async function collect(file) {
        if (seen.has(file)) return;
        seen.add(file);
        const source = await readFile(file, "utf8");
        parts.push(source);
        for (const { fileName } of ts.preProcessFile(source, true, true)
          .importedFiles) {
          if (fileName.startsWith("."))
            await collect(join(dirname(file), fileName));
        }
      }
      await collect(join(out, "registry", slug + ".js"));
      sizes[slug] = gzipSync(parts.join("\n")).length;
    }
    const exports = {};
    const index = [];
    for (const { slug, component } of catalog) {
      const base = "./registry/" + slug;
      exports["./" + slug] = { types: base + ".d.ts", default: base + ".js" };
      index.push(`export { default as ${component} } from "${base}.js";`);
    }
    const dependencies = {};
    for (const dep of new Set(catalog.flatMap((i) => i.dependencies))) {
      dependencies[dep] = root.dependencies[dep] ?? root.devDependencies[dep];
      if (!dependencies[dep]) throw new Error("Unknown dependency: " + dep);
    }
    const manifest = {
      name: root.name,
      version: packageVersion(root),
      type: "module",
      sideEffects: false,
      description:
        "Interactive 3D elements and tactile UI components for React.",
      homepage: "https://swaykit.vercel.app/",
      repository: {
        type: "git",
        url: "git+https://github.com/hafzism/swaykit.git",
      },
      bugs: { url: "https://github.com/hafzism/swaykit/issues" },
      keywords: ["react", "typescript", "three.js", "3d", "ui", "components"],
      main: "./index.js",
      types: "./index.d.ts",
      exports: {
        ".": { types: "./index.d.ts", default: "./index.js" },
        ...exports,
      },
      peerDependencies: {
        react: "^18.2.0 || ^19.0.0",
        "react-dom": "^18.2.0 || ^19.0.0",
      },
      dependencies,
    };
    const reexports = index.join("\n") + "\n";
    await writeFile(join(out, "index.js"), '"use client";\n' + reexports);
    await writeFile(join(out, "index.d.ts"), reexports);
    await writeFile(
      join(out, "package.json"),
      JSON.stringify(manifest, null, 2),
    );
    await writeFile(
      join(out, "README.md"),
      [
        "# SwayKit",
        "",
        manifest.description,
        "",
        "[Playground](https://swaykit.vercel.app/) · [Documentation](https://swaykit.vercel.app/docs/) · [Source](https://github.com/hafzism/swaykit)",
        "",
        "## Install",
        "",
        "Use React 18.2 or 19 with React DOM.",
        "",
        "```sh",
        "npm install swaykit",
        "```",
        "",
        "## Example",
        "",
        "```tsx",
        '"use client";',
        "",
        'import PressButton from "swaykit/press-button";',
        "",
        "export default function Example() {",
        '  return <PressButton label="Continue" finish="graphite" />;',
        "}",
        "```",
        "",
        "Import individual components by path. TypeScript declarations are included. For 3D elements, use a browser with WebGL 2 and give the parent container a width.",
        "",
        "## Components",
        "",
        ...catalog.map(
          ({ slug, name }) =>
            `- [${name}](${manifest.homepage}components/${slug}/) · \`swaykit/${slug}\``,
        ),
        "",
        "The instant camera sample is [Earthrise](https://science.nasa.gov/resource/apollo-8s-iconic-earthrise/) by NASA / Bill Anders.",
        "",
      ].join("\n"),
    );
    const [pack] = JSON.parse(
      execFileSync("npm", ["pack", "--ignore-scripts", "--json"], {
        cwd: out,
        encoding: "utf8",
      }),
    );
    const archive = await readFile(join(out, pack.filename));
    const dist = {
      tarball: new URL("/npm/" + pack.filename, registryOrigin()).href,
      integrity:
        "sha512-" + createHash("sha512").update(archive).digest("base64"),
      shasum: pack.shasum,
    };
    const metadata = {
      name: manifest.name,
      "dist-tags": { latest: manifest.version },
      versions: { [manifest.version]: { ...manifest, dist } },
    };
    await mkdir(registry, { recursive: true });
    await writeFile(join(registry, "sizes.json"), JSON.stringify(sizes));
    await writeFile(join(registry, pack.filename), archive);
    await writeFile(join(registry, manifest.name), JSON.stringify(metadata));
    console.log(
      `Packed ${catalog.length} components in ${pack.filename} (${Math.round(archive.length / 1024)} kB).`,
    );
    return dependencies;
  } finally {
    await rm(out, { recursive: true, force: true });
  }
}
