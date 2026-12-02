// Mechanistic Construct Validity: one benchmark item goes into a model; a few internal features light up; are they the skill the item claims to test?
window.EMBLEMS['construct-validity'] = () => {
  const { rect, line, ellipse, arrow } = Kit;
  let dots = '', lit = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = .12 + c * .22, y = -.3 + r * .26, on = (r === 0 && c === 1) || (r === 2 && c === 0);
    if (on) lit += ellipse(x, y, .07); else dots += ellipse(x, y, .045);
  }
  return [
    { d: rect(-.72, -.36, .42, .58), w: 1.3 },                                   // the benchmark item
    { d: line(-.64, -.2, -.38, -.2) + line(-.64, -.06, -.42, -.06) + line(-.64, .08, -.46, .08), o: .7 }, // its text
    { d: arrow(-.24, -.04, -.04, -.04, .07), o: .8 },                             // read by the model
    { d: dots, fill: true, o: .4 },                                                          // features that stay quiet
    { d: lit, acc: true, fill: true },                                            // features that fire
    { d: line(-.6, .5, .66, .5), dash: '2 3', o: .6 },                            // the claimed construct, a yardstick
    { d: line(-.6, .44, -.6, .56) + line(.66, .44, .66, .56), o: .6 },
  ];
};
