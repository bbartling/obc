// Translate a directory of adapted CXF through this repo's obc translator.
// Usage (from repo root): npx tsx tools/oce-parity/scripts/translate_adapted.mjs [fixturesDir] [outDir]
// Node --experimental-strip-types cannot resolve ./cst and other extensionless TS imports; use tsx.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { translateDirectory } from "../../../src/translator.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const parityRoot = path.resolve(here, "..");
const fixturesDir = path.resolve(process.argv[2] || path.join(parityRoot, "work", "fixtures"));
const outDir = path.resolve(process.argv[3] || path.join(parityRoot, "out"));
const validation = process.argv.includes("--validation");

// resolveImport walks parents of each file and stops at cwd, so chdir to the
// parity folder (a parent of the fixtures, with Buildings available above).
process.chdir(parityRoot);
translateDirectory(path.relative(parityRoot, fixturesDir) || ".", path.relative(parityRoot, outDir) || "out", {
  visualize: false,
  rebuildModelica: false,
  validation,
});
// Generated hooks are CommonJS; tools/oce-parity/package.json says "type": "module",
// so mark the output folder CommonJS or Node loads every generated .js as ESM.
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }) + "\n");
console.log("translateDirectory done", { validation, fixturesDir, outDir });
