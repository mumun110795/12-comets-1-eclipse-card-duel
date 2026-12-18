// Counter wheel: Comet > Moon > Star > Comet. A counter win adds +3 power.
import { SUITS } from "./deck.js";
export function counterBonus(mine, theirs) {
  if (SUITS[mine.suit].beats === theirs.suit) return 3;
  if (SUITS[theirs.suit].beats === mine.suit) return -3;
  return 0;
}
export function duelMath(mine, theirs) {
  const bonus = counterBonus(mine, theirs);
  // Keywords are real: PIERCE +2 when a Comet counters Moon,
  // WARD reflects 2 damage back, MEND heals 1 and draws on a Star win.
  const pierce = mine.suit === "comet" && theirs.suit === "moon" ? 2 : 0;
  const myPower = mine.value + Math.max(bonus, 0) + pierce;
  const theirPower = theirs.value + Math.max(-bonus, 0);
  const reflect = mine.suit === "moon" && myPower < theirPower ? 2 : 0;
  const mend = mine.suit === "star" && myPower > theirPower ? 1 : 0;
  return { bonus, pierce, reflect, mend, myPower, theirPower, diff: myPower - theirPower };
}
export function wheelLabel() {
  return "☄ COMET > ☾ MOON > ★ STAR > ☄";
}
