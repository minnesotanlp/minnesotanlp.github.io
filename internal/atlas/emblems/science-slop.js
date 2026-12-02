// Science or Slop?: a paper whose sections each look fine, but the thread of reasoning between them is broken.
window.EMBLEMS['science-slop'] = () => {
  const { line, rect } = Kit;
  return [
    { d: rect(-.6, -.66, .9, 1.3), w: 1.2 },                                        // the paper
    { d: line(-.48, -.46, .0, -.46) + line(-.48, -.34, -.08, -.34), o: .75 },      // section 1
    { d: line(-.48, -.06, .06, -.06) + line(-.48, .06, -.12, .06), o: .75 },       // section 2
    { d: line(-.48, .34, -.02, .34) + line(-.48, .46, -.16, .46), o: .75 },        // section 3
    { d: 'M.06,-.4C.42,-.4 .5,-.26 .5,-.12', w: 1.4 },                               // the link from section 1 ...
    { d: 'M.5,.14C.5,.3 .42,.4 .08,.4', w: 1.4 },                                    // ... and on to section 3
    { d: line(.38, -.03, .62, .05), acc: true, w: 2 },                               // where the link breaks
  ];
};
