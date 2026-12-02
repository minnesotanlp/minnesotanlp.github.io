// and lifts out as one skill node, linked to a second skill.
window.EMBLEMS['agent-skills'] = () => {
  const { line, rect, ellipse } = Kit;
  const steps = (y, xs) => xs.map(x => rect(x, y - .05, .1, .1)).join('');
  return [
    { d: steps(.3, [-.7, -.54, -.38, -.22, -.06, .1, .26]) , w: 1 },   // run 1
    { d: steps(.56, [-.62, -.46, -.3, -.14, .02, .18]), w: 1, o: .7 },  // run 2
    { d: 'M-.4,.2V.14H-.02V.2', acc: true, w: 1.3 },                    // the recurring chunk in run 1
    { d: line(-.21, .14, -.12, -.24), o: .6, dash: '2 3' },            // lifted out
    { d: ellipse(-.1, -.36, .13), acc: true, w: 1.6 },                  // the skill
    { d: ellipse(.42, -.44, .09) + line(.03, -.38, .33, -.43), w: 1.2 },// a second skill, "then"
  ];
};
