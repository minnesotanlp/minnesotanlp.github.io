// Salpy: an initial probability distribution (three bars) kept as a fallback, a refinement loop beside it,
// and the accent return arrow: the critic may reject the revision and hand back the first answer.
window.EMBLEMS['salpy'] = () => {
  const { line, rect, arrow } = Kit;
  return [
    { d: line(-.72, .46, -.04, .46), o: .55 },
    { d: rect(-.64, .06, .14, .4) + rect(-.44, -.36, .14, .82) + rect(-.24, .24, .14, .22), w: 1.2 },
    { d: 'M.2,-.1A.25,.25 0 1,1 .2,.3', w: 1.3 },
    { d: arrow(.24, .3, .1, .3, .08), w: 1.3 },
    { d: 'M.46,-.32Q.1,-.72 -.37,-.46', acc: true, w: 1.5 },
    { d: arrow(-.24, -.53, -.37, -.46, .08), acc: true, w: 1.5 },
  ];
};
