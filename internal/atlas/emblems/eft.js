// EFT: many search trajectories (rising staircases) folded into one model, which then carries the climb itself.
window.EMBLEMS['eft'] = () => {
  const { poly, ellipse, arrow } = Kit;
  const stair = (x, y, n, w, h) => poly(Array.from({ length: 2 * n + 1 }, (_, i) => [x + Math.ceil(i / 2) * w, y - Math.floor(i / 2) * h]));
  return [
    { d: stair(-.74, -.2, 3, .11, .09), o: .45 },
    { d: stair(-.74, .12, 3, .11, .07), o: .65 },
    { d: stair(-.74, .44, 3, .11, .11), o: .85 },
    { d: arrow(-.32, .08, -.02, .08, .08), w: 1.1 },
    { d: ellipse(.36, .08, .3), w: 1.6 },
    { d: stair(.2, .22, 3, .1, .09), acc: true, w: 1.8 },
  ];
};
