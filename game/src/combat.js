// combat.js — the fight engine: energy, hands, Block, statuses, enemy
// intents, the Peal Chain combo meter and turn order. It mutates the run/combat state and returns a list
// of events (damage dealt, Block gained, deaths…) that main.js turns into
// floating numbers, shakes and sounds. No DOM in here.

import { cardOf, isExhaust, isRetain } from './cards.js';
import { ENEMIES } from './enemies.js';
import { newChain, advanceChain, chainBonus, CHAIN_MAX } from './peal-chain-combo-meter.js';

let uidCounter = 1;

export function makeEnemy(defId, rng, hpScale = 1) {
  const def = ENEMIES[defId];
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * hpScale);
  return {
    uid: uidCounter++, defId, name: def.name, art: def.art, scale: def.scale,
    flavor: def.flavor, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    statuses: { cracked: 0, muffled: 0, echo: 0, resonance: 0 },
    intent: null, lastMove: -1, repeat: 0, dead: false,
  };
}

export function startCombat(run, enemyIds, rng) {
  const c = {
    enemies: enemyIds.map(id => makeEnemy(id, rng)),
    drawPile: rng.shuffle(run.deck.map(e => ({ ...e }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: run.relics.includes('fourth-rope') ? 4 : 3, turn: 0,
    chain: newChain(run.relics.includes('metronome-heart') ? 2 : 0),
    chainBonusNow: 0,
    player: { block: 0, statuses: { resonance: 0, muffled: 0, swaying: 0, echo: 0, cracked: 0 } },
    powers: [], log: [], over: false, won: false,
  };
  if (run.relics.includes('brass-ear')) c.player.block += 6;
  if (run.relics.includes('iron-clapper')) c.player.statuses.resonance += 1;
  if (run.relics.includes('echo-jar')) for (const e of c.enemies) e.statuses.echo += 3;
  if (run.relics.includes('undertow-bell')) for (const e of c.enemies) e.statuses.cracked += 1;
  for (const e of c.enemies) chooseIntent(e, rng, true);
  beginPlayerTurn(run, c, rng, true);
  return c;
}

export function drawCards(c, n, events) {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = c.discardPile; c.discardPile = [];
      // reshuffle in place (Fisher–Yates with Math.random is fine here:
      // the run seed already decided the deck's contents)
      for (let j = c.drawPile.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [c.drawPile[j], c.drawPile[k]] = [c.drawPile[k], c.drawPile[j]];
      }
      events?.push({ kind: 'shuffle' });
    }
    c.hand.push(c.drawPile.pop());
    events?.push({ kind: 'draw' });
  }
}

function beginPlayerTurn(run, c, rng, first = false) {
  c.turn++;
  if (!first) c.chain = newChain(0); // the peal resets; rebuild it in order
  c.chainBonusNow = 0;
  const events = [];
  if (!run.relics.includes('pilgrim-bell')) c.player.block = 0;
  // Echo ticks on the player, then fades by one.
  if (c.player.statuses.echo > 0) {
    hurtPlayer(run, c, c.player.statuses.echo, events, true);
    c.player.statuses.echo--;
  }
  c.energy = c.maxEnergy + (first && run.relics.includes('tide-chime') ? 1 : 0);
  for (const p of c.powers) {
    if (p === 'tolling-stance') gainBlock(run, c, 4, events);
    if (p === 'tolling-stance+') gainBlock(run, c, 6, events);
    if (p === 'rising-tide') {
      c.player.statuses.resonance += 1;
      events.push({ kind: 'status', who: 'player', status: 'resonance', amount: 1 });
    }
    if (p === 'metronome') c.chain.value = Math.min(CHAIN_MAX, c.chain.value + 2);
    if (p === 'metronome+') c.chain.value = Math.min(CHAIN_MAX, c.chain.value + 3);
  }
  const extraDraw = c.powers.filter(p => p === 'perfect-pitch').length;
  drawCards(c, 5 + extraDraw + (first && run.relics.includes('moth-lantern') ? 1 : 0), events);
  return events;
}

export function gainBlock(run, c, n, events) {
  let amount = n;
  if (c.player.statuses.swaying > 0) amount = Math.floor(amount * 0.75);
  c.player.block += amount;
  events?.push({ kind: 'block', who: 'player', amount });
  return amount;
}

function hurtPlayer(run, c, raw, events, piercing = false) {
  let dmg = raw;
  let blocked = 0;
  if (!piercing && c.player.block > 0) {
    blocked = Math.min(c.player.block, dmg);
    c.player.block -= blocked;
    dmg -= blocked;
  }
  run.hp = Math.max(0, run.hp - dmg);
  events?.push({ kind: 'dmg', who: 'player', amount: dmg, blocked });
  if (run.hp <= 0) { c.over = true; c.won = false; }
  return dmg;
}

function hurtEnemy(c, enemy, raw, events) {
  let dmg = raw;
  let blocked = 0;
  if (enemy.block > 0) {
    blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  events?.push({ kind: 'dmg', who: enemy.uid, amount: dmg, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    events?.push({ kind: 'die', who: enemy.uid, name: enemy.name });
  }
  if (c.enemies.every(e => e.dead)) { c.over = true; c.won = true; }
  return dmg;
}

/** Damage one hit from the player, with Resonance/Muffled/Cracked folded in. */
function playerHit(run, c, enemy, base, events) {
  let dmg = base + c.player.statuses.resonance + (c.chainBonusNow || 0);
  if (c.player.statuses.muffled > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.statuses.cracked > 0) dmg = Math.floor(dmg * 1.5);
  return hurtEnemy(c, enemy, Math.max(0, dmg), events);
}

export function canPlay(c, entry) {
  const card = cardOf(entry);
  return !c.over && card.type !== 'Curse' && card.cost <= c.energy;
}

/** Play hand[handIdx] at targetUid (or null). Returns events, or null if illegal. */
export function playCard(run, c, handIdx, targetUid, rng) {
  const entry = c.hand[handIdx];
  if (!entry) return null;
  const card = cardOf(entry);
  if (card.type === 'Curse' || card.cost > c.energy || c.over) return null;
  const target = c.enemies.find(e => e.uid === targetUid && !e.dead)
    || c.enemies.find(e => !e.dead);
  if (card.target === 'enemy' && !target) return null;

  const events = [{ kind: 'play', name: card.name, type: card.type }];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  // The Peal Chain: same type as last card grows it, switching breaks it.
  const chainValue = advanceChain(c.chain, card.type,
    c.powers.includes('bellfounders-oath'));
  c.chainBonusNow = card.type === 'Attack'
    ? chainBonus(chainValue, run.relics.includes('cracked-clapper') ? 1 : 0) : 0;
  if (chainValue > 0) events.push({ kind: 'chain', value: chainValue });

  let lastDmg = null; // for {hits:n}
  for (const op of card.ops) {
    if (op.dmg !== undefined) {
      lastDmg = () => playerHit(run, c, target, op.dmg, events);
      lastDmg();
    } else if (op.dmgAll !== undefined) {
      lastDmg = () => { for (const e of c.enemies.filter(e => !e.dead)) playerHit(run, c, e, op.dmgAll, events); };
      lastDmg();
    } else if (op.hits !== undefined) {
      for (let i = 1; i < op.hits && lastDmg; i++) {
        if (card.target === 'enemy' && target.dead) break;
        lastDmg();
      }
    } else if (op.dmgFromBlock !== undefined) {
      playerHit(run, c, target, c.player.block * op.dmgFromBlock, events);
    } else if (op.bonusIfCracked !== undefined) {
      if (target && !target.dead && target.statuses.cracked > 0) {
        playerHit(run, c, target, op.bonusIfCracked, events);
      }
    } else if (op.block !== undefined) {
      const chainBlock = card.type === 'Skill'
        ? chainBonus(c.chain.value, run.relics.includes('cracked-clapper') ? 1 : 0) : 0;
      gainBlock(run, c, op.block + chainBlock, events);
    } else if (op.blockPerEnemy !== undefined) {
      gainBlock(run, c, op.blockPerEnemy * c.enemies.filter(e => !e.dead).length, events);
    } else if (op.draw !== undefined) {
      drawCards(c, op.draw, events);
    } else if (op.energy !== undefined) {
      c.energy += op.energy;
      events.push({ kind: 'energy', amount: op.energy });
    } else if (op.heal !== undefined) {
      const healed = Math.min(run.maxHp - run.hp, op.heal);
      run.hp += healed;
      events.push({ kind: 'heal', who: 'player', amount: healed });
    } else if (op.cracked !== undefined || op.muffled !== undefined || op.echo !== undefined) {
      const status = op.cracked !== undefined ? 'cracked' : op.muffled !== undefined ? 'muffled' : 'echo';
      const n = op[status];
      const victims = op.all ? c.enemies.filter(e => !e.dead) : (target && !target.dead ? [target] : []);
      for (const v of victims) {
        v.statuses[status] += n;
        events.push({ kind: 'status', who: v.uid, status, amount: n });
      }
    } else if (op.resonance !== undefined) {
      c.player.statuses.resonance += op.resonance;
      events.push({ kind: 'status', who: 'player', status: 'resonance', amount: op.resonance });
    } else if (op.dmgChain !== undefined) {
      if (target && !target.dead && c.chain.value > 0) {
        const saved = c.chainBonusNow; c.chainBonusNow = 0;
        playerHit(run, c, target, op.dmgChain * c.chain.value, events);
        c.chainBonusNow = saved;
      }
    } else if (op.blockChain !== undefined) {
      if (c.chain.value > 0) gainBlock(run, c, op.blockChain * c.chain.value, events);
    } else if (op.gainChain !== undefined) {
      c.chain.value = Math.min(CHAIN_MAX, c.chain.value + op.gainChain);
      events.push({ kind: 'chain', value: c.chain.value });
    } else if (op.drawIfChain !== undefined) {
      if (c.chain.value >= op.drawIfChain) drawCards(c, 1, events);
    } else if (op.selfHurt !== undefined) {
      hurtPlayer(run, c, op.selfHurt, events, true);
    } else if (op.curseDiscard !== undefined) {
      for (let i = 0; i < op.curseDiscard; i++) c.discardPile.push({ id: 'waterlogged', up: false });
      events.push({ kind: 'curse', amount: op.curseDiscard });
    } else if (op.purgeCurse !== undefined) {
      const i = c.hand.findIndex(e => cardOf(e).type === 'Curse');
      if (i >= 0) {
        c.exhaustPile.push(c.hand.splice(i, 1)[0]);
        c.energy += 1;
        events.push({ kind: 'energy', amount: 1 });
      }
    } else if (op.dmgAllPerExhaust !== undefined) {
      const base = op.dmgAllPerExhaust * c.exhaustPile.length;
      const saved = c.chainBonusNow; c.chainBonusNow = 0;
      for (const e of c.enemies.filter(e => !e.dead)) playerHit(run, c, e, base, events);
      c.chainBonusNow = saved;
    } else if (op.cleanse !== undefined) {
      c.player.statuses.muffled = 0;
      c.player.statuses.swaying = 0;
      events.push({ kind: 'status', who: 'player', status: 'immune', amount: 0 });
    } else if (op.power !== undefined) {
      c.powers.push(op.power);
      events.push({ kind: 'power', power: op.power });
    }
    if (c.over) break;
  }

  c.chainBonusNow = 0;
  if (isExhaust(entry)) {
    c.exhaustPile.push(entry);
    if (run.relics.includes('salt-pouch') && run.hp > 0) {
      const healed = Math.min(run.maxHp - run.hp, 2);
      run.hp += healed;
      if (healed > 0) events.push({ kind: 'heal', who: 'player', amount: healed });
    }
  } else c.discardPile.push(entry);
  // Funeral Drum: every 3rd card this turn tolls for everyone.
  if (run.relics.includes('funeral-drum') && !c.over && c.chain.played % 3 === 0) {
    for (const e of c.enemies.filter(e => !e.dead)) hurtEnemy(c, e, 4, events);
    events.push({ kind: 'chain', value: c.chain.value });
  }
  return events;
}

/** End the player's turn: discard, enemies act on their intents, new turn. */
export function endTurn(run, c, rng) {
  const events = [{ kind: 'endTurn' }];
  const kept = [];
  for (const entry of c.hand) {
    if (isRetain(entry)) kept.push(entry);
    else c.discardPile.push(entry);
  }
  c.hand = kept;
  // Player's timed statuses fade.
  for (const s of ['muffled', 'swaying', 'cracked']) {
    if (c.player.statuses[s] > 0) c.player.statuses[s]--;
  }

  for (const enemy of c.enemies) {
    if (c.over) break;
    if (enemy.dead) continue;
    enemy.block = 0;
    if (enemy.statuses.echo > 0) {
      hurtEnemy(c, enemy, enemy.statuses.echo, events);
      enemy.statuses.echo--;
      if (enemy.dead) continue;
    }
    actOnIntent(run, c, enemy, rng, events);
    for (const s of ['cracked', 'muffled']) {
      if (enemy.statuses[s] > 0) enemy.statuses[s]--;
    }
    if (!enemy.dead) chooseIntent(enemy, rng, false);
  }

  if (!c.over) events.push(...beginPlayerTurn(run, c, rng));
  return events;
}

function actOnIntent(run, c, enemy, rng, events) {
  const move = enemy.intent;
  if (!move) return;
  events.push({ kind: 'enemyAct', who: enemy.uid, label: move.label });
  const applyToPlayer = (status, n) => {
    if ((status === 'muffled' || status === 'swaying') && run.relics.includes('wax-earplugs')) {
      events.push({ kind: 'status', who: 'player', status: 'immune', amount: 0 });
      return;
    }
    c.player.statuses[status] = (c.player.statuses[status] || 0) + n;
    events.push({ kind: 'status', who: 'player', status, amount: n });
  };
  switch (move.kind) {
    case 'attack':
    case 'attackDebuff': {
      const hits = move.hits || 1;
      for (let i = 0; i < hits; i++) {
        let dmg = move.dmg + enemy.statuses.resonance;
        if (enemy.statuses.muffled > 0) dmg = Math.floor(dmg * 0.75);
        if (c.player.statuses.cracked > 0) dmg = Math.floor(dmg * 1.5);
        hurtPlayer(run, c, Math.max(0, dmg), events);
        if (c.over) return;
      }
      if (move.kind === 'attackDebuff') applyToPlayer(move.status, move.n);
      break;
    }
    case 'block':
      enemy.block += move.n;
      events.push({ kind: 'block', who: enemy.uid, amount: move.n });
      break;
    case 'buff':
      enemy.statuses[move.status] += move.n;
      events.push({ kind: 'status', who: enemy.uid, status: move.status, amount: move.n });
      break;
    case 'debuff':
      applyToPlayer(move.status, move.n);
      break;
    case 'heal': {
      const healed = Math.min(enemy.maxHp - enemy.hp, move.n);
      enemy.hp += healed;
      events.push({ kind: 'heal', who: enemy.uid, amount: healed });
      break;
    }
    case 'curse': {
      for (let i = 0; i < (move.n || 1); i++) c.discardPile.push({ id: 'waterlogged', up: false });
      events.push({ kind: 'curse', amount: move.n || 1 });
      break;
    }
    case 'summon': {
      if (c.enemies.filter(e => !e.dead).length < 3) {
        const summoned = makeEnemy(move.id, rng);
        chooseIntent(summoned, rng, true);
        c.enemies.push(summoned);
        events.push({ kind: 'summon', who: summoned.uid, name: summoned.name });
      } else {
        enemy.block += 10;
        events.push({ kind: 'block', who: enemy.uid, amount: 10 });
      }
      break;
    }
  }
}

export function chooseIntent(enemy, rng, first) {
  const def = ENEMIES[enemy.defId];
  let moves = def.moves.filter(m =>
    m.below === undefined || enemy.hp / enemy.maxHp <= m.below);
  if (first) {
    const opener = moves.find(m => m.first);
    if (opener) { enemy.intent = opener; enemy.lastMove = def.moves.indexOf(opener); enemy.repeat = 1; return; }
  }
  moves = moves.filter(m => {
    const idx = def.moves.indexOf(m);
    return !(idx === enemy.lastMove && m.noRepeat && enemy.repeat >= m.noRepeat);
  });
  const move = rng.weighted(moves, m => m.weight || 1);
  const idx = def.moves.indexOf(move);
  enemy.repeat = idx === enemy.lastMove ? enemy.repeat + 1 : 1;
  enemy.lastMove = idx;
  enemy.intent = move;
}

/** What an intent will actually do, for display: {icon, text, danger}. */
export function intentDisplay(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '…', text: '', label: '' };
  const dmgOf = base => {
    let d = base + enemy.statuses.resonance;
    if (enemy.statuses.muffled > 0) d = Math.floor(d * 0.75);
    return Math.max(0, d);
  };
  switch (m.kind) {
    case 'attack': return { icon: '⚔️', text: `${dmgOf(m.dmg)}${m.hits > 1 ? '×' + m.hits : ''}`, label: m.label, danger: true };
    case 'attackDebuff': return { icon: '⚔️', text: `${dmgOf(m.dmg)} +${m.n}`, label: m.label, danger: true };
    case 'block': return { icon: '🛡️', text: `${m.n}`, label: m.label };
    case 'buff': return { icon: '⬆️', text: `+${m.n}`, label: m.label };
    case 'debuff': return { icon: '⬇️', text: `${m.n}`, label: m.label };
    case 'heal': return { icon: '💚', text: `${m.n}`, label: m.label };
    case 'summon': return { icon: '👥', text: '', label: m.label };
    case 'curse': return { icon: '🌊', text: `Curse ×${m.n || 1}`, label: m.label, danger: true };
    default: return { icon: '?', text: '', label: m.label || '' };
  }
}

/** Total incoming attack damage next enemy turn (for the danger readout). */
export function incomingDamage(c) {
  let total = 0;
  for (const e of c.enemies) {
    if (e.dead || !e.intent) continue;
    if (e.intent.kind === 'attack' || e.intent.kind === 'attackDebuff') {
      let d = e.intent.dmg + e.statuses.resonance;
      if (e.statuses.muffled > 0) d = Math.floor(d * 0.75);
      total += d * (e.intent.hits || 1);
    }
  }
  return total;
}
