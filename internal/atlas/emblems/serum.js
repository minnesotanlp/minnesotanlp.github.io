// SERUM: a strip of video frames on the left becomes a small state graph on the right:
// three states, transitions between them, one self-loop; the accent marks the most likely next step.
window.EMBLEMS['serum'] = () => {
  const { rect, ellipse, arrow, line, qpath } = Kit;
  return [
    { d: rect(-.78, -.46, .3, .22) + rect(-.78, -.12, .3, .22) + rect(-.78, .22, .3, .22), w: 1 },   // frames
    { d: line(-.44, -.35, -.3, -.35) + line(-.44, -.01, -.3, -.01) + line(-.44, .33, -.3, .33), o: .45, dash: '1.5 2.5' },
    { d: ellipse(.02, -.34, .11) + ellipse(.5, -.34, .11) + ellipse(.26, .3, .11), w: 1.3 },       // states
    { d: arrow(.15, -.34, .37, -.34, .07), w: 1 },
    { d: arrow(.44, -.23, .31, .19, .07), w: 1 },
    { d: arrow(.2, .19, .07, -.23, .07), acc: true, w: 1.5 },                                      // the likely next step
    { d: qpath([[.37, .38], [.26, .72], [.15, .38]]) , o: .8 },                                     // self-loop: staying in a state
  ];
};
