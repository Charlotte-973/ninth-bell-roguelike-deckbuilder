// cards.js — every card in NINTH BELL: name, cost, rarity, art key and an effect
// written as a list of small operations ("ops") that combat.js interprets.
// Keywords shown to the player: Cracked (+50% damage taken), Muffled (25% less
// damage dealt), Echo (damage at the start of the victim's turn), Resonance
// (+damage on every hit), Block (absorbs damage, fades each turn), Exhaust
// (gone for this fight), Retain (stays in hand at end of turn).

export const KEYWORDS = {
  Cracked: 'Takes 50% more damage from attacks.',
  Muffled: 'Deals 25% less attack damage.',
  Echo: 'Takes this much damage at the start of its turn.',
  Resonance: 'Attacks deal this much extra damage per hit.',
  Block: 'Absorbs damage. Fades at the start of your turn.',
  Exhaust: 'Removed for the rest of this fight.',
  Retain: 'Stays in your hand at the end of your turn.',
  Swaying: 'Gains 25% less Block from cards.',
};

// op vocabulary (see combat.js runOps):
//   {dmg:n} hit target   {dmgAll:n} hit every enemy   {hits:n} repeat previous dmg
//   {block:n} {draw:n} {energy:n} {heal:n} {gold:n}
//   {cracked:n} {muffled:n} {echo:n} on target (or all with all:true)
//   {resonance:n} {swaying:n} on yourself
//   {dmgFromBlock:n} damage = n x your Block   {blockPerEnemy:n}
//   {bonusIfCracked:n} extra damage if target is Cracked
//   {power:'id'} install a lasting power   {exhaust:true} {retain:true}

const C = (id, name, cost, type, rarity, target, art, text, ops, up) =>
  ({ id, name, cost, type, rarity, target, art, text, ops, up });

