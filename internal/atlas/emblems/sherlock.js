// SHERLOCK: three trace lines (the clues) on the left; a magnifier (accent) reads them;
// on the right, the inferred harness: a small loop of boxes reconstructed from what the traces show.
window.EMBLEMS['sherlock'] = () => {
  const { line, ellipse, rect, arrow } = Kit;
  return [
    { d: line(-.74, -.36, -.3, -.36) + line(-.74, -.12, -.4, -.12) + line(-.74, .12, -.34, .12) + line(-.74, .36, -.46, .36), w: 1.4, o: .7 },
    { d: ellipse(-.38, .0, .26), acc: true, w: 1.6 },
    { d: line(-.2, .19, -.04, .36), acc: true, w: 2.2 },
    { d: rect(.18, -.46, .3, .2) + rect(.18, .26, .3, .2), w: 1.2 },
    { d: arrow(.33, -.24, .33, .22, .07), w: 1.1 },
    { d: 'M.5,.36Q.78,0 .5,-.36', w: 1.1, o: .6, dash: '2 3' },
  ];
};
