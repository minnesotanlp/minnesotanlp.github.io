// jevolve: an evolution loop (circular arrow) around a judge's dial; the needle gives a probability, a tick marks the gate.
window.EMBLEMS['jevolve'] = () => {
  const { line, curve, arrow, ellipse } = Kit;
  const R = .66, a0 = -2.5, a1 = 2.1;
  const at = a => [Math.cos(a) * R, Math.sin(a) * R];
  const [ex, ey] = at(a1), [px, py] = at(a1 - .12);
  return [
    { d: curve(u => at(a0 + (a1 - a0) * u), 48), w: 1.2 },                  // the search loop
    { d: arrow(px, py, ex, ey, .14), w: 1.2 },                               // loop direction
    { d: curve(u => [Math.cos(Math.PI + Math.PI * u) * .36, .14 + Math.sin(Math.PI + Math.PI * u) * .36], 32), w: 1.3 }, // dial
    { d: line(-.36, .14, .36, .14), o: .6 },                                 // dial base
    { d: line(.04, -.27, .06, -.17), w: 1.4, o: .7 },                        // gate tick on the dial
    { d: line(0, .14, .25, -.12), acc: true, w: 1.8 },                       // the needle: p(correct)
    { d: ellipse(0, .14, .045), acc: true, fill: true },                     // needle hub
  ];
};
