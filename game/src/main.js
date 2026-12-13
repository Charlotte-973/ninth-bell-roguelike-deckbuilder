// main.js — NINTH BELL's conductor: owns the game state, routes clicks and
// keys to the engine (combat.js / run.js), turns engine events into floating
// damage numbers, shakes and bell sounds, and moves between screens.
// The complete loop: map of 11 floors -> intent-driven card combat (hand,
// deck, 3 energy, the Peal Chain combo meter: same type back to back hits
// harder, switching type breaks it) -> draft 1 of 3 from 46 cards ->
// elites, shops, rests, 17 relics, curses -> the Bellmother.
// ?shot=combat|map|reward|boss&seed=N loads a staged mid-run scene — the
// game's own code rendering itself, which is how the screenshots were taken.

import { cardOf } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { RELICS } from './relics.js';
import {
  newRun, enterNode, rollCardRewards, rollRelic, grantRelic,
  fightGold, rollShop, EVENTS,
} from './run.js';
import { startCombat, playCard, endTurn, canPlay } from './combat.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const root = document.getElementById('app');
const status = document.getElementById('status');

const G = {
  screen: 'title', run: null, combat: null,
  selected: null, busy: false, overlay: null, picker: null,
  reward: null, shop: null, event: null, eventResult: null, treasure: null,
  message: '', floaters: [], shake: [], muted: false,
  best: loadBest(), combatKind: 'battle',
};

function loadBest() {
  try { return JSON.parse(localStorage.getItem('ninth-bell-best')) || null; }
  catch { return null; }
}
function saveBest() {
  const prev = G.best || { floor: 0, runs: 0, wins: 0 };
  G.best = {
    floor: Math.max(prev.floor, G.run.floor),
    runs: prev.runs + 1,
    wins: prev.wins + (G.screen === 'victory' ? 1 : 0),
  };
  try { localStorage.setItem('ninth-bell-best', JSON.stringify(G.best)); } catch { /* private mode */ }
}

function draw() {
  render(G, root);
  status.textContent = G.message || G.screen;
}

// ---------- fit the 1280x720 stage into any window ----------
function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  root.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fit);
fit();

// ---------- event -> juice ----------
let floaterId = 1;
function showEvents(events) {
  const names = { cracked: '💥 Cracked', muffled: '🔇 Muffled', echo: '🌀 Echo',
    resonance: '🔊 Resonance', swaying: '🌊 Swaying', immune: 'Earplugs!' };
  for (const ev of events) {
    const x = 32 + Math.random() * 36;
    const add = (who, text, cls) => G.floaters.push({ id: floaterId++, who, text, cls, x });
    if (ev.kind === 'dmg') {
      if (ev.amount > 0) add(ev.who, `-${ev.amount}`, 'dmg');
      if (ev.blocked > 0) add(ev.who, `🛡️ ${ev.blocked}`, 'blocked');
      if (ev.amount > 0) {
        G.shake.push(ev.who);
        if (ev.who === 'player') sfx.hurt(); else sfx.attack();
      } else if (ev.blocked > 0) sfx.block();
    } else if (ev.kind === 'block' && ev.amount > 0) {
      add(ev.who, `🛡️ +${ev.amount}`, 'block');
    } else if (ev.kind === 'heal' && ev.amount > 0) {
      add(ev.who, `+${ev.amount} ❤️`, 'heal'); sfx.heal();
    } else if (ev.kind === 'status') {
      add(ev.who, ev.status === 'immune' ? names.immune : `${names[ev.status] || ev.status} +${ev.amount}`, 'status');
    } else if (ev.kind === 'die') {
      sfx.enemyDie();
      G.message = `${ev.name} falls silent.`;
    } else if (ev.kind === 'power') {
      sfx.power();
    } else if (ev.kind === 'energy') {
      add('player', `⚡ +${ev.amount}`, 'block');
    } else if (ev.kind === 'chain') {
      if (ev.value >= 2) add('player', `🔔 CHAIN ×${ev.value}`, 'status');
    } else if (ev.kind === 'curse') {
      add('player', '🌊 WATERLOGGED!', 'dmg'); sfx.hurt();
    } else if (ev.kind === 'summon') {
      G.message = `${ev.name} answers the call!`;
    } else if (ev.kind === 'enemyAct') {
      G.message = `${enemyName(ev.who)} — ${ev.label}!`;
    }
  }
  const ids = new Set(G.floaters.map(f => f.id));
  setTimeout(() => {
    G.floaters = G.floaters.filter(f => !ids.has(f.id));
    G.shake = [];
    if (G.screen === 'combat') draw();
  }, 1250);
}
function enemyName(uid) {
  return G.combat?.enemies.find(e => e.uid === uid)?.name || 'The enemy';
}

