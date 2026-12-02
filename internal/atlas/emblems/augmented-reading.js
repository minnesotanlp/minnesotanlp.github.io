// AI-augmented reading: an open page, a margin note and a small speech mark (the AI help).
window.EMBLEMS['augmented-reading'] = () => {
  const { line, rect } = Kit;
  return [
    { d: 'M-.7,-.5 Q-.35,-.62 0,-.5 Q.35,-.62 .7,-.5 L.7,.5 Q.35,.38 0,.5 Q-.35,.38 -.7,.5 Z', w: 1.2 },
    { d: line(0, -.5, 0, .5), o: .6 },
    { d: line(-.58, -.28, -.12, -.28) + line(-.58, -.1, -.12, -.1) + line(-.58, .08, -.2, .08) + line(.12, -.28, .58, -.28) + line(.12, .26, .5, .26), o: .7 },
    { d: line(.12, -.06, .58, -.06), acc: true, w: 1.8 },
    { d: 'M.2,.02 h.34 a.06,.06 0 0 1 .06,.06 v.08 a.06,.06 0 0 1 -.06,.06 h-.22 l-.08,.07 v-.07 h-.04 a.06,.06 0 0 1 -.06,-.06 v-.08 a.06,.06 0 0 1 .06,-.06 z', acc: true, w: 1.2, fill: false },
  ];
};
