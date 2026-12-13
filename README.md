# The Drowned Hour

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Arminalyun/roguelike-deckbuilder-20261212-acct1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Arminalyun/roguelike-deckbuilder-20261212-acct1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in the browser. You are the lantern-keeper of a
flooded clock tower: climb eight branching floors of battles, elites, rest
sites, a drowned merchant, strange rooms and sunken treasure, growing a deck
of moment-cards as you go — then face **THE HOUR KING** at the top before the
water does.

## How to play

- Pick a room on the tower map; every path ends at the boss, no two climbs
  are the same.
- In battle you draw 5 cards and have **3 Energy** a turn. Click a card (or
  press **1–9**), click an enemy to aim it, press **E** to end your turn.
- Enemies telegraph their **intents** — the badge above each automaton shows
  exactly what it will do next, so every hit can be planned around.
- Statuses: **Vulnerable** (take 50% more), **Weak** (deal 25% less),
  **Strength**, and **Rust** (damage over time). Block absorbs hits and
  resets each turn — unless you take the Keeper's Oath.
- Win cards, gold, relics and bottled-hour potions; rest to heal or forge a
  card stronger; spend gold at the merchant; gamble in strange rooms.
- 26 cards, 9 automatons, 10 relics, seeded runs (`?seed=N`), synthesized
  WebAudio sound, no network, no build step.

## Layout

- `game/` — the static game (`index.html` + `src/` modules: cards, enemies,
  relics, battle engine, screens, SVG art, audio).
- `screenshots/` — battle, map, reward and boss renders of the game itself.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with `vendor/makefun-game.ts`.

Serve `game/` with any static HTTP server and open `index.html`.