// ---------- run flow ----------
function startRun(seed = (Math.random() * 1e9) | 0) {
  G.run = newRun(seed);
  G.combat = null; G.selected = null; G.overlay = null;
  G.screen = 'map';
  G.message = '';
  draw();
}

function gotoNode(node) {
  const run = G.run;
  enterNode(run, node);
  G.selected = null;
  switch (node.type) {
    case 'battle': case 'elite': case 'boss': {
      G.combatKind = node.type;
      const ids = node.type === 'boss' ? ['bellmother']
        : encounterFor(node.row, node.type === 'elite', run.rng);
      G.combat = startCombat(run, ids, run.rng);
      G.screen = 'combat';
      G.message = node.type === 'boss'
        ? 'THE BELLMOTHER: “Little ringer. Come and be rung.”'
        : `${G.combat.enemies.map(e => e.name).join(' and ')} — ${G.combat.enemies[0].flavor}`;
      sfx.endTurn();
      break;
    }
    case 'shop':
      G.shop = rollShop(run); G.screen = 'shop'; sfx.gold(); break;
    case 'rest':
      G.screen = 'rest'; break;
    case 'event':
      G.event = run.rng.pick(EVENTS); G.eventResult = null; G.screen = 'event'; break;
    case 'treasure': {
      G.treasure = rollRelic(run);
      if (G.treasure) grantRelic(run, G.treasure);
      else run.gold += 75;
      G.screen = 'treasure'; sfx.power();
      break;
    }
  }
  draw();
}

function finishCombatIfOver() {
  const c = G.combat, run = G.run;
  if (!c.over) return false;
  G.busy = true;
  run.kills += c.enemies.filter(e => e.dead).length;
  setTimeout(() => {
    G.busy = false;
    if (!c.won) {
      G.screen = 'defeat'; saveBest(); sfx.defeat(); draw(); return;
    }
    if (G.combatKind === 'boss') {
      G.screen = 'victory'; saveBest(); sfx.victory(); draw(); return;
    }
    if (run.relics.includes('saints-knuckle')) {
      run.hp = Math.min(run.maxHp, run.hp + 4);
    }
    const elite = G.combatKind === 'elite';
    const gold = fightGold(run, elite, false);
    run.gold += gold;
    const relic = elite ? rollRelic(run) : null;
    if (relic) grantRelic(run, relic);
    G.reward = {
      title: elite ? 'Elite Silenced!' : 'Victory!',
      sub: `The floor is quiet. You gather 🪙 ${gold} gold` +
        (run.relics.includes('saints-knuckle') ? ' and the Saint’s Knuckle knits you back together (+4 ❤️).' : '.'),
      cards: rollCardRewards(run, elite),
      relic,
    };
    G.screen = 'reward';
    sfx.gold();
    draw();
  }, 1050);
  return true;
}

function tryPlayCard(handIdx, targetUid = null) {
  const c = G.combat, run = G.run;
  if (!c || G.busy || c.over) return;
  const entry = c.hand[handIdx];
  if (!entry || !canPlay(c, entry)) { G.message = 'Not enough energy for that card.'; draw(); return; }
  const card = cardOf(entry);
  if (card.target === 'enemy' && targetUid === null &&
      c.enemies.filter(e => !e.dead).length > 1) {
    G.selected = G.selected === handIdx ? null : handIdx;
    sfx.click(); draw(); return;
  }
  const events = playCard(run, c, handIdx, targetUid, run.rng);
  if (!events) return;
  run.cardsPlayed++;
  G.selected = null;
  G.message = `You play ${card.name}.`;
  sfx.playCard();
  showEvents(events);
  draw();
  finishCombatIfOver();
}

