// Circuit-to-Language: a line of reasoning text; one token is read from inside the model and turned into a short sentence above it.
window.EMBLEMS['circuit-to-language'] = () => {
  const { line, ellipse, poly, qpath } = Kit;
  return [
    { d: line(-.68, .38, -.36, .38) + line(-.28, .38, -.16, .38) + line(.06, .38, .34, .38) + line(.42, .38, .66, .38), w: 1.6 }, // text line, token by token
    { d: line(-.6, .6, -.2, .6) + line(-.12, .6, .3, .6), w: 1.6, o: .5 },  // next line of the trace
    { d: ellipse(-.05, .38, .07), acc: true, w: 1.5 },                       // the token being read
    { d: qpath([[-.05, .29], [-.1, .08], [-.02, -.08]]), o: .8, dash: '2 3' }, // read from inside, upward
    { d: poly([[-.6, -.66], [.6, -.66], [.6, -.18], [.08, -.18], [-.02, -.06], [-.06, -.18], [-.6, -.18]], true), acc: true, w: 1.3 }, // the read-out, in words
    { d: line(-.46, -.5, .4, -.5) + line(-.46, -.34, .14, -.34), w: 1.2 },   // its words
  ];
};
