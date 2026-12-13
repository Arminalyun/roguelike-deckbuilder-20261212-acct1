// THE DROWNED HOUR — controller. Owns the run, routes between screens
// (title, map, battle, reward, rest, shop, event, treasure, endings),
// handles mouse + keyboard, and stages deterministic ?shot= scenes.

import { sfx } from './audio.js';
import {
  battleRewards, canPlay, cardNeedsTarget, createBattle, endTurn,
  playCard, startPlayerTurn, usePotion,
} from './battle.js';
import { rollRewardCards } from './cards.js';
import { spawnEnemy } from './enemies.js';
import { POTIONS, rollPotion, rollRelic } from './relics.js';
import { makeRng, seedFromUrl } from './rng.js';
import {
  battleHtml, deckHtml, endHtml, eventHtml, mapHtml, restHtml,
  rewardHtml, shopHtml, titleHtml, treasureHtml,
} from './screens.js';
import { gainGold, heal, newRun } from './state.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let rng = makeRng(seedFromUrl());
let run = null;
let screen = 'title';
let battle = null;
let selected = -1;
let reward = null;
let rewardCards = [];
let shop = null;
let event = null;
let treasure = null;
let deckReturn = null; // {screen, title, act}
let busy = false;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function toast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    stage.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
}

function banner(text) {
  const el = document.getElementById('banner');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1100);
}

const FIGHTER_X = { hero: 238 };
function fighterX(target) {
  if (target === 'hero') return FIGHTER_X.hero;
  const xs = battle.enemies.length === 1 ? [848] : battle.enemies.length === 2 ? [712, 1008] : [600, 848, 1096];
  return xs[target] ?? 848;
}

function floatNumber(target, text, cls = '', delay = 0) {
  const el = document.createElement('div');
  el.className = `floatnum ${cls}`;
  el.textContent = text;
  el.style.left = `${fighterX(target) + (Math.random() * 50 - 25)}px`;
  el.style.top = `${target === 'hero' ? 252 : 262}px`;
  el.style.animationDelay = `${delay}ms`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1300 + delay);
}

function animateEvents(events) {
  let delay = 0;
  for (const e of events) {
    if (e.type === 'dmg') {
      if (e.amount > 0) floatNumber(e.target, `-${e.amount}`, e.target === 'hero' ? 'hurt' : '', delay);
      if (e.blocked > 0) floatNumber(e.target, `🛡️${e.blocked}`, 'blocked', delay + 90);
      const el = document.getElementById(`fighter-${e.target === 'hero' ? -1 : e.target}`);
      if (el && e.amount > 0) { el.classList.add('hitflash'); setTimeout(() => el.classList.remove('hitflash'), 420); }
      if (e.amount >= 14) sfx.bigHit(); else if (e.amount > 0) sfx.hit();
      delay += 130;
    } else if (e.type === 'block') {
      floatNumber('hero', `🛡️+${e.amount}`, 'blocked', delay);
      sfx.block();
    } else if (e.type === 'heal') {
      floatNumber('hero', `+${e.amount} ❤️`, 'heal', delay);
      sfx.heal();
    } else if (e.type === 'status') {
      floatNumber(e.target, e.label, 'blocked', delay);
    } else if (e.type === 'death') {
      sfx.splash();
    } else if (e.type === 'draw') {
      sfx.draw();
    }
  }
}

function render() {
  if (screen === 'title') stage.innerHTML = titleHtml();
  else if (screen === 'map') stage.innerHTML = mapHtml(run);
  else if (screen === 'battle' || screen === 'reward') {
    stage.innerHTML = battleHtml(run, battle, selected);
    if (screen === 'reward') stage.insertAdjacentHTML('beforeend', rewardHtml(run, reward, rewardCards));
  } else if (screen === 'rest') stage.innerHTML = restHtml(run);
  else if (screen === 'shop') stage.innerHTML = shopHtml(run, shop);
  else if (screen === 'event') stage.innerHTML = eventHtml(run, event);
  else if (screen === 'treasure') stage.innerHTML = treasureHtml(run, treasure);
  else if (screen === 'victory') stage.innerHTML = endHtml(run, true);
  else if (screen === 'defeat') stage.innerHTML = endHtml(run, false);
  else if (screen === 'deck') {
    const base = deckReturn.screen;
    screen = base;
    render();
    screen = 'deck';
    stage.insertAdjacentHTML('beforeend', deckHtml(run, deckReturn.title, deckReturn.act));
  }
}

