// Four combo recipes over your last three winning cards, previewed with
// arithmetic before you commit: pair +3, run +5, flush +5, constellation +7.
export const RECIPES = [
  { name: "PAIR", rule: "2 equal values", bonus: 3 },
  { name: "RUN", rule: "3 values in sequence", bonus: 5 },
  { name: "FLUSH", rule: "3 played, one suit, third wins", bonus: 5 },
  { name: "CONSTELLATION", rule: "3 same-suit wins in a row", bonus: 7 },
];
export function previewCombo(lastWins, candidate, lastPlayed = []) {
  const playedFirst = [...lastPlayed.slice(-2), candidate];
  const trio = [...lastWins.slice(-2), candidate];
  if (trio.length < 3) {
    if (playedFirst.length === 3 && playedFirst.every((c) => c.suit === candidate.suit))
      return { name: "FLUSH", bonus: 5, text: `3× ${candidate.suit.toUpperCase()} played, win this = +5 ✦` };
    return { name: "—", bonus: 0, text: "combo needs 3 wins" };
  }
  const values = trio.map((c) => c.value).sort((a, b) => a - b);
  if (trio.every((c) => c.suit === candidate.suit))
    return { name: "CONSTELLATION", bonus: 7, text: `3× ${candidate.suit.toUpperCase()} wins = +7 ✦` };
  const played = [...lastPlayed.slice(-2), candidate];
  if (played.length === 3 && played.every((c) => c.suit === candidate.suit))
    return { name: "FLUSH", bonus: 5, text: `3× ${candidate.suit.toUpperCase()} played, win this = +5 ✦` };
  if (values[1] === values[0] + 1 && values[2] === values[1] + 1)
    return { name: "RUN", bonus: 5, text: `${values.join("-")} run = +5 ✦` };
  if (new Set(values).size === 2)
    return { name: "PAIR", bonus: 3, text: `pair of ${values[1]}s = +3 ✦` };
  return { name: "—", bonus: 0, text: "no combo this card" };
}
