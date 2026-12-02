// Meta^n: layers stacked on a base solver; one fixed operation (the ring) reads up from the stack and writes a new layer on top.
window.EMBLEMS['meta-n'] = () => {
  const { rect, ellipse, arrow, line } = Kit;
  return [
    { d: rect(-.62, .34, .74, .22), w: 1.6 },                       // base solver
    { d: rect(-.62, .06, .74, .22), w: 1.3 },                       // layer 1
    { d: rect(-.62, -.22, .74, .22), w: 1.1, o: .85 },              // meta-layer 2
    { d: rect(-.62, -.5, .74, .22), acc: true, w: 1.6 },            // the newest layer, just written
    { d: ellipse(.5, -.04, .17), w: 1.3 },                          // the fixed meta-operation
    { d: line(.16, .45, .4, .1) + line(.16, .17, .36, .04), o: .5, dash: '1.5 3' },   // traces read upward
    { d: arrow(.42, -.2, .2, -.39, .08), acc: true, w: 1.3 },       // it writes the new layer
  ];
};
