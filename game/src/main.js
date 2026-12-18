// 12 COMETS, 1 ECLIPSE — Orbit Pact Duel.
// Twelve rounds against the Eclipse Warden. Counter his telegraphed suit,
// chain constellations for starlight, and never let the eclipse complete.
import { buildDeck, seededRng, SUITS, KEYWORDS } from "./deck.js";
import { duelMath } from "./counter-wheel.js";
import { applyEclipse } from "./eclipse-meter.js";
import { applyCombo } from "./constellation-combo.js";
import { wardenIntent, wardenPick } from "./opponent-warden.js";
import { ledgerLines, ledgerTotal } from "./ledger-receipt.js";
import { renderHud, renderWarden, renderHands, renderFoot } from "./render-table.js";
import { LANES } from "./orbit-lanes.js";
import { CAMPAIGN, BOONS } from "./campaign-wardens.js";
import { RECIPES, previewCombo } from "./combo-recipes.js";
import { laneLoss, allBroken } from "./orbit-lanes.js";

const $ = (id) => document.getElementById(id);
const shot = new URLSearchParams(location.search).get("shot");

let s, myHand, foeHand, deck, busy = false, lanes, selectedLane = 0, lastWins = [], lastPlayed = [], boon = null, pendingDraw = 0;

function freshState() {
  return { round: 1, life: 20, wardenLife: 20, eclipse: 0, starlight: 0,
           rings: 3, wins: 0, losses: 0, combos: 0, comboSuit: null, comboCount: 0 };
}

function draw() {
  while (myHand.length < 5 && deck.length) myHand.push(deck.pop());
  while (foeHand.length < 5 && deck.length) foeHand.push(deck.pop());
}

function laneHtml() {
  return `<div class="lanes">${lanes.map((l, i) =>
    `<div class="lane ${l.eclipse >= 2 ? "danger" : ""}" data-lane="${i}" style="cursor:pointer;${i === selectedLane ? "outline:3px solid #7bf1d3" : ""}">${LANES[i].name} · ECLIPSE ${"●".repeat(l.eclipse)}${"○".repeat(3 - l.eclipse)} ${l.eclipse}/3
     <small>${l.broken ? "BROKEN — dark for the run" : LANES[i].bonus + " · lane breaks at 3/3: -6 ♥"}</small></div>`).join("")}</div>`;
}
function paint(banner, sub = "") {
  renderHud($("hud"), s);
  renderWarden($("warden"), wardenIntent(foeHand, s.round).line);
  renderHands($("table"), $("hand"), s, foeHand, myHand);
  $("table").innerHTML += laneHtml();
  renderFoot($("foot"), s);
  $("banner").innerHTML = banner + (sub ? `<span class="sub">${sub}</span>` : "");
  document.querySelectorAll("[data-pick]").forEach((el) =>
    el.addEventListener("click", () => play(Number(el.dataset.pick))));
  document.querySelectorAll("[data-lane]").forEach((el) =>
    el.addEventListener("click", () => { selectedLane = Number(el.dataset.lane);
      paint(`LANE CHOSEN: ${LANES[selectedLane].name}`, previewLine()); }));
}

function previewLine() {
  const foe = foeHand.reduce((a, b) => (b.value > a.value ? b : a), foeHand[0]);
  const best = myHand.map((c) => ({ c, m: duelMath(c, foe) })).sort((a, b) => b.m.diff - a.m.diff)[0];
  const combo = previewCombo(lastWins, best.c, lastPlayed);
  return `preview: ${best.c.name} power ${best.m.myPower} vs ${best.m.theirPower} — ${best.m.diff > 0 ? "he will not beat it" : best.m.diff === 0 ? "a tie burns both" : "he beats every card: pick your cheapest loss"} · ${combo.text} · lane: ${LANES[selectedLane].name}`;
}
function endGame() {
  const won = s.wardenLife <= 0 || (s.life > 0 && s.wins >= s.losses);
  const lines = ledgerLines(s).map(([a, b, v]) =>
    `<tr><td>${a}</td><td>${b}</td><td class="n">${v >= 0 ? "+" : ""}${v}</td></tr>`).join("");
  $("overlay").className = "show";
  $("overlay").innerHTML = `<div class="panel">
    <h1>${won ? "☀ DAWN BREAKS — YOU WIN" : "🌑 TOTAL ECLIPSE — YOU LOSE"}</h1>
    <h2>DUEL LEDGER · EVERY POINT SHOWN</h2>
    <table class="ledger">${lines}
      <tr class="total"><td>FINAL SCORE</td><td></td><td class="n">${ledgerTotal(s)}</td></tr></table>
    <div class="winloss"><div class="w">WIN ${s.wins} DUELS</div><div class="l">LOSS ${s.losses} DUELS</div></div>
    <p style="margin-top:12px">Next run: counter the telegraph every round, or bank starlight early?</p>
    <button onclick="location.reload()">DUEL AGAIN</button></div>`;
}

