// Trace Your Thinking: an interview question (speech bubble) on the left, and the small causal map it
// grows on the right; the accent edge is the link the last answer added.
window.EMBLEMS['trace-your-thinking'] = () => {
  const { poly, ellipse, arrow, line } = Kit;
  return [
    { d: poly([[-.78, -.5], [-.18, -.5], [-.18, -.08], [-.46, -.08], [-.6, .06], [-.58, -.08], [-.78, -.08]], true), w: 1.2 },  // question bubble
    { d: line(-.68, -.36, -.3, -.36) + line(-.68, -.22, -.4, -.22), o: .6 },
    { d: ellipse(.02, .18, .08) + ellipse(.58, -.3, .08) + ellipse(.58, .5, .08), w: 1.3 },                                       // concepts
    { d: arrow(.09, .12, .5, -.25, .07) + arrow(.1, .22, .5, .46, .07), w: 1 },
    { d: ellipse(-.46, .5, .08), w: 1.3, dash: '1.6 2' },                                                                           // a concept just mentioned
    { d: arrow(-.38, .46, -.06, .24, .07), acc: true, w: 1.6 },                                                                     // the link the last answer added
  ];
};
