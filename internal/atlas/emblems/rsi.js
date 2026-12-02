// Lamarckian (Shuyu Gan, RSI group): a trained stack of blocks grows a new block that loops,
// and the old blocks stay where they were (weights carried over).
window.EMBLEMS['rsi'] = () => {
  const { line, rect, curve, arrow } = Kit;
  const c = [.5, 0], r = .14, a0 = -2.5, a1 = 2.5;
  const at = a => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const end = at(a1), pre = at(a1 - .35);
  return [
    { d: line(0, -.74, 0, .72), o: .45 },
    { d: rect(-.36, -.62, .72, .17), w: 1.1 },
    { d: rect(-.36, -.38, .72, .17), w: 1.1 },
    { d: rect(-.36, -.1, .72, .2), acc: true, w: 1.6 },
    { d: curve(u => at(a0 + u * (a1 - a0)), 30) + arrow(pre[0], pre[1], end[0], end[1], .08).replace(/^M[^L]*L[^M]*/, ''), acc: true, w: 1.3 },
    { d: rect(-.36, .2, .72, .17), w: 1.1 },
    { d: rect(-.36, .44, .72, .17), w: 1.1 },
  ];
};
