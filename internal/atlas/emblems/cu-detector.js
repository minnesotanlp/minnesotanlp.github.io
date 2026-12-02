// CU Detector: two pointer paths to the same target, a wandering human one and a straight agent one, with event ticks along each.
window.EMBLEMS['cu-detector'] = () => {
  const { curve, line, poly, ellipse } = Kit;
  const human = curve(u => [-.68 + u * 1.2, .42 - u * .78 + Math.sin(u * 9) * .09 * (1 - u)], 36);
  let ticks = '';
  [.08, .2, .27, .45, .52, .74].forEach(u => { const x = -.68 + u * 1.2; ticks += line(x, .66, x, .76); });
  return [
    { d: human, w: 1.3 },                                                  // a person's path
    { d: line(-.68, .42, .47, -.33), acc: true, w: 1.3, dash: '4 3' },    // an agent's jump
    { d: ellipse(.54, -.37, .1), w: 1.2 },                                // the target
    { d: poly([[.6, -.3], [.6, -.02], [.67, -.09], [.73, .03], [.77, .01], [.71, -.11], [.8, -.12]], true), w: 1.1 }, // cursor
    { d: ticks, o: .7 },                                                   // input events over time
    { d: line(-.68, .71, .58, .71), o: .3 },
  ];
};
