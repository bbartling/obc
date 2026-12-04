import graphlib from "@dagrejs/graphlib";
import { EXECUTION_END_NODE, EXECUTION_START_NODE } from "../src/parser.ts";
import { translateFile, translateGraph, translateDirectory } from "../src/translator.ts";

function makeGraph() {
  const graph = new graphlib.Graph({ directed: true, multigraph: true });
  graph.setNode(EXECUTION_START_NODE, { id: EXECUTION_START_NODE, parameters: [] });
  graph.setNode(EXECUTION_END_NODE, { id: EXECUTION_END_NODE });
  return graph;
}

function addBlock(graph, id, type) {
  graph.setNode(id, { id, name: id, type, parameters: [] });
}

function connect(graph, from, to) {
  graph.setEdge(from, to, {
    from: { block: { id: from, name: from }, name: `${from}.y` },
    to: { block: { id: to, name: to }, name: `${to}.u`, parameter: "u" },
    label: `${from}.y -> ${to}.u`,
  }, `${from}->${to}`);
}

const [mode, ...args] = process.argv.slice(2);
if (mode === "cycle") {
  const graph = makeGraph();
  addBlock(graph, "a", "Buildings.Controls.OBC.CDL.Logical.Not");
  addBlock(graph, "b", "Buildings.Controls.OBC.CDL.Logical.Not");
  connect(graph, "a", "b");
  connect(graph, "b", "a");
  try {
    translateGraph("Test.AlgebraicCycle", graph);
    process.exit(2);
  } catch (error) {
    if (!String(error.message).includes("Unsupported algebraic loop") || !/a -> b|b -> a/.test(error.message)) throw error;
    console.log("DEFAULT_REJECTED");
  }
} else if (mode === "approximate") {
  const graph = makeGraph();
  addBlock(graph, "a", "Buildings.Controls.OBC.CDL.Logical.Not");
  addBlock(graph, "b", "Buildings.Controls.OBC.CDL.Logical.Not");
  connect(graph, "a", "b");
  connect(graph, "b", "a");
  const result = translateGraph("Test.AlgebraicCycle", graph, false, true);
  if (!result.code.includes("APPROXIMATE LOOP SEMANTICS") || !result.code.includes("Last = {}")) process.exit(3);
  console.log("APPROXIMATION_MARKED");
} else if (mode === "pre-self-loop") {
  const graph = makeGraph();
  addBlock(graph, "pre", "Buildings.Controls.OBC.CDL.Logical.Pre");
  connect(graph, "pre", "pre");
  const result = translateGraph("Test.PreSelfLoop", graph);
  if (!result.code.includes("const preHeld = preFn.peek();") || !result.code.includes("u: preHeld.y") || result.code.includes("Last = {}")) process.exit(4);
  console.log("PRE_SELF_LOOP_OK");
} else if (mode === "translate-file") {
  translateFile(args[0], args[1], { visualize: false });
} else if (mode === "translate-directory") {
  translateDirectory(args[0], args[1], { visualize: false, translateValidation: true });
} else {
  throw new Error(`Unknown test helper mode: ${mode}`);
}
