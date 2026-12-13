// Screen rendering: title, the branching tower map, battle with its fanned
// hand and telegraphed intents, rewards, rest, shop, events and endings.
// Builders return HTML; main.js wires clicks through data-act attributes.

import { cardArt, enemyArt, heroArt, towerScene } from './art.js';
import { CARD_TYPES, cardView } from './cards.js';
import { intentBadge } from './enemies.js';
import { POTIONS, RELICS } from './relics.js';
import { NODE_META, reachableNodes } from './state.js';

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function topBarHtml(run) {
  const pct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  const potions = run.potions.map((id, i) =>
    `<div class="potion" data-act="potion" data-i="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</div>`).join('');
  return `<div id="topbar">
    <div class="who">🪔 <span>The Lantern-Keeper</span></div>
    <div class="hpwrap"><div class="hpbar"><i style="transform:scaleX(${pct / 100})"></i><b>❤️ ${Math.max(0, run.hp)} / ${run.maxHp}</b></div></div>
    <div id="relics">${relics}</div>
    <div id="potions">${potions}</div>
    <div class="spacer"></div>
    <div class="stat"><span class="ic">🪙</span>${run.gold}</div>
    <div class="stat"><span class="ic">🗼</span>Floor ${run.floor + 1}</div>
    <div class="stat" data-act="deck" style="cursor:pointer" title="View your deck"><span class="ic">🂠</span>${run.deck.length} cards</div>
  </div>`;
}

export function cardHtml(card, { big = false, index = -1, playable = true, selected = false, act = 'card', extra = '' } = {}) {
  const view = cardView(card.id, card.up);
  const fan = index >= 0 ? `data-i="${index}"` : '';
  return `<div class="card ${view.rarity === 'starter' ? 'common' : view.rarity} ${big ? 'big' : ''} ${playable ? 'playable' : 'unplayable'} ${selected ? 'selected' : ''}"
      data-act="${act}" ${fan} ${extra} title="${esc(view.name)}">
    <div class="cost ${view.cost === 0 ? 'free' : ''}">${view.cost}</div>
    ${index >= 0 && index < 9 ? `<div class="keyhint">${index + 1}</div>` : ''}
    <div class="cname">${esc(view.name)}${view.upgraded ? ' <span class="up">+</span>' : ''}</div>
    <div class="cart">${cardArt(view.art)}</div>
    <div class="ctype">${CARD_TYPES[view.type]}</div>
    <div class="ctext">${view.text}</div>
  </div>`;
}

export function titleHtml() {
  return `<div class="scene">${towerScene()}</div>
  <div id="title">
    <div class="logo">
      <div class="over">THE TOWER IS FLOODING</div>
      <h1>THE DROWNED<br>HOUR</h1>
      <div class="tag">Climb the clock tower. Keep the lantern lit. Reach the Hour King before the water does.</div>
    </div>
    <div class="menu">
      <button class="btn bigbtn" data-act="start">🪔 &nbsp;Begin the Climb</button>
    </div>
    <div class="howto">
      A roguelike deckbuilder: pick a path up <b>8 floors</b> of branching rooms, fight rusted automatons
      whose <b>intents</b> are shown before they strike, and grow your deck of moment-cards.
      You have <b>3 Energy</b> a turn — click a card (or press <b>1–9</b>), click an enemy to aim,
      <b>E</b> ends your turn. Rest, trade, gamble on strange rooms, and slay <b>THE HOUR KING</b> at the top.
    </div>
  </div>`;
}

const MAP_W = 880;
const MAP_H = 668;

