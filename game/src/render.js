// render.js — draws every screen of NINTH BELL as DOM from the game state:
// title, the branching tower map, combat (hand, energy, intents), rewards,
// the chandler's shop, rest sites, events and the end of a run.
// Buttons carry data-action attributes; main.js listens and acts.

import { cardOf, KEYWORDS, CARDS } from './cards.js';
import { RELICS } from './relics.js';
import { ENEMIES } from './enemies.js';
import { chainMeterHTML, chainBonus } from './peal-chain-combo-meter.js';

// Depth, counted from the data itself so the UI can never overclaim:
// 46 draftable cards · 17 relics · 11 enemy kinds · 11 floors.
export const DEPTH = {
  cards: CARDS.filter(c => c.rarity !== 'curse').length,
  relics: Object.keys(RELICS).length,
  enemies: Object.keys(ENEMIES).length,
  floors: 11,
};
export const DEPTH_LINE =
  `${DEPTH.cards} cards · ${DEPTH.relics} relics · ${DEPTH.enemies} enemies · ${DEPTH.floors} floors · 1 Bellmother`;
import { NODE_TYPES } from './mapgen.js';
import { intentDisplay, incomingDamage, canPlay } from './combat.js';
import { backdropSVG, heroSVG, enemySVG, cardArtSVG } from './art.js';
import { availableNodes } from './run.js';

