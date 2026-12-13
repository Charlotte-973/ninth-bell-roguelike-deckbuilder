// run.js — one climb of the tower: the run state, card rewards (46 cards
// to draft from; the Waterlogged curse is inflicted, never offered), the
// chandler's shop, rest sites and 6 strange events between floors.
// combat.js fights; this file decides what a victory is worth.

import { CARDS, starterDeck } from './cards.js';
import { RELICS, RELIC_IDS } from './relics.js';
import { generateMap } from './mapgen.js';
import { makeRng } from './random.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(),
    relics: ['brass-ear'],
    map: generateMap(rng),
    nodeId: null,           // null = not yet entered the tower
    floor: 0,
    kills: 0, cardsPlayed: 0, turnsTaken: 0,
    shopRemovePrice: 75,
  };
}

export function availableNodes(run) {
  if (run.nodeId === null) return run.map.nodes.filter(n => n.row === 0);
  const here = run.map.nodes[run.nodeId];
  return here.children.map(id => run.map.nodes[id]);
}

export function enterNode(run, node) {
  run.nodeId = node.id;
  run.floor = node.row + 1;
  node.visited = true;
}

/** Three reward cards, rarity weighted by how deep / how dangerous. */
export function rollCardRewards(run, elite = false) {
  const pool = CARDS.filter(c => c.rarity !== 'starter' && c.rarity !== 'curse');
  const picks = [];
  const used = new Set();
  while (picks.length < 3) {
    const rarity = run.rng.weighted(
      [['common', elite ? 45 : 62], ['uncommon', elite ? 38 : 30], ['rare', elite ? 17 : 8]],
      r => r[1])[0];
    const candidates = pool.filter(c => c.rarity === rarity && !used.has(c.id));
    if (!candidates.length) continue;
    const card = run.rng.pick(candidates);
    used.add(card.id);
    picks.push({ id: card.id, up: run.rng.chance(0.12) });
  }
  return picks;
}

export function rollRelic(run) {
  const unowned = RELIC_IDS.filter(id => !run.relics.includes(id));
  if (!unowned.length) return null;
  return run.rng.pick(unowned);
}

export function grantRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'second-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
}

export function fightGold(run, elite, boss) {
  let gold = boss ? 0 : elite ? run.rng.int(55, 80) : run.rng.int(16, 30);
  if (run.relics.includes('gilded-rope')) gold = Math.round(gold * 1.25);
  return gold;
}

/** The chandler's stock for one visit: cards, a relic, card removal. */
export function rollShop(run) {
  const cards = rollCardRewards(run).concat(rollCardRewards(run).slice(0, 1))
    .map(entry => {
      const rarity = CARDS.find(c => c.id === entry.id).rarity;
      const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 90 : 55;
      const discount = run.relics.includes('drowned-key') ? 0.8 : 1;
      return { entry, price: Math.round(base * (0.9 + run.rng.next() * 0.25) * discount), sold: false };
    });
  const relicId = rollRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: RELICS[relicId].price, sold: false } : null,
    heal: { price: run.relics.includes('drowned-key') ? 36 : 45, amount: 24, sold: false },
  };
}

