// Narrative coherence: a story as lines of text; an early sentence and a late one clash (accent arc),
// and a small layered stack on the right where a probe reads the clash from inside the model.
window.EMBLEMS['narrative-coherence'] = () => {
  const { line, rect, qpath } = Kit;
  return [
    { d: line(-.66, -.5, .1, -.5) + line(-.66, -.05, .05, -.05) + line(-.66, .2, .12, .2), o: .45, w: 1.2 }, // filler sentences
    { d: line(-.66, -.27, .0, -.27), w: 1.8 },                                    // "Mary is a strict vegetarian"
    { d: line(-.66, .45, .08, .45), w: 1.8 },                                     // "Mary ordered a cheeseburger"
    { d: qpath([[.02, -.27], [.42, .09], [.1, .45]]), acc: true, w: 1.6 },        // the clash
    { d: rect(.42, -.42, .26, .1) + rect(.42, -.24, .26, .1) + rect(.42, -.06, .26, .1) + rect(.42, .12, .26, .1), o: .6 }, // layers
    { d: line(.36, -.01, .74, -.01), acc: true, w: 1.4 },                         // the probe, in a middle layer
  ];
};
