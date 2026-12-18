// Three orbit rings are lanes, not spare lives. Each lane has its own
// eclipse meter; a lane at 3/3 breaks: -6 life, lane dark for the run.
// All three lanes dark = total eclipse = defeat, whatever the score says.
export const LANES = [
  { id: "inner", name: "INNER ORBIT", bonus: "win here: +2 ✦" },
  { id: "middle", name: "MIDDLE ORBIT", bonus: "win here: draw 1" },
  { id: "outer", name: "OUTER ORBIT", bonus: "win here: heal 2 ♥" },
];
export function laneLoss(lane) {
  const eclipse = lane.eclipse + 1;
  return eclipse >= 3
    ? { ...lane, eclipse: 3, broken: true, note: `${lane.name} BREAKS: -6 ♥` }
    : { ...lane, eclipse, note: `${lane.name} eclipse ${eclipse}/3` };
}
export function allBroken(lanes) { return lanes.every((l) => l.broken); }
