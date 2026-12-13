// The moment-cards of the lantern-keeper. Every card is data: the battle
// engine reads `fx`, the renderer reads name/art/text. `up` is the upgraded
// form a rest site or an event can forge into the card.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// fx keys: dmg, hits, block, draw, energy, str, vuln, weak, rust (damage over
// time), heal, gold, exhaust (card leaves the fight), aoe (hits every enemy),
// blockPerCard, dmgPerBlock, doubleStr, retainBlock (power), strPerTurn,
// blockPerTurn, drawPerTurn, thorns, energyPerTurn.
export const CARDS = {
  strike: {
    name: 'Lantern Jab', type: 'attack', rarity: 'starter', cost: 1, art: 'jab',
    text: 'Deal <b>6</b> damage.', fx: { dmg: 6 },
    up: { text: 'Deal <b>9</b> damage.', fx: { dmg: 9 } },
  },
  guard: {
    name: 'Brass Guard', type: 'skill', rarity: 'starter', cost: 1, art: 'shield',
    text: 'Gain <b>5</b> Block.', fx: { block: 5 },
    up: { text: 'Gain <b>8</b> Block.', fx: { block: 8 } },
  },
  flare: {
    name: 'Oil Flare', type: 'attack', rarity: 'common', cost: 1, art: 'flame',
    text: 'Deal <b>8</b> damage. Apply <b>1</b> Rust.', fx: { dmg: 8, rust: 1 },
    up: { text: 'Deal <b>11</b> damage. Apply <b>2</b> Rust.', fx: { dmg: 11, rust: 2 } },
  },
  cogthrow: {
    name: 'Cog Throw', type: 'attack', rarity: 'common', cost: 0, art: 'cog',
    text: 'Deal <b>4</b> damage. Draw <b>1</b> card.', fx: { dmg: 4, draw: 1 },
    up: { text: 'Deal <b>6</b> damage. Draw <b>1</b> card.', fx: { dmg: 6, draw: 1 } },
  },
  tidewall: {
    name: 'Tide Wall', type: 'skill', rarity: 'common', cost: 1, art: 'wave',
    text: 'Gain <b>7</b> Block.', fx: { block: 7 },
    up: { text: 'Gain <b>10</b> Block.', fx: { block: 10 } },
  },
  windkey: {
    name: 'Wind the Key', type: 'skill', rarity: 'common', cost: 0, art: 'key',
    text: 'Gain <b>1</b> Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    up: { text: 'Gain <b>2</b> Energy. Exhaust.', fx: { energy: 2, exhaust: true } },
  },
  tollbell: {
    name: 'Toll the Bell', type: 'attack', rarity: 'common', cost: 1, art: 'bell',
    text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.', fx: { dmg: 5, aoe: true },
    up: { text: 'Deal <b>8</b> damage to <b>ALL</b> enemies.', fx: { dmg: 8, aoe: true } },
  },
  drownlight: {
    name: 'Drown the Light', type: 'skill', rarity: 'common', cost: 1, art: 'moon',
    text: 'Apply <b>2</b> Weak. Draw <b>1</b> card.', fx: { weak: 2, draw: 1 },
    up: { text: 'Apply <b>3</b> Weak. Draw <b>1</b> card.', fx: { weak: 3, draw: 1 } },
  },
  rustnail: {
    name: 'Rust Nail', type: 'attack', rarity: 'common', cost: 1, art: 'nail',
    text: 'Deal <b>5</b> damage. Apply <b>3</b> Rust.', fx: { dmg: 5, rust: 3 },
    up: { text: 'Deal <b>7</b> damage. Apply <b>4</b> Rust.', fx: { dmg: 7, rust: 4 } },
  },
  secondwind: {
    name: 'Second Wind', type: 'skill', rarity: 'common', cost: 1, art: 'wind',
    text: 'Draw <b>2</b> cards. Gain <b>3</b> Block.', fx: { draw: 2, block: 3 },
    up: { text: 'Draw <b>3</b> cards. Gain <b>3</b> Block.', fx: { draw: 3, block: 3 } },
  },
  pendulum: {
    name: 'Pendulum Arc', type: 'attack', rarity: 'uncommon', cost: 2, art: 'pendulum',
    text: 'Deal <b>14</b> damage.', fx: { dmg: 14 },
    up: { text: 'Deal <b>19</b> damage.', fx: { dmg: 19 } },
  },
  twinbells: {
    name: 'Twin Bells', type: 'attack', rarity: 'uncommon', cost: 1, art: 'bells',
    text: 'Deal <b>4</b> damage <b>twice</b>.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal <b>6</b> damage <b>twice</b>.', fx: { dmg: 6, hits: 2 } },
  },
  clockworkheart: {
    name: 'Clockwork Heart', type: 'power', rarity: 'uncommon', cost: 1, art: 'heart',
    text: 'At the start of your turn, gain <b>1</b> Strength.', fx: { strPerTurn: 1 },
    up: { text: 'Gain <b>1</b> Strength now. Each turn, gain <b>1</b> Strength.', fx: { str: 1, strPerTurn: 1 } },
  },
  shatterglass: {
    name: 'Shatterglass', type: 'attack', rarity: 'uncommon', cost: 1, art: 'shard',
    text: 'Deal <b>7</b> damage. Apply <b>2</b> Vulnerable.', fx: { dmg: 7, vuln: 2 },
    up: { text: 'Deal <b>10</b> damage. Apply <b>2</b> Vulnerable.', fx: { dmg: 10, vuln: 2 } },
  },
  deepbreath: {
    name: 'Deep Breath', type: 'skill', rarity: 'uncommon', cost: 1, art: 'breath',
    text: 'Heal <b>6</b> HP. Exhaust.', fx: { heal: 6, exhaust: true },
    up: { text: 'Heal <b>10</b> HP. Exhaust.', fx: { heal: 10, exhaust: true } },
  },
  ironhour: {
    name: 'The Iron Hour', type: 'skill', rarity: 'uncommon', cost: 2, art: 'hourglass',
    text: 'Gain <b>13</b> Block. Draw <b>1</b> card.', fx: { block: 13, draw: 1 },
    up: { text: 'Gain <b>17</b> Block. Draw <b>1</b> card.', fx: { block: 17, draw: 1 } },
  },
  mainspring: {
    name: 'Mainspring', type: 'power', rarity: 'uncommon', cost: 2, art: 'spring',
    text: 'At the start of your turn, gain <b>4</b> Block.', fx: { blockPerTurn: 4 },
    up: { cost: 1, text: 'At the start of your turn, gain <b>4</b> Block.', fx: { blockPerTurn: 4 } },
  },
  floodgate: {
    name: 'Floodgate', type: 'attack', rarity: 'uncommon', cost: 2, art: 'gate',
    text: 'Deal <b>9</b> damage to <b>ALL</b> enemies. Apply <b>1</b> Weak to all.', fx: { dmg: 9, aoe: true, weak: 1 },
    up: { text: 'Deal <b>12</b> damage to <b>ALL</b> enemies. Apply <b>1</b> Weak to all.', fx: { dmg: 12, aoe: true, weak: 1 } },
  },
  pocketwatch: {
    name: 'Pocket Watch', type: 'skill', rarity: 'uncommon', cost: 1, art: 'watch',
    text: 'Gain <b>2</b> Energy. Draw <b>1</b> card. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true },
    up: { cost: 0, text: 'Gain <b>2</b> Energy. Draw <b>1</b> card. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true } },
  },
  barnaclearmor: {
    name: 'Barnacle Armor', type: 'power', rarity: 'uncommon', cost: 1, art: 'barnacle',
    text: 'Whenever you are attacked, deal <b>3</b> damage back.', fx: { thorns: 3 },
    up: { text: 'Whenever you are attacked, deal <b>5</b> damage back.', fx: { thorns: 5 } },
  },
  midnightstrike: {
    name: 'Midnight Strike', type: 'attack', rarity: 'rare', cost: 3, art: 'midnight',
    text: 'Deal <b>26</b> damage.', fx: { dmg: 26 },
    up: { text: 'Deal <b>34</b> damage.', fx: { dmg: 34 } },
  },
  stopclock: {
    name: 'Stop the Clock', type: 'skill', rarity: 'rare', cost: 2, art: 'stopclock',
    text: 'Gain <b>3</b> Energy. Draw <b>3</b> cards. Exhaust.', fx: { energy: 3, draw: 3, exhaust: true },
    up: { cost: 1, text: 'Gain <b>3</b> Energy. Draw <b>3</b> cards. Exhaust.', fx: { energy: 3, draw: 3, exhaust: true } },
  },
  eternalflame: {
    name: 'Eternal Flame', type: 'power', rarity: 'rare', cost: 2, art: 'eternal',
    text: 'At the start of your turn, draw <b>1</b> extra card and gain <b>1</b> Energy.', fx: { drawPerTurn: 1, energyPerTurn: 1 },
    up: { cost: 1, text: 'At the start of your turn, draw <b>1</b> extra card and gain <b>1</b> Energy.', fx: { drawPerTurn: 1, energyPerTurn: 1 } },
  },
  judgmentbell: {
    name: 'Judgment Bell', type: 'attack', rarity: 'rare', cost: 2, art: 'judgment',
    text: 'Deal damage equal to <b>twice</b> your Block.', fx: { dmgPerBlock: 2 },
    up: { text: 'Deal damage equal to <b>3×</b> your Block.', fx: { dmgPerBlock: 3 } },
  },
  keepersoath: {
    name: "Keeper's Oath", type: 'power', rarity: 'rare', cost: 1, art: 'oath',
    text: 'Your Block is <b>not</b> removed at the start of your turn.', fx: { retainBlock: true },
    up: { cost: 0, text: 'Your Block is <b>not</b> removed at the start of your turn.', fx: { retainBlock: true } },
  },
  gearstorm: {
    name: 'Gear Storm', type: 'attack', rarity: 'rare', cost: 2, art: 'storm',
    text: 'Deal <b>5</b> damage <b>3 times</b> to random enemies.', fx: { dmg: 5, hits: 3, random: true },
    up: { text: 'Deal <b>6</b> damage <b>4 times</b> to random enemies.', fx: { dmg: 6, hits: 4, random: true } },
  },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'flare', 'tidewall',
];

const RARITY_WEIGHTS = [['common', 62], ['uncommon', 30], ['rare', 8]];

export function rollRewardCards(rng, count = 3, rareBoost = 0) {
  const pool = Object.entries(CARDS).filter(([, c]) => c.rarity !== 'starter');
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const weights = RARITY_WEIGHTS.map(([r, w]) => [r, r === 'rare' ? w + rareBoost : w]);
    const rarity = rng.weighted(weights);
    const options = pool.filter(([id, c]) => c.rarity === rarity && !chosen.includes(id));
    if (!options.length) continue;
    chosen.push(rng.pick(options)[0]);
  }
  return chosen;
}

export function cardView(id, upgraded) {
  const base = CARDS[id];
  if (!upgraded) return { id, ...base, upgraded: false };
  const up = base.up || {};
  return {
    id, ...base, upgraded: true,
    cost: up.cost !== undefined ? up.cost : base.cost,
    text: up.text || base.text,
    fx: up.fx || base.fx,
  };
}