export function mapHtml(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const pos = (node) => ({
    x: 60 + node.x * (MAP_W - 120),
    y: MAP_H - 52 - node.floor * ((MAP_H - 118) / 8),
  });
  let paths = '';
  let nodes = '';
  for (const floor of run.map.floors) {
    for (const node of floor) {
      const a = pos(node);
      for (const edgeId of node.edges) {
        const b = pos(run.map.byId[edgeId]);
        const live = reachable.has(edgeId) && (run.nodeId === node.id || (!run.nodeId && node.floor === 0));
        paths += `<path d="M${a.x},${a.y} Q${(a.x + b.x) / 2},${(a.y + b.y) / 2 - 14} ${b.x},${b.y}"
          fill="none" stroke="${live ? '#ffd873' : '#7a94a2'}" stroke-width="${live ? 5 : 3.5}"
          stroke-dasharray="9 8" opacity="${live ? 0.95 : 0.5}"/>`;
      }
    }
  }
  for (const floor of run.map.floors) {
    for (const node of floor) {
      const p = pos(node);
      const meta = NODE_META[node.type];
      const isHere = run.nodeId === node.id;
      const canGo = reachable.has(node.id);
      const r = node.type === 'boss' ? 40 : node.type === 'elite' ? 31 : 27;
      nodes += `<g class="mapnode ${canGo ? 'reachable' : ''}" data-act="${canGo ? 'node' : ''}" data-id="${node.id}">
        ${canGo ? `<circle class="halo" cx="${p.x}" cy="${p.y}" r="${r + 13}" fill="#ffd873"/>` : ''}
        <circle cx="${p.x}" cy="${p.y}" r="${r}"
          fill="${node.visited ? '#3d4c5e' : isHere ? '#ffd873' : 'url(#nodegrad)'}"
          stroke="${isHere ? '#fff3c4' : '#2c1c0c'}" stroke-width="${isHere ? 5 : 3.5}"/>
        <text x="${p.x}" y="${p.y + (node.type === 'boss' ? 15 : 11)}" font-size="${node.type === 'boss' ? 40 : 29}" text-anchor="middle">${meta.icon}</text>
        ${node.type === 'boss' ? `<text x="${p.x + 56}" y="${p.y + 8}" font-size="23" font-weight="bold" fill="#8a5f27">THE HOUR KING</text>` : ''}
        ${isHere ? `<text x="${p.x}" y="${p.y - r - 12}" font-size="24" text-anchor="middle">🪔</text>` : ''}
      </g>`;
    }
  }
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<div><span class="dot">${m.icon}</span>${m.label}</div>`).join('');
  return `<div class="scene">${towerScene()}</div>
  ${topBarHtml(run)}
  <div id="mapwrap">
    <div id="mapside" class="wood">
      <h2>The Flooded<br>Clock Tower</h2>
      <div class="sub">The water rises behind you. Choose the next room — every path ends at the Hour King, but no two climbs are the same.</div>
      <div class="legend">${legend}</div>
    </div>
    <div id="mapboard" class="parchment">
      <svg viewBox="0 0 ${MAP_W} ${MAP_H}">
        <defs><radialGradient id="nodegrad" cx=".38" cy=".3" r=".9">
          <stop offset="0" stop-color="#ffe9b8"/><stop offset=".6" stop-color="#c9973f"/><stop offset="1" stop-color="#7a5416"/>
        </radialGradient></defs>
        ${paths}${nodes}
      </svg>
    </div>
  </div>`;
}

function chipsHtml(fighter) {
  const chips = [];
  if (fighter.str) chips.push(`<span class="chip str">💪 ${fighter.str}</span>`);
  if (fighter.vuln) chips.push(`<span class="chip vuln">🎯 Vuln ${fighter.vuln}</span>`);
  if (fighter.weak) chips.push(`<span class="chip weak">🌫️ Weak ${fighter.weak}</span>`);
  if (fighter.rust) chips.push(`<span class="chip rust">🦠 Rust ${fighter.rust}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function fighterHtml({ x, top, art, name, hp, maxHp, block, chips, intent, targetable, index, artH }) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="fighter ${targetable ? 'targetable' : ''}" id="fighter-${index}"
      style="left:${x}px;top:${top}px;transform:translateX(-50%)" ${index >= 0 ? `data-act="enemy" data-i="${index}"` : ''}>
    ${intent ? `<div class="intent ${intent.cls}" style="top:-64px"><span class="ic">${intent.icon}</span>${intent.label}</div>` : ''}
    <div class="art">${art}</div>
    <div class="shadow"></div>
    <div class="name">${esc(name)}</div>
    <div class="plate">
      <div class="blockshield ${block > 0 ? '' : 'off'}">🛡️${block}</div>
      <div class="hpbar"><i style="transform:scaleX(${pct / 100})"></i><b>${Math.max(0, hp)} / ${maxHp}</b></div>
    </div>
    ${chips}
  </div>`;
}

export function battleHtml(run, battle, selected) {
  const boss = battle.enemies.some((e) => e.boss);
  const alive = battle.enemies.filter((e) => !e.dead);
  const xs = battle.enemies.length === 1 ? [848] : battle.enemies.length === 2 ? [712, 1008] : [600, 848, 1096];
  const enemies = battle.enemies.map((enemy, i) => {
    if (enemy.dead) return '';
    const artH = Math.round(238 * enemy.scale);
    return fighterHtml({
      x: xs[i], top: Math.max(134, 428 - artH), art: enemyArt(enemy.art, artH), name: enemy.name,
      hp: enemy.hp, maxHp: enemy.maxHp, block: enemy.block, chips: chipsHtml(enemy),
      intent: intentBadge(enemy), targetable: selected >= 0, index: i, artH,
    });
  }).join('');
  const hero = fighterHtml({
    x: 238, top: 428 - 292, art: heroArt(292), name: 'The Lantern-Keeper',
    hp: run.hp, maxHp: run.maxHp, block: battle.player.block, chips: chipsHtml(battle.player),
    intent: null, targetable: false, index: -1, artH: 292,
  });
  const n = battle.hand.length;
  const hand = battle.hand.map((card, i) => {
    const view = cardView(card.id, card.up);
    const rot = (i - (n - 1) / 2) * 4;
    const lift = Math.abs(i - (n - 1) / 2) * 6;
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">${
      cardHtml(card, { index: i, playable: view.cost <= battle.energy && !battle.over, selected: selected === i })
    }</div>`;
  }).join('');
  const orbs = Array.from({ length: Math.max(battle.maxEnergy, battle.energy) }, (_, i) =>
    `<div class="orb ${i < battle.energy ? '' : 'spent'}"></div>`).join('');
  const hint = battle.over
    ? (battle.won ? 'Victory!' : '')
    : selected >= 0
      ? `Choose a target for ${esc(cardView(battle.hand[selected].id, battle.hand[selected].up).name)}`
      : `Turn ${battle.turn} — play cards, then end your turn`;
  return `<div class="scene">${towerScene(boss ? 'boss' : 'battle')}</div>
  ${topBarHtml(run)}
  ${hero}${enemies}
  <div id="banner"></div>
  <div id="turnhint">${hint}</div>
  <div id="energy"><div class="orbs">${orbs}</div><div class="elabel">⚡ ${battle.energy} / ${battle.maxEnergy} Energy</div></div>
  <div class="pile" id="drawpile" data-act="pile" data-pile="draw">
    <div class="stack">🂠</div><div class="pcount">${battle.drawPile.length}</div><div class="plabel">Draw</div>
  </div>
  <div class="pile" id="discardpile" data-act="pile" data-pile="discard">
    <div class="stack">🗑️</div><div class="pcount">${battle.discard.length}</div><div class="plabel">Discard</div>
  </div>
  <div id="hand">${hand}</div>
  <button class="btn" id="endturn" data-act="endturn" ${battle.over ? 'disabled' : ''}>End Turn ⏭️</button>`;
}

