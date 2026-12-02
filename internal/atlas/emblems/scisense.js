// SciSense: a small stack of cited papers; from it, structured paths (with stage ticks) fan out to distinct new ideas.
window.EMBLEMS['scisense'] = () => {
  const { rect, qpath, ellipse } = Kit;
  return [
    { d: rect(-.72, -.3, .3, .38), w: 1.1 },                       // cited paper (back)
    { d: rect(-.64, -.2, .3, .38), w: 1.1 },                       // cited paper (front)
    { d: qpath([[-.32, -.02], [.05, -.62], [.5, -.5]]), o: .75 },  // path to one idea
    { d: qpath([[-.32, .02], [.2, .05], [.6, .02]]), o: .75 },     // path to another
    { d: qpath([[-.32, .06], [-.05, .6], [.42, .55]]), acc: true, w: 1.5 }, // the followed path
    { d: ellipse(.5, -.5, .07) + ellipse(.6, .02, .07), w: 1.3 },  // distinct endpoints
    { d: ellipse(.42, .55, .09), acc: true, fill: true },          // endpoint of the followed path
    { d: ellipse(.02, -.37, .03) + ellipse(.2, .045, .03) + ellipse(.1, .43, .03), fill: true, o: .6 }, // stage ticks
  ];
};
