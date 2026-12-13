// Relics the keeper pries out of the tower's machinery, and the bottled
// hours (potions) sold by the drowned merchant. Effects hook into the run
// and battle engines by name.

export const RELICS = {
  brasslung: {
    name: 'Brass Lung', icon: '💨',
    text: 'At the start of each battle, gain 6 Block.',
  },
  tidecompass: {
    name: 'Tide Compass', icon: '🧭',
    text: 'Draw 1 extra card on the first turn of each battle.',
  },
  oilcan: {
    name: 'Everfull Oilcan', icon: '🪔',
    text: 'Your lantern burns brighter: +1 Strength in every battle.',
  },
  widowkey: {
    name: "Widow's Key", icon: '🗝️',
    text: 'Gain 25 gold whenever you defeat an elite.',
  },
  saltcrown: {
    name: 'Salt Crown', icon: '👑',
    text: 'Heal 8 HP after every battle.',
  },
  gearheart: {
    name: 'Gear Heart', icon: '⚙️',
    text: 'Start each battle with 1 extra Energy on turn one.',
  },
  drownedcoin: {
    name: 'Drowned Coin', icon: '🪙',
    text: 'Enemies drop 40% more gold.',
  },
  stormglass: {
    name: 'Storm Glass', icon: '🔮',
    text: 'Rare cards appear twice as often in rewards.',
  },
  anchorcharm: {
    name: 'Anchor Charm', icon: '⚓',
    text: 'Gain 12 Max HP. Heal 12 HP.',
  },
  mothlantern: {
    name: 'Moth Lantern', icon: '🦋',
    text: 'At the start of each battle, apply 1 Weak to all enemies.',
  },
};

export const POTIONS = {
  emberdraught: { name: 'Ember Draught', icon: '🧪', text: 'Deal 14 damage to an enemy.', dmg: 14 },
  tidephial: { name: 'Tide Phial', icon: '🍶', text: 'Gain 12 Block.', block: 12 },
  hourbottle: { name: 'Bottled Hour', icon: '⏳', text: 'Gain 2 Energy and draw 2 cards.', energy: 2, draw: 2 },
  rustvial: { name: 'Rust Vial', icon: '🧴', text: 'Apply 5 Rust to an enemy.', rust: 5 },
};

export function rollRelic(rng, owned) {
  const options = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return options.length ? rng.pick(options) : null;
}

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
