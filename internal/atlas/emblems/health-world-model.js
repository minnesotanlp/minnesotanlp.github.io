// The accent branch is the one a world model forecasts for this person's conditions.
window.EMBLEMS['health-world-model'] = () => {
  const { line, poly, curve } = Kit;
  return [
    { d: line(-.72, .5, .72, .5), o: .45 },
    { d: poly([[-.72, .22], [-.5, .1], [-.32, .2], [-.12, -.02]]), w: 1.6 },
    { d: line(-.12, -.62, -.12, .5), o: .45, dash: '2 3' },
    { d: curve(u => [-.12 + .8 * u, -.02 - .5 * u * u]), o: .55, dash: '3 3' },
    { d: curve(u => [-.12 + .8 * u, -.02 + .42 * u * u]), o: .55, dash: '3 3' },
    { d: curve(u => [-.12 + .8 * u, -.02 - .18 * u + .3 * u * u]), acc: true, w: 1.6 },
    { d: line(.5, -.52, .5, -.32) + line(.4, -.42, .6, -.42), w: 1.2 },
  ];
};
