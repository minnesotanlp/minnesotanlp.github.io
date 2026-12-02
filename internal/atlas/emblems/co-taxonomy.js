// Co-taxonomy: an edited line of text (a strike and an inserted word, accent) feeding a small tree of categories.
window.EMBLEMS['co-taxonomy'] = () => {
  const { line, ellipse, poly } = Kit;
  return [
    { d: line(-.7, -.5, .2, -.5), w: 1.4 },                                      // a line of the AI draft
    { d: line(-.55, -.5, -.25, -.5), w: 3.2 },                                  // struck-out words
    { d: poly([[-.46, -.36], [-.4, -.46], [-.34, -.36]]) + line(-.56, -.68, -.24, -.68), acc: true, w: 1.6 }, // inserted words and caret
    { d: line(-.4, -.4, .1, .02), o: .5, dash: '2 3' },                          // edit flows into the taxonomy
    { d: ellipse(.18, .02, .07) + line(.18, .09, -.3, .5) + line(.18, .09, .18, .5) + line(.18, .09, .62, .5), w: 1.2 }, // root and branches
    { d: ellipse(-.3, .56, .06) + ellipse(.62, .56, .06), w: 1.2 },               // categories
    { d: ellipse(.18, .56, .07), acc: true, fill: true },                         // the category this edit lands in
  ];
};
