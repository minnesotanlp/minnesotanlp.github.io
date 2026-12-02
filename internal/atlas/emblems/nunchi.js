// Nunchi: three people's turns on a timeline, one shared pause, and the assistant's short line placed inside that pause.
window.EMBLEMS['nunchi'] = () => {
  const { line } = Kit;
  return [
    { d: line(-.7, -.42, -.04, -.42), w: 2.4 },               // first speaker
    { d: line(-.46, -.14, -.02, -.14), w: 2.4 },              // second speaker, ends at the pause
    { d: line(.36, -.14, .68, -.14), w: 2.4 },                // second speaker again, after the pause
    { d: line(.36, .14, .62, .14), w: 2.4 },                  // third speaker picks up
    { d: line(.06, -.6, .06, .62) + line(.28, -.6, .28, .62), o: .45, dash: '2 3' }, // the pause, edge to edge
    { d: line(.08, .44, .26, .44), acc: true, w: 3.2 },        // the assistant speaks, only in the pause
    { d: line(-.7, .44, -.12, .44), o: .35, dash: '1 4' },     // its lane: listening until then
  ];
};
