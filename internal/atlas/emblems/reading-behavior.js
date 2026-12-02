// Reading behavior: a prompt bar on top, two responses side by side, and the reader's path (accent)
// zig-zagging between them before settling on one.
window.EMBLEMS['reading-behavior'] = () => {
  const { line, rect, poly, ellipse } = Kit;
  return [
    { d: rect(-.66, -.66, 1.32, .3), w: 1.2 },                       // the prompt
    { d: rect(-.66, -.24, .6, .86), w: 1.2 },                        // response A
    { d: rect(.06, -.24, .6, .86), w: 1.2 },                         // response B
    { d: line(-.56, -.51, .3, -.51) + line(-.56, -.06, -.2, -.06) + line(.16, -.06, .5, -.06), o: .35 }, // blurred text
    { d: poly([[-.2, -.5], [-.38, .02], [.36, .14], [-.36, .3], [.4, .46]]), acc: true, w: 1.6 }, // the reading path
    { d: ellipse(.4, .46, .05), acc: true, fill: true },             // where the reader ends
  ];
};
