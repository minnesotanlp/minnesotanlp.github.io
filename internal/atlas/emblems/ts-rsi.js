// Time-series RSI (with Korea Univ. DAIS Lab): a series fans out into several forecasts;
// a selector picks one forecast per segment of the horizon (accent).
window.EMBLEMS['ts-rsi'] = () => {
  const { line, poly } = Kit;
  const hist = poly([[-.78, .1], [-.66, -.05], [-.55, .12], [-.44, .0], [-.33, .16], [-.2, .02]]);
  const x0 = -.2, y0 = .02, xs = [-.2, .13, .45, .76];
  const fan = [[.3, .28, .2], [-.12, -.3, -.42], [.1, .02, .16], [.48, .5, .42]]
    .map(ys => poly([[x0, y0], ...ys.map((y, i) => [xs[i + 1], y])]));
  return [
    { d: hist, w: 1.3 },
    { d: line(-.2, -.62, -.2, .62), o: .45, dash: '2 3' },
    { d: fan[0], o: .45 }, { d: fan[1], o: .45 }, { d: fan[2], o: .45 }, { d: fan[3], o: .45 },
    { d: line(x0, y0, xs[1], .1) + line(xs[1], -.12, xs[2], -.3) + line(xs[2], .28, xs[3], .2), acc: true, w: 1.8 },
    { d: line(.13, -.62, .13, .62) + line(.45, -.62, .45, .62), o: .25, dash: '1 3' },
  ];
};