function doEndTurn() {
  const c = G.combat, run = G.run;
  if (!c || G.busy || c.over) return;
  G.selected = null;
  G.busy = true;
  run.turnsTaken++;
  G.message = 'The tower answers…';
  sfx.endTurn();
  draw();
  setTimeout(() => {
    const events = endTurn(run, c, run.rng);
    G.busy = false;
    if (!c.over) G.message = `Turn ${c.turn}. The bells lean closer.`;
    showEvents(events);
    sfx.draw();
    draw();
    finishCombatIfOver();
  }, 620);
}

// ---------- actions ----------
const actions = {
  'new-run': () => { sfx.click(); startRun(); },
  'title': () => { G.screen = 'title'; draw(); },
  'help': () => { G.overlay = 'help'; draw(); },
  'deck': () => { if (G.run) { G.overlay = 'deck'; draw(); } },
  'mute': () => { G.muted = !G.muted; setMuted(G.muted); draw(); },
  'close-overlay': (arg, ev) => {
    // Clicking inside the box shouldn't close it; the button and backdrop do.
    if (ev.target.closest('.overlay-box') && !ev.target.closest('button')) return;
    if (ev.target.closest('.overlay-box') && ev.target.closest('.card')) return;
    G.overlay = null; G.picker = null; draw();
  },
  'node': id => {
    const node = G.run.map.nodes[Number(id)];
    sfx.click();
    gotoNode(node);
  },
  'card': idx => tryPlayCard(Number(idx)),
  'enemy': uid => {
    if (G.selected !== null) tryPlayCard(G.selected, Number(uid));
  },
  'end-turn': () => doEndTurn(),
  'reward-card': idx => {
    const entry = G.reward.cards[Number(idx)];
    G.run.deck.push(entry);
    G.message = '';
    G.screen = 'map'; sfx.power(); draw();
  },
  'reward-skip': () => { G.screen = 'map'; draw(); },
  'leave': () => { G.screen = 'map'; sfx.click(); draw(); },
  'shop-card': idx => {
    const item = G.shop.cards[Number(idx)];
    if (item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price; item.sold = true;
    G.run.deck.push(item.entry); sfx.gold(); draw();
  },
  'shop-relic': () => {
    const item = G.shop.relic;
    if (!item || item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price; item.sold = true;
    grantRelic(G.run, item.id); sfx.power(); draw();
  },
  'shop-heal': () => {
    const item = G.shop.heal;
    if (item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price; item.sold = true;
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + item.amount); sfx.heal(); draw();
  },
  'shop-remove': () => {
    if (G.run.gold < G.run.shopRemovePrice) return;
    G.picker = { mode: 'remove', paid: true };
    G.overlay = 'picker'; draw();
  },
  'rest-heal': () => {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + Math.round(G.run.maxHp * 0.3));
    sfx.heal(); G.screen = 'map'; draw();
  },
  'rest-upgrade': () => {
    G.picker = { mode: 'upgrade' };
    G.overlay = 'picker'; draw();
  },
  'pick-card': idx => {
    const i = Number(idx);
    if (G.picker.mode === 'upgrade') {
      G.run.deck[i].up = true;
      sfx.power();
      G.overlay = null; G.picker = null;
      G.screen = 'map';
    } else {
      G.run.gold -= G.run.shopRemovePrice;
      G.run.shopRemovePrice += 25;
      G.run.deck.splice(i, 1);
      sfx.click();
      G.overlay = null; G.picker = null;
    }
    draw();
  },
  'event-choice': idx => {
    const choice = G.event.choices[Number(idx)];
    G.eventResult = choice.apply(G.run);
    if (G.run.hp <= 0) G.run.hp = 1; // events wound, they don't end runs
    sfx.click(); draw();
  },
};

root.addEventListener('click', ev => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const [name, arg] = el.dataset.action.split(':');
  actions[name]?.(arg, ev);
});

window.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    if (G.overlay) { G.overlay = null; G.picker = null; draw(); }
    else if (G.selected !== null) { G.selected = null; draw(); }
    return;
  }
  if (G.screen !== 'combat' || G.overlay) return;
  if (ev.key >= '1' && ev.key <= '9') tryPlayCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
    ev.preventDefault();
    doEndTurn();
  }
});

