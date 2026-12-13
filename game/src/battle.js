// The battle engine: turns, energy, block, statuses (Vulnerable, Weak,
// Strength, Rust), telegraphed intents and powers. Pure state in, events
// out — the renderer turns events into floating numbers and shakes.

import { cardView } from './cards.js';
import { rollEncounter, rollIntent, spawnEnemy } from './enemies.js';

export function createBattle(run, rng, nodeType) {
  const enemyIds = rollEncounter(rng, nodeType, run.floor);
  const battle = {
    nodeType,
    enemies: enemyIds.map((id) => spawnEnemy(rng, id)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, turn: 0,
    player: { block: 0, str: 0, vuln: 0, weak: 0, rust: 0 },
    powers: { strPerTurn: 0, blockPerTurn: 0, drawPerTurn: 0, energyPerTurn: 0, thorns: 0, retainBlock: false },
    over: false, won: false,
  };
  if (run.relics.includes('brasslung')) battle.player.block += 6;
  if (run.relics.includes('oilcan')) battle.player.str += 1;
  if (run.relics.includes('mothlantern')) battle.enemies.forEach((e) => { e.weak += 1; });
  battle.enemies.forEach((e) => rollIntent(rng, e));
  return battle;
}

function drawCards(battle, rng, count, events) {
  for (let i = 0; i < count; i++) {
    if (battle.hand.length >= 10) break;
    if (!battle.drawPile.length) {
      if (!battle.discard.length) break;
      battle.drawPile = rng.shuffle(battle.discard);
      battle.discard = [];
      events.push({ type: 'reshuffle' });
    }
    battle.hand.push(battle.drawPile.pop());
    events.push({ type: 'draw' });
  }
}

function attackDamage(base, attacker, defender) {
  let dmg = base + (attacker.str || 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// Deal damage through block. Returns the event to animate.
function dealDamage(battle, run, target, amount, events) {
  if (target === 'hero') {
    const blocked = Math.min(battle.player.block, amount);
    battle.player.block -= blocked;
    const through = amount - blocked;
    run.hp -= through;
    events.push({ type: 'dmg', target, amount: through, blocked });
    if (battle.powers.thorns > 0 && amount > 0) events.push({ type: 'thorns', amount: battle.powers.thorns });
    return through;
  }
  const enemy = battle.enemies[target];
  if (!enemy || enemy.dead) return 0;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const through = amount - blocked;
  enemy.hp -= through;
  run.stats.damageDealt += through;
  events.push({ type: 'dmg', target, amount: through, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    events.push({ type: 'death', target });
  }
  return through;
}

export function startPlayerTurn(battle, run, rng) {
  const events = [];
  battle.turn += 1;
  run.stats.turns += 1;
  if (!battle.powers.retainBlock) battle.player.block = 0;
  if (battle.player.rust > 0) {
    run.hp -= battle.player.rust;
    events.push({ type: 'dmg', target: 'hero', amount: battle.player.rust, blocked: 0, rust: true });
    battle.player.rust = Math.max(0, battle.player.rust - 1);
  }
  battle.energy = battle.maxEnergy + battle.powers.energyPerTurn;
  if (battle.turn === 1 && run.relics.includes('gearheart')) battle.energy += 1;
  battle.player.str += battle.powers.strPerTurn;
  battle.player.block += battle.powers.blockPerTurn;
  let draws = 5 + battle.powers.drawPerTurn;
  if (battle.turn === 1 && run.relics.includes('tidecompass')) draws += 1;
  drawCards(battle, rng, draws, events);
  return events;
}

export function canPlay(battle, handIndex) {
  const card = battle.hand[handIndex];
  if (!card || battle.over) return false;
  return cardView(card.id, card.up).cost <= battle.energy;
}

export function cardNeedsTarget(card) {
  const fx = cardView(card.id, card.up).fx;
  return !fx.aoe && (fx.dmg !== undefined || fx.vuln || fx.weak || fx.rust) && !fx.random;
}

export function playCard(battle, run, rng, handIndex, targetIndex) {
  const events = [];
  const card = battle.hand[handIndex];
  if (!card || !canPlay(battle, handIndex)) return events;
  const view = cardView(card.id, card.up);
  const fx = view.fx;
  battle.energy -= view.cost;
  battle.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  events.push({ type: 'play', card: view });

  const alive = () => battle.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
  const targets = fx.aoe ? alive() : [targetIndex !== undefined && !battle.enemies[targetIndex]?.dead ? targetIndex : alive()[0]];

  if (fx.dmg !== undefined || fx.dmgPerBlock) {
    const base = fx.dmgPerBlock ? battle.player.block * fx.dmgPerBlock : fx.dmg;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const pool = alive();
      if (!pool.length) break;
      const chosen = fx.random ? [rng.pick(pool)] : targets.filter((i) => !battle.enemies[i].dead);
      for (const t of chosen) {
        dealDamage(battle, run, t, attackDamage(base, battle.player, battle.enemies[t]), events);
      }
    }
  }
  for (const t of targets) {
    const enemy = battle.enemies[t];
    if (!enemy || enemy.dead) continue;
    if (fx.vuln) { enemy.vuln += fx.vuln; events.push({ type: 'status', target: t, label: `Vulnerable ${enemy.vuln}` }); }
    if (fx.weak) { enemy.weak += fx.weak; events.push({ type: 'status', target: t, label: `Weak ${enemy.weak}` }); }
    if (fx.rust) { enemy.rust += fx.rust; events.push({ type: 'status', target: t, label: `Rust ${enemy.rust}` }); }
  }
  if (fx.block) { battle.player.block += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.blockPerCard) battle.player.block += fx.blockPerCard * battle.hand.length;
  if (fx.str) { battle.player.str += fx.str; events.push({ type: 'status', target: 'hero', label: `Strength ${battle.player.str}` }); }
  if (fx.energy) battle.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.draw) drawCards(battle, rng, fx.draw, events);
  for (const key of ['strPerTurn', 'blockPerTurn', 'drawPerTurn', 'energyPerTurn', 'thorns']) {
    if (fx[key]) battle.powers[key] += fx[key];
  }
  if (fx.retainBlock) battle.powers.retainBlock = true;

  if (view.type === 'power' || fx.exhaust) battle.exhausted.push(card);
  else battle.discard.push(card);
  checkBattleEnd(battle);
  return events;
}

export function usePotion(battle, run, rng, potion, targetIndex) {
  const events = [{ type: 'potion', potion }];
  const alive = battle.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
  const target = targetIndex !== undefined && !battle.enemies[targetIndex]?.dead ? targetIndex : alive[0];
  if (potion.dmg && target !== undefined) dealDamage(battle, run, target, potion.dmg, events);
  if (potion.rust && target !== undefined) {
    battle.enemies[target].rust += potion.rust;
    events.push({ type: 'status', target, label: `Rust ${battle.enemies[target].rust}` });
  }
  if (potion.block) { battle.player.block += potion.block; events.push({ type: 'block', amount: potion.block }); }
  if (potion.energy) battle.energy += potion.energy;
  if (potion.draw) drawCards(battle, rng, potion.draw, events);
  checkBattleEnd(battle);
  return events;
}

// Enemies act on their telegraphed intents, then roll fresh ones.
export function endTurn(battle, run, rng) {
  const events = [];
  battle.discard.push(...battle.hand);
  battle.hand = [];
  battle.enemies.forEach((enemy, i) => {
    if (enemy.dead || run.hp <= 0) return;
    if (enemy.rust > 0) {
      dealDamage(battle, run, i, enemy.rust, events);
      enemy.rust = Math.max(0, enemy.rust - 1);
      if (enemy.dead) return;
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (!move) return;
    events.push({ type: 'enemyAct', target: i, kind: move.kind });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        const before = events.length;
        dealDamage(battle, run, 'hero', attackDamage(move.dmg, enemy, battle.player), events);
        const thorns = events.slice(before).find((e) => e.type === 'thorns');
        if (thorns) dealDamage(battle, run, i, thorns.amount, events);
        if (enemy.dead || run.hp <= 0) break;
      }
      if (move.rust) battle.player.rust += move.rust;
      if (move.weak) battle.player.weak += move.weak;
    } else if (move.kind === 'defend') {
      enemy.block += move.block || 0;
      if (move.str) enemy.str += move.str;
    } else if (move.kind === 'buff') {
      if (move.str) enemy.str += move.str;
      if (move.block) enemy.block += move.block;
    } else if (move.kind === 'debuff') {
      if (move.weak) battle.player.weak += move.weak;
      if (move.vuln) battle.player.vuln += move.vuln;
      if (move.rust) battle.player.rust += move.rust;
      events.push({ type: 'status', target: 'hero', label: 'Hexed!' });
    }
  });
  for (const enemy of battle.enemies) {
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (!enemy.dead) rollIntent(rng, enemy);
  }
  if (battle.player.vuln > 0) battle.player.vuln -= 1;
  if (battle.player.weak > 0) battle.player.weak -= 1;
  checkBattleEnd(battle);
  if (!battle.over && run.hp > 0) events.push(...startPlayerTurn(battle, run, rng));
  return events;
}

function checkBattleEnd(battle) {
  if (battle.enemies.every((e) => e.dead)) {
    battle.over = true;
    battle.won = true;
  }
}

export function battleRewards(rng, battle, run) {
  const base = battle.nodeType === 'elite' ? rng.int(38, 52) : battle.nodeType === 'boss' ? 0 : rng.int(16, 28);
  return {
    gold: base,
    relic: battle.nodeType === 'elite' || battle.nodeType === 'boss',
    potion: rng.chance(0.38),
    rareBoost: run.relics.includes('stormglass') ? 10 : battle.nodeType === 'elite' ? 6 : 0,
  };
}
