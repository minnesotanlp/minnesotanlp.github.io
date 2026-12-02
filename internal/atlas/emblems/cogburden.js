// Cognitive Burden Gym: a burden curve that climbs over a dashed personal threshold, the trigger point,
// a small suggestion card, and the lower path the day takes if the suggestion is taken (accent).
window.EMBLEMS['cogburden'] = () => {
  const { line, rect, poly, ellipse } = Kit;
  return [
    { d: line(-.74, -.08, .74, -.08), dash: '2.4 3', o: .6 },                                   // personal threshold
    { d: poly([[-.74, .46], [-.5, .34], [-.32, .4], [-.14, .12], [0, -.2]]), w: 1.4 },          // burden rising
    { d: poly([[0, -.2], [.16, -.36], [.34, -.3], [.52, -.44], [.72, -.38]]), o: .45, dash: '1.6 2.6' }, // as recorded
    { d: poly([[0, -.2], [.2, .06], [.42, .2], [.72, .26]]), acc: true, w: 1.6 },                // if the suggestion is taken
    { d: ellipse(0, -.2, .055), acc: true, fill: true },                                          // trigger
    { d: rect(-.06, -.7, .4, .22), w: 1 },                                                        // the suggestion card
    { d: line(.02, -.62, .24, -.62) + line(.02, -.55, .16, -.55), o: .6 },
  ];
};
