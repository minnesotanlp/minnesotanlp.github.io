// RSI Boundary (Ziyang Zhang, RSI group): nested tiers of difficulty around a starting point;
// dots inside the dashed capability boundary, and one problem pushed across it.
window.EMBLEMS['rsi-boundary'] = () => {
  const { ellipse, curve, arrow } = Kit;
  const o = [-.62, .62];
  const arc = r => curve(u => [o[0] + r * Math.cos(-u * Math.PI / 2), o[1] + r * Math.sin(-u * Math.PI / 2)], 40);
  const dots = [[-.42, .4], [-.25, .48], [-.45, .14], [-.12, .3], [-.3, .05], [.05, .45], [-.08, .06], [.12, .2]]
    .map(([x, y]) => ellipse(x, y, .035)).join('');
  return [
    { d: arc(.42), o: .55 },
    { d: arc(.78), o: .7 },
    { d: arc(1.12), w: 1.4, dash: '3 3' },
    { d: dots, fill: true, o: .85 },
    { d: arrow(.2, .02, .5, -.26, .1), acc: true, w: 1.5 },
    { d: ellipse(.56, -.32, .07), acc: true, fill: true },
  ];
};
