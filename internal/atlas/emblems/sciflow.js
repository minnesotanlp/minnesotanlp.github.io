// SciFlow: the winding path research actually takes (accent), a dropped plan that dead-ends,
// a turning point, and the clean page it ends in.
window.EMBLEMS['sciflow'] = () => {
  const { line, rect, poly, ellipse } = Kit;
  return [
    // the page at the end
    { d: rect(.22, -.3, .4, .52), w: 1.2 },
    { d: line(.3, -.16, .54, -.16) + line(.3, -.04, .54, -.04) + line(.3, .08, .46, .08), o: .6 },
    // the dropped plan: straight ahead, dashed, ends in an X
    { d: line(-.62, -.12, -.06, -.12), dash: '2 2.6', o: .7 },
    { d: line(-.02, -.18, .1, -.06) + line(-.02, -.06, .1, -.18), w: 1 },
    // the path as it happened: dips, turns, then reaches the page
    { d: poly([[-.72, -.12], [-.5, -.12], [-.4, .32], [-.16, .32], [-.06, .1], [.22, .1]]), acc: true, w: 1.5 },
    // the turning point
    { d: ellipse(-.5, -.12, .06), acc: true, fill: true },
  ];
};
