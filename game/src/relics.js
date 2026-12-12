// relics.js — chime relics: passive treasures that bend a run's rules.
// combat.js and run.js read these ids at the moments named in each text.

export const RELICS = {
  'brass-ear': {
    name: 'Brass Ear', icon: '👂', price: 0,
    text: 'Start each fight with 6 Block. (Your starting relic.)',
  },
  'tide-chime': {
    name: 'Tide Chime', icon: '🌊', price: 150,
    text: 'Gain 1 extra Energy on your first turn of each fight.',
  },
  'moth-lantern': {
    name: 'Moth Lantern', icon: '🏮', price: 160,
    text: 'Draw 1 extra card on your first turn of each fight.',
  },
  'iron-clapper': {
    name: 'Iron Clapper', icon: '🔨', price: 170,
    text: 'Start each fight with 1 Resonance.',
  },
  'saints-knuckle': {
    name: 'Saint’s Knuckle', icon: '🦴', price: 140,
    text: 'Heal 4 HP after every fight you win.',
  },
  'gilded-rope': {
    name: 'Gilded Rope', icon: '🪢', price: 130,
    text: 'Gain 25% more gold from fights.',
  },
  'second-heart': {
    name: 'Second Heart', icon: '❤️', price: 180,
    text: 'Raise your max HP by 12 and heal 12.',
  },
  'echo-jar': {
    name: 'Echo Jar', icon: '🫙', price: 150,
    text: 'At the start of each fight, apply 3 Echo to ALL enemies.',
  },
  'pilgrim-bell': {
    name: 'Pilgrim’s Bell', icon: '🔔', price: 190,
    text: 'Your Block no longer fades at the start of your turn.',
  },
  'wax-earplugs': {
    name: 'Wax Earplugs', icon: '🕯️', price: 120,
    text: 'You cannot gain Muffled or Swaying.',
  },
};

export const RELIC_IDS = Object.keys(RELICS).filter(id => id !== 'brass-ear');
