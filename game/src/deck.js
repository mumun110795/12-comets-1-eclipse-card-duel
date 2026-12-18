// Deck of 36 orbit cards: 3 suits x values 1..12. Twelve comets, one eclipse.
export const SUITS = {
  comet: { name: "COMET", glyph: "☄", color: "#ffd166", beats: "moon" },
  moon: { name: "MOON", glyph: "☾", color: "#c9b8ff", beats: "star" },
  star: { name: "STAR", glyph: "★", color: "#7bf1d3", beats: "comet" },
};
export function buildDeck(rng) {
  const deck = [];
  for (const suit of Object.keys(SUITS))
    for (let value = 1; value <= 12; value++) deck.push({ suit, value });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export function seededRng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
