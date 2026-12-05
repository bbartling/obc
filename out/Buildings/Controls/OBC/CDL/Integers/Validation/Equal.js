
// http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal
const realtointeger_2917999f = require("../../Conversions/RealToInteger");
const equal_2c2e9230 = require("../Equal");
const timetable_9d9f373d = require("../../Reals/Sources/TimeTable");

module.exports = (
  
) => {
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal.timTabLin
  const timTabLinFn = timetable_9d9f373d({ smoothness: 1, table: [[0,0],[0.3,1],[0.5,0],[0.7,1],[1,0]] });
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal.reaToInt
  const reaToIntFn = realtointeger_2917999f({});
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal.timTabLin1
  const timTabLin1Fn = timetable_9d9f373d({ smoothness: 1, table: [[0,0],[0.35,1],[0.55,0],[0.7,1],[1,0]] });
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal.reaToInt1
  const reaToInt1Fn = realtointeger_2917999f({});
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Equal.intEqu
  const intEquFn = equal_2c2e9230({});

  return (
    {  }
  ) => {
    const timTabLin = timTabLinFn({});
    const reaToInt = reaToIntFn({ u: timTabLin.y[0] });
    const timTabLin1 = timTabLin1Fn({});
    const reaToInt1 = reaToInt1Fn({ u: timTabLin1.y[0] });
    const intEqu = intEquFn({ u1: reaToInt.y, u2: reaToInt1.y });

    return { timTabLin: timTabLin, reaToInt: reaToInt, timTabLin1: timTabLin1, reaToInt1: reaToInt1, intEqu: intEqu };
  }
}
