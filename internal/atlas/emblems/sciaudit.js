// SciAudit: a written claim traced back to the run log; the line that does not match is marked.
window.EMBLEMS['sciaudit'] = () => {
  const { line, rect, poly } = Kit;
  return [
    { d: rect(-.68, -.5, .6, .98), w: 1.2 },                        // the agent's write-up
    { d: line(-.58, -.3, -.2, -.3) + line(-.58, -.1, -.24, -.1), o: .7 },
    { d: line(-.58, .1, -.18, .1), acc: true, w: 1.8 },             // the claim under audit
    { d: line(-.58, .3, -.28, .3), o: .7 },
    { d: line(.18, -.42, .66, -.42) + line(.18, -.22, .58, -.22) + line(.18, -.02, .62, -.02) + line(.18, .18, .5, .18) + line(.18, .38, .6, .38), w: 1.1, o: .8 }, // the sandbox log
    { d: poly([[-.14, .1], [.04, .1], [.04, -.02], [.14, -.02]]), o: .55, dash: '2 3' }, // trace from claim to log
    { d: line(.44, .02, .58, .16) + line(.58, .02, .44, .16), acc: true, w: 1.8 },        // no match
  ];
};
