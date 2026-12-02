// Kolab: a person asks, the agent hands back an output, and the output forks three ways:
// kept as is (check), changed (wavy line), or thrown away (cross, accent).
window.EMBLEMS['kolab'] = () => {
  const { line, rect, ellipse, arrow, poly, curve } = Kit;
  return [
    { d: ellipse(-.58, -.34, .13), w: 1.4 },                                   // the person
    { d: arrow(-.47, -.25, -.24, -.02, .09), o: .85 },                          // asks
    { d: rect(-.3, -.06, .24, .24), w: 1.4 },                                   // the agent's output
    { d: line(-.06, .06, .3, -.36) + line(-.06, .06, .34, .06) + line(-.06, .06, .3, .46), o: .6 }, // three ways
    { d: poly([[.36, -.4], [.44, -.31], [.6, -.52]]), w: 1.5 },                 // kept
    { d: curve(u => [.4 + u * .26, .06 + .05 * Math.sin(u * Math.PI * 3)], 18), w: 1.3 }, // changed
    { d: line(.38, .38, .56, .56) + line(.56, .38, .38, .56), acc: true, w: 1.7 }, // thrown away
  ];
};
