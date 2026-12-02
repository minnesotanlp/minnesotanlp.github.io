// BehaviorScope: an agent's run drawn as a small state machine; one loop (retry) is what sets it apart.
window.EMBLEMS['behaviorscope'] = () => {
  const { ellipse, arrow, qpath, line } = Kit;
  return [
    { d: ellipse(-.52, -.3, .14) + ellipse(.42, -.3, .14) + ellipse(-.52, .38, .14) + ellipse(.42, .38, .14), w: 1.3 }, // four behaviour states
    { d: arrow(-.36, -.3, .26, -.3, .08) + arrow(.42, -.14, .42, .22, .08) + arrow(.26, .38, -.36, .38, .08), o: .85 },  // the usual path
    { d: qpath([[.56, .46], [.86, .62], [.56, .26]]) + arrow(.6, .3, .56, .26, .07), acc: true, w: 1.4 },                 // a retry loop
    { d: line(-.7, .7, .7, .7), o: .35, dash: '2 3' },                                                                     // same final score underneath
  ];
};
