// K-12 classroom: a dashboard frame shows one measure (accent, changing); the other behaviours sit outside it, unseen.
window.EMBLEMS['k12-classroom'] = () => {
  const { line, rect, arrow } = Kit;
  return [
    { d: rect(-.7, -.6, .62, .8), w: 1.4 },                          // the dashboard
    { d: line(-.6, .1, -.18, .1), o: .5 },                           // its baseline
    { d: rect(-.48, -.38, .16, .48), acc: true, w: 1.6 },             // the one measure it shows
    { d: arrow(-.24, -.42, -.24, -.12, .08), acc: true, w: 1.3 },     // and it moves
    { d: line(.06, .45, .72, .45), o: .5 },                          // the classroom's other behaviours
    { d: rect(.12, .05, .12, .4) + rect(.34, -.1, .12, .55) + rect(.56, .15, .12, .3), w: 1.1, o: .75 }, // unseen, unchanged
  ];
};
