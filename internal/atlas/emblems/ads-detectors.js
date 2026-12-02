// Detectors for automated discovery: three earlier solutions feed one new one through a single hyperedge;
// the detector rings the new one because it repeats an ancestor.
window.EMBLEMS['ads-detectors'] = () => {
  const { ellipse, arrow } = Kit;
  return [
    { d: ellipse(-.56, -.42, .1) + ellipse(-.6, .02, .1) + ellipse(-.5, .44, .1), w: 1.3 },  // parent solutions
    { d: 'M-.46,-.38Q-.2,-.22 -.04,.02M-.5,.02L-.04,.02M-.4,.4Q-.2,.22 -.04,.02', w: 1.1 },   // one hyperedge, three tails
    { d: ellipse(-.04, .02, .035), fill: true },                                                // the junction
    { d: arrow(-.02, .02, .3, .02, .1), w: 1.2 },
    { d: ellipse(.46, .02, .12), w: 1.4 },                                                      // the new solution
    { d: ellipse(.46, .02, .24), acc: true, w: 1.6 },                                           // flagged by a detector
    { d: 'M.42,-.22Q.1,-.62 -.46,-.48', acc: true, w: 1, dash: '2 3' },                          // ... as a repeat of this ancestor
  ];
};
