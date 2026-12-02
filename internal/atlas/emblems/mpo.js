// MPO: a rubric page that the grader uses, and a loop that keeps rewriting it; the newest line is the accent.
window.EMBLEMS['mpo'] = () => {
  const { rect, line, curve, arrow } = Kit;
  const ring = curve(u => { const a = -Math.PI * .15 + u * Math.PI * 1.55; return [.02 + Math.cos(a) * .66, Math.sin(a) * .66]; }, 40);
  const end = [.02 + Math.cos(Math.PI * 1.4) * .66, Math.sin(Math.PI * 1.4) * .66];
  return [
    { d: rect(-.3, -.4, .6, .8), w: 1.5 },                                   // the rubric
    { d: line(-.18, -.24, .18, -.24) + line(-.18, -.1, .14, -.1) + line(-.18, .04, .18, .04), o: .7 },
    { d: line(-.18, .2, .16, .2), acc: true, w: 2 },                          // the newly written criterion
    { d: ring, o: .8 },                                                       // the meta loop around it
    { d: arrow(end[0] + .12, end[1] - .1, end[0], end[1], .1), o: .8 },
  ];
};
