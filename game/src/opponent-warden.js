// The Eclipse Warden: intent is written on the table before every duel.
// He telegraphs the suit he will lead with; counter it or pay the eclipse.
import { SUITS } from "./deck.js";
export const WARDEN = { name: "ECLIPSE WARDEN", title: "Keeper of the Dark Sun" };
export function wardenIntent(hand, round) {
  const lead = hand.reduce((a, b) => (b.value > a.value ? b : a), hand[0]);
  const counter = Object.keys(SUITS).find((s) => SUITS[s].beats === lead.suit);
  return {
    leadSuit: lead.suit,
    line: `“Round ${round}: I lead ${SUITS[lead.suit].glyph} ${SUITS[lead.suit].name}. Answer with ${SUITS[counter].glyph} ${SUITS[counter].name} — or darken.”`,
  };
}
export function wardenPick(hand, playerCard) {
  // Plays the cheapest card that still beats the player's power, else dumps low.
  const sorted = [...hand].sort((a, b) => a.value - b.value);
  return sorted.find((c) => c.value > playerCard.value) ?? sorted[0];
}
