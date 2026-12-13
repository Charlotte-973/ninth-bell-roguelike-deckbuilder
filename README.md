# ninth-bell-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Charlotte-973/ninth-bell-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Charlotte-973/ninth-bell-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

NINTH BELL — a roguelike deckbuilder: climb eleven floors, draft from 46 bell-cards, build the Peal Chain, read enemy intents, collect 17 chime relics, silence the Bellmother. Offline, no libraries.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=549pe5vq&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

---

# NINTH BELL 🔔

A complete, original **roguelike deckbuilder** that plays offline in a desktop
browser from its own static files. Eight bells drowned with the tower. You are
the last bell-ringer: climb eleven floors, draft a deck of bell-cards, read
enemy intents, collect chime relics — and silence **the Bellmother** on the
top floor, or join the choir and start again in a reshuffled tower.

## How to play

- **Climb the map.** Each floor you choose a room: battles ⚔️, elites 💀,
  the chandler's shop 🪙, rest sites 🔥, mysteries ❓, relic rooms 🎁.
  Floor 11 is the Bellmother.
- **Fight with cards.** Each turn: draw 5, spend **3 Energy**. Click a card,
  then click a target if it needs one. Keys **1–9** play cards, **E** ends
  the turn, **Esc** cancels. Selecting an attack previews its damage on every
  enemy — including a ☠️ LETHAL marker.
- **Read the intents.** The badge over each enemy says exactly what it will
  do next: attack (and how hard), block, buff, debuff, summon. The End Turn
  button shows total incoming damage against your Block.
- **Peal Chain 🔔** — the signature combo meter: play cards of the **same
  type** back to back and the Chain grows (Attacks +Chain damage per hit,
  Skills +Chain Block, up to ×5). Play a different type and it **breaks to
  zero** — the order you play a hand in is a real decision.
- **Keywords:** Block 🛡️ absorbs damage but fades each turn · Cracked 💥
  takes +50% damage · Muffled 🔇 deals 25% less · Echo 🌀 ticks damage every
  turn · Resonance 🔊 adds damage to every hit · Exhaust leaves the fight ·
  Retain stays in hand · Waterlogged 🌊 Curses are dead cards enemies shuffle
  into your deck — unplayable, and they Retain.
- **Build the deck.** Draft 1 of 3 cards after every fight (or skip — lean
  decks draw their best cards more). Upgrade cards at rest sites, remove them
  at the shop, and bend the rules with relics from elites and relic rooms.
  46 cards, 11 enemy kinds, 3 elites, 17 relics, 6 story events, one boss
  whose moves change as she weakens (Phase II under 55% HP).

Combos win climbs: Cracked + multi-hit, a ×4 Peal Chain into Cathedral Peal,
Block + Resonant Blow, Echo on everything — then just listen.

## Running it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

No network requests, no libraries, no image or audio files: every picture is
inline SVG drawn from code (`game/src/art.js`) and every sound is synthesized
bell partials via WebAudio (`game/src/audio.js`). Progress (best floor, runs,
wins) is kept in `localStorage`.

`?shot=combat|map|reward|boss&seed=N` loads a staged mid-run scene — the
game's own code rendering itself, which is how the screenshots were taken.

## Handing it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts`.

## Source layout

| File | One clear job |
|---|---|
| `game/src/cards.js` | Every card: cost, rarity, art key, effect ops, upgrades |
| `game/src/enemies.js` | Enemy stats and readable intent patterns |
| `game/src/relics.js` | Chime relics that bend a run's rules |
| `game/src/combat.js` | The fight engine: energy, Block, statuses, intents, turns |
| `game/src/peal-chain-combo-meter.js` | The Peal Chain combo meter: same type builds it, switching breaks it |
| `game/src/run.js` | One climb: rewards, shop, rests, story events |
| `game/src/mapgen.js` | The branching 11-floor tower map |
| `game/src/render.js` | Every screen as DOM: title, map, combat, shop… |
| `game/src/art.js` | All pictures as inline SVG |
| `game/src/audio.js` | Synthesized bells and thuds (WebAudio) |
| `game/src/random.js` | Seeded RNG — same seed, same tower |
| `game/src/main.js` | State, input, screen flow, floating damage numbers |
| `game/src/style.css` | The drowned-teal-and-amber look |

MIT licensed. Original names, art and sounds throughout.
