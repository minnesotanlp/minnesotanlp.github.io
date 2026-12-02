// PolicyTTT: a policy (box) searches many candidate rubrics at test time (the fan of dots);
// the accent bridge carries the best one back into the policy itself, so the gain stays after search ends.
window.EMBLEMS['policyttt'] = () => {
  const { rect, line, ellipse } = Kit;
  const ends = [[.58, -.5], [.66, -.17], [.66, .17], [.58, .5]];
  return [
    { d: rect(-.72, -.24, .4, .48), w: 1.4 },
    { d: ends.map(([x, y]) => line(-.3, 0, x - .07, y)).join(''), o: .55 },
    { d: ends.slice(1).map(([x, y]) => ellipse(x, y, .06)).join(''), w: 1.1 },
    { d: ellipse(ends[0][0], ends[0][1], .08), acc: true, fill: true },
    { d: 'M.5,-.56Q-.1,-.86 -.52,-.27', acc: true, w: 1.5, dash: '' },
    { d: line(-.62, -.08, -.42, -.08) + line(-.62, .08, -.48, .08), o: .6 },
  ];
};