function startRun() {
  rng = makeRng(seedFromUrl());
  run = newRun(rng);
  battle = null;
  selected = -1;
  screen = 'map';
  sfx.bell();
  render();
  toast('Choose your first room 🗼');
}

function enterNode(node) {
  run.nodeId = node.id;
  run.floor = node.floor;
  node.visited = true;
  selected = -1;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    battle = createBattle(run, rng, node.type);
    screen = 'battle';
    render();
    banner(node.type === 'boss' ? '👑 THE HOUR KING' : node.type === 'elite' ? '👹 ELITE!' : '⚔️ BATTLE');
    sfx.bell();
    const events = startPlayerTurn(battle, run, rng);
    render();
    animateEvents(events);
  } else if (node.type === 'rest') {
    screen = 'rest';
    render();
  } else if (node.type === 'shop') {
    shop = {
      cards: rollRewardCards(rng, 3).map((id) => ({ id, price: rng.int(45, 85), sold: false })),
      relicId: rollRelic(rng, run.relics),
      relicPrice: rng.int(130, 170), relicSold: false,
      removePrice: 75, removed: false,
    };
    screen = 'shop';
    render();
  } else if (node.type === 'treasure') {
    treasure = { gold: rng.int(30, 55), relicId: rollRelic(rng, run.relics), potionId: rng.chance(0.6) ? rollPotion(rng) : null };
    gainGold(run, treasure.gold);
    if (treasure.relicId) gainRelic(treasure.relicId);
    if (treasure.potionId && run.potions.length < 3) run.potions.push(treasure.potionId);
    else treasure.potionId = null;
    screen = 'treasure';
    sfx.gold();
    render();
  } else if (node.type === 'event') {
    event = rollEvent();
    screen = 'event';
    render();
  }
}

function gainRelic(id) {
  run.relics.push(id);
  if (id === 'anchorcharm') { run.maxHp += 12; run.hp += 12; }
}

function rollEvent() {
  const events = [
    {
      icon: '🛎️', title: 'The Sunken Service Bell',
      text: 'A brass bell rings itself beneath the water. Something below is listening. Ring it properly, and it may answer with treasure — or teeth.',
      choices: [
        { label: '🔔 Ring it — gain a relic, lose 8 HP', apply() { run.hp -= 8; const r = rollRelic(rng, run.relics); if (r) gainRelic(r); return r ? `A relic surfaces: ${r}` : 'Nothing but echoes.'; } },
        { label: '🚶 Walk away quietly', apply: () => 'You keep your skin and your silence.' },
      ],
    },
    {
      icon: '📚', title: 'The Drowned Library',
      text: 'Waterlogged ledgers of every keeper who climbed before you. One page is still dry: a technique, written in a steady hand.',
      choices: [
        { label: '📖 Study it — upgrade a random card', apply() { const c = rng.pick(run.deck.filter((d) => !d.up)); if (c) c.up = true; return 'The technique settles into your hands.'; } },
        { label: '🪙 Salvage the brass fittings — +45 gold', apply() { gainGold(run, 45); return 'Heavy pockets, light conscience.'; } },
      ],
    },
    {
      icon: '🕯️', title: 'A Shrine of Small Hours',
      text: 'Candles burn here that the flood cannot touch. An offering bowl waits, green with age.',
      choices: [
        { label: '🪙 Offer 40 gold — heal 18 HP', apply() { if (run.gold < 40) return 'Your pockets are too light.'; run.gold -= 40; heal(run, 18); return 'Warmth spreads through your coat.'; } },
        { label: '🙏 Pray for free — heal 6 HP', apply() { heal(run, 6); return 'A small mercy.'; } },
      ],
    },
    {
      icon: '🎲', title: 'The Gambler Automaton',
      text: 'A one-armed automaton shuffles a deck of its own. "Double or drown, keeper?" Its painted grin has not moved in a century.',
      choices: [
        { label: '🎲 Gamble 50 gold — win 110 or lose it', apply() { if (run.gold < 50) return 'It shakes its head at your empty purse.'; run.gold -= 50; if (rng.chance(0.5)) { gainGold(run, 110); return 'Jackpot! Gears sing.'; } return 'The grin widens. The gold is gone.'; } },
        { label: '🚶 Decline the game', apply: () => 'Some games you win by leaving.' },
      ],
    },
  ];
  return rng.pick(events);
}

