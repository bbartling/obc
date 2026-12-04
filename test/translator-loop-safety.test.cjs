// Unsupported algebraic loops must fail closed. The prior-call fallback remains available only as an explicit,
// visibly approximate diagnostic mode for legacy exploratory fixtures.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const TSX = path.join(ROOT, "node_modules", "tsx", "dist", "cli.mjs");
const HELPER = path.join(__dirname, "translator-loop-helper.mjs");
const NOT_VALIDATION_MODEL = path.join(
  ROOT,
  "cxf/modelica-buildings/Buildings/Controls/OBC/CDL/Logical/Validation/Not.jsonld",
);

function runHelper(...args) {
  return execFileSync(process.execPath, [TSX, HELPER, ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
}

test("stateless algebraic cycle is rejected unless approximate mode is explicit", () => {
  assert.match(runHelper("cycle"), /DEFAULT_REJECTED/);
  assert.match(runHelper("approximate"), /APPROXIMATION: loop without a held-output block[\s\S]*APPROXIMATION_MARKED/);
});

test("Pre self-feedback uses its held value, including the initial value, instead of synthetic Last state", () => {
  assert.match(runHelper("pre-self-loop"), /PRE_SELF_LOOP_OK/);
});

test("file translation fails and removes stale artifacts for a residual-loop model", () => {
  assert.ok(fs.existsSync(NOT_VALIDATION_MODEL), `Missing fixture: ${NOT_VALIDATION_MODEL}`);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "obc-loop-safety-"));
  const inputDir = path.join(temp, "input");
  const outputDir = path.join(temp, "output");
  fs.mkdirSync(inputDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });
  const model = JSON.parse(fs.readFileSync(NOT_VALIDATION_MODEL, "utf8"));
  const mainId = model["@graph"][0]["@id"];
  const notId = `${mainId}.not1`;
  const notBlock = model["@graph"].find((node) => node["@id"] === notId);
  notBlock["S231P:hasInstance"] = [
    { "@id": `${notId}.u` },
    { "@id": `${notId}.y` },
  ];
  model["@graph"].push({
    "@id": `${notId}.y`,
    "S231P:isConnectedTo": { "@id": `${notId}.u` },
  });
  fs.writeFileSync(path.join(inputDir, "Not.jsonld"), JSON.stringify(model));

  const inputFile = path.join(inputDir, "Not.jsonld");
  const oldArtifact = path.join(outputDir, "Not.js");
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(oldArtifact, "// stale generated output\n");
  fs.writeFileSync(oldArtifact.replace(/\.js$/, ".json"), '{"stale":true}\n');

  try {
    const result = spawnSync(process.execPath, [TSX, HELPER, "translate-file", inputFile, oldArtifact], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.notEqual(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.match(`${result.stdout}\n${result.stderr}`, /Unsupported algebraic loop/);
    assert.equal(fs.existsSync(oldArtifact), false, "failed translation left stale JavaScript output");
    assert.equal(fs.existsSync(oldArtifact.replace(/\.js$/, ".json")), false, "failed translation left stale definition output");
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
