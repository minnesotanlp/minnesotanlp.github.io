// SciVeri-Bench: a paper read closely; one line flagged as a weakness under the lens.
window.EMBLEMS['sciveri'] = () => {
  const { line, rect, ellipse } = Kit;
  return [
    { d: rect(-.56, -.6, .78, 1.06), w: 1.2 },
    { d: line(-.44, -.42, -.06, -.42), w: 1.8 },
    { d: line(-.44, -.22, .08, -.22), o: .7 },
    { d: line(-.44, -.02, .02, -.02), o: .7 },
    { d: line(-.44, .18, .06, .18), acc: true, w: 1.8 },
    { d: line(-.44, .36, -.12, .36), o: .7 },
    { d: ellipse(.1, .17, .27), w: 1.3 },
    { d: line(.3, .36, .52, .57), w: 2.2 },
  ];
};
