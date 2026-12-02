// Scaling Unverifiable Rewards (Selective TTS): a three-stage tree; weak branches are cut early (dashed),
// and the kept path runs through every stage to one judged report.
window.EMBLEMS['scaling-unverifiable'] = () => {
  const { line, ellipse } = Kit;
  return [
    { d: ellipse(-.68, 0, .07), w: 1.3 },                                              // the dataset
    { d: line(-.62, -.03, -.3, -.42) + line(-.62, .03, -.3, .42), o: .4, dash: '2 3' }, // pruned at stage 1
    { d: line(-.3, -.42, -.22, -.5) + line(-.3, .42, -.22, .5), o: .4 },               // the cut marks
    { d: line(-.61, 0, -.27, 0) + ellipse(-.22, 0, .05), w: 1.2 },                     // kept: profile
    { d: line(-.17, .02, .17, .34) + ellipse(.21, .37, .05), o: .45, dash: '2 3' },    // pruned at stage 2
    { d: line(-.17, -.02, .17, -.3) + ellipse(.21, -.33, .05), w: 1.2 },               // kept: chart
    { d: line(.26, -.33, .56, -.33), acc: true, w: 1.6 },                               // kept: insight
    { d: ellipse(.63, -.33, .08), acc: true, w: 1.8 },                                   // the judged report
  ];
};
