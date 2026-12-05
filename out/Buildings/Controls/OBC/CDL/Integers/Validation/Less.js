
// http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less
const realtointeger_2917999f = require("../../Conversions/RealToInteger");
const less_a699271d = require("../Less");
const timetable_9d9f373d = require("../../Reals/Sources/TimeTable");

module.exports = (
  
) => {
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less.timTabLin
  const timTabLinFn = timetable_9d9f373d({ smoothness: 1, table: [[0,-1],[0.3,0.5],[0.5,0],[0.7,1],[1,0]] });
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less.reaToInt
  const reaToIntFn = realtointeger_2917999f({});
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less.timTabLin1
  const timTabLin1Fn = timetable_9d9f373d({ smoothness: 1, table: [[0,0],[0.35,1],[0.55,0],[0.7,1],[1,0]] });
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less.reaToInt1
  const reaToInt1Fn = realtointeger_2917999f({});
  // http://example.org#Buildings.Controls.OBC.CDL.Integers.Validation.Less.intLes
  const intLesFn = less_a699271d({});

  return (
    {  }
  ) => {
    const timTabLin = timTabLinFn({});
    const reaToInt = reaToIntFn({ u: timTabLin.y[0] });
    const timTabLin1 = timTabLin1Fn({});
    const reaToInt1 = reaToInt1Fn({ u: timTabLin1.y[0] });
    const intLes = intLesFn({ u1: reaToInt.y, u2: reaToInt1.y });

    return { timTabLin: timTabLin, reaToInt: reaToInt, timTabLin1: timTabLin1, reaToInt1: reaToInt1, intLes: intLes };
  }
}
