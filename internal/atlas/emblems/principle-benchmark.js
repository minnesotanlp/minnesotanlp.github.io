// Principle-Centric Benchmark: a rubric card with principle lines; each principle gets its own score
// tick on a 0-5 scale. The ticks met in full are the accent.
window.EMBLEMS['principle-benchmark'] = () => {
  const { line, rect, ellipse } = Kit;
  return [
    { d: rect(-.62, -.5, .62, .9), w: 1.4 },                                    // the rubric card
    { d: line(-.5, -.3, -.12, -.3) + line(-.5, -.08, -.18, -.08) + line(-.5, .14, -.1, .14) + line(-.5, .32, -.22, .32), o: .65 }, // principles
    { d: line(.08, -.3, .64, -.3) + line(.08, -.08, .64, -.08) + line(.08, .14, .64, .14) + line(.08, .32, .64, .32), o: .3 }, // 0-5 scales
    { d: ellipse(.26, -.08, .045) + ellipse(.38, .32, .045), w: 1.2 },          // partly met
    { d: ellipse(.64, -.3, .055) + ellipse(.64, .14, .055), fill: true, acc: true }, // fully met
    { d: line(-.04, -.3, .04, -.3) + line(-.04, -.08, .04, -.08) + line(-.04, .14, .04, .14) + line(-.04, .32, .04, .32), o: .5 }, // links
  ];
};
