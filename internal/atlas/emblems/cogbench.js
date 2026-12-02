// CogBench: a tall memory bar beside a card-sorting row; after the rule changes (dashed line), the old rule keeps being used (accent crosses).
window.EMBLEMS['cogbench'] = () => {
  const { rect, line } = Kit;
  let cards = '', ticks = '', crosses = '';
  for (let i = 0; i < 4; i++) cards += rect(-.3 + i * .25, -.22, .19, .32);
  for (let k = 1; k < 5; k++) ticks += line(-.7, .5 - k * .22, -.48, .5 - k * .22);
  [.295, .545].forEach(x => { crosses += line(x - .06, .22, x + .06, .34) + line(x + .06, .22, x - .06, .34); });
  return [
    { d: rect(-.7, -.62, .22, 1.12), w: 1.4 },     // memory: holds a lot
    { d: ticks, o: .45 },
    { d: cards, w: 1.1 },                          // cards sorted one by one
    { d: line(.17, -.4, .17, .46), dash: '2 3', o: .75 }, // the rule changes here
    { d: crosses, acc: true, w: 1.6 },             // still sorted by the old rule
    { d: line(-.3, .52, .7, .52), o: .35 },
  ];
};
