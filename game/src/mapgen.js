// mapgen.js — builds the tower: 11 floors of branching rooms ending at the
// Bellmother. Each node knows its children (the rooms you may climb to next),
// so the map screen is just drawing this graph and the run walks it.

export const NODE_TYPES = {
  battle:   { icon: '⚔️', label: 'Battle',   color: '#e8b34b' },
  elite:    { icon: '💀', label: 'Elite',    color: '#e4572e' },
  event:    { icon: '❓', label: 'Mystery',  color: '#9b7ede' },
  shop:     { icon: '🪙', label: 'Chandler', color: '#f2d16b' },
  rest:     { icon: '🔥', label: 'Rest',     color: '#7fd08a' },
  treasure: { icon: '🎁', label: 'Relic',    color: '#6fd3e7' },
  boss:     { icon: '🔔', label: 'BELLMOTHER', color: '#ff5d5d' },
};

const ROWS = 11;      // floors 1..11, floor 11 is the boss
const COLS = 4;

function typeFor(row, rng) {
  if (row === 0) return 'battle';
  if (row === ROWS - 2) return rng.pick(['rest', 'shop', 'rest']); // breathe before the top
  if (row === ROWS - 1) return 'boss';
  const pool = [
    ['battle', 46], ['event', 16], ['shop', 10], ['rest', 12],
    ['treasure', 5], ['elite', row >= 3 ? 11 : 0],
  ];
  return rng.weighted(pool, p => p[1])[0];
}

export function generateMap(rng) {
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < ROWS; row++) {
    const cols = row === ROWS - 1 ? [1.5]
      : rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(3, 4)).sort((a, b) => a - b);
    const rowNodes = cols.map(col => {
      const node = {
        id: nodes.length, row, col,
        type: typeFor(row, rng),
        children: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
    byRow.push(rowNodes);
  }
  // Link each node upward to the nearest 1-2 nodes on the next floor, then
  // make sure every node above the ground has at least one way in.
  for (let row = 0; row < ROWS - 1; row++) {
    for (const node of byRow[row]) {
      const above = byRow[row + 1].slice()
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.children.push(above[0].id);
      if (above[1] && Math.abs(above[1].col - node.col) <= 1 && rng.chance(0.55)) {
        node.children.push(above[1].id);
      }
    }
    for (const up of byRow[row + 1]) {
      if (!byRow[row].some(n => n.children.includes(up.id))) {
        const nearest = byRow[row].slice()
          .sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.children.push(up.id);
      }
    }
  }
  for (const n of nodes) n.children = [...new Set(n.children)];
  return { nodes, rows: ROWS, cols: COLS };
}
