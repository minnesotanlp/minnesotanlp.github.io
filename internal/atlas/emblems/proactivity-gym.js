// Proactivity-Gym: six stakeholders in a ring around the agent; half the ring sits in a dashed night arc.
// The agent's one accent arrow goes to the person whose consent governs the task (the approver), ringed in accent.
window.EMBLEMS['proactivity-gym'] = () => {
  const { ellipse, arrow, curve } = Kit;
  const R = .56, pts = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [Math.round(Math.cos(a) * R * 100) / 100, Math.round(Math.sin(a) * R * 100) / 100]; });
  const people = pts.filter((_, i) => i !== 1).map(([x, y]) => ellipse(x, y, .08)).join('');
  const [ax, ay] = pts[1];
  return [
    { d: people, w: 1.2 },
    { d: ellipse(0, 0, .11), fill: true },
    { d: curve(u => { const a = Math.PI * (.22 + .56 * u); return [Math.cos(a) * .8, Math.sin(a) * .8]; }), o: .5, dash: '2 3' },
    { d: ellipse(ax, ay, .08), w: 1.2 },
    { d: arrow(.1, -.06, ax - .1, ay + .06, .09), acc: true, w: 1.5 },
    { d: ellipse(ax, ay, .15), acc: true, w: 1.3 },
  ];
};
