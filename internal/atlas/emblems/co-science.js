// Co-Science: a researcher's home field (solid) and a less familiar field (dashed).
// A broad fan reaches into the unfamiliar field; the bridge between the two fields is the accent.
window.EMBLEMS['co-science'] = () => {
  const { line, ellipse, arrow } = Kit;
  const fan = [-.5, -.25, 0, .25, .5].map(a => line(.24, 0, .24 + .5 * Math.cos(a), .5 * Math.sin(a))).join('');
  return [
    { d: ellipse(-.36, 0, .32), w: 1.5 },                       // primary field
    { d: ellipse(.36, 0, .32), w: 1.2, dash: '2 3' },           // secondary field
    { d: fan, o: .4 },                                          // breadth: Deep Research's wide search
    { d: ellipse(-.36, 0, .07), fill: true },                   // the researcher
    { d: arrow(-.27, 0, .3, 0, .1), acc: true, w: 1.6 },        // the bridge the researcher has to build
    { d: line(-.6, .5, -.12, .5) + line(.12, .5, .6, .5), o: .5 }, // depth vs breadth
  ];
};