function afterBattle() {
  if (run.hp <= 0) {
    screen = 'defeat';
    sfx.defeat();
    render();
    return;
  }
  run.stats.battles += 1;
  if (battle.nodeType === 'elite') {
    run.stats.elites += 1;
    if (run.relics.includes('widowkey')) gainGold(run, 25);
  }
  if (battle.nodeType === 'boss') {
    screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  const rolled = battleRewards(rng, battle, run);
  reward = { gold: gainGold(run, rolled.gold), relicId: null, potionId: null, healed: 0 };
  if (run.relics.includes('saltcrown')) reward.healed = heal(run, 8);
  if (rolled.relic) {
    reward.relicId = rollRelic(rng, run.relics);
    if (reward.relicId) gainRelic(reward.relicId);
  }
  if (rolled.potion && run.potions.length < 3) {
    reward.potionId = rollPotion(rng);
    run.potions.push(reward.potionId);
  }
  rewardCards = rollRewardCards(rng, 3, rolled.rareBoost);
  screen = 'reward';
  sfx.victory();
  render();
}

function backToMap() {
  battle = null;
  selected = -1;
  screen = 'map';
  render();
}

function doPlayCard(index, target) {
  if (busy || screen !== 'battle' || !battle || battle.over) return;
  const card = battle.hand[index];
  if (!card || !canPlay(battle, index)) { toast('Not enough Energy ⚡'); return; }
  if (cardNeedsTarget(card) && target === undefined) {
    selected = selected === index ? -1 : index;
    sfx.select();
    render();
    return;
  }
  selected = -1;
  sfx.play();
  const events = playCard(battle, run, rng, index, target);
  render();
  animateEvents(events);
  if (run.hp <= 0) { setTimeout(afterBattle, 700); return; }
  if (battle.over && battle.won) { banner('⚔️ VICTORY!'); setTimeout(afterBattle, 900); }
}

function doEndTurn() {
  if (busy || screen !== 'battle' || !battle || battle.over) return;
  busy = true;
  selected = -1;
  sfx.endTurn();
  const events = endTurn(battle, run, rng);
  render();
  animateEvents(events);
  setTimeout(() => {
    busy = false;
    if (run.hp <= 0) afterBattle();
    else if (battle.over && battle.won) afterBattle();
    else render();
  }, 650);
}

function openDeck(title, act, returnScreen) {
  deckReturn = { title, act, screen: returnScreen };
  screen = 'deck';
  render();
}

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || !el.dataset.act) return;
  const act = el.dataset.act;
  const i = Number(el.dataset.i);
  if (act === 'start' || act === 'restart') startRun();
  else if (act === 'node') {
    const node = run.map.byId[el.dataset.id];
    if (node) enterNode(node);
  } else if (act === 'card') doPlayCard(i);
  else if (act === 'enemy') {
    if (selected >= 0) doPlayCard(selected, i);
  } else if (act === 'endturn') doEndTurn();
  else if (act === 'potion') {
    if (screen !== 'battle' || !battle || battle.over) { toast('Potions are for battle 🧪'); return; }
    const id = run.potions[i];
    run.potions.splice(i, 1);
    const events = usePotion(battle, run, rng, POTIONS[id]);
    render();
    animateEvents(events);
    if (battle.over && battle.won) setTimeout(afterBattle, 800);
  } else if (act === 'deck') {
    if (screen !== 'deck') openDeck('Your Deck', 'noop', screen);
  } else if (act === 'pile') {
    toast(el.dataset.pile === 'draw'
      ? `${battle.drawPile.length} cards in your draw pile 🂠`
      : `${battle.discard.length} cards discarded 🗑️`);
  } else if (act === 'reward-card') {
    run.deck.push({ id: rewardCards[i], up: false });
    sfx.gold();
    backToMap();
  } else if (act === 'skip-reward') backToMap();
  else if (act === 'rest-heal') {
    const healed = heal(run, Math.floor(run.maxHp * 0.3));
    sfx.heal();
    backToMap();
    toast(`Rested. +${healed} HP ❤️`);
  } else if (act === 'rest-upgrade') openDeck('Choose a card to upgrade 🔨', 'upgrade-card', 'rest');
  else if (act === 'upgrade-card') {
    if (run.deck[i].up) { toast('Already upgraded ✨'); return; }
    run.deck[i].up = true;
    sfx.bell();
    backToMap();
    toast('Card upgraded! ✨');
  } else if (act === 'buy-card') {
    const item = shop.cards[i];
    if (item.sold || run.gold < item.price) { toast('Not enough gold 🪙'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.deck.push({ id: item.id, up: false });
    sfx.gold();
    render();
  } else if (act === 'buy-remove') openDeck('Choose a card to remove ✂️', 'remove-card', 'shop');
  else if (act === 'remove-card') {
    if (run.gold < shop.removePrice) { toast('Not enough gold 🪙'); return; }
    run.gold -= shop.removePrice;
    shop.removed = true;
    run.deck.splice(i, 1);
    screen = 'shop';
    sfx.splash();
    render();
  } else if (act === 'event-choice') {
    const message = event.choices[i].apply();
    if (run.hp <= 0) { screen = 'defeat'; sfx.defeat(); render(); return; }
    backToMap();
    toast(message);
  } else if (act === 'leave') backToMap();
  else if (act === 'close-deck') {
    screen = deckReturn.screen;
    render();
  }
});

