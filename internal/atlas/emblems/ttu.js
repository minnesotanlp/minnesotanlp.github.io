// TTU: three candidate plans of different cost above one fixed budget bar; the chosen plan (accent) takes its share of the bar.
window.EMBLEMS['ttu'] = () => {
  const { rect, line, ellipse } = Kit;
  return [
    { d: rect(-.66, .3, 1.32, .2), w: 1.5 },                                   // the fixed budget
    { d: line(-.5, .3, -.5, .5) + line(-.32, .3, -.32, .5) + line(.44, .3, .44, .5) + line(.54, .3, .54, .5), o: .7 }, // its five stages
    { d: line(-.6, -.46, .6, -.46), o: .45, dash: '2 3' },                     // an expensive plan
    { d: line(-.6, -.24, .36, -.24), o: .6, dash: '2 3' },                     // a middle plan
    { d: line(-.6, -.02, -.02, -.02), acc: true, w: 2 },                       // the plan with the best expected utility
    { d: ellipse(-.02, -.02, .05), acc: true, fill: true },
    { d: line(-.02, .04, -.02, .26), o: .6 },                                  // what it costs from the budget
  ];
};
