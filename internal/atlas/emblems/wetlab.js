// agentic-wet-lab: a dropper feeds a beaker, a probe reads it, and the reading loops back to set the next drop.
window.EMBLEMS['wetlab'] = () => {
  const { line, poly, curve, arrow } = Kit;
  // arc from the probe's top, out to the right and back over to the dropper
  const loop = u => { const a = -Math.PI * .38 + u * Math.PI * .98; return [.1 + Math.cos(a) * .5, -.3 - Math.sin(a) * .36]; };
  return [
    // beaker: open top with a small lip
    { d: poly([[-.62, -.06], [-.56, -.02], [-.56, .5], [.12, .5], [.12, -.02], [.18, -.06]]), w: 1.3 },
    // liquid surface
    { d: line(-.56, .2, .12, .2), o: .65 },
    // dropper above the beaker, and a falling drop
    { d: poly([[-.3, -.66], [-.3, -.36], [-.22, -.28], [-.14, -.36], [-.14, -.66]]), w: 1.1 },
    { d: curve(u => { const a = u * Math.PI * 2; return [-.22 + Math.sin(a) * .045, -.13 + (Math.cos(a) > 0 ? -.07 * Math.cos(a) : .045 * -Math.cos(a))]; }, 24), o: .8 },
    // probe dipping into the liquid
    { d: line(-.02, -.3, -.02, .36), w: 1.1 },
    // the loop: probe reading goes back up to the dropper
    { d: curve(loop, 40), acc: true, w: 1.4 },
    { d: arrow(...loop(.9), ...loop(1), .1), acc: true, w: 1.4 },
  ];
};
