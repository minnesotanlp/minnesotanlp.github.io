// SysDesignBench: nested C4 boxes (context > container > component) above code lines, with a loop arrow keeping the two in step.
window.EMBLEMS['sysdesignbench'] = () => {
  const { rect, line, arrow } = Kit;
  return [
    { d: rect(-.62, -.62, .84, .62), w: 1.3 },                         // system context
    { d: rect(-.52, -.48, .3, .38) + rect(-.14, -.48, .26, .38), w: 1.1 }, // containers
    { d: rect(-.46, -.36, .12, .12) + rect(-.08, -.36, .12, .12), o: .7 }, // components
    { d: line(-.62, .2, .1, .2) + line(-.62, .34, -.06, .34) + line(-.62, .48, .02, .48), o: .7, w: 1.2 }, // code
    { d: arrow(.36, -.36, .36, .34, .09), acc: true, w: 1.6 },            // design to code
    { d: arrow(.56, .34, .56, -.36, .09), acc: true, w: 1.6, o: .55 },     // code back to design
  ];
};