function play(i) {
  if (busy || !myHand[i]) return;
  busy = true;
  const mine = myHand.splice(i, 1)[0];
  const foe = wardenPick(foeHand, mine);
  foeHand.splice(foeHand.indexOf(foe), 1);
  const m = duelMath(mine, foe);
  const won = m.diff > 0; const tied = m.diff === 0; // ties: no eclipse, no starlight, both cards burn
  if (won) { s.wins++; s.wardenLife -= m.diff; s.starlight += m.diff; }
  else if (!tied) { s.losses++; s.life += m.diff; }
  const recipe = won ? previewCombo(lastWins, mine, lastPlayed) : { name: "—", bonus: 0 };
  lastPlayed.push(mine);
  if (won) { lastWins.push(mine); s.starlight += recipe.bonus; if (recipe.bonus) s.combos++; if (recipe.name === 'CONSTELLATION') lastWins = []; if (recipe.name === 'FLUSH') lastPlayed = []; }
  else lastWins = [];
  if (m.reflect) s.wardenLife -= m.reflect;
  if (m.mend) { s.life += m.mend; pendingDraw++; }
  let laneNote = "";
  if (won) {
    if (selectedLane === 0) { s.starlight += 2; laneNote = "INNER ORBIT bonus +2 ✦"; }
    if (selectedLane === 1) { pendingDraw++; laneNote = "MIDDLE ORBIT bonus: draw 1 (6 cards)"; }
    if (selectedLane === 2) { s.life += 2; laneNote = "OUTER ORBIT bonus: heal 2 ♥"; }
  } else if (!tied) {
    const before = lanes[selectedLane].broken;
    lanes[selectedLane] = laneLoss({ ...lanes[selectedLane], name: LANES[selectedLane].name });
    if (s.round > 8) { const other = (selectedLane + 1) % 3; const wasBroken = lanes[other].broken; lanes[other] = laneLoss({ ...lanes[other], name: LANES[other].name }); if (lanes[other].broken && !wasBroken) { s.life -= 6; laneNote += ` + ${LANES[other].name} BREAKS: -6 ♥`; } } // Ring 3: every loss darkens two lanes
    laneNote = lanes[selectedLane].note + laneNote;
    if (lanes[selectedLane].broken && !before) { s.life -= 6; s.rings = lanes.filter((l) => !l.broken).length; }
  }
  // ONE eclipse system only: the lane meters. No global meter, no double cut.
  const ecl = { note: tied ? "tie: both cards burn, no eclipse" : "" };
  s = { ...s, eclipse: lanes[selectedLane].eclipse, rings: lanes.filter((l) => !l.broken).length };
  const counterTxt = m.bonus > 0 ? `counter +3` : m.bonus < 0 ? `countered −3` : `no counter`;
  paint(
    tied ? `✦ TIE ${mine.value} vs ${foe.value} — BOTH CARDS BURN, NO ECLIPSE`
        : won ? `☄ ${mine.value} ${SUITS[mine.suit].name} beats ${foe.value} ${SUITS[foe.suit].name} — YOU WIN THE DUEL`
        : `☾ ${foe.value} ${SUITS[foe.suit].name} beats ${mine.value} ${SUITS[mine.suit].name} — WARDEN TAKES IT`,
    `power ${m.myPower} vs ${m.theirPower} (${counterTxt}) = ${m.diff >= 0 ? "+" : ""}${m.diff}` +
    (recipe.bonus ? ` · ${recipe.name} +${recipe.bonus} ✦` : "") + (laneNote ? ` · ${laneNote}` : "") + (m.pierce ? ` · PIERCE +2` : "") + (m.reflect ? ` · WARD reflect 2` : "") + (m.mend ? ` · MEND heal 1` : "") + (ecl.note ? ` · ${ecl.note}` : ""));
  s.round++;
  draw();
  while (pendingDraw > 0 && deck.length) { myHand.push(deck.pop()); pendingDraw--; } // bonus draw AFTER refill = real 6th card
  setTimeout(() => {
    busy = false;
    if (allBroken(lanes)) { s.life = Math.min(s.life, 0); endGame(); }
    else if (s.round > 12 || s.life <= 0 || s.wardenLife <= 0) endGame();
    else if (s.round === 5 || s.round === 9) boonDraft();
    else paint(`ROUND ${s.round} — RING ${Math.ceil(s.round / 4)}: ${CAMPAIGN[Math.ceil(s.round / 4) - 1].name}`, previewLine());
  }, 1600);
}

