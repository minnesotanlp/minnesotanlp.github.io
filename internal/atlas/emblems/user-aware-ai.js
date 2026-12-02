// User-Aware AI: a session timeline with the current clip in the middle; two arcs reach back to an
// earlier cue and forward to a later proof (the intent certificate, accent).
window.EMBLEMS['user-aware-ai'] = () => {
  const { line, rect, ellipse, qpath } = Kit;
  return [
    { d: line(-.72, .3, .72, .3), w: 1.2 },                                          // the session timeline
    { d: line(-.72, .22, -.72, .38) + line(.72, .22, .72, .38), o: .6 },             // its ends
    { d: rect(-.16, .1, .32, .4), w: 1.5 },                                          // the current clip
    { d: line(-.08, .22, .08, .22) + line(-.08, .3, .05, .3) + line(-.08, .38, .07, .38), o: .5 }, // what happens in it
    { d: rect(-.6, .2, .18, .2) + rect(.42, .2, .18, .2), o: .7 },                   // other moments
    { d: qpath([[0, .08], [-.3, -.5], [-.51, .18]]) + qpath([[0, .08], [.3, -.5], [.51, .18]]), acc: true, w: 1.5 }, // the certificate
    { d: ellipse(0, -.36, .06), fill: true, o: .85 },                                // the AI asking "why"
  ];
};