export const CARDS = [
  // ---- starter deck ----
  C('toll', 'Toll', 1, 'Attack', 'starter', 'enemy', 'bell',
    'Deal 6 damage.', [{ dmg: 6 }],
    { text: 'Deal 9 damage.', ops: [{ dmg: 9 }] }),
  C('brace', 'Brace the Rope', 1, 'Skill', 'starter', 'none', 'rope',
    'Gain 5 Block.', [{ block: 5 }],
    { text: 'Gain 8 Block.', ops: [{ block: 8 }] }),
  C('heavy-peal', 'Heavy Peal', 2, 'Attack', 'starter', 'enemy', 'hammer',
    'Deal 12 damage.', [{ dmg: 12 }],
    { text: 'Deal 17 damage.', ops: [{ dmg: 17 }] }),
  C('catch-breath', 'Catch Breath', 0, 'Skill', 'starter', 'none', 'feather',
    'Draw 1 card. Exhaust.', [{ draw: 1 }, { exhaust: true }],
    { text: 'Draw 2 cards. Exhaust.', ops: [{ draw: 2 }, { exhaust: true }] }),

  // ---- common ----
  C('quick-chime', 'Quick Chime', 0, 'Attack', 'common', 'enemy', 'chime',
    'Deal 4 damage.', [{ dmg: 4 }],
    { text: 'Deal 6 damage.', ops: [{ dmg: 6 }] }),
  C('double-strike', 'Double Strike', 1, 'Attack', 'common', 'enemy', 'hammers',
    'Deal 4 damage twice.', [{ dmg: 4 }, { hits: 2 }],
    { text: 'Deal 6 damage twice.', ops: [{ dmg: 6 }, { hits: 2 }] }),
  C('iron-shoulder', 'Iron Shoulder', 1, 'Skill', 'common', 'none', 'shield',
    'Gain 7 Block.', [{ block: 7 }],
    { text: 'Gain 10 Block.', ops: [{ block: 10 }] }),
  C('splinter-note', 'Splinter Note', 1, 'Attack', 'common', 'enemy', 'crack',
    'Deal 5 damage. Apply 2 Cracked.', [{ dmg: 5 }, { cracked: 2 }],
    { text: 'Deal 7 damage. Apply 3 Cracked.', ops: [{ dmg: 7 }, { cracked: 3 }] }),
  C('soft-hands', 'Soft Hands', 1, 'Skill', 'common', 'enemy', 'hand',
    'Apply 2 Muffled.', [{ muffled: 2 }],
    { text: 'Apply 3 Muffled.', ops: [{ muffled: 3 }] }),
  C('lantern-swing', 'Lantern Swing', 1, 'Attack', 'common', 'all', 'lantern',
    'Deal 5 damage to ALL enemies.', [{ dmgAll: 5 }],
    { text: 'Deal 8 damage to ALL enemies.', ops: [{ dmgAll: 8 }] }),
  C('echo-seed', 'Echo Seed', 1, 'Skill', 'common', 'enemy', 'echo',
    'Apply 4 Echo.', [{ echo: 4 }],
    { text: 'Apply 6 Echo.', ops: [{ echo: 6 }] }),
  C('steady-stance', 'Steady Stance', 1, 'Skill', 'common', 'none', 'stance',
    'Gain 4 Block. Draw 1 card.', [{ block: 4 }, { draw: 1 }],
    { text: 'Gain 6 Block. Draw 1 card.', ops: [{ block: 6 }, { draw: 1 }] }),
  C('rope-burn', 'Rope Burn', 2, 'Attack', 'common', 'enemy', 'flame',
    'Deal 10 damage. Draw 1 card.', [{ dmg: 10 }, { draw: 1 }],
    { text: 'Deal 14 damage. Draw 1 card.', ops: [{ dmg: 14 }, { draw: 1 }] }),
  C('listen', 'Listen Closely', 0, 'Skill', 'common', 'none', 'ear',
    'Gain 3 Block. Retain.', [{ block: 3 }, { retain: true }],
    { text: 'Gain 5 Block. Retain.', ops: [{ block: 5 }, { retain: true }] }),

  // ---- uncommon ----
  C('resonant-blow', 'Resonant Blow', 2, 'Attack', 'uncommon', 'enemy', 'wave',
    'Deal damage equal to your Block.', [{ dmgFromBlock: 1 }],
    { text: 'Deal damage equal to your Block + 6.', ops: [{ dmg: 6 }, { dmgFromBlock: 1 }] }),
  C('shatter-choir', 'Shatter the Choir', 2, 'Attack', 'uncommon', 'all', 'shatter',
    'Deal 7 damage to ALL. Apply 1 Cracked to ALL.',
    [{ dmgAll: 7 }, { cracked: 1, all: true }],
    { text: 'Deal 10 damage to ALL. Apply 2 Cracked to ALL.',
      ops: [{ dmgAll: 10 }, { cracked: 2, all: true }] }),
  C('second-wind', 'Second Wind', 1, 'Skill', 'uncommon', 'none', 'wind',
    'Gain 2 Energy. Exhaust.', [{ energy: 2 }, { exhaust: true }],
    { text: 'Gain 2 Energy. Draw 1. Exhaust.', ops: [{ energy: 2 }, { draw: 1 }, { exhaust: true }] }),
  C('deep-breath', 'Deep Breath', 1, 'Skill', 'uncommon', 'none', 'moon',
    'Draw 3 cards. Exhaust.', [{ draw: 3 }, { exhaust: true }],
    { cost: 0, text: 'Draw 3 cards. Exhaust.', ops: [{ draw: 3 }, { exhaust: true }] }),
  C('wall-of-sound', 'Wall of Sound', 2, 'Skill', 'uncommon', 'none', 'wall',
    'Gain 6 Block per enemy.', [{ blockPerEnemy: 6 }],
    { text: 'Gain 9 Block per enemy.', ops: [{ blockPerEnemy: 9 }] }),
  C('find-the-flaw', 'Find the Flaw', 1, 'Attack', 'uncommon', 'enemy', 'eye',
    'Deal 6 damage. If the target is Cracked, deal 8 more.',
    [{ dmg: 6 }, { bonusIfCracked: 8 }],
    { text: 'Deal 8 damage. If the target is Cracked, deal 12 more.',
      ops: [{ dmg: 8 }, { bonusIfCracked: 12 }] }),
  C('moth-swarm', 'Moth Swarm', 2, 'Attack', 'uncommon', 'all', 'moth',
    'Apply 3 Echo to ALL enemies.', [{ echo: 3, all: true }],
    { text: 'Apply 5 Echo to ALL enemies.', ops: [{ echo: 5, all: true }] }),
  C('tolling-stance', 'Tolling Stance', 1, 'Power', 'uncommon', 'none', 'stance2',
    'At the start of your turn, gain 4 Block.', [{ power: 'tolling-stance' }],
    { text: 'At the start of your turn, gain 6 Block.', ops: [{ power: 'tolling-stance+' }] }),
  C('warm-up', 'Warm-Up Scales', 1, 'Power', 'uncommon', 'none', 'notes',
    'Gain 2 Resonance.', [{ resonance: 2 }],
    { text: 'Gain 3 Resonance.', ops: [{ resonance: 3 }] }),
  C('counterweight', 'Counterweight', 1, 'Skill', 'uncommon', 'none', 'weight',
    'Gain 5 Block. Gain 1 Energy.', [{ block: 5 }, { energy: 1 }],
    { text: 'Gain 8 Block. Gain 1 Energy.', ops: [{ block: 8 }, { energy: 1 }] }),
  C('bandage', 'Field Bandage', 1, 'Skill', 'uncommon', 'none', 'bandage',
    'Heal 6 HP. Exhaust.', [{ heal: 6 }, { exhaust: true }],
    { text: 'Heal 10 HP. Exhaust.', ops: [{ heal: 10 }, { exhaust: true }] }),
  C('triple-peal', 'Triple Peal', 2, 'Attack', 'uncommon', 'enemy', 'bells',
    'Deal 5 damage 3 times.', [{ dmg: 5 }, { hits: 3 }],
    { text: 'Deal 7 damage 3 times.', ops: [{ dmg: 7 }, { hits: 3 }] }),

  // ---- rare ----
  C('ninth-bell', 'The Ninth Bell', 3, 'Attack', 'rare', 'all', 'bigbell',
    'Deal 18 damage to ALL enemies. Exhaust.', [{ dmgAll: 18 }, { exhaust: true }],
    { text: 'Deal 26 damage to ALL enemies. Exhaust.', ops: [{ dmgAll: 26 }, { exhaust: true }] }),
  C('perfect-pitch', 'Perfect Pitch', 2, 'Power', 'rare', 'none', 'pitch',
    'At the start of your turn, draw 1 extra card.', [{ power: 'perfect-pitch' }],
    { cost: 1, text: 'At the start of your turn, draw 1 extra card.', ops: [{ power: 'perfect-pitch' }] }),
  C('iron-choir', 'Iron Choir', 2, 'Power', 'rare', 'none', 'choir',
    'Gain 3 Resonance. Gain 10 Block.', [{ resonance: 3 }, { block: 10 }],
    { text: 'Gain 4 Resonance. Gain 14 Block.', ops: [{ resonance: 4 }, { block: 14 }] }),
  C('drown-the-sound', 'Drown the Sound', 2, 'Skill', 'rare', 'all', 'wave2',
    'Apply 3 Muffled to ALL. Gain 8 Block.',
    [{ muffled: 3, all: true }, { block: 8 }],
    { text: 'Apply 4 Muffled to ALL. Gain 12 Block.',
      ops: [{ muffled: 4, all: true }, { block: 12 }] }),
  C('final-toll', 'Final Toll', 3, 'Attack', 'rare', 'enemy', 'skullbell',
    'Deal 30 damage. Exhaust.', [{ dmg: 30 }, { exhaust: true }],
    { text: 'Deal 42 damage. Exhaust.', ops: [{ dmg: 42 }, { exhaust: true }] }),
  C('encore', 'Encore', 1, 'Skill', 'rare', 'none', 'star',
    'Draw 2 cards. Gain 1 Energy. Exhaust.',
    [{ draw: 2 }, { energy: 1 }, { exhaust: true }],
    { cost: 0, text: 'Draw 2 cards. Gain 1 Energy. Exhaust.',
      ops: [{ draw: 2 }, { energy: 1 }, { exhaust: true }] }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

export function starterDeck() {
  return ['toll', 'toll', 'toll', 'toll', 'brace', 'brace', 'brace', 'brace',
    'heavy-peal', 'catch-breath'].map(id => ({ id, up: false }));
}

/** The effective card (upgraded values folded in) for a deck entry {id, up}. */
export function cardOf(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, up: false };
  const u = base.up || {};
  return {
    ...base, up: true,
    name: base.name + '+',
    cost: u.cost ?? base.cost,
    text: u.text ?? base.text,
    ops: u.ops ?? base.ops,
  };
}

export function isRetain(entry) {
  return cardOf(entry).ops.some(o => o.retain);
}
export function isExhaust(entry) {
  return cardOf(entry).ops.some(o => o.exhaust);
}