function boonDraft() {
  const ring = Math.ceil(s.round / 4);
  s.wardenLife = CAMPAIGN[ring - 1].life;
  $("overlay").className = "show";
  $("overlay").innerHTML = `<div class="panel"><h1>RING ${ring} — BOON DRAFT</h1>
    <h2>${CAMPAIGN[ring - 1].name} · ♥ ${CAMPAIGN[ring - 1].life} · ${CAMPAIGN[ring - 1].rule}</h2>
    <p>Choose one boon for the rest of the run:</p>
    ${BOONS.map((b, i) => `<button data-boon="${i}" style="margin:8px">${b.name}<br><small>${b.text}</small></button>`).join("")}</div>`;
  document.querySelectorAll("[data-boon]").forEach((el) => el.addEventListener("click", () => {
    boon = BOONS[Number(el.dataset.boon)];
    if (boon.name === "COMET TAIL") myHand.forEach((c) => { if (c.suit === "comet") c.value += 2; });
    if (boon.name === "MOON WARD") lanes.forEach((l) => { l.eclipse = Math.max(0, l.eclipse - 1); });
    if (boon.name === "STAR CHART") s.starlight += 5;
    $("overlay").className = ""; $("overlay").innerHTML = "";
    paint(`ROUND ${s.round} — BOON TAKEN: ${boon.name}`, previewLine());
  }));
}
function start(seed = 20261218) {
  s = freshState();
  lanes = LANES.map(() => ({ eclipse: 0, broken: false }));
  deck = buildDeck(seededRng(seed));
  myHand = []; foeHand = [];
  draw();
  paint("ROUND 1 — READ HIS HAND, PICK YOUR COUNTER",
        "Win duels to bank starlight. A lane at eclipse 3/3 breaks for -6 life.");
}

// ---- Staged screenshot states (real renders of this same code) ----
const NAMED = { comet: {5:"Swift",6:"Blaze",7:"Streak",9:"Meteor",10:"Cometfall",12:"First Comet"},
  moon: {4:"Veil",5:"Mirror",6:"Dreamer",7:"Warden",8:"Umbra",9:"Eclipse",10:"Silent",11:"Queen"},
  star: {3:"Chart",4:"Guiding",6:"Bright",8:"North",9:"Morning",10:"Crown",11:"Polaris",12:"First Star"} };
