// Routing: a run of small-model steps along a track. Where the track would drop off (dashed),
// an accent span bridges over it through a larger model (the circle), then hands back.
window.EMBLEMS['routing'] = () => {
  const { line, ellipse, qpath } = Kit;
  const y = .2;
  return [
    { d: line(-.74, y, -.36, y) + line(.36, y, .74, y), w: 1.3 },
    { d: `M-.06,${y}Q.12,${y} .22,.46T.5,.66`, o: .5, dash: '2 3' },
    ...[-.62, .62].map(x => ({ d: ellipse(x, y, .07), w: 1.2 })),
    { d: ellipse(-.36, y, .07), w: 1.2 },
    { d: ellipse(.36, y, .07), w: 1.2 },
    { d: qpath([[-.36, y - .07], [0, -.62], [.36, y - .07]]), acc: true, w: 1.6 },
    { d: ellipse(0, -.2, .17), acc: true, w: 1.6 },
  ];
};