// ---------- staged scenes for screenshots (?shot=…) ----------
function stagedScene(shot, seed) {
  const run = newRun(seed);
  G.run = run;
  run.deck.push(
    { id: 'splinter-note', up: true }, { id: 'lantern-swing', up: false },
    { id: 'triple-peal', up: false }, { id: 'echo-seed', up: false },
    { id: 'wall-of-sound', up: false }, { id: 'warm-up', up: false },
    { id: 'chain-ringer', up: true }, { id: 'cathedral-peal', up: false },
    { id: 'held-note', up: false }, { id: 'crescendo', up: false },
  );
  run.relics.push('tide-chime', 'iron-clapper', 'moth-lantern',
    'metronome-heart', 'funeral-drum');

  if (shot === 'map') {
    // Walk a plausible path so the map shows visited rooms and live choices.
    let node = run.map.nodes.find(n => n.row === 0);
    for (let step = 0; step < 5 && node; step++) {
      enterNode(run, node);
      const kids = node.children.map(id => run.map.nodes[id])
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node = kids[step === 2 && kids[1] ? 1 : 0];
    }
    run.hp = 54; run.gold = 187;
    run.relics.push('undertow-bell', 'salt-pouch');
    G.screen = 'map';
    draw();
    return;
  }
  if (shot === 'reward') {
    run.floor = 7; run.hp = 47; run.gold = 203;
    grantRelic(run, 'cracked-clapper');
    G.reward = {
      title: 'Elite Silenced!',
      sub: 'The Choirmaster lowers his hand at last. You gather 🪙 72 gold — draft 1 of 3:',
      cards: [{ id: 'cathedral-peal', up: false }, { id: 'bellfounders-oath', up: false },
        { id: 'crescendo', up: true }],
      relic: 'cracked-clapper',
    };
    G.screen = 'reward';
    draw();
    return;
  }
  // combat / boss: a rich mid-fight moment
  const boss = shot === 'boss';
  run.floor = boss ? 11 : 6;
  run.hp = boss ? 41 : 58;
  run.gold = boss ? 96 : 164;
  G.combatKind = boss ? 'boss' : 'elite';
  G.combat = startCombat(run,
    boss ? ['bellmother'] : ['choirmaster', 'hollow-chorister'], run.rng);
  const c = G.combat;
  c.turn = boss ? 7 : 4;
  c.energy = 3;
  c.hand = (boss
    ? ['cathedral-peal', 'twin-clappers', 'held-note', 'sodden-sleeves', 'waterlogged']
    : ['chain-ringer', 'twin-clappers', 'cathedral-peal', 'held-note', 'waterlogged']
  ).map(id => ({ id, up: id === 'chain-ringer' }));
  // Mid-peal: three Attacks in a row built this Chain. One more Attack
  // swings at ×4 — play Held Note instead and the Chain breaks to zero.
  c.chain = { value: boss ? 2 : 3, lastType: 'Attack', played: boss ? 2 : 3 };
  c.drawPile = run.deck.slice(0, 9);
  c.discardPile = run.deck.slice(9, 15);
  c.player.block = boss ? 11 : 8;
  c.player.statuses.resonance = boss ? 3 : 2;
  c.powers = ['tolling-stance'];
  if (boss) {
    c.enemies[0].hp = 62; // under 55%: Phase II, new moves unlock
    c.enemies[0].statuses.cracked = 2;
    c.enemies[0].statuses.echo = 6;
    c.enemies[0].statuses.resonance = 3;
    c.enemies[0].intent = ENEMIES.bellmother.moves[5]; // FINAL PEAL 22
    G.message = 'THE BELLMOTHER: “Little ringer. Come and be rung.”';
    G.selected = 0; // Cathedral Peal raised at Chain ×2
  } else {
    c.enemies[0].hp = 52;
    c.enemies[0].statuses.cracked = 1;
    c.enemies[0].statuses.echo = 3;
    c.enemies[0].intent = ENEMIES.choirmaster.moves[1]; // Staccato 6x3
    c.enemies[1].hp = 21;
    c.enemies[1].statuses.resonance = 2;
    c.enemies[1].intent = ENEMIES['hollow-chorister'].moves[1]; // 4x2
    G.message = 'PEAL CHAIN ×3 — one more Attack swings +4/hit. Switch type and it breaks!';
    G.selected = 2; // Cathedral Peal raised, targets lit, LETHAL previewed
  }
  G.screen = 'combat';
  draw();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stagedScene(shot, Number(params.get('seed') || 14));
else draw();
