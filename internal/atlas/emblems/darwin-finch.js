// Darwin parallel scaling: one parent fans out into many candidates at once; only the top two are kept.
window.EMBLEMS['darwin-finch'] = () => {
  const { line, ellipse } = Kit;
  const ys = [-.52, -.26, 0, .26, .52];
  return [
    { d: ellipse(-.56, 0, .09), fill: true },
    { d: ys.map(y => line(-.47, 0, .18, y)).join(''), o: .6 },
    { d: [ys[0], ys[2], ys[4]].map(y => ellipse(.26, y, .07)).join(''), w: 1.2 },
    { d: ellipse(.26, ys[1], .07) + ellipse(.26, ys[3], .07), acc: true, fill: true },
    { d: line(.36, ys[1], .62, ys[1]) + line(.36, ys[3], .62, ys[3]), acc: true, w: 1.6 },
  ];
};
