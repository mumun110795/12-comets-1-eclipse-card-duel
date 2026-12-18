// End-of-duel ledger: every point shown with its arithmetic, win AND loss.
export function ledgerLines(s) {
  return [
    ["Duels won", `${s.wins} × 10`, s.wins * 10],
    ["Duels lost", `${s.losses} × -4`, s.losses * -4],
    ["Constellation combos", `${s.combos} × +7`, s.combos * 7],
    ["Starlight banked", `${s.starlight}`, s.starlight],
    ["Life remaining", `${Math.max(s.life, 0)} × 2`, Math.max(s.life, 0) * 2],
    ["Orbit rings kept", `${s.rings} × 15`, s.rings * 15],
  ];
}
export function ledgerTotal(s) {
  return ledgerLines(s).reduce((sum, [, , v]) => sum + v, 0);
}
