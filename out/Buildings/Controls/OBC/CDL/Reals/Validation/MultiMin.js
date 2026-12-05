
// http://example.org#Buildings.Controls.OBC.CDL.Reals.Validation.MultiMin
const multimin_a5ce0907 = require("../MultiMin");
const constant_d2aca5e8 = require("../Sources/Constant");

module.exports = (
  {
		sizOfVec = 5,
    } = {}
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
  // http://example.org#Buildings.Controls.OBC.CDL.Reals.Validation.MultiMin.con
  const conFn = vectorBlock(sizOfVec, (i) => constant_d2aca5e8({ k: vectorElement([1,2,3,4,5], i, sizOfVec) }));
  // http://example.org#Buildings.Controls.OBC.CDL.Reals.Validation.MultiMin.minVal
  const minValFn = multimin_a5ce0907({ nin: sizOfVec });

  return (
    {  }
  ) => {
    const con = conFn({});
    const minVal = minValFn({});

    return { con: con, minVal: minVal };
  }
}
