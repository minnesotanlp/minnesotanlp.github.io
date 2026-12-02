// Twenty Questions: candidates halved by a good question.
window.EMBLEMS['twenty-questions'] = () => {
  const { rect, line } = Kit;
  const out = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) out.push({ d: rect(-.64 + i * .32, -.64 + j * .32, .22, .22), w: 1, o: i >= 2 ? .3 : 1, dash: i >= 2 ? '2 2' : undefined });
  out.push({ d: line(0, -.74, 0, .74), acc: true, w: 1.8 });
  out.push({ d: 'M.34,-.86 q.12,-.1 .2,0 q.06,.1 -.08,.16 v.06', acc: true, w: 1.4 });
  return out;
};
