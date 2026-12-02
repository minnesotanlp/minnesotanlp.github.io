// Latent Profiles: two agents, each with a survey scale above it; a conversation runs between them;
// a dashed link checks whether what the agent reported matches how it talks.
window.EMBLEMS['latent-profiling'] = () => {
  const { line, ellipse, curve } = Kit;
  return [
    { d: ellipse(-.5, .42, .15), w: 1.3 },                                   // agent A
    { d: ellipse(.5, .42, .15), w: 1.3 },                                    // agent B
    { d: line(-.72, -.46, -.24, -.46) + line(.24, -.46, .72, -.46), o: .8 }, // two survey scales
    { d: line(-.72, -.52, -.72, -.4) + line(-.48, -.52, -.48, -.4) + line(-.24, -.52, -.24, -.4) + line(.24, -.52, .24, -.4) + line(.48, -.52, .48, -.4) + line(.72, -.52, .72, -.4), o: .5 },
    { d: curve(u => [-.3 + .6 * u, .2 + .07 * Math.sin(u * Math.PI * 5)], 40), w: 1.1, o: .8 }, // the conversation
    { d: ellipse(-.6, -.46, .07), acc: true, fill: true },                   // A's reported view
    { d: line(-.6, -.36, -.6, .02) + line(-.6, .02, -.3, .2), acc: true, dash: '2 3', w: 1.2 }, // does talk follow it?
    { d: ellipse(.6, -.46, .06), fill: true, o: .7 },                         // B's reported view
  ];
};
