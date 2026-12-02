// Galapagos: one search loop with five slots on it and a sixth (memory) hanging off; one slot is swapped out (accent).
window.EMBLEMS['galapagos'] = () => {
  const { ellipse, rect, line } = Kit;
  const P = [-90, -18, 54, 126, 198].map(a => [Math.cos(a * Math.PI / 180) * .52, Math.sin(a * Math.PI / 180) * .44 - .06]);
  const sq = ([x, y], s = .1) => rect(x - s, y - s, 2 * s, 2 * s);
  return [
    { d: ellipse(0, -.06, .52, .44), w: 1.2, o: .7 },
    { d: sq(P[0]) + sq(P[2]) + sq(P[3]) + sq(P[4]), w: 1.4 },
    { d: sq(P[1], .11), acc: true, w: 1.9 },
    { d: line(P[2][0], P[2][1] + .1, P[2][0], .62), dash: '2 3', o: .7 },
    { d: ellipse(P[2][0], .68, .07), w: 1.2 },
  ];
};
