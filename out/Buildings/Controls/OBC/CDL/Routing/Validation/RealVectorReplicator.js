
// http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorReplicator
const ramp_40ddd056 = require("../../Reals/Sources/Ramp");
const realvectorreplicator_65391fdd = require("../RealVectorReplicator");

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
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorReplicator.ram
  const ramFn = vectorBlock(2, (i) => ramp_40ddd056({ duration: vectorElement(Array.from({ length: 2 }, () => 1), i, 2), height: vectorElement(Array.from({ length: 2 }, () => 5), i, 2), offset: vectorElement(Array.from({ length: 2 }, () => -2), i, 2) }));
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorReplicator.reaRep
  const reaRepFn = realvectorreplicator_65391fdd({ nin: 2, nout: 3 });

  return (
    {  }
  ) => {
    const ram = ramFn({});
    const reaRep = reaRepFn({ u: ram.y });

    return { ram: ram, reaRep: reaRep };
  }
}
