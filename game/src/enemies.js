// enemies.js — the tower's inhabitants: stats, art keys and move patterns.
// A move is an intent the player can read before ending the turn:
//   {kind:'attack', dmg, hits}  {kind:'block', n}  {kind:'buff', status, n}
//   {kind:'debuff', status, n}  {kind:'attackDebuff', dmg, status, n}
//   {kind:'summon', id}  {kind:'heal', n}  {kind:'curse', n} (Waterlogged
//   curses shuffled into your discard — dead weight that Retains in hand)
// 11 enemy kinds in all: 7 regulars, 3 elites, and the Bellmother.
// `weight` steers the random pick; `first` forces an opener; `noRepeat`
// caps how often the same move can chain. Boss moves can gate on `below`
// (fraction of max HP) so the fight changes as it goes.

export const ENEMIES = {
  'hollow-chorister': {
    name: 'Hollow Chorister', hp: [28, 34], art: 'chorister', scale: 1,
    flavor: 'It still sings the verse where it drowned.',
    moves: [
      { kind: 'attack', dmg: 7, weight: 3, label: 'Dirge Note' },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2, label: 'Two-Part Harmony' },
      { kind: 'buff', status: 'resonance', n: 2, weight: 1, noRepeat: 2, label: 'Swell' },
    ],
  },
  'rope-wraith': {
    name: 'Rope Wraith', hp: [24, 30], art: 'wraith', scale: 1,
    flavor: 'Every rope in the tower remembers a hand.',
    moves: [
      { kind: 'attackDebuff', dmg: 6, status: 'swaying', n: 2, weight: 2, first: true, label: 'Tangle' },
      { kind: 'attack', dmg: 9, weight: 3, label: 'Snap' },
      { kind: 'block', n: 8, weight: 1, label: 'Coil' },
    ],
  },
  'cracked-gargoyle': {
    name: 'Cracked Gargoyle', hp: [38, 46], art: 'gargoyle', scale: 1.1,
    flavor: 'It was carved to listen. Now it only waits to fall.',
    moves: [
      { kind: 'block', n: 10, weight: 2, first: true, label: 'Stone Skin' },
      { kind: 'attack', dmg: 11, weight: 3, label: 'Falling Masonry' },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2, label: 'Claw Rake' },
    ],
  },
  'moth-cantor': {
    name: 'Moth Cantor', hp: [22, 27], art: 'moth', scale: 0.95,
    flavor: 'It eats hymnals and hums the holes.',
    moves: [
      { kind: 'debuff', status: 'muffled', n: 2, weight: 2, first: true, label: 'Dust Wing' },
      { kind: 'attack', dmg: 8, weight: 3, label: 'Flutter Bite' },
      { kind: 'buff', status: 'resonance', n: 1, weight: 1, noRepeat: 3, label: 'Sip the Candle' },
    ],
  },
  'drowned-acolyte': {
    name: 'Drowned Acolyte', hp: [30, 36], art: 'acolyte', scale: 1,
    flavor: 'Baptised one tide too many.',
    moves: [
      { kind: 'attack', dmg: 8, weight: 3, label: 'Cold Hands' },
      { kind: 'heal', n: 8, weight: 1, noRepeat: 2, label: 'Drink Deep' },
      { kind: 'attackDebuff', dmg: 5, status: 'echo', n: 3, weight: 2, label: 'Lungful of Bells' },
    ],
  },
  'iron-confessor': {
    name: 'Iron Confessor', hp: [56, 64], art: 'confessor', scale: 1.25, elite: true,
    flavor: 'Confess, and it will only take the truth.',
    moves: [
      { kind: 'attack', dmg: 13, weight: 3, first: true, label: 'Verdict' },
      { kind: 'block', n: 14, weight: 2, label: 'Sealed Grille' },
      { kind: 'attack', dmg: 6, hits: 3, weight: 2, label: 'Three Questions' },
      { kind: 'buff', status: 'resonance', n: 2, weight: 1, noRepeat: 2, label: 'Absolution Denied' },
    ],
  },
  'bell-widow': {
    name: 'The Bell Widow', hp: [50, 58], art: 'widow', scale: 1.2, elite: true,
    flavor: 'She married the tower. The tower is not well.',
    moves: [
      { kind: 'summon', id: 'moth-cantor', weight: 2, first: true, noRepeat: 1, label: 'Call the Moths' },
      { kind: 'attack', dmg: 12, weight: 3, label: 'Veil Lash' },
      { kind: 'debuff', status: 'cracked', n: 2, weight: 2, label: 'Unveil' },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2, label: 'Widow’s Knitting' },
    ],
  },
  'drowned-bellringer': {
    name: 'Drowned Bellringer', hp: [32, 38], art: 'bellringer', scale: 1.05,
    flavor: 'He still pulls the rope. The rope still pulls back.',
    moves: [
      { kind: 'curse', n: 1, weight: 2, first: true, noRepeat: 2, label: 'Waterlogged!' },
      { kind: 'attack', dmg: 10, weight: 3, label: 'Dead Pull' },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2, label: 'Slack and Snap' },
    ],
  },
  'cistern-leech': {
    name: 'Cistern Leech', hp: [26, 32], art: 'leech', scale: 0.95,
    flavor: 'It drinks the tower’s tears and asks for seconds.',
    moves: [
      { kind: 'attackDebuff', dmg: 6, status: 'echo', n: 3, weight: 2, first: true, label: 'Latch On' },
      { kind: 'heal', n: 9, weight: 2, noRepeat: 2, label: 'Drink Deep' },
      { kind: 'attack', dmg: 9, weight: 3, label: 'Thrash' },
    ],
  },
  'choirmaster': {
    name: 'The Choirmaster', hp: [62, 70], art: 'choirmaster', scale: 1.3, elite: true,
    flavor: 'Every voice in the tower takes its cue from his raised hand.',
    moves: [
      { kind: 'summon', id: 'hollow-chorister', weight: 2, first: true, noRepeat: 1, label: 'Raise the Choir' },
      { kind: 'attack', dmg: 6, hits: 3, weight: 3, label: 'Staccato' },
      { kind: 'curse', n: 1, weight: 2, noRepeat: 2, label: 'A Drowned Verse' },
      { kind: 'buff', status: 'resonance', n: 2, weight: 1, noRepeat: 2, label: 'Crescendo' },
    ],
  },
  'bellmother': {
    name: 'THE BELLMOTHER', hp: [138, 138], art: 'bellmother', scale: 1.9, boss: true,
    flavor: 'The ninth bell was never cast. She cast herself.',
    moves: [
      { kind: 'attack', dmg: 14, weight: 3, first: true, label: 'Mother’s Toll' },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2, label: 'Children, Children' },
      { kind: 'block', n: 18, weight: 2, label: 'Bronze Womb' },
      { kind: 'debuff', status: 'swaying', n: 2, weight: 1, label: 'The Tower Sways' },
      { kind: 'buff', status: 'resonance', n: 3, weight: 2, below: 0.55, noRepeat: 2, label: 'She Learns Your Name' },
      { kind: 'attack', dmg: 22, weight: 2, below: 0.35, label: 'FINAL PEAL' },
    ],
  },
};

// Encounter tables by map row depth (0 = ground floor).
export function encounterFor(row, elite, rng) {
  if (elite) return [rng.pick(['iron-confessor', 'bell-widow', 'choirmaster'])];
  const early = [['hollow-chorister'], ['rope-wraith'], ['moth-cantor', 'moth-cantor'],
    ['hollow-chorister', 'moth-cantor'], ['cistern-leech']];
  const mid = [['cracked-gargoyle'], ['drowned-acolyte', 'moth-cantor'],
    ['rope-wraith', 'hollow-chorister'], ['cracked-gargoyle', 'moth-cantor'],
    ['drowned-acolyte', 'drowned-acolyte'], ['drowned-bellringer'],
    ['cistern-leech', 'moth-cantor']];
  const late = [['cracked-gargoyle', 'rope-wraith'], ['drowned-acolyte', 'hollow-chorister', 'moth-cantor'],
    ['cracked-gargoyle', 'drowned-acolyte'], ['rope-wraith', 'rope-wraith', 'moth-cantor'],
    ['drowned-bellringer', 'cistern-leech'], ['drowned-bellringer', 'hollow-chorister']];
  const table = row <= 2 ? early : row <= 6 ? mid : late;
  return rng.pick(table).slice();
}
