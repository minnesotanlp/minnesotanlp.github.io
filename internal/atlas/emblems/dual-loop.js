// Dual-loop: a search curve that rises and then goes flat (the plateau), a person above it,
// and a branch that forks off the plateau where the person points and climbs higher (accent).
window.EMBLEMS['dual-loop'] = () => {
  const { line, ellipse, arrow, curve } = Kit;
  return [
    { d: line(-.7, .55, .7, .55), o: .35 },                                              // baseline
    { d: curve(u => [-.7 + u * 1.4, .45 - .55 * (1 - Math.exp(-u * 5))], 30), w: 1.5 },  // main run: rise, then plateau
    { d: line(.1, -.2, .7, -.2), o: .45, dash: '2 3' },                                  // the plateau ceiling
    { d: curve(u => [.05 + u * .55, -.08 - .5 * (1 - Math.exp(-u * 3))], 20), acc: true, w: 2 }, // the feedback branch climbs
    { d: ellipse(-.22, -.55, .11), w: 1.3 },                                             // the person
    { d: arrow(-.12, -.47, .03, -.13, .08), o: .8 },                                     // points at a candidate
    { d: ellipse(.05, -.08, .05), acc: true, fill: true },                               // the chosen candidate
  ];
};
