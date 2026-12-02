// Econ-AI: a job as a chain of tasks; one task is an o-ring (accent ring) that must not fail.
// Below, what the job yields as AI improves: flat until the o-ring task falls, then a steep rise.
window.EMBLEMS['econ-ai'] = () => {
  const { line, ellipse, curve } = Kit;
  return [
    { d: line(-.66, -.3, .66, -.3), o: .5 },                                     // the chain
    { d: ellipse(-.56, -.3, .1) + ellipse(-.2, -.3, .1) + ellipse(.52, -.3, .1), w: 1.3 }, // ordinary tasks
    { d: ellipse(.16, -.3, .15), acc: true, w: 2 },                              // the o-ring task
    { d: ellipse(.16, -.3, .07), acc: true, w: 1.2 },
    { d: line(-.62, .58, .66, .58) + line(-.62, .58, -.62, .08), o: .45 },       // axes
    { d: curve(u => [-.62 + u * 1.26, .54 - .42 / (1 + Math.exp(-(u - .68) * 22))], 36), w: 1.6 }, // flat, then the job falls
  ];
};
