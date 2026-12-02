// EvoDuet: a large loop (solutions) with a small loop (web search) riding on it; the gate is the point where they touch.
window.EMBLEMS['evoduet'] = () => {
  const { ellipse, line, poly, curve } = Kit;
  const arc = (cx, cy, r, a0, a1) => curve(u => [cx + Math.cos(a0 + (a1 - a0) * u) * r, cy + Math.sin(a0 + (a1 - a0) * u) * r], 36);
  const head = (cx, cy, r, a, s = .1) => { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, t = a + Math.PI / 2; return poly([[x - Math.cos(t - .55) * s, y - Math.sin(t - .55) * s], [x, y], [x - Math.cos(t + .55) * s, y - Math.sin(t + .55) * s]]); };
  return [
    { d: arc(-.16, .06, .5, .35, 2 * Math.PI - .35), w: 1.6 },          // outer loop: solutions
    { d: head(-.16, .06, .5, 2 * Math.PI - .35), w: 1.6 },
    { d: arc(.42, -.22, .24, -2.6, 2.3), acc: true, w: 1.8 },             // inner loop: queries
    { d: head(.42, -.22, .24, 2.3, .08), acc: true, w: 1.8 },
    { d: ellipse(.3, -.01, .055), fill: true },                           // the gate
    { d: line(-.42, -.06, -.04, -.06) + line(-.42, .1, -.12, .1) + line(-.42, .26, -.2, .26), o: .5 }, // a program, abstracted
  ];
};