// ---- mystery events: a choice, a price, a story beat ----
export const EVENTS = [
  {
    id: 'flooded-choir', icon: '🌊', title: 'The Flooded Choir',
    text: 'Waist-deep in black water, a choir stands perfectly still, mouths open. ' +
      'The note they hold is warm. It would fit in your deck. It would also fit in your lungs.',
    choices: [
      { label: 'Take the note into your deck', hint: 'Gain a random Rare card. Lose 8 HP.',
        apply(run) { const rare = run.rng.pick(CARDS.filter(c => c.rarity === 'rare'));
          run.deck.push({ id: rare.id, up: false }); run.hp = Math.max(1, run.hp - 8);
          return `The note settles behind your ribs. Gained ${rare.name}.`; } },
      { label: 'Drink the warm water', hint: 'Heal 18 HP.',
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 18);
          return 'It tastes of candle wax and somebody else’s childhood. You feel better.'; } },
      { label: 'Leave quietly', hint: 'Nothing happens.',
        apply() { return 'The choir holds its note. You hold your breath. Both of you win.'; } },
    ],
  },
  {
    id: 'rope-mender', icon: '🪢', title: 'The Rope-Mender',
    text: 'An old woman splices bell-ropes by lantern light, though every rope here ' +
      'was cut a century ago. “One card,” she says. “I’ll mend it stronger. Or take it away entirely. Rope or card, same knot.”',
    choices: [
      { label: 'Let her mend a card', hint: 'Upgrade a random card in your deck.',
        apply(run) { const upgradable = run.deck.filter(e => !e.up);
          if (!upgradable.length) return '“All mended already,” she laughs.';
          const e = run.rng.pick(upgradable); e.up = true;
          return `Her fingers move like spiders. A card in your deck hums, stronger.`; } },
      { label: 'Let her untie a card', hint: 'Remove a random card from your deck.',
        apply(run) { if (run.deck.length <= 5) return '“Too few knots left, dear.”';
          const i = run.rng.int(0, run.deck.length - 1);
          const [gone] = run.deck.splice(i, 1);
          return `The knot comes undone. ${gone.id} is gone from your deck.`; } },
      { label: 'Pay her for a blessing', hint: 'Pay 50 gold. Gain a relic.',
        apply(run) { if (run.gold < 50) return 'She looks at your empty purse and shrugs kindly.';
          run.gold -= 50; const r = rollRelic(run);
          if (!r) return '“You already carry every chime I know.”';
          grantRelic(run, r); return `She ties a ${RELICS[r].name} to your belt.`; } },
    ],
  },
  {
    id: 'ninth-door', icon: '🚪', title: 'The Ninth Door',
    text: 'There are eight bells in this tower and, impossibly, a ninth door. ' +
      'Something behind it is counting. It has just reached your name.',
    choices: [
      { label: 'Open it a crack', hint: 'Gain 90 gold. Lose 10 HP.',
        apply(run) { run.gold += 90; run.hp = Math.max(1, run.hp - 10);
          return 'Gold pours out like poured bells. So does something colder.'; } },
      { label: 'Knock, politely', hint: 'Gain a relic. The counting stops.',
        apply(run) { const r = rollRelic(run);
          if (!r) { run.gold += 60; return 'It slides 60 gold under the door. Fair enough.'; }
          grantRelic(run, r); return `A ${RELICS[r].name} slides under the door. The counting stops.`; } },
      { label: 'Walk away fast', hint: 'Heal 8 HP from sheer relief.',
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 8);
          return 'You do not look back. The counting fades. Mostly.'; } },
    ],
  },
  {
    id: 'moth-shrine', icon: '🦋', title: 'Shrine of Moths',
    text: 'A thousand moths orbit a candle that never shortens. Offerings of ' +
      'hymn-pages cover the floor, each eaten into lace.',
    choices: [
      { label: 'Feed the moths a card', hint: 'Remove a card, gain 2 random cards.',
        apply(run) { if (run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
          for (const e of rollCardRewards(run).slice(0, 2)) run.deck.push(e);
          return 'The moths return your offering as two new songs.'; } },
      { label: 'Warm your hands', hint: 'Heal 14 HP.',
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14);
          return 'The candle gives more than light. Your hands stop shaking.'; } },
      { label: 'Take the candle', hint: 'Gain 70 gold worth of wax. The moths follow you (lose 6 HP).',
        apply(run) { run.gold += 70; run.hp = Math.max(1, run.hp - 6);
          return 'The moths file a complaint directly onto your face.'; } },
    ],
  },
  {
    id: 'sunken-metronome', icon: '⏱️', title: 'The Sunken Metronome',
    text: 'A brass metronome ticks under green water, perfectly in time with ' +
      'your heartbeat. It is teaching the tower a rhythm. It could teach you.',
    choices: [
      { label: 'Learn its rhythm', hint: 'Gain a random Chain card, upgraded.',
        apply(run) { const chainCards = CARDS.filter(c =>
            c.ops.some(o => o.dmgChain !== undefined || o.blockChain !== undefined || o.gainChain !== undefined));
          const card = run.rng.pick(chainCards);
          run.deck.push({ id: card.id, up: true });
          return `Your hands learn the beat. Gained ${card.name}+.`; } },
      { label: 'Hold your breath and listen', hint: 'Heal 12 HP. Lose 40 gold to the water.',
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12);
          run.gold = Math.max(0, run.gold - 40);
          return 'The ticking slows your heart to something survivable.'; } },
      { label: 'Smash it', hint: 'Gain 80 gold. Add a Waterlogged Curse to your deck.',
        apply(run) { run.gold += 80; run.deck.push({ id: 'waterlogged', up: false });
          return 'Brass everywhere. So is the water it was holding back.'; } },
    ],
  },
  {
    id: 'widows-ledger', icon: '📒', title: 'The Widow’s Ledger',
    text: 'A ledger of every ringer who climbed before you, each name crossed ' +
      'out in the same careful hand. There is a blank line. It has your size.',
    choices: [
      { label: 'Cross out a name above yours', hint: 'Remove a random card. Heal 10 HP.',
        apply(run) { if (run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
          run.hp = Math.min(run.maxHp, run.hp + 10);
          return 'Somewhere above, a bell forgets a name. Yours feels lighter.'; } },
      { label: 'Sign in gold instead', hint: 'Pay 60 gold. Gain a relic.',
        apply(run) { if (run.gold < 60) return 'The pen hovers over your empty purse, unimpressed.';
          run.gold -= 60; const r = rollRelic(run);
          if (!r) return '“You already carry every chime I know.”';
          grantRelic(run, r); return `Paid in full. A ${RELICS[r].name} is yours.`; } },
      { label: 'Close the book', hint: 'Nothing happens. Probably.',
        apply() { return 'The blank line stays blank. For now.'; } },
    ],
  },
];
