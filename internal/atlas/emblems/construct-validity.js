// Concept-IRT: an item response curve, and one item split into the concepts behind it.
window.EMBLEMS['construct-validity'] = () => {
  const { line } = Kit;
  return [
    { d: line(-.72, .5, .72, .5) + line(-.72, .5, -.72, -.55), o: .6 },
    { d: 'M-.7,.45 C-.2,.44 -.1,-.46 .7,-.48', w: 1.4 },
    { d: line(-.05, .5, -.05, -.06), o: .5, dash: '2 3' },
    { d: line(-.6, .7, -.3, .7), acc: true, w: 2.4 }, { d: line(-.26, .7, -.06, .7), w: 2.4 }, { d: line(-.02, .7, .3, .7), acc: true, w: 2.4, o: .55 },
  ];
};
