
// http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.BooleanVectorFilter
const booleanvectorfilter_0be92c66 = require("../BooleanVectorFilter");
const constant_b8684894 = require("../../Logical/Sources/Constant");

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
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.BooleanVectorFilter.booInp
  const booInpFn = vectorBlock(3, (i) => constant_b8684894({ k: vectorElement([true,true,false], i, 3) }));
  // http://example.org#Buildings.Controls.OBC.CDL.Routing.Validation.BooleanVectorFilter.booFil
  const booFilFn = booleanvectorfilter_0be92c66({ msk: [true,false,true], nin: 3, nout: 2 });

  return (
    {  }
  ) => {
    const booInp = booInpFn({});
    const booFil = booFilFn({ u: booInp.y });

    return { booInp: booInp, booFil: booFil };
  }
}
