// peal-chain-combo-meter.js — the PEAL CHAIN, NINTH BELL's combo meter.
// Play cards of the SAME type back to back (Attack after Attack, Skill
// after Skill) and the Chain grows: every Attack deals +Chain damage per
// hit and every Skill gains +Chain Block. Play a different type and the
// Chain breaks back to zero — so the ORDER you play a hand in is a real
// decision with a real price: spend your Block card now and watch a
// ×3 Chain die, or hold it and swing harder first. Powers are neutral:
// they neither build nor break the Chain. The Chain resets each turn.
// combat.js advances it; render.js draws the meter big over the arena.

export const CHAIN_MAX = 5;

/** Fresh chain state for a combat / a new turn. */
export function newChain(startAt = 0) {
  return { value: Math.min(CHAIN_MAX, startAt), lastType: null, played: 0 };
}

/**
 * Advance the chain for a card of `type` being played right now.
 * Returns the chain value that applies to THIS card (so the second
 * Attack in a row already swings at Chain ×1). `keepOnSwitch` is the
 * Bellfounder's Oath power: switching type no longer breaks the Chain.
 */
export function advanceChain(chain, type, keepOnSwitch = false) {
  chain.played++;
  if (type === 'Power' || type === 'Curse') return chain.value;
  if (chain.lastType === type) {
    chain.value = Math.min(CHAIN_MAX, chain.value + 1);
  } else if (chain.lastType !== null && !keepOnSwitch) {
    chain.value = 0; // the peal breaks: wrong note, start again
  }
  chain.lastType = type;
  return chain.value;
}

/** Extra damage per hit / extra Block a chain value grants (+relic). */
export function chainBonus(chainValue, relicBonus = 0) {
  return chainValue > 0 ? chainValue + relicBonus : 0;
}

/**
 * The meter as the player sees it: five bells that light up as the
 * Chain grows, the multiplier, and what it is worth right now.
 */
export function chainMeterHTML(chain, relicBonus = 0) {
  const v = chain ? chain.value : 0;
  const bells = Array.from({ length: CHAIN_MAX }, (_, i) =>
    `<span class="chain-bell ${i < v ? 'lit' : ''}">🔔</span>`).join('');
  const worth = v > 0
    ? `Attacks +${chainBonus(v, relicBonus)}/hit · Skills +${chainBonus(v, relicBonus)} Block`
    : 'Play the same type twice to build it';
  return `<div class="chain-meter ${v >= 3 ? 'hot' : ''}" title="Peal Chain: play cards of the same type back to back to grow it. Switching type breaks it.">
    <span class="chain-label">PEAL CHAIN</span>
    <span class="chain-bells">${bells}</span>
    <span class="chain-mult">×${v}</span>
    <span class="chain-worth">${worth}</span>
  </div>`;
}
