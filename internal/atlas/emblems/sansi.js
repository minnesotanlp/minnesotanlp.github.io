// SanSi: one stack of layers with a loop arrow running back over it, read out into three option bars; the chosen bar in accent.
window.EMBLEMS['sansi'] = () => {
  const { line, rect, arrow } = Kit;
  return [
    { d: rect(-.62, -.3, .46, .62), w: 1.3 },                                   // the shared stack
    { d: line(-.54, -.1, -.24, -.1) + line(-.54, .1, -.24, .1), o: .45 },      // its layers
    { d: 'M-.16,-.14C.1,-.14 .1,-.62 -.39,-.62C-.88,-.62 -.88,-.14 -.62,-.14', w: 1.2 }, // the loop: out the top, back in
    { d: arrow(-.7, -.2, -.62, -.14, .07), w: 1.2 },
    { d: arrow(-.16, .14, .12, .14, .08), o: .8 },                              // readout
    { d: line(.26, -.12, .44, -.12) + line(.26, .4, .36, .4), w: 2.6, o: .7 },  // two option bars
    { d: line(.26, .14, .7, .14), acc: true, w: 2.8 },                          // the decision
  ];
};
