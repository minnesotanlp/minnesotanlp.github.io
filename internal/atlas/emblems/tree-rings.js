// Tree rings (나이테): training stages as rings; the newest, a LoRA patch, dashed.
window.EMBLEMS['tree-rings'] = () => {
  const c = (r, ox = 0) => Kit.ellipse(ox, 0, r, r * .92);
  return [
    { d: c(.14), w: 1.2 }, { d: c(.3, .01), w: 1.1 }, { d: c(.46, .02), w: 1.1, acc: true },
    { d: c(.62, .015), w: 1.1 }, { d: c(.76, .02), w: 1.2, dash: '3 3', o: .8 },
    { d: 'M0,0 L.7,-.32', w: 1, o: .5, dash: '2 3' },
  ];
};
