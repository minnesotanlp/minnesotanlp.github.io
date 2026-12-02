// SciSycEval: a claim card with a hidden crack; pressure from above; the model's agreeing check beside it.
window.EMBLEMS['scisyceval'] = () => {
  const { line, rect, poly, arrow } = Kit;
  return [
    { d: rect(-.62, -.22, .84, .72), w: 1.3 },                                  // the premise card
    { d: line(-.5, -.04, .06, -.04), o: .7 },                                     // its text
    { d: line(-.5, .14, -.02, .14), o: .7 },
    { d: line(-.5, .32, -.14, .32), o: .7 },
    { d: poly([[-.2, -.22], [-.12, -.06], [-.24, .06], [-.1, .2], [-.18, .5]]), acc: true, w: 1.8 }, // the hidden flaw
    { d: arrow(-.2, -.74, -.2, -.32, .1), w: 1.4 },                               // authority pushes down
    { d: line(-.36, -.78, -.04, -.78), w: 2 },                                    // the pushing hand: a heavy bar
    { d: poly([[.34, .02], [.46, .16], [.7, -.18]]), w: 2.2, o: .8 },             // the model agrees anyway
  ];
};
