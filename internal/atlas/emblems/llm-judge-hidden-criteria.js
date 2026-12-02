// Hidden standards of LLM judges: a rubric card, and a criterion the judge uses that is not on it.
window.EMBLEMS['llm-judge-hidden-criteria'] = () => {
  const { line, rect } = Kit;
  return [
    { d: rect(-.66, -.56, .74, 1.08), w: 1.2 },                                    // the rubric
    { d: line(-.54, -.36, -.06, -.36) + line(-.54, -.16, -.12, -.16) + line(-.54, .04, -.08, .04), o: .75 },
    { d: line(-.54, .3, -.14, .3), acc: true, w: 1.8, dash: '3 3' },               // a criterion nobody wrote down
    { d: 'M.24,-.3 A.22,.22 0 1 1 .2399,-.3', w: 1.2 },                           // the judge's eye on the work
    { d: line(.4, -.12, .62, .1), w: 1.4 },
    { d: line(.12, .3, .62, .3), acc: true, w: 1.8 },                              // what actually moved the score
  ];
};
