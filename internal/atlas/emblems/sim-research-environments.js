// LLM-simulated research environments: a small team drawn from a written spec; one member is the AI under test.
window.EMBLEMS['sim-research-environments'] = () => {
  const { line, rect } = Kit;
  const c = (x, y, r) => `M${x + r},${y} A${r},${r} 0 1 1 ${x + r - .001},${y}`;
  return [
    { d: rect(-.7, -.6, 1.4, 1.2), w: .9, o: .5, dash: '3 3' },                    // the simulated world
    { d: c(0, -.32, .12), w: 1.2 },                                                // the lead
    { d: c(-.4, .22, .11), w: 1.1 }, { d: c(.4, .22, .11), w: 1.1 },
    { d: c(0, .34, .12), acc: true, w: 1.8, fill: false },                         // the AI being tested
    { d: line(-.08, -.22, -.32, .13) + line(.08, -.22, .32, .13), o: .7 },
    { d: line(0, -.2, 0, .2), acc: true, w: 1.4 },                                 // who decides
    { d: line(-.29, .26, -.12, .31) + line(.29, .26, .12, .31), o: .55, dash: '2 3' },
  ];
};
