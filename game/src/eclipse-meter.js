// Eclipse Meter 0/3: every lost duel darkens one third of the sun.
// At 3/3 the eclipse completes: lose 6 life and one orbit ring, meter resets.
export function applyEclipse(state, won) {
  if (won) return { ...state, note: "" };
  const meter = state.eclipse + 1;
  if (meter >= 3)
    return { ...state, eclipse: 0, life: state.life - 6, rings: Math.max(0, state.rings - 1),
             note: "ECLIPSE COMPLETE: -6 LIFE, -1 ORBIT RING" };
  return { ...state, eclipse: meter, note: `ECLIPSE ${meter}/3 — one more loss darkens the sun` };
}
