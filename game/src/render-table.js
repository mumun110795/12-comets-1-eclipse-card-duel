// Rendering the duel table: HUD pills, both open hands, banner, footer.
import { SUITS } from "./deck.js";
import { wheelLabel } from "./counter-wheel.js";

export function cardHtml(card, cls = "") {
  const s = SUITS[card.suit];
  return `<div class="card ${cls}" style="color:${card.foe ? s.color : "#33240a"}">
    <div class="val" style="color:${s.color === "#ffd166" ? "#b8860b" : s.color}">${card.value}</div>
    <div class="suit">${s.glyph} ${s.name}</div>
    <div class="glyph" style="color:${s.color}">${s.glyph}</div>
    <div class="cname">${card.name ?? ""}</div><div class="kw">${card.keyword ?? ""}</div><div class="pow">POWER ${card.value}</div></div>`;
}

export function renderHud(el, s) {
  el.innerHTML = `
    <div class="pill"><small>ROUND</small>${s.round} / 12 COMETS</div>
    <div class="pill"><small>YOUR LIFE</small>♥ ${s.life}</div>
    <div class="pill"><small>WARDEN LIFE</small>♥ ${s.wardenLife}</div>
    <div class="pill ${s.eclipse >= 2 ? "danger" : ""}"><small>ECLIPSE METER</small>${"●".repeat(s.eclipse)}${"○".repeat(3 - s.eclipse)} ${s.eclipse}/3</div>
    <div class="pill"><small>STARLIGHT BANK</small>✦ ${s.starlight}</div>
    <div class="pill"><small>ORBIT RINGS</small>${"◎ ".repeat(s.rings).trim()} ${s.rings}/3</div>
    <div class="pill"><small>DUELS W–L</small>${s.wins} – ${s.losses}</div>`;
}

export function renderWarden(el, intentLine) {
  el.innerHTML = `<img src="assets/eclipse-warden.webp" alt="Eclipse Warden">
    <div class="name">ECLIPSE WARDEN</div>
    <div class="intent">${intentLine}</div>`;
}

export function renderHands(tableEl, handEl, s, foeHand, myHand, chosenIdx = -1) {
  tableEl.innerHTML = `<div class="handlabel">WARDEN'S HAND — OPEN, READ HIS SUITS</div>
    <div class="row">${foeHand.map((c) => cardHtml({ ...c, foe: true }, "foe")).join("")}</div>`;
  handEl.innerHTML = `<div class="handlabel">YOUR HAND — CLICK A CARD (KEYS 1–5)</div>
    <div class="row">${myHand.map((c, i) =>
      `<div data-pick="${i}">${cardHtml(c, "pick" + (i === chosenIdx ? " chosen" : ""))}</div>`).join("")}</div>`;
}

export function renderFoot(el, s) {
  el.innerHTML = `<b>${wheelLabel()}</b> · counter <b>+3</b> · PAIR +3 / RUN +5 / FLUSH +5 / CONSTELLATION +7 ✦ · lane loss = <b>ECLIPSE +1</b> (3/3 breaks: <b>−6 ♥</b>)`;
}
