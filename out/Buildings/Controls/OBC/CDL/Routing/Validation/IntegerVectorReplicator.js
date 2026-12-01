
// http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.IntegerVectorReplicator
const realtointeger_2917999f = require("../../Conversions/RealToInteger");
const ramp_40ddd056 = require("../../Reals/Sources/Ramp");
const integervectorreplicator_dc99f8a3 = require("../IntegerVectorReplicator");

module.exports = (
  
) => {
  const vectorElement = (v, i, n) => (Array.isArray(v) && v.length === n ? v[i] : v);
  const vectorBlock = (n, make) => {
    const fns = Array.from({ length: n }, (_, i) => make(i));
    const merge = (outs) => {
      const r = {};
      outs.forEach((o, i) => { for (const k in o) { (r[k] = r[k] || [])[i] = o[k]; } });
      return r;
    };
    const call = (inputs) => merge(fns.map((f, i) => {
      const x = {};
      for (const k in inputs) { x[k] = vectorElement(inputs[k], i, n); }
      return f(x);
    }));
    call.peek = () => merge(fns.map((f) => (f.peek ? f.peek() : {})));
    return call;
  };
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.IntegerVectorReplicator.ram
  const ramFn = vectorBlock(2, (i) => ramp_40ddd056({ duration: vectorElement(Array.from({ length: 2 }, () => 1), i, 2), height: vectorElement(Array.from({ length: 2 }, () => 5), i, 2), offset: vectorElement(Array.from({ length: 2 }, () => -2), i, 2) }));
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.IntegerVectorReplicator.reaToInt
  const reaToIntFn = vectorBlock(2, (i) => realtointeger_2917999f({}));
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.IntegerVectorReplicator.intRep
  const intRepFn = integervectorreplicator_dc99f8a3({ nin: 2, nout: 3 });

  return (
    {  }
  ) => {
    const ram = ramFn({});
    const reaToInt = reaToIntFn({ u: ram.y });
    const intRep = intRepFn({ u: reaToInt.y });

    return { ram: ram, reaToInt: reaToInt, intRep: intRep };
  }
}
