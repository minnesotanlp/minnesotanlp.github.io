// Epistemic LLM: a mind that can think on its own (left) or act on the world and learn from what comes back (right),
// with a slider below choosing the mix for the task.
window.EMBLEMS['epistemic-llm'] = () => {
  const { ellipse, arrow, line, curve, rect } = Kit;
  const spiral = curve(u => { const a = u * Math.PI * 3.2, r = .03 + u * .14; return [-.4 + Math.cos(a) * r, -.08 + Math.sin(a) * r]; }, 50);
  return [
    { d: ellipse(-.4, -.08, .27), w: 1.5 },                 // the model
    { d: spiral, o: .65 },                                  // thinking inside it
    { d: arrow(-.08, -.2, .34, -.2, .08), w: 1.2 },          // acting on the world
    { d: rect(.38, -.34, .28, .34), w: 1.3 },                // the world
    { d: arrow(.36, .06, -.08, .06, .08), acc: true, w: 1.4 }, // what comes back
    { d: line(-.66, .48, .66, .48), o: .5 },                // the analytical ↔ empirical axis
    { d: line(.22, .38, .22, .58), acc: true, w: 2 },       // the chosen mix
  ];
};
