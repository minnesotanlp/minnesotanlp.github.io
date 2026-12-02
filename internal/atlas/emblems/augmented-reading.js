// Augmented reading: an open book, and an AI note attached in the margin of one line (accent).
window.EMBLEMS['augmented-reading'] = () => {
  const { line, poly } = Kit;
  return [
    { d: poly([[-.7, -.42], [-.02, -.3], [.66, -.42], [.66, .46], [-.02, .58], [-.7, .46]], true), w: 1.3 }, // the book
    { d: line(-.02, -.3, -.02, .58), w: 1.1 },                                                         // the spine
    { d: line(-.58, -.18, -.14, -.12) + line(-.58, .02, -.14, .08) + line(-.58, .22, -.24, .27), o: .5 }, // left page text
    { d: line(.1, -.12, .54, -.18) + line(.1, .28, .5, .22), o: .5 },                                  // right page text
    { d: line(.1, .08, .54, .02), w: 1.6 },                                                           // the line being read
    { d: poly([[.32, .04], [.4, -.62], [.78, -.62], [.78, -.36], [.48, -.36]]), acc: true, w: 1.5 },     // the AI's margin note
  ];
};
