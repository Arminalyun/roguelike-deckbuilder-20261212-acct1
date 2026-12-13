// Run state and the tower map: eight branching floors of rooms climbing
// to the Hour King. A run is one keeper, one deck, one bag of relics.

import { STARTER_DECK } from './cards.js';

export const NODE_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '👹', label: 'Elite — relic' },
  rest: { icon: '🔥', label: 'Rest site' },
  shop: { icon: '🛒', label: 'Merchant' },
  event: { icon: '❓', label: 'Strange room' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👑', label: 'THE HOUR KING' },
};

export const MAP_FLOORS = 8; // regular floors, then the boss floor

function rollNodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === MAP_FLOORS - 1) return rng.weighted([['rest', 3], ['elite', 2], ['battle', 2]]);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['elite', 12],
    ['rest', 11], ['shop', 8], ['treasure', 7],
  ]);
}

// Build the branching map. Nodes carry x (0..1 across the board) and edges
// to the floor above; every node is reachable from the floor below.
export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < MAP_FLOORS; f++) {
    const count = f === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `f${f}n${i}`, floor: f, type: rollNodeType(rng, f),
        x: count === 1 ? 0.5 : 0.14 + (i / (count - 1)) * 0.72 + rng.next() * 0.05 - 0.025,
        edges: [], visited: false,
      });
    }
    floors.push(row);
  }
  // Guarantee the run offers its full menu somewhere up the tower.
  const ensure = (type, lo, hi) => {
    const flat = floors.slice(lo, hi + 1).flat();
    if (flat.some((n) => n.type === type)) return;
    const candidates = flat.filter((n) => n.type === 'battle');
    if (candidates.length) rng.pick(candidates).type = type;
  };
  ensure('elite', 2, 6);
  ensure('rest', 3, 7);
  ensure('shop', 2, 6);
  ensure('treasure', 1, 6);
  ensure('event', 1, 6);

  const boss = { id: 'boss', floor: MAP_FLOORS, type: 'boss', x: 0.5, edges: [], visited: false };
  const all = [...floors, [boss]];
  for (let f = 0; f < all.length - 1; f++) {
    const row = all[f];
    const above = all[f + 1];
    for (const node of row) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    // No orphan rooms: anything above with no way in gets linked from below.
    for (const target of above) {
      if (!row.some((n) => n.edges.includes(target.id))) {
        const nearest = row.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { floors: all, byId: Object.fromEntries(all.flat().map((n) => [n.id, n])) };
}

export function newRun(rng) {
  return {
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['tidephial'],
    map: generateMap(rng),
    nodeId: null, floor: 0,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
  };
}

export function reachableNodes(run) {
  if (!run.nodeId) return run.map.floors[0];
  const current = run.map.byId[run.nodeId];
  return current.edges.map((id) => run.map.byId[id]);
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount) {
  const bonus = run.relics.includes('drownedcoin') ? Math.floor(amount * 1.4) : amount;
  run.gold += bonus;
  run.stats.goldEarned += bonus;
  return bonus;
}