const esc = s => String(s).replace(/[&<>"]/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/** Keywords in card text get highlighted (and carry their definition). */
function richText(text) {
  return esc(text).replace(/\b(Cracked|Muffled|Echo|Resonance|Chain|Curse|Block|Exhaust|Retain|Swaying)\b/g,
    kw => `<b class="kw kw-${kw.toLowerCase()}" title="${esc(KEYWORDS[kw])}">${kw}</b>`);
}

export function cardHTML(entry, opts = {}) {
  const card = cardOf(entry);
  const cls = ['card', `type-${card.type.toLowerCase()}`, `rarity-${card.rarity}`,
    opts.small ? 'card-small' : '', opts.selected ? 'selected' : '',
    opts.disabled ? 'disabled' : '', opts.playable ? 'playable' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}"` : '';
  return `<button class="${cls}"${style}${action} ${opts.disabled ? 'disabled' : ''}
      aria-label="${esc(card.name)}, cost ${card.cost}. ${esc(card.text)}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art-wrap">${cardArtSVG(card.art, card.type)}</span>
    <span class="card-type">${card.type}${card.rarity === 'rare' ? ' ◆' : card.rarity === 'uncommon' ? ' ◆' : ''}</span>
    <span class="card-text">${richText(card.text)}</span>
    ${opts.price !== undefined ? `<span class="card-price">🪙 ${opts.price}</span>` : ''}
  </button>`;
}

function statusChips(statuses) {
  const meta = {
    cracked: ['💥', 'Cracked'], muffled: ['🔇', 'Muffled'], echo: ['🌀', 'Echo'],
    resonance: ['🔊', 'Resonance'], swaying: ['🌊', 'Swaying'],
  };
  return Object.entries(statuses)
    .filter(([k, v]) => v > 0 && meta[k])
    .map(([k, v]) => `<span class="chip chip-${k}" title="${esc(KEYWORDS[meta[k][1]] || '')}">${meta[k][0]} ${meta[k][1]} ${v}</span>`)
    .join('');
}

function hpBar(hp, maxHp, block = 0) {
  const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
  return `<div class="hpbar">
    <div class="hpbar-fill" style="width:${pct}%"></div>
    <span class="hpbar-text">${hp} / ${maxHp}</span>
    ${block > 0 ? `<span class="block-badge" title="Block absorbs damage">🛡️ ${block}</span>` : ''}
  </div>`;
}

export function topBarHTML(G) {
  const run = G.run;
  const relics = run.relics.map(id =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<header class="topbar">
    <span class="brand">🔔 NINTH BELL</span>
    <span class="stat" title="Health">❤️ ${run.hp}/${run.maxHp}</span>
    <span class="stat" title="Gold">🪙 ${run.gold}</span>
    <span class="stat" title="Floor">🗼 Floor ${Math.max(1, run.floor)}/11</span>
    <span class="relics">${relics}</span>
    <span class="topbar-spacer"></span>
    <button class="mini-btn" data-action="deck">🃏 Deck (${run.deck.length})</button>
    <button class="mini-btn" data-action="help">? Help</button>
    <button class="mini-btn" data-action="mute">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

// ---------- combat ----------
function combatHTML(G) {
  const { run, combat: c } = G;
  const incoming = incomingDamage(c);
  const enemies = c.enemies.map((e, i) => {
    const intent = intentDisplay(e);
    const targetable = G.selected !== null && !e.dead;
    return `<div class="enemy ${e.dead ? 'dead' : ''} ${(G.shake||[]).includes(e.uid) ? 'shake' : ''} ${targetable ? 'targetable' : ''} ${e.boss ? 'boss' : ''}"
        style="--escale:${e.scale}" data-enemy="${e.uid}">
      ${e.dead ? '' : `<div class="intent ${intent.danger ? 'danger' : ''}" title="Intent: ${esc(intent.label)}">
          <span class="intent-icon">${intent.icon}</span><span class="intent-num">${intent.text}</span>
          <span class="intent-label">${esc(intent.label)}</span>
        </div>`}
      <button class="enemy-body" data-action="enemy:${e.uid}" ${e.dead ? 'disabled' : ''}
          aria-label="${esc(e.name)}, ${e.hp} of ${e.maxHp} HP. Intent: ${esc(intent.label)} ${intent.text}">
        ${enemySVG(e.art)}
      </button>
      ${predictedBadge(G, e)}
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, e.block)}
      <div class="chips">${statusChips(e.statuses)}</div>
      ${floatersFor(G, e.uid)}
    </div>`;
  }).join('');

  const hand = c.hand.map((entry, i) => {
    const n = c.hand.length;
    // A gentle fan, never an overlap: every card's name, cost and rules text
    // stays fully readable, and a big hand shrinks instead of covering itself.
    const rot = (i - (n - 1) / 2) * 1.6;
    const lift = Math.abs(i - (n - 1) / 2) * 3;
    const cw = n <= 5 ? 140 : Math.max(102, Math.floor(716 / n));
    return cardHTML(entry, {
      action: `card:${i}`,
      selected: G.selected === i,
      playable: canPlay(c, entry),
      disabled: !canPlay(c, entry),
      style: `--cw:${cw}px;transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');

  const powers = c.powers.length
    ? `<div class="powers">${c.powers.map(p =>
        `<span class="chip chip-power" title="Active power">✦ ${esc(p.replace(/-/g, ' '))}</span>`).join('')}</div>` : '';

  const boss = c.enemies.find(e => e.boss && !e.dead);
  const phase = boss && boss.hp / boss.maxHp <= 0.55
    ? `<div class="boss-phase">⚠️ PHASE II — SHE LEARNS YOUR NAME ⚠️</div>` : '';
  return `<section class="screen combat">
    <div class="combat-banners">${phase}
    ${chainMeterHTML(c.chain, run.relics.includes('cracked-clapper') ? 1 : 0)}</div>
    <div class="arena">
      <div class="player-side">
        <div class="player-sprite ${(G.shake||[]).includes('player') ? 'shake' : ''}">${heroSVG()}${floatersFor(G, 'player')}</div>
        <div class="enemy-name">The Bell-Ringer</div>
        ${hpBar(run.hp, run.maxHp, c.player.block)}
        <div class="chips">${statusChips(c.player.statuses)}</div>
        ${powers}
      </div>
      <div class="enemy-side">${enemies}</div>
    </div>

    <div class="combat-message">${esc(G.message || '')}</div>

    <div class="hand-row">
      <div class="pile draw-pile" title="Draw pile">
        <div class="pile-card">🔔</div><span>${c.drawPile.length}</span><label>Draw</label>
      </div>
      <div class="energy" title="Energy: spend it to play cards. Refills each turn.">
        <span class="energy-num">${c.energy}</span><span class="energy-max">/ ${c.maxEnergy}</span>
        <label>Energy</label>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="end-turn-wrap">
        <div class="incoming ${incoming > c.player.block ? 'lethal-ish' : ''}"
          title="Total attack damage the enemies intend to deal">
          ⚔️ Incoming <b>${incoming}</b>${c.player.block ? ` · 🛡️ Block <b>${c.player.block}</b>` : ''}
        </div>
        <button class="end-turn" data-action="end-turn" ${G.busy ? 'disabled' : ''}>
          End Turn <span class="key-hint">E</span>
        </button>
        <div class="turn-label">Turn ${c.turn}</div>
      </div>
      <div class="pile discard-pile" title="Discard pile">
        <div class="pile-card dim">🗑️</div><span>${c.discardPile.length}</span><label>Discard</label>
      </div>
    </div>
    ${G.selected !== null ? '<div class="target-hint">Choose a target — or press Esc to cancel</div>' : ''}
  </section>`;
}


/** While an attack card is selected, show what it would do to this enemy. */
function predictedBadge(G, enemy) {
  if (G.selected === null || enemy.dead || !G.combat) return '';
  const entry = G.combat.hand[G.selected];
  if (!entry) return '';
  const card = cardOf(entry);
  const dmgOp = card.ops.find(o => o.dmg !== undefined || o.dmgAll !== undefined);
  if (!dmgOp) return '';
  const hits = (card.ops.find(o => o.hits !== undefined) || {}).hits || 1;
  const ch = G.combat.chain || { value: 0, lastType: null };
  const oath = G.combat.powers.includes('bellfounders-oath');
  const nextChain = card.type !== 'Attack' ? 0
    : ch.lastType === 'Attack' ? Math.min(5, ch.value + 1)
    : (ch.lastType === null || oath) ? ch.value : 0;
  const chainExtra = (card.ops.find(o => o.dmgChain !== undefined)?.dmgChain || 0) * nextChain;
  let per = (dmgOp.dmg ?? dmgOp.dmgAll) + G.combat.player.statuses.resonance
    + chainBonus(nextChain, G.run.relics.includes('cracked-clapper') ? 1 : 0)
    + chainExtra / hits;
  if (G.combat.player.statuses.muffled > 0) per = Math.floor(per * 0.75);
  if (enemy.statuses.cracked > 0) per = Math.floor(per * 1.5);
  const total = per * hits;
  const lethal = total - enemy.block >= enemy.hp;
  return `<span class="predicted ${lethal ? 'lethal' : ''}">${lethal ? '☠️ LETHAL ' : ''}-${total}</span>`;
}

function floatersFor(G, who) {
  return (G.floaters || []).filter(f => f.who === who)
    .map(f => `<span class="floater ${f.cls}" style="left:${f.x}%">${esc(f.text)}</span>`).join('');
}

// ---------- map ----------
// The tower unrolls left to right, floor 1 to the Bellmother, so every room
// node can be big, every road thick, and the whole run readable at a glance:
// which rooms you walked, which you may enter now, and what a wrong turn
// costs you (an elite, a mystery) before you commit to it.
function mapHTML(G) {
  const { run } = G;
  const avail = new Set(availableNodes(run).map(n => n.id));
  const pos = n => ({
    x: 5.5 + n.row * 8.9,                     // percent across (boss at right)
    y: 16 + n.col * 22.5,                     // percent down, four lanes
  });
  const lines = run.map.nodes.flatMap(n => n.children.map(cid => {
    const a = pos(n), b = pos(run.map.nodes[cid]);
    const active = avail.has(cid) && (run.nodeId === null || n.id === run.nodeId);
    return `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
      class="map-line ${active ? 'active' : ''} ${n.visited && run.map.nodes[cid].visited ? 'walked' : ''}"/>`;
  })).join('');
  const nodes = run.map.nodes.map(n => {
    const p = pos(n);
    const t = NODE_TYPES[n.type];
    const isAvail = avail.has(n.id);
    const isHere = run.nodeId === n.id;
    return `<button class="map-node ${isAvail ? 'available' : ''} ${n.visited ? 'visited' : ''} ${isHere ? 'here' : ''} ${n.type === 'boss' ? 'boss-node' : ''}"
        style="left:${p.x}%;top:${p.y}%;--node-color:${t.color}"
        data-action="node:${n.id}" ${isAvail ? '' : 'disabled'}
        title="Floor ${n.row + 1}: ${t.label}" aria-label="Floor ${n.row + 1}, ${t.label}">
      <span class="map-node-icon">${t.icon}</span>
      ${n.type === 'boss' ? '<span class="map-node-label">BELLMOTHER</span>' : ''}
    </button>`;
  }).join('');
  const legend = Object.values(NODE_TYPES).map(t =>
    `<span class="legend-item">${t.icon} ${t.label}</span>`).join('');
  return `<section class="screen map-screen">
    <div class="map-head">
      <h2>${run.nodeId === null ? 'The tower is drowning. Climb.' : 'Choose your next room'}</h2>
      <p class="map-stats">${DEPTH_LINE}</p>
      <p class="map-sub">Every room is a choice with a price: elites 💀 pay relics, mysteries ❓ gamble, rests 🔥 heal or upgrade.</p>
      <div class="legend">${legend}</div>
    </div>
    <div class="map-board">
      <svg class="map-lines" width="100%" height="100%">${lines}</svg>
      ${Array.from({length: 11}, (_, r) =>
        `<span class="map-floor-label" style="left:${5.5 + r * 8.9}%">F${r + 1}</span>`).join('')}
      ${nodes}
    </div>
  </section>`;
}

// ---------- reward / shop / rest / event / treasure ----------
function rewardHTML(G) {
  const r = G.reward;
  return `<section class="screen panel-screen">
    <h2 class="panel-title">🔔 ${esc(r.title)}</h2>
    <p class="panel-sub">${esc(r.sub)}</p>
    ${r.relic ? `<div class="relic-banner">${RELICS[r.relic].icon} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</div>` : ''}
    <h3>Choose a card for your deck</h3>
    <p class="depth-strip">Draft from ${DEPTH.cards} cards · ${DEPTH.relics} relics bend the rules · Chain your plays, or break the peal</p>
    <div class="card-row">${r.cards.map((e, i) => cardHTML(e, { action: `reward-card:${i}` })).join('')}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
  </section>`;
}

function shopHTML(G) {
  const { run, shop } = G;
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : cardHTML(item.entry, {
        action: `shop-card:${i}`, price: item.price,
        disabled: run.gold < item.price,
      })).join('');
  return `<section class="screen panel-screen">
    <h2 class="panel-title">🕯️ The Chandler’s Stall</h2>
    <p class="panel-sub">“Candles, cards, and second chances. You have <b>🪙 ${run.gold}</b>.”</p>
    <div class="card-row">${cards}</div>
    <div class="shop-extras">
      ${shop.relic ? `<button class="shop-item" data-action="shop-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
          <span class="shop-item-icon">${RELICS[shop.relic.id].icon}</span>
          <b>${esc(RELICS[shop.relic.id].name)}</b>
          <small>${esc(RELICS[shop.relic.id].text)}</small>
          <span class="card-price">${shop.relic.sold ? 'SOLD' : '🪙 ' + shop.relic.price}</span>
        </button>` : ''}
      <button class="shop-item" data-action="shop-heal" ${shop.heal.sold || run.gold < shop.heal.price || run.hp >= run.maxHp ? 'disabled' : ''}>
        <span class="shop-item-icon">🍲</span><b>Hot Soup</b>
        <small>Heal ${shop.heal.amount} HP, right now.</small>
        <span class="card-price">${shop.heal.sold ? 'SOLD' : '🪙 ' + shop.heal.price}</span>
      </button>
      <button class="shop-item" data-action="shop-remove" ${run.gold < run.shopRemovePrice ? 'disabled' : ''}>
        <span class="shop-item-icon">✂️</span><b>Card Removal</b>
        <small>Cut one card from your deck forever. Thinner decks draw their best cards more.</small>
        <span class="card-price">🪙 ${run.shopRemovePrice}</span>
      </button>
    </div>
    <button class="big-btn" data-action="leave">Leave the stall →</button>
  </section>`;
}

function restHTML(G) {
  const { run } = G;
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<section class="screen panel-screen">
    <h2 class="panel-title">🔥 A Dry Landing</h2>
    <p class="panel-sub">A brazier, a bench, and — for once — no bells. The water waits below.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal" ${run.hp >= run.maxHp ? 'disabled' : ''}>
        <span class="choice-icon">💤</span><b>Rest</b>
        <small>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)}).</small>
      </button>
      <button class="choice-card" data-action="rest-upgrade">
        <span class="choice-icon">🔨</span><b>Re-cast a Card</b>
        <small>Upgrade one card in your deck, permanently.</small>
      </button>
    </div>
  </section>`;
}

function eventHTML(G) {
  const ev = G.event;
  if (G.eventResult) {
    return `<section class="screen panel-screen">
      <div class="event-icon">${ev.icon}</div>
      <h2 class="panel-title">${esc(ev.title)}</h2>
      <p class="panel-sub event-result">${esc(G.eventResult)}</p>
      <button class="big-btn" data-action="leave">Climb on →</button>
    </section>`;
  }
  return `<section class="screen panel-screen">
    <div class="event-icon">${ev.icon}</div>
    <h2 class="panel-title">${esc(ev.title)}</h2>
    <p class="panel-sub event-text">${esc(ev.text)}</p>
    <div class="choice-col">
      ${ev.choices.map((ch, i) => `<button class="choice-wide" data-action="event-choice:${i}">
        <b>${esc(ch.label)}</b><small>${esc(ch.hint)}</small></button>`).join('')}
    </div>
  </section>`;
}

function treasureHTML(G) {
  const r = G.treasure;
  return `<section class="screen panel-screen">
    <div class="event-icon">🎁</div>
    <h2 class="panel-title">A Relic in the Rafters</h2>
    ${r ? `<div class="relic-banner big">${RELICS[r].icon} <b>${esc(RELICS[r].name)}</b><br>${esc(RELICS[r].text)}</div>`
        : '<p class="panel-sub">Only gold dust — but it spends. +75 🪙</p>'}
    <button class="big-btn" data-action="leave">Take it and climb →</button>
  </section>`;
}

// ---------- title / endings ----------
function titleHTML(G) {
  return `<section class="screen title-screen">
    <div class="title-art">
      <div class="title-hero">${heroSVG()}</div>
      <div class="title-boss">${enemySVG('bellmother')}</div>
    </div>
    <h1 class="game-title">NINTH&nbsp;BELL</h1>
    <p class="tagline">A roguelike deckbuilder. Eight bells drowned. Ring the ninth — or join the choir.</p>
    <p class="title-depth">${DEPTH_LINE}</p>
    <p class="title-chain">🔔 PEAL CHAIN: same type back to back hits harder — switch type and it breaks</p>
    <div class="title-buttons">
      <button class="big-btn primary" data-action="new-run">🔔 Begin the Climb</button>
      <button class="big-btn ghost" data-action="help">How to Play</button>
    </div>
    <p class="controls-line">🖱️ Click a card, then a target &nbsp;·&nbsp; ⌨️ 1–9 play cards, E ends turn, Esc cancels</p>
    ${G.best ? `<p class="best-line">Best climb: floor ${G.best.floor}/11 · Runs: ${G.best.runs} · Towers silenced: ${G.best.wins}</p>` : ''}
  </section>`;
}

function endingHTML(G) {
  const { run } = G;
  const won = G.screen === 'victory';
  return `<section class="screen panel-screen ending">
    <div class="event-icon">${won ? '🌅' : '🌊'}</div>
    <h2 class="panel-title">${won ? 'THE TOWER IS SILENT' : 'THE CHOIR GAINS A VOICE'}</h2>
    <p class="panel-sub">${won
      ? 'The Bellmother cracks like morning ice. Below you, the water lets go of the town, ' +
        'and eight bells — and one ringer — remember how to be quiet.'
      : `The water closes over floor ${run.floor}. Somewhere above, a bell you will never ring ` +
        'learns your name. The tower reshuffles. It always reshuffles.'}</p>
    <div class="run-stats">
      <span>🗼 Floor reached <b>${run.floor}/11</b></span>
      <span>⚔️ Enemies silenced <b>${run.kills}</b></span>
      <span>🃏 Cards played <b>${run.cardsPlayed}</b></span>
      <span>🗂️ Final deck <b>${run.deck.length} cards</b></span>
      <span>🔔 Relics <b>${run.relics.length}</b></span>
    </div>
    <div class="title-buttons">
      <button class="big-btn primary" data-action="new-run">🔔 Climb Again</button>
      <button class="big-btn ghost" data-action="title">Title</button>
    </div>
  </section>`;
}

// ---------- overlays ----------
function overlayHTML(G) {
  if (G.overlay === 'deck') {
    const sorted = G.run.deck.slice().sort((a, b) =>
      cardOf(a).cost - cardOf(b).cost || cardOf(a).name.localeCompare(cardOf(b).name));
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-box">
        <h2>🃏 Your Deck (${G.run.deck.length} cards)</h2>
        <div class="deck-grid">${sorted.map(e => cardHTML(e, { small: true })).join('')}</div>
        <button class="big-btn" data-action="close-overlay">Close</button>
      </div></div>`;
  }
  if (G.overlay === 'picker') {
    const { mode } = G.picker;
    const entries = G.run.deck.map((e, i) => ({ e, i }))
      .filter(({ e }) => mode === 'remove' || !e.up);
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-box">
        <h2>${mode === 'upgrade' ? '🔨 Choose a card to upgrade' : '✂️ Choose a card to remove forever'}</h2>
        <div class="deck-grid">${entries.map(({ e, i }) =>
          cardHTML(e, { small: true, action: `pick-card:${i}` })).join('')
          || '<p>Nothing to choose.</p>'}</div>
        <button class="big-btn ghost" data-action="close-overlay">Cancel</button>
      </div></div>`;
  }
  if (G.overlay === 'help') {
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-box help-box">
        <h2>🔔 How to Play NINTH BELL</h2>
        <ul>
          <li><b>Climb the map.</b> Pick a room each floor: battles, elites 💀, the chandler 🪙,
            rests 🔥, mysteries ❓. Floor 11 is the Bellmother. Die, and the tower reshuffles.</li>
          <li><b>Fight with cards.</b> Each turn you draw 5 cards and get <b>3 Energy</b> ⚡.
            Click a card — if it needs a target, click an enemy. Keys <b>1–9</b> play cards,
            <b>E</b> ends your turn, <b>Esc</b> cancels.</li>
          <li><b>Read the intents.</b> The badge over each enemy says exactly what it will do:
            ⚔️ attack (and how hard), 🛡️ block, ⬆️ buff, ⬇️ debuff. Plan around it.</li>
          <li><b>Block</b> 🛡️ absorbs damage but fades each turn. <b>Cracked</b> 💥 takes +50%
            damage. <b>Muffled</b> 🔇 deals 25% less. <b>Echo</b> 🌀 ticks damage every turn.
            <b>Resonance</b> 🔊 adds damage to every hit.</li>
          <li><b>Peal Chain</b> 🔔 — play cards of the <b>same type</b> back to back and the
            Chain grows: Attacks deal +Chain per hit, Skills gain +Chain Block.
            Play a different type and it <b>breaks to zero</b>. Order is a weapon.
            Beware <b>Waterlogged</b> Curses 🌊: dead cards that Retain in your hand.</li>
          <li><b>Build the deck.</b> After each fight, draft 1 of 3 cards (or skip — lean decks
            draw their best cards more). Elites and relic rooms grant chime relics that bend
            the rules. Rest to heal, or re-cast a card into its stronger form.</li>
          <li><b>Combos win climbs:</b> Cracked + multi-hit, a ×4 Chain into Cathedral Peal,
            Block + Resonant Blow, Echo on everything, then just… listen.
            ${DEPTH_LINE}.</li>
        </ul>
        <button class="big-btn" data-action="close-overlay">Close</button>
      </div></div>`;
  }
  return '';
}

export function render(G, root) {
  let body = '';
  switch (G.screen) {
    case 'title': body = titleHTML(G); break;
    case 'map': body = topBarHTML(G) + mapHTML(G); break;
    case 'combat': body = topBarHTML(G) + combatHTML(G); break;
    case 'reward': body = topBarHTML(G) + rewardHTML(G); break;
    case 'shop': body = topBarHTML(G) + shopHTML(G); break;
    case 'rest': body = topBarHTML(G) + restHTML(G); break;
    case 'event': body = topBarHTML(G) + eventHTML(G); break;
    case 'treasure': body = topBarHTML(G) + treasureHTML(G); break;
    case 'victory': case 'defeat': body = endingHTML(G); break;
    default: body = titleHTML(G);
  }
  root.innerHTML = backdropSVG() + `<div class="stage">${body}</div>` + overlayHTML(G);
}
