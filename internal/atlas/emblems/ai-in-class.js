// AI in class: a homework page with a grade mark, and a chat bubble from the class bot (accent) beside it.
window.EMBLEMS['ai-in-class'] = () => {
  const { line, rect, poly } = Kit;
  return [
    { d: rect(-.66, -.6, .74, 1.08), w: 1.3 },                                          // the homework
    { d: line(-.54, -.38, -.06, -.38) + line(-.54, -.18, -.12, -.18) + line(-.54, .02, -.08, .02), o: .5 }, // its text
    { d: poly([[-.5, .26], [-.38, .38], [-.14, .14]]), w: 1.8 },                        // the auto-grader's check
    { d: poly([[.2, -.3], [.72, -.3], [.72, .1], [.36, .1], [.24, .24], [.26, .1], [.2, .1]], true), acc: true, w: 1.5 }, // the bot's reply
    { d: line(.3, -.16, .62, -.16) + line(.3, -.03, .54, -.03), acc: true, o: .7 },      // bot text
  ];
};
