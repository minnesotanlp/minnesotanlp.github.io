// The Amazing Agent Race: a trail of pit stops that forks into a diamond and merges again, ending at a finish flag.
window.EMBLEMS['aar'] = () => {
  const { line, ellipse, poly } = Kit;
  return [
    { d: ellipse(-.62, .1, .07), w: 1.4 },                                    // start: the seed page
    { d: line(-.55, .1, -.3, .1), w: 1.2 },
    { d: ellipse(-.24, .1, .06), w: 1.3 },                                     // fork
    { d: poly([[-.19, .06], [.04, -.24], [.27, .06]]) + poly([[-.19, .14], [.04, .44], [.27, .14]]), w: 1.2 }, // two branches
    { d: ellipse(.04, -.27, .06) + ellipse(.04, .47, .06), w: 1.2, o: .85 },   // branch stops
    { d: ellipse(.32, .1, .06), w: 1.3 },                                      // merge
    { d: line(.38, .1, .52, .1), w: 1.2 },
    { d: line(.56, .3, .56, -.32), acc: true, w: 1.5 },                        // finish flag pole
    { d: poly([[.56, -.32], [.8, -.22], [.56, -.12]], true), acc: true, fill: true },
  ];
};