addEventListener('keydown', (ev) => {
  if (screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startRun(); return; }
  if (screen !== 'battle' || !battle) return;
  if (ev.key >= '1' && ev.key <= '9') doPlayCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') doEndTurn();
  else if (ev.key === 'Escape') { selected = -1; render(); }
});

// ---------- deterministic screenshot staging (?shot=battle|map|reward|boss)
function stageShot(name) {
  rng = makeRng(seedFromUrl());
  run = newRun(rng);
  run.relics = ['brasslung', 'oilcan', 'tidecompass'];
  run.potions = ['emberdraught', 'hourbottle'];
  run.gold = 143;
  run.hp = 57;
  run.floor = 4;
  run.deck.push(
    { id: 'pendulum', up: true }, { id: 'shatterglass', up: false },
    { id: 'twinbells', up: false }, { id: 'clockworkheart', up: false },
    { id: 'floodgate', up: false }, { id: 'ironhour', up: true },
  );

  if (name === 'map') {
    // Walk a plausible path up the tower so visited rooms and the
    // reachable glow tell the story.
    let node = run.map.floors[0][1];
    for (let f = 0; f < 4; f++) {
      node.visited = true;
      run.nodeId = node.id;
      run.floor = node.floor;
      node = run.map.byId[node.edges[0]];
    }
    run.nodeId = run.map.floors[3].slice().sort((a, b) => b.edges.length - a.edges.length)[0].id;
    run.map.byId[run.nodeId].visited = true;
    run.floor = 3;
    screen = 'map';
    render();
    return;
  }

  battle = createBattle(run, rng, name === 'boss' ? 'boss' : 'battle');
  if (name === 'battle' || name === 'reward') {
    battle.enemies = [spawnEnemy(rng, 'bellringer'), spawnEnemy(rng, 'gearwidow')];
    battle.enemies[0].hp = 31;
    battle.enemies[0].vuln = 2;
    battle.enemies[0].intent = { kind: 'attack', dmg: 11 };
    battle.enemies[1].hp = 44;
    battle.enemies[1].rust = 3;
    battle.enemies[1].block = 6;
    battle.enemies[1].intent = { kind: 'attack', dmg: 7, hits: 2 };
  }
  if (name === 'boss') {
    battle.enemies[0].hp = 121;
    battle.enemies[0].str = 2;
    battle.enemies[0].intent = { kind: 'attack', dmg: 16 };
    run.hp = 41;
    run.floor = 8;
  }
  battle.turn = 3;
  battle.energy = name === 'boss' ? 3 : 2;
  battle.player.block = 9;
  battle.player.str = 2;
  battle.hand = name === 'boss'
    ? [{ id: 'midnightstrike', up: true }, { id: 'ironhour', up: true }, { id: 'gearstorm', up: false }, { id: 'tidewall', up: true }, { id: 'eternalflame', up: false }]
    : [{ id: 'pendulum', up: true }, { id: 'shatterglass', up: false }, { id: 'tidewall', up: false }, { id: 'twinbells', up: false }, { id: 'clockworkheart', up: false }];
  battle.drawPile = run.deck.slice(0, 12);
  battle.discard = run.deck.slice(12, 17);
  screen = 'battle';
  render();
  if (name === 'battle') {
    floatNumber(0, '-14', '', 0);
    floatNumber(1, '🦠 Rust 3', 'blocked', 60);
    floatNumber('hero', '🛡️+9', 'blocked', 120);
  }
  if (name === 'reward') {
    reward = { gold: 24, relicId: 'saltcrown', potionId: 'rustvial', healed: 0 };
    rewardCards = ['judgmentbell', 'floodgate', 'pocketwatch'];
    screen = 'reward';
    render();
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
