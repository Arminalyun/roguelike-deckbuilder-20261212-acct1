// The rusted automatons of the flooded tower. Each enemy is a small intent
// machine: a weighted move list the battle engine telegraphs one turn ahead,
// so every hit can be planned around.

export const ENEMIES = {
  tickmite: {
    name: 'Tick Mite', hp: [24, 30], art: 'mite', scale: 0.82,
    moves: [
      { kind: 'attack', dmg: 6, weight: 3 },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2 },
      { kind: 'debuff', weak: 1, weight: 1 },
    ],
  },
  drownedvalet: {
    name: 'Drowned Valet', hp: [34, 42], art: 'valet', scale: 1,
    moves: [
      { kind: 'attack', dmg: 9, weight: 3 },
      { kind: 'defend', block: 8, weight: 2 },
      { kind: 'attack', dmg: 7, rust: 1, weight: 2 },
    ],
  },
  bellringer: {
    name: 'Bell-Ringer Husk', hp: [40, 48], art: 'ringer', scale: 1.04,
    moves: [
      { kind: 'attack', dmg: 11, weight: 3 },
      { kind: 'buff', str: 2, weight: 2 },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2 },
    ],
  },
  sluicehound: {
    name: 'Sluice Hound', hp: [30, 38], art: 'hound', scale: 0.94,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, weight: 3 },
      { kind: 'attack', dmg: 12, weight: 2 },
      { kind: 'debuff', vuln: 1, weight: 1 },
    ],
  },
  lanternwraith: {
    name: 'Lantern Wraith', hp: [36, 44], art: 'wraith', scale: 1,
    moves: [
      { kind: 'attack', dmg: 8, weak: 1, weight: 3 },
      { kind: 'debuff', rust: 2, weight: 2 },
      { kind: 'attack', dmg: 13, weight: 2 },
    ],
  },
  gearwidow: {
    name: 'Gear Widow', hp: [46, 56], art: 'widow', scale: 1.06,
    moves: [
      { kind: 'attack', dmg: 10, rust: 2, weight: 3 },
      { kind: 'defend', block: 12, weight: 2 },
      { kind: 'attack', dmg: 7, hits: 2, weight: 2 },
    ],
  },
  // Elites: bigger, meaner, guarding relics.
  cisternknight: {
    name: 'Cistern Knight', hp: [78, 88], art: 'knight', scale: 1.22, elite: true,
    moves: [
      { kind: 'attack', dmg: 15, weight: 3 },
      { kind: 'defend', block: 16, str: 1, weight: 2 },
      { kind: 'attack', dmg: 8, hits: 3, weight: 2 },
    ],
  },
  choirengine: {
    name: 'The Choir Engine', hp: [70, 80], art: 'choir', scale: 1.18, elite: true,
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, weight: 3 },
      { kind: 'buff', str: 3, weight: 2 },
      { kind: 'debuff', weak: 2, vuln: 1, weight: 2 },
    ],
  },
  // The boss at the top of the tower.
  hourking: {
    name: 'THE HOUR KING', hp: [168, 168], art: 'hourking', scale: 1.32, boss: true,
    moves: [
      { kind: 'attack', dmg: 16, weight: 3 },
      { kind: 'attack', dmg: 9, hits: 2, rust: 1, weight: 2 },
      { kind: 'buff', str: 2, block: 14, weight: 2 },
      { kind: 'debuff', weak: 2, weight: 1 },
    ],
  },
};

const NORMAL_POOL = ['tickmite', 'drownedvalet', 'bellringer', 'sluicehound', 'lanternwraith', 'gearwidow'];
const ELITE_POOL = ['cisternknight', 'choirengine'];

// Pick an encounter for a map node. Early floors are gentle; deeper floors
// pair automatons up and let the widows out.
export function rollEncounter(rng, nodeType, floor) {
  if (nodeType === 'boss') return ['hourking'];
  if (nodeType === 'elite') return [rng.pick(ELITE_POOL)];
  if (floor <= 1) return [rng.pick(['tickmite', 'drownedvalet', 'sluicehound'])];
  if (floor <= 3) return rng.chance(0.55) ? [rng.pick(NORMAL_POOL)] : [rng.pick(NORMAL_POOL), 'tickmite'];
  const pair = rng.shuffle(NORMAL_POOL).slice(0, 2);
  return rng.chance(0.75) ? pair : [rng.pick(['gearwidow', 'bellringer', 'lanternwraith'])];
}

export function spawnEnemy(rng, id) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, rust: 0,
    intent: null, lastMove: -1, dead: false,
  };
}

// Choose next intent, avoiding the same move three turns running.
export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let idx = 0;
  for (let tries = 0; tries < 8; tries++) {
    const picked = rng.weighted(moves.map((m, i) => [i, m.weight]));
    idx = picked;
    if (idx !== enemy.lastMove || moves.length === 1) break;
  }
  enemy.lastMove = idx;
  enemy.intent = { ...moves[idx] };
  return enemy.intent;
}

// What the intent badge shows: icon + the number that matters.
export function intentBadge(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '❔', label: '', cls: '' };
  if (m.kind === 'attack') {
    const per = Math.max(0, Math.floor((m.dmg + enemy.str) * (enemy.weak > 0 ? 0.75 : 1)));
    const hits = m.hits || 1;
    return { icon: '⚔️', label: hits > 1 ? `${per}×${hits}` : `${per}`, cls: 'atk' };
  }
  if (m.kind === 'defend') return { icon: '🛡️', label: `${m.block}`, cls: '' };
  if (m.kind === 'buff') return { icon: '⬆️', label: m.str ? `+${m.str} STR` : 'BUFF', cls: 'buff' };
  return { icon: '🌀', label: 'HEX', cls: 'debuff' };
}
