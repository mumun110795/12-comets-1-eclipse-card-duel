// Counter wheel: Comet > Moon > Star > Comet. A counter win adds +3 power.
import { SUITS } from "./deck.js";
export function counterBonus(mine, theirs) {
  if (SUITS[mine.suit].beats === theirs.suit) return 3;
  if (SUITS[theirs.suit].beats === mine.suit) return -3;
  return 0;
}
export function duelMath(mine, theirs) {
  const bonus = counterBonus(mine, theirs);
  const myPower = mine.value + Math.max(bonus, 0);
  const theirPower = theirs.value + Math.max(-bonus, 0);
  return { bonus, myPower, theirPower, diff: myPower - theirPower };
}
export function wheelLabel() {
  return "☄ COMET > ☾ MOON > ★ STAR > ☄";
}
