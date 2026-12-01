
// http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorFilter
const realvectorfilter_b20624b6 = require("../RealVectorFilter");
const constant_b0edecc8 = require("../../Reals/Sources/Constant");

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
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorFilter.ReaInp
  const ReaInpFn = vectorBlock(3, (i) => constant_b0edecc8({ k: vectorElement([1,2,3], i, 3) }));
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.RealVectorFilter.reaFil
  const reaFilFn = realvectorfilter_b20624b6({ msk: [true,false,true], nin: 3, nout: 2 });

  return (
    {  }
  ) => {
    const ReaInp = ReaInpFn({});
    const reaFil = reaFilFn({ u: ReaInp.y });

    return { ReaInp: ReaInp, reaFil: reaFil };
  }
}