export function rewardHtml(run, reward, cardChoices) {
  const loot = [];
  if (reward.gold) loot.push(`<div class="loot">🪙 +${reward.gold} gold</div>`);
  if (reward.relicId) loot.push(`<div class="loot">${RELICS[reward.relicId].icon} ${esc(RELICS[reward.relicId].name)}</div>`);
  if (reward.potionId) loot.push(`<div class="loot">${POTIONS[reward.potionId].icon} ${esc(POTIONS[reward.potionId].name)}</div>`);
  if (reward.healed) loot.push(`<div class="loot">❤️ +${reward.healed} HP</div>`);
  const cards = cardChoices.map((id, i) =>
    cardHtml({ id, up: false }, { big: true, act: 'reward-card', extra: `data-i="${i}"` })).join('');
  return `<div class="overlay"><div class="panel">
    <h1>⚔️ Victory!</h1>
    <div class="sub">The automatons sink beneath the flood. Choose a card for your deck:</div>
    <div class="choices">${cards}</div>
    <div class="lootrow">${loot.join('')}</div>
    <button class="btn skipbtn" data-act="skip-reward">Skip the card</button>
  </div></div>`;
}

export function restHtml(run) {
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="scene">${towerScene()}</div>${topBarHtml(run)}
  <div class="overlay"><div class="panel wood" style="padding:38px 54px">
    <h2>🔥 A Dry Landing</h2>
    <div class="sub">A brazier still burns above the waterline. Rest, or tend your lantern and forge a card stronger.</div>
    <div class="choices">
      <button class="btn bigbtn" data-act="rest-heal">❤️ Rest<br><span style="font-size:21px">Heal ${healAmt} HP</span></button>
      <button class="btn bigbtn" data-act="rest-upgrade">🔨 Forge<br><span style="font-size:21px">Upgrade a card</span></button>
    </div>
  </div></div>`;
}

export function shopHtml(run, shop) {
  const items = shop.cards.map((item, i) => `
    <div class="shopitem">
      ${cardHtml({ id: item.id, up: false }, { act: 'buy-card', extra: `data-i="${i}"`, playable: !item.sold && run.gold >= item.price })}
      <div class="price ${run.gold >= item.price && !item.sold ? '' : 'cant'}">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div>
    </div>`).join('');
  const relicItem = shop.relicId ? `
    <div class="shopitem">
      <div class="parchment" style="width:176px;height:248px;padding:20px 14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
        <div style="font-size:64px">${RELICS[shop.relicId].icon}</div>
        <div style="font-size:21px;font-weight:bold">${esc(RELICS[shop.relicId].name)}</div>
        <div style="font-size:16.5px;line-height:1.3">${esc(RELICS[shop.relicId].text)}</div>
      </div>
      <div class="price ${run.gold >= shop.relicPrice && !shop.relicSold ? '' : 'cant'}">${shop.relicSold ? 'SOLD' : `🪙 ${shop.relicPrice}`}</div>
    </div>` : '';
  return `<div class="scene">${towerScene()}</div>${topBarHtml(run)}
  <div class="overlay"><div class="panel">
    <h2>🛒 The Drowned Merchant</h2>
    <div class="sub">"Everything must go — the water insists." &nbsp;🪙 ${run.gold} gold</div>
    <div class="shopgrid">${items}${relicItem}</div>
    <div class="lootrow">
      <button class="btn skipbtn" data-act="buy-remove" ${run.gold < shop.removePrice || shop.removed ? 'disabled' : ''}>
        ✂️ Remove a card — 🪙 ${shop.removePrice}</button>
      <button class="btn skipbtn" data-act="leave">Leave the shop</button>
    </div>
  </div></div>`;
}

export function eventHtml(run, event) {
  const choices = event.choices.map((choice, i) =>
    `<button class="btn" data-act="event-choice" data-i="${i}" style="font-size:23px;font-weight:bold;padding:15px 30px;max-width:430px">${choice.label}</button>`).join('');
  return `<div class="scene">${towerScene()}</div>${topBarHtml(run)}
  <div class="overlay"><div class="panel wood" style="padding:34px 54px;max-width:920px">
    <div style="font-size:74px">${event.icon}</div>
    <h2>${esc(event.title)}</h2>
    <div class="sub" style="font-size:22px;line-height:1.45;margin-top:14px">${event.text}</div>
    <div class="choices" style="flex-direction:column;align-items:center;gap:15px">${choices}</div>
  </div></div>`;
}

export function treasureHtml(run, loot) {
  const rows = [];
  if (loot.gold) rows.push(`<div class="loot">🪙 +${loot.gold} gold</div>`);
  if (loot.relicId) rows.push(`<div class="loot">${RELICS[loot.relicId].icon} ${esc(RELICS[loot.relicId].name)} — ${esc(RELICS[loot.relicId].text)}</div>`);
  if (loot.potionId) rows.push(`<div class="loot">${POTIONS[loot.potionId].icon} ${esc(POTIONS[loot.potionId].name)}</div>`);
  return `<div class="scene">${towerScene()}</div>${topBarHtml(run)}
  <div class="overlay"><div class="panel">
    <div style="font-size:96px">💎</div>
    <h1>Sunken Treasure!</h1>
    <div class="sub">A brass chest, wedged in the gears since the first flood.</div>
    <div class="lootrow" style="flex-direction:column;align-items:center">${rows.join('')}</div>
    <button class="btn bigbtn" data-act="leave" style="margin-top:30px">Take it and climb</button>
  </div></div>`;
}

export function deckHtml(run, title, act) {
  const cards = run.deck.map((card, i) =>
    cardHtml(card, { act, extra: `data-i="${i}"`, playable: act !== 'noop' })).join('');
  return `<div class="overlay"><div class="panel">
    <h2>${esc(title)} <span style="font-size:24px">(${run.deck.length} cards)</span></h2>
    <div class="deckgrid" style="margin-top:20px">${cards}</div>
    <button class="btn skipbtn" data-act="close-deck">Back</button>
  </div></div>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  return `<div class="scene">${towerScene(won ? 'battle' : 'boss')}</div>
  <div class="overlay"><div class="panel">
    <div style="font-size:88px">${won ? '🪔' : '🌊'}</div>
    <h1>${won ? 'THE HOUR IS KEPT' : 'THE WATER WINS'}</h1>
    <div class="sub" style="font-size:23px;max-width:760px;margin-left:auto;margin-right:auto;line-height:1.45">
      ${won
        ? 'The Hour King stops. Above the flood, the great clock strikes once more — and somewhere below, a lantern still burns.'
        : 'The lantern gutters and goes out. The tower keeps its hour, and waits for the next keeper.'}
    </div>
    <div class="stats">
      <div class="statbox"><div class="v">${run.floor + 1}</div><div class="k">Floors climbed</div></div>
      <div class="statbox"><div class="v">${s.battles}</div><div class="k">Battles won</div></div>
      <div class="statbox"><div class="v">${s.cardsPlayed}</div><div class="k">Cards played</div></div>
      <div class="statbox"><div class="v">${run.deck.length}</div><div class="k">Deck size</div></div>
      <div class="statbox"><div class="v">${run.relics.length}</div><div class="k">Relics</div></div>
      <div class="statbox"><div class="v">${run.gold}</div><div class="k">Gold</div></div>
    </div>
    <button class="btn bigbtn" data-act="restart" style="margin-top:34px">🪔 Climb Again</button>
  </div></div>`;
}
