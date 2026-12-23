import { readFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

export async function loadModule(file) {
  const { outputText } = ts.transpileModule(await inlineSource(file), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
    },
  });
  return import(
    "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
  );
}

// Follow local source imports in dependency order. The exported TSX has no site imports.
export async function standalone(slug) {
  return inlineSource("src/registry/" + slug + ".tsx", true);
}

async function inlineSource(entry, client = false) {
  const visited = new Set(),
    imports = new Set(),
    bodies = [];
  async function include(file) {
    if (visited.has(file)) return;
    visited.add(file);
    const source = await readFile(file, "utf8");
    const tree = ts.createSourceFile(
      file,
      source,
      ts.ScriptTarget.Latest,
      true,
    );
    let start = 0;
    for (const statement of tree.statements) {
      if (
        ts.isExpressionStatement(statement) &&
        statement.expression.text === "use client"
      ) {
        start = statement.end;
      } else if (ts.isImportDeclaration(statement)) {
        // Runtime checks only need values. Standalone TSX also needs the types.
        if (!client && statement.importClause?.isTypeOnly) {
          start = statement.end;
          continue;
        }
        const name = statement.moduleSpecifier.text;
        if (!name.startsWith(".")) imports.add(statement.getText(tree));
        else {
          const base = path.join(path.dirname(file), name);
          const local = ts.sys.fileExists(base + ".ts")
            ? base + ".ts"
            : base + ".tsx";
          await include(local);
        }
        start = statement.end;
      } else break;
    }
    bodies.push(source.slice(start).trim());
  }
  await include(entry);
  return [
    ...(client ? ['"use client";'] : []),
    [...imports].join("\n"),
    "",
    bodies.join("\n\n"),
    "",
  ].join("\n");
}
