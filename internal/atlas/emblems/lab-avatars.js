// Lab Avatars: an abstract head outline and its dashed copy (no likeness), joined by a six-rung ladder of
// cloning depth; the accent marks how far up the ladder the copy still matches.
window.EMBLEMS['lab-avatars'] = () => {
  const { line, ellipse, poly } = Kit;
  const rungs = [-.42, -.26, -.1, .06, .22, .38].map(y => line(-.16, y, .16, y)).join('');
  return [
    { d: ellipse(-.48, -.12, .2, .24), w: 1.3 },                                         // the person
    { d: poly([[-.76, .5], [-.68, .2], [-.28, .2], [-.2, .5]]), w: 1.3 },
    { d: ellipse(.48, -.12, .2, .24), w: 1.3, dash: '2.2 2.6' },                        // the clone, dashed
    { d: poly([[.2, .5], [.28, .2], [.68, .2], [.76, .5]]), w: 1.3, dash: '2.2 2.6' },
    { d: line(-.16, -.56, -.16, .52) + line(.16, -.56, .16, .52), o: .7 },              // the ladder
    { d: rungs, o: .45 },
    { d: line(-.16, .38, .16, .38) + line(-.16, .22, .16, .22) + line(-.16, .06, .16, .06), acc: true, w: 1.8 }, // matched levels
  ];
};
