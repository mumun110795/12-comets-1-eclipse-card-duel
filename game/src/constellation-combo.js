// Constellation combo: 3 winning cards of one suit in a row = +7 starlight.
export function applyCombo(state, card, won) {
  if (!won) return { ...state, comboSuit: null, comboCount: 0, bonus: 0 };
  const count = state.comboSuit === card.suit ? state.comboCount + 1 : 1;
  if (count >= 3)
    return { ...state, comboSuit: null, comboCount: 0, bonus: 7, starlight: state.starlight + 7 };
  return { ...state, comboSuit: card.suit, comboCount: count, bonus: 0 };
}
