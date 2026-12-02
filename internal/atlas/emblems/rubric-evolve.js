// BISCUIT: a small rubric (checklist) whose newest line is added; a score curve that flattens under the old ceiling,
// then climbs through it once the rubric changes.
window.EMBLEMS['rubric-evolve'] = () => {
  const { line, rect } = Kit;
  return [
    { d: rect(-.68, -.66, .4, .44), w: 1.1 },                                          // the rubric
    { d: line(-.6, -.55, -.38, -.55) + line(-.6, -.44, -.42, -.44), o: .7 },          // its criteria
    { d: line(-.6, -.33, -.36, -.33), acc: true, w: 1.6 },                            // the new criterion
    { d: line(-.72, .02, .72, .02), o: .5, dash: '3 3' },                             // the old ceiling
    { d: 'M-.72,.6C-.4,.5 -.3,.08 -.08,.04', w: 1.4 },                                 // search climbs, then stalls
    { d: line(-.08, .04, .7, .04), o: .35, dash: '1 4' },                             // where a fixed rubric stays
    { d: 'M-.08,.04C.14,.02 .2,-.18 .36,-.3S.56,-.5 .7,-.56', acc: true, w: 1.8 },    // through the ceiling
  ];
};