function enrich(hand) { return hand.map((c) => ({ ...c, name: NAMED[c.suit][c.value] ?? "", keyword: KEYWORDS[c.suit] })); }
function stage(n) {
  start();
  if (n === "1") {
    // Peak jeopardy: Round 4, eclipse 2/3, one ring already lost.
    s = { ...s, round: 4, life: 11, wardenLife: 14, eclipse: 2, starlight: 17,
          rings: 3, wins: 2, losses: 1, comboSuit: "comet", comboCount: 2 };
    foeHand = [{suit:"moon",value:11},{suit:"star",value:8},{suit:"moon",value:6},{suit:"comet",value:9},{suit:"star",value:4}]; foeHand = enrich(foeHand);
    myHand = [{suit:"comet",value:10},{suit:"star",value:12},{suit:"moon",value:7},{suit:"comet",value:5},{suit:"star",value:9}]; myHand = enrich(myHand);
    lanes = [{ eclipse: 2, broken: false }, { eclipse: 1, broken: false }, { eclipse: 0, broken: false }];
    lastWins = [{suit:'comet',value:9},{suit:'comet',value:7}]; selectedLane = 0;
    paint("ROUND 4 — INNER ORBIT ECLIPSE 2/3: ONE LOSS BREAKS THE LANE (-6 ♥)",
          "Warden leads ☾ MOON 11 · counter ☄ COMET 10+3+2 PIERCE=15 wins · combo 2/3 COMET: win = CONSTELLATION +7 ✦");
  } else if (n === "2") {
    paint("");
    $("overlay").className = "show";
    $("overlay").innerHTML = `<div class="panel">
      <h1>12 COMETS, 1 ECLIPSE</h1><h2>ORBIT PACT DUEL</h2>
      <p>Twelve rounds. The Eclipse Warden telegraphs his suit every round —
      counter it for <b>+3 power</b>, chain 3 same-suit wins for a
      <b>Constellation +7 ✦</b>, and never let a lane reach eclipse 3/3:
      a broken lane costs <b>6 ♥</b>, all three broken is total eclipse.</p>
      <div class="counts">36 CARDS · 3 SUITS · 12 ROUNDS · 3 ORBIT RINGS · 1 ECLIPSE</div>
      <div class="campaign">${CAMPAIGN.map((c) => `<div><b>RING ${c.ring}: ${c.name}</b>♥ ${c.life} · ${c.rule}</div>`).join("")}</div>
      <p style="font-size:17px;margin-top:10px">Boon draft between rings: ${BOONS.map((b) => `<b>${b.name}</b> (${b.text})`).join(" · ")}</p>
      <p style="font-size:17px">Win: drop the Warden to ♥0, or win more duels than you lose in 12 rounds.
      Ties burn both cards — no eclipse. All 3 lanes broken = total eclipse, you lose.</p>
      <p>☄ COMET &gt; ☾ MOON &gt; ★ STAR &gt; ☄ COMET</p>
      <button onclick="location.search=''">BEGIN THE DUEL</button></div>`;
  } else if (n === "3") {
    s = { ...s, round: 5, life: 11, wardenLife: 10, eclipse: 2, starlight: 30,
          rings: 3, wins: 3, losses: 1, combos: 1 };
    lanes = [{ eclipse: 2, broken: false }, { eclipse: 1, broken: false }, { eclipse: 0, broken: false }]; selectedLane = 0;
    foeHand = [{suit:"star",value:8},{suit:"moon",value:6},{suit:"comet",value:9},{suit:"star",value:4},{suit:"moon",value:5}]; foeHand = enrich(foeHand);
    myHand = [{suit:"star",value:12},{suit:"moon",value:7},{suit:"comet",value:5},{suit:"star",value:9},{suit:"comet",value:6}]; myHand = enrich(myHand);
    paint("CONSTELLATION COMPLETE — THREE COMETS IN A ROW",
          "☄ 10+3+2 PIERCE=15 beat ☾ 11 · duel +4 ✦ · combo bonus below");
    $("overlay").className = "show";
    $("overlay").style.background = "transparent";
    $("overlay").innerHTML = `<div class="panel" style="padding:16px 40px">
      <div class="bigplus">+7 ✦</div>
      <p><b>CONSTELLATION BONUS</b> · starlight 17 + 4 duel + 7 combo + 2 Inner = <b>30 ✦</b> · Warden ♥ 14 − 4 = <b>10</b></p></div>`;
  } else if (n === "4") {
    s = { ...s, round: 12, life: 8, wardenLife: 0, eclipse: 1, starlight: 31,
          rings: 2, wins: 8, losses: 4, combos: 2 };
    foeHand = [{suit:"star",value:3}]; foeHand = enrich(foeHand);
    myHand = [{suit:"comet",value:12},{suit:"moon",value:10}]; myHand = enrich(myHand);
    paint("ROUND 12 — THE LAST COMET FALLS");
    endGame();
  }
}

document.addEventListener("keydown", (e) => {
  const i = Number(e.key) - 1;
  if (i >= 0 && i < 5) play(i);
});

if (shot) stage(shot); else start();
