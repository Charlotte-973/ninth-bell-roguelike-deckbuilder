// art.js — all of NINTH BELL's pictures, drawn as inline SVG from code:
// the bell-ringer, every enemy, the little scenes inside card frames, and the
// tower backdrop. No image files, no fonts, nothing fetched — the game is
// its own art department.

// ---------- backdrop: a drowned tower interior at night ----------
export function backdropSVG() {
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 173) % 1280, y = (i * 97) % 330, r = (i % 3) * 0.7 + 0.8;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfe8ff" opacity="${0.25 + (i % 5) * 0.13}"/>`;
  }).join('');
  const arches = [90, 330, 570, 810, 1050].map(x => `
    <path d="M${x} 720 L${x} 300 Q${x + 85} 175 ${x + 170} 300 L${x + 170} 720 L${x + 138} 720 L${x + 138} 315 Q${x + 85} 225 ${x + 32} 315 L${x + 32} 720 Z"
      fill="#0d2233" opacity="0.85"/>`).join('');
  const bells = [[205, 104, 30], [640, 40, 30], [1085, 116, 27], [430, 48, 19], [880, 42, 17]]
    .map(([x, y, s]) => `
      <line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#3a2c18" stroke-width="5"/>
      <path d="M${x - s} ${y + s * 1.5} Q${x - s * 0.8} ${y} ${x} ${y} Q${x + s * 0.8} ${y} ${x + s} ${y + s * 1.5} L${x + s * 1.15} ${y + s * 1.75} L${x - s * 1.15} ${y + s * 1.75} Z"
        fill="#8a6420" stroke="#d9a441" stroke-width="2.5"/>
      <circle cx="${x}" cy="${y + s * 1.95}" r="${s * 0.28}" fill="#d9a441"/>`).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#07182b"/><stop offset="0.55" stop-color="#0e2c42"/>
        <stop offset="1" stop-color="#123a4a"/>
      </linearGradient>
      <radialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#f7e8b8" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#f7e8b8" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1b3a4a"/><stop offset="1" stop-color="#081a26"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${stars}
    <circle cx="1060" cy="118" r="130" fill="url(#moonglow)"/>
    <circle cx="1060" cy="118" r="46" fill="#f3e3ae"/>
    <circle cx="1042" cy="104" r="9" fill="#e2cd8d"/><circle cx="1078" cy="134" r="6" fill="#e2cd8d"/>
    <path d="M0 470 L180 380 L340 450 L520 360 L700 445 L900 370 L1080 440 L1280 380 L1280 720 L0 720 Z" fill="#0a2436"/>
    ${arches}
    ${bells}
    <rect y="560" width="1280" height="160" fill="url(#floor)"/>
    <ellipse cx="640" cy="585" rx="620" ry="26" fill="#2a5a6e" opacity="0.35"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      `<line x1="${i * 180 - 60}" y1="720" x2="${i * 150 + 120}" y2="562" stroke="#0a2436" stroke-width="4" opacity="0.7"/>`).join('')}
    <ellipse cx="300" cy="650" rx="330" ry="42" fill="#9fd8e8" opacity="0.07"/>
    <ellipse cx="980" cy="620" rx="380" ry="36" fill="#9fd8e8" opacity="0.06"/>
  </svg>`;
}

// ---------- the bell-ringer (the player) ----------
export function heroSVG() {
  return `<svg viewBox="0 0 220 300" class="sprite" aria-label="The bell-ringer">
    <ellipse cx="110" cy="288" rx="72" ry="12" fill="#000" opacity="0.35"/>
    <path d="M62 292 L74 150 Q76 108 110 104 Q144 108 146 150 L158 292 Q110 278 62 292 Z" fill="#27536b"/>
    <path d="M74 292 L84 158 Q110 170 136 158 L146 292 Q110 282 74 292 Z" fill="#1d4257"/>
    <path d="M62 292 L74 150 Q76 108 110 104 L110 292 Q86 284 62 292 Z" fill="#2f637f" opacity="0.55"/>
    <rect x="78" y="196" width="64" height="13" rx="5" fill="#8a6420"/>
    <rect x="102" y="194" width="17" height="17" rx="3" fill="#d9a441"/>
    <circle cx="110" cy="76" r="37" fill="#e8b98d"/>
    <path d="M70 84 Q66 30 110 26 Q154 30 150 84 L138 66 Q110 50 82 66 Z" fill="#173c52"/>
    <path d="M70 84 L58 128 Q74 118 82 92 Z" fill="#173c52"/>
    <path d="M150 84 L162 128 Q146 118 138 92 Z" fill="#173c52"/>
    <circle cx="96" cy="78" r="4.5" fill="#22303a"/><circle cx="124" cy="78" r="4.5" fill="#22303a"/>
    <path d="M98 96 Q110 103 122 96" stroke="#a96f45" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="83" cy="90" r="6" fill="#e8907a" opacity="0.55"/><circle cx="137" cy="90" r="6" fill="#e8907a" opacity="0.55"/>
    <path d="M146 140 Q186 128 196 96" stroke="#27536b" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="197" cy="94" r="10" fill="#e8b98d"/>
    <line x1="197" y1="94" x2="214" y2="52" stroke="#7a4b21" stroke-width="7" stroke-linecap="round"/>
    <circle cx="216" cy="46" r="15" fill="#d9a441" stroke="#8a6420" stroke-width="3"/>
    <path d="M74 142 Q44 168 42 204" stroke="#27536b" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="208" r="9" fill="#e8b98d"/>
    <line x1="42" y1="212" x2="42" y2="228" stroke="#5a4632" stroke-width="4"/>
    <rect x="26" y="228" width="32" height="42" rx="6" fill="#3a2c18" stroke="#d9a441" stroke-width="3"/>
    <circle cx="42" cy="249" r="11" fill="#ffd970"/>
    <circle cx="42" cy="249" r="22" fill="#ffd970" opacity="0.22"/>
    <path d="M84 118 Q110 132 136 118 L132 140 Q110 150 88 140 Z" fill="#c75b39"/>
  </svg>`;
}

// ---------- enemies ----------
const E = {
  chorister: `
    <path d="M60 292 L74 140 Q78 96 110 92 Q142 96 146 140 L160 292 Q110 276 60 292 Z" fill="#7159a3"/>
    <path d="M74 292 L84 150 Q110 162 136 150 L146 292 Q110 282 74 292 Z" fill="#543f7d"/>
    <ellipse cx="110" cy="66" rx="34" ry="42" fill="#f4eedd"/>
    <ellipse cx="96" cy="60" rx="7" ry="11" fill="#1c1428"/><ellipse cx="124" cy="60" rx="7" ry="11" fill="#1c1428"/>
    <ellipse cx="110" cy="92" rx="9" ry="14" fill="#1c1428"/>
    <path d="M78 34 Q110 12 142 34 L136 48 Q110 34 84 48 Z" fill="#3d2c5c"/>
    <path d="M146 150 Q182 138 188 104" stroke="#7159a3" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M74 150 Q40 168 36 204" stroke="#7159a3" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="189" cy="100" r="8" fill="#f4eedd"/><circle cx="36" cy="208" r="8" fill="#f4eedd"/>
    <path d="M92 176 q6 -14 18 -14 M92 196 q6 -14 18 -14" stroke="#c4aef0" stroke-width="5" fill="none"/>`,
  wraith: `
    <path d="M110 30 Q160 40 158 110 Q156 190 138 292 L122 240 L108 296 L94 242 L80 292 Q62 190 62 110 Q60 40 110 30 Z" fill="#5d7a68" opacity="0.92"/>
    <path d="M110 30 Q160 40 158 110 Q156 190 138 292 L122 240 L110 296 Z" fill="#47604f" opacity="0.8"/>
    <circle cx="92" cy="88" r="8" fill="#dff5c8"/><circle cx="128" cy="88" r="8" fill="#dff5c8"/>
    <path d="M92 122 Q110 108 128 122" stroke="#dff5c8" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${70 + i * 26} 160 q14 26 0 52" stroke="#c9b183" stroke-width="6" fill="none"/>`).join('')}
    <path d="M64 140 Q24 160 18 210" stroke="#5d7a68" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M156 140 Q196 160 202 210" stroke="#5d7a68" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="18" cy="216" r="11" fill="none" stroke="#c9b183" stroke-width="6"/>
    <circle cx="202" cy="216" r="11" fill="none" stroke="#c9b183" stroke-width="6"/>`,
  gargoyle: `
    <path d="M52 292 L60 170 Q62 120 110 114 Q158 120 160 170 L168 292 Z" fill="#93a3b1"/>
    <path d="M60 170 Q30 110 14 60 Q58 78 78 128 Z" fill="#6e7f8f"/>
    <path d="M160 170 Q190 110 206 60 Q162 78 142 128 Z" fill="#6e7f8f"/>
    <circle cx="110" cy="84" r="42" fill="#aebcc8"/>
    <path d="M76 58 L58 22 L92 44 Z" fill="#6e7f8f"/><path d="M144 58 L162 22 L128 44 Z" fill="#6e7f8f"/>
    <circle cx="94" cy="80" r="7" fill="#ffb347"/><circle cx="126" cy="80" r="7" fill="#ffb347"/>
    <path d="M88 108 Q110 122 132 108 L124 124 L110 112 L96 124 Z" fill="#39434d"/>
    <path d="M70 150 L96 196 L82 232" stroke="#39434d" stroke-width="5" fill="none"/>
    <path d="M140 140 L122 186 L146 220" stroke="#39434d" stroke-width="5" fill="none"/>
    <path d="M62 200 Q30 224 30 262" stroke="#93a3b1" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M158 200 Q190 224 190 262" stroke="#93a3b1" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M84 292 l6 -22 M110 292 l0 -24 M136 292 l-6 -22" stroke="#39434d" stroke-width="6"/>`,
  moth: `
    <ellipse cx="52" cy="120" rx="52" ry="86" fill="#c9a86a" transform="rotate(-28 52 120)"/>
    <ellipse cx="168" cy="120" rx="52" ry="86" fill="#c9a86a" transform="rotate(28 168 120)"/>
    <ellipse cx="58" cy="128" rx="30" ry="54" fill="#a9854e" transform="rotate(-28 58 128)"/>
    <ellipse cx="162" cy="128" rx="30" ry="54" fill="#a9854e" transform="rotate(28 162 128)"/>
    <circle cx="46" cy="96" r="13" fill="#5d3a2a"/><circle cx="174" cy="96" r="13" fill="#5d3a2a"/>
    <circle cx="46" cy="96" r="6" fill="#e8d9a8"/><circle cx="174" cy="96" r="6" fill="#e8d9a8"/>
    <ellipse cx="110" cy="176" rx="30" ry="92" fill="#7a5c3e"/>
    <path d="M84 150 h52 M82 186 h56 M86 222 h48" stroke="#5d4429" stroke-width="6"/>
    <circle cx="110" cy="82" r="30" fill="#8a6a46"/>
    <circle cx="98" cy="80" r="7" fill="#2a1c10"/><circle cx="122" cy="80" r="7" fill="#2a1c10"/>
    <path d="M92 58 Q66 22 40 18 M128 58 Q154 22 180 18" stroke="#5d4429" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="18" r="7" fill="#c9a86a"/><circle cx="182" cy="18" r="7" fill="#c9a86a"/>
    <path d="M98 102 Q110 110 122 102" stroke="#2a1c10" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  acolyte: `
    <path d="M58 292 L70 146 Q74 100 110 96 Q146 100 150 146 L162 292 Q110 278 58 292 Z" fill="#3f8a82"/>
    <path d="M70 292 L80 156 Q110 168 140 156 L150 292 Q110 284 70 292 Z" fill="#2c6660"/>
    <circle cx="110" cy="70" r="35" fill="#b8c9bd"/>
    <path d="M72 76 Q70 26 110 22 Q150 26 148 76 L134 58 Q110 44 86 58 Z" fill="#1d3d3a"/>
    <circle cx="96" cy="72" r="5" fill="#12302c"/><circle cx="124" cy="72" r="5" fill="#12302c"/>
    <path d="M96 94 Q110 88 124 94" stroke="#5d7a6e" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${72 + i * 19} 292 q4 -34 -2 -58" stroke="#6fd3e7" stroke-width="5" fill="none" opacity="0.65"/>`).join('')}
    <path d="M148 150 Q184 142 192 108" stroke="#3f8a82" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M72 150 Q38 170 36 206" stroke="#3f8a82" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="193" cy="104" r="8" fill="#b8c9bd"/><circle cx="36" cy="210" r="8" fill="#b8c9bd"/>
    <circle cx="110" cy="180" r="15" fill="none" stroke="#6fd3e7" stroke-width="4"/>
    <path d="M110 168 v24 M98 180 h24" stroke="#6fd3e7" stroke-width="4"/>`,
  confessor: `
    <path d="M48 292 L58 140 Q62 92 110 88 Q158 92 162 140 L172 292 Z" fill="#6e2f2f"/>
    <path d="M66 292 L74 150 Q110 164 146 150 L154 292 Z" fill="#572424"/>
    <rect x="66" y="30" width="88" height="92" rx="16" fill="#8a8f96"/>
    ${[0, 1, 2, 3, 4].map(i => `<line x1="${80 + i * 15}" y1="40" x2="${80 + i * 15}" y2="112" stroke="#3c4046" stroke-width="6"/>`).join('')}
    <circle cx="95" cy="70" r="5" fill="#ffcf5d"/><circle cx="125" cy="70" r="5" fill="#ffcf5d"/>
    <path d="M58 160 Q20 190 22 244" stroke="#6e2f2f" stroke-width="21" fill="none" stroke-linecap="round"/>
    <path d="M162 160 Q200 190 198 244" stroke="#6e2f2f" stroke-width="21" fill="none" stroke-linecap="round"/>
    <circle cx="22" cy="250" r="11" fill="#8a8f96"/><circle cx="198" cy="250" r="11" fill="#8a8f96"/>
    <rect x="88" y="176" width="44" height="58" rx="6" fill="#3c4046"/>
    <path d="M110 188 v34 M96 204 h28" stroke="#d9a441" stroke-width="6"/>
    <rect x="70" y="140" width="80" height="12" rx="5" fill="#d9a441"/>`,
  widow: `
    <path d="M56 292 L70 148 Q76 98 110 94 Q144 98 150 148 L164 292 Q110 276 56 292 Z" fill="#4a4258"/>
    <path d="M70 292 L82 158 Q110 170 138 158 L150 292 Q110 284 70 292 Z" fill="#332c40"/>
    <circle cx="110" cy="68" r="34" fill="#e6d7c8"/>
    <path d="M72 88 Q66 24 110 20 Q154 24 148 88 L150 150 Q128 118 110 118 Q92 118 70 150 Z" fill="#14111c" opacity="0.92"/>
    <circle cx="97" cy="70" r="4.5" fill="#4a4258"/><circle cx="123" cy="70" r="4.5" fill="#4a4258"/>
    <path d="M100 92 Q110 87 120 92" stroke="#8a4a5a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M148 152 Q188 140 196 104" stroke="#4a4258" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M72 152 Q34 170 30 210" stroke="#4a4258" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="197" cy="100" r="8" fill="#e6d7c8"/><circle cx="30" cy="214" r="8" fill="#e6d7c8"/>
    <path d="M196 100 L196 140" stroke="#c9b183" stroke-width="4"/>
    <path d="M182 162 Q184 142 196 142 Q208 142 210 162 L214 170 L178 170 Z" fill="#8a6420" stroke="#d9a441" stroke-width="2.5"/>
    <circle cx="110" cy="176" r="9" fill="#9b7ede"/>`,
  bellringer: `
    <path d="M58 292 L70 158 Q74 112 110 108 Q146 112 150 158 L162 292 Q110 278 58 292 Z" fill="#2e7d9b"/>
    <path d="M70 292 L80 166 Q110 178 140 166 L150 292 Q110 284 70 292 Z" fill="#1d5a73"/>
    <circle cx="110" cy="86" r="33" fill="#c9d8c2"/>
    <path d="M74 92 Q72 44 110 40 Q148 44 146 92 L132 72 Q110 60 88 72 Z" fill="#123a4a"/>
    <circle cx="97" cy="88" r="5" fill="#0e2c42"/><circle cx="123" cy="88" r="5" fill="#0e2c42"/>
    <ellipse cx="110" cy="108" rx="8" ry="11" fill="#0e2c42"/>
    <path d="M146 150 Q188 128 194 84" stroke="#2e7d9b" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M194 84 L194 34" stroke="#c9b183" stroke-width="6"/>
    <path d="M168 66 Q170 30 194 28 Q218 30 220 66 L226 76 L162 76 Z" fill="#d9a441" stroke="#8a6420" stroke-width="3"/>
    <circle cx="194" cy="84" r="7" fill="#f2d16b"/>
    <path d="M72 158 Q36 180 34 218" stroke="#2e7d9b" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="224" r="9" fill="#c9d8c2"/>
    <path d="M84 210 q26 14 52 0 M84 240 q26 14 52 0" stroke="#6fd3e7" stroke-width="5" fill="none" opacity="0.8"/>`,
  leech: `
    <path d="M40 292 Q30 200 62 150 Q86 112 110 66 Q128 34 152 40 Q182 48 176 92 Q172 128 140 150 Q104 176 96 224 Q90 262 104 292 Z" fill="#b84a5e"/>
    <path d="M40 292 Q30 200 62 150 Q86 112 110 66 Q104 160 84 220 Q72 258 80 292 Z" fill="#93384a"/>
    <path d="M58 196 q30 16 62 4 M70 156 q30 14 58 2 M92 112 q26 12 48 0" stroke="#e88a9a" stroke-width="6" fill="none"/>
    <circle cx="138" cy="66" r="26" fill="#c95a6e"/>
    <ellipse cx="138" cy="72" rx="15" ry="11" fill="#4a1420"/>
    <path d="M126 66 l5 9 M138 63 v10 M150 66 l-5 9" stroke="#f4eedd" stroke-width="4" stroke-linecap="round"/>
    <circle cx="126" cy="48" r="5" fill="#2a0a12"/><circle cx="152" cy="48" r="5" fill="#2a0a12"/>
    <circle cx="66" cy="238" r="9" fill="#e88a9a" opacity="0.75"/><circle cx="96" cy="196" r="7" fill="#e88a9a" opacity="0.75"/>
    <path d="M30 292 q80 -16 160 0" stroke="#6fd3e7" stroke-width="6" fill="none" opacity="0.7"/>`,
  choirmaster: `
    <path d="M52 292 L64 138 Q68 88 110 84 Q152 88 156 138 L168 292 Q110 276 52 292 Z" fill="#5a3a7d"/>
    <path d="M64 292 L76 148 Q110 162 144 148 L156 292 Q110 284 64 292 Z" fill="#422a5e"/>
    <ellipse cx="110" cy="60" rx="32" ry="40" fill="#f4eedd"/>
    <ellipse cx="97" cy="54" rx="6" ry="10" fill="#241438"/><ellipse cx="123" cy="54" rx="6" ry="10" fill="#241438"/>
    <path d="M94 86 Q110 78 126 86" stroke="#241438" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 30 Q110 4 144 30 L138 44 Q110 28 82 44 Z" fill="#2c1a44"/>
    <path d="M150 132 Q196 108 202 58" stroke="#5a3a7d" stroke-width="18" fill="none" stroke-linecap="round"/>
    <circle cx="203" cy="54" r="9" fill="#f4eedd"/>
    <line x1="203" y1="54" x2="216" y2="8" stroke="#f2d16b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="217" cy="7" r="6" fill="#ffd970"/>
    <path d="M70 140 Q30 158 26 200" stroke="#5a3a7d" stroke-width="18" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="206" r="9" fill="#f4eedd"/>
    <rect x="84" y="168" width="52" height="66" rx="6" fill="#e9e2d0"/>
    <path d="M92 186 h36 M92 202 h36 M92 218 h24" stroke="#5a3a7d" stroke-width="5"/>
    <circle cx="110" cy="128" r="10" fill="#ffd970"/>`,
  bellmother: `
    <path d="M30 292 L44 150 Q48 60 110 54 Q172 60 176 150 L190 292 Z" fill="#7a5518"/>
    <path d="M44 150 Q48 60 110 54 L110 292 L30 292 Z" fill="#96691f"/>
    <rect x="22" y="276" width="176" height="20" rx="8" fill="#d9a441"/>
    <rect x="86" y="18" width="48" height="42" rx="10" fill="#5d4212"/>
    <circle cx="110" cy="16" r="13" fill="none" stroke="#d9a441" stroke-width="7"/>
    <ellipse cx="110" cy="150" rx="52" ry="64" fill="#e9dcc0"/>
    <ellipse cx="88" cy="132" rx="10" ry="16" fill="#241806"/><ellipse cx="132" cy="132" rx="10" ry="16" fill="#241806"/>
    <circle cx="88" cy="128" r="3.5" fill="#ffd970"/><circle cx="132" cy="128" r="3.5" fill="#ffd970"/>
    <path d="M82 192 Q110 168 138 192 Q126 216 110 216 Q94 216 82 192 Z" fill="#241806"/>
    <path d="M60 96 L92 140 L74 190 M160 96 L128 140 L146 190" stroke="#5d4212" stroke-width="4" fill="none"/>
    <path d="M40 190 Q-6 220 2 272" stroke="#7a5518" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M180 190 Q226 220 218 272" stroke="#7a5518" stroke-width="24" fill="none" stroke-linecap="round"/>
    <circle cx="4" cy="278" r="14" fill="#d9a441"/><circle cx="216" cy="278" r="14" fill="#d9a441"/>
    <circle cx="110" cy="252" r="17" fill="#3a2c10"/>
    <circle cx="110" cy="252" r="17" fill="none" stroke="#ffd970" stroke-width="3"/>`,
};

export function enemySVG(art) {
  return `<svg viewBox="0 0 220 300" class="sprite" aria-hidden="true">
    <ellipse cx="110" cy="288" rx="74" ry="12" fill="#000" opacity="0.35"/>
    ${E[art] || E.chorister}
  </svg>`;
}

// ---------- card art: a small bold scene per card ----------
const ICONS = {
  bell: '<path d="M38 78 Q40 34 60 32 Q80 34 82 78 L88 88 L32 88 Z" fill="#d9a441"/><circle cx="60" cy="97" r="8" fill="#f2d16b"/><path d="M18 52 q-8 14 0 28 M102 52 q8 14 0 28" stroke="#f2d16b" stroke-width="5" fill="none" stroke-linecap="round"/>',
  rope: '<path d="M60 8 v52" stroke="#c9b183" stroke-width="9"/><path d="M42 60 q18 -12 36 0 q-4 26 -18 30 q-14 -4 -18 -30Z" fill="#8a6420"/><path d="M30 104 h60" stroke="#6fd3e7" stroke-width="6" stroke-linecap="round"/>',
  hammer: '<line x1="34" y1="104" x2="78" y2="44" stroke="#7a4b21" stroke-width="11" stroke-linecap="round"/><rect x="58" y="18" width="46" height="30" rx="7" fill="#8a8f96" transform="rotate(38 81 33)"/><path d="M20 30 l10 10 M26 18 l6 12" stroke="#ffd970" stroke-width="5" stroke-linecap="round"/>',
  feather: '<path d="M86 12 Q40 22 30 78 Q28 96 22 106 Q38 104 58 88 Q92 60 86 12Z" fill="#e9e2d0"/><path d="M30 100 Q52 58 82 20" stroke="#b8a888" stroke-width="5" fill="none"/>',
  chime: '<line x1="30" y1="14" x2="90" y2="14" stroke="#8a6420" stroke-width="6"/><path d="M36 14 v34 M60 14 v48 M84 14 v34" stroke="#d9a441" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="54" r="7" fill="#f2d16b"/><circle cx="60" cy="68" r="7" fill="#f2d16b"/><circle cx="84" cy="54" r="7" fill="#f2d16b"/>',
  hammers: '<line x1="26" y1="104" x2="58" y2="48" stroke="#7a4b21" stroke-width="9" stroke-linecap="round"/><line x1="94" y1="104" x2="62" y2="48" stroke="#7a4b21" stroke-width="9" stroke-linecap="round"/><rect x="40" y="24" width="38" height="25" rx="6" fill="#8a8f96" transform="rotate(34 59 36)"/><rect x="42" y="24" width="38" height="25" rx="6" fill="#a8adb5" transform="rotate(-34 61 36)"/>',
  shield: '<path d="M60 12 L98 26 V58 Q98 92 60 108 Q22 92 22 58 V26 Z" fill="#3f7d8c"/><path d="M60 22 L88 32 V58 Q88 84 60 97 Q32 84 32 58 V32 Z" fill="#5aa7b8"/><path d="M60 38 v34 M46 55 h28" stroke="#eaf6f8" stroke-width="7" stroke-linecap="round"/>',
  crack: '<path d="M62 8 L48 44 L70 58 L44 92 L58 112" stroke="#ff9d5c" stroke-width="8" fill="none" stroke-linejoin="round"/><path d="M48 44 L22 36 M70 58 L98 48 M44 92 L18 98" stroke="#ff9d5c" stroke-width="5" stroke-linecap="round"/>',
  hand: '<path d="M38 108 V52 q0 -10 10 -10 q8 0 8 10 V34 q0 -10 10 -10 q9 0 9 10 v14 q0 -9 9 -8 q9 1 8 11 l-3 30 q-3 27 -27 27 Z" fill="#e8b98d"/><path d="M24 26 q36 -18 72 0" stroke="#9b7ede" stroke-width="6" fill="none" stroke-linecap="round"/>',
  lantern: '<rect x="38" y="30" width="44" height="62" rx="9" fill="#3a2c18" stroke="#d9a441" stroke-width="5"/><circle cx="60" cy="61" r="15" fill="#ffd970"/><path d="M60 30 V14 M44 14 h32" stroke="#d9a441" stroke-width="6" stroke-linecap="round"/><path d="M18 44 l-8 -8 M102 44 l8 -8 M14 78 h-10 M106 78 h10" stroke="#ffd970" stroke-width="5" stroke-linecap="round"/>',
  echo: '<circle cx="60" cy="60" r="10" fill="#9b7ede"/><circle cx="60" cy="60" r="24" fill="none" stroke="#9b7ede" stroke-width="6" opacity="0.75"/><circle cx="60" cy="60" r="40" fill="none" stroke="#9b7ede" stroke-width="6" opacity="0.4"/><circle cx="60" cy="60" r="54" fill="none" stroke="#9b7ede" stroke-width="5" opacity="0.18"/>',
  stance: '<circle cx="60" cy="26" r="13" fill="#e8b98d"/><path d="M60 40 v34 M60 52 L34 66 M60 52 L88 40 M60 74 L40 106 M60 74 L82 104" stroke="#3f7d8c" stroke-width="10" stroke-linecap="round" fill="none"/>',
  flame: '<path d="M60 8 Q86 40 84 68 Q82 98 60 106 Q38 98 36 68 Q34 44 48 28 Q48 46 58 52 Q54 28 60 8Z" fill="#e4572e"/><path d="M60 48 Q74 66 70 84 Q66 98 60 100 Q48 94 48 78 Q48 62 60 48Z" fill="#ffb347"/>',
  ear: '<path d="M84 26 Q46 8 34 46 Q24 78 52 98 Q78 114 92 92 Q102 76 84 64 Q68 54 66 72" fill="none" stroke="#e8b98d" stroke-width="11" stroke-linecap="round"/><path d="M96 34 q14 26 0 52" stroke="#6fd3e7" stroke-width="6" fill="none" stroke-linecap="round"/>',
  wave: '<path d="M8 44 Q30 24 52 44 T96 44 T140 44" stroke="#6fd3e7" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(-14 0)"/><path d="M8 76 Q30 56 52 76 T96 76 T140 76" stroke="#3f9db8" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(-14 0)"/>',
  shatter: '<path d="M60 60 L24 24 M60 60 L96 20 M60 60 L104 66 M60 60 L82 102 M60 60 L36 104 M60 60 L14 72" stroke="#e9e2d0" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="60" r="13" fill="#ff9d5c"/>',
  wind: '<path d="M14 40 h58 q16 0 14 -14 M14 66 h76 q18 0 16 16 M14 92 h44" stroke="#bfe8f2" stroke-width="8" fill="none" stroke-linecap="round"/>',
  moon: '<path d="M84 14 Q40 30 40 62 Q40 96 84 108 Q56 92 56 60 Q56 30 84 14Z" fill="#f3e3ae"/><circle cx="92" cy="34" r="5" fill="#cfe8ff"/><circle cx="100" cy="66" r="4" fill="#cfe8ff"/>',
  wall: '<rect x="16" y="30" width="88" height="66" rx="6" fill="#5a6672"/><path d="M16 52 h88 M16 74 h88 M44 30 v22 M76 30 v22 M60 52 v22 M44 74 v22 M76 74 v22" stroke="#39434d" stroke-width="5"/>',
  eye: '<path d="M8 60 Q60 14 112 60 Q60 106 8 60Z" fill="#e9e2d0"/><circle cx="60" cy="60" r="19" fill="#3f7d8c"/><circle cx="60" cy="60" r="9" fill="#12242e"/><path d="M60 22 v-10 M34 32 l-7 -8 M86 32 l7 -8" stroke="#ffd970" stroke-width="5" stroke-linecap="round"/>',
  moth: '<ellipse cx="34" cy="56" rx="28" ry="42" fill="#c9a86a" transform="rotate(-26 34 56)"/><ellipse cx="86" cy="56" rx="28" ry="42" fill="#c9a86a" transform="rotate(26 86 56)"/><ellipse cx="60" cy="68" rx="13" ry="38" fill="#7a5c3e"/><circle cx="60" cy="30" r="12" fill="#8a6a46"/><path d="M52 22 Q38 6 26 6 M68 22 Q82 6 94 6" stroke="#5d4429" stroke-width="4" fill="none"/>',
  stance2: '<path d="M38 100 Q40 52 60 50 Q80 52 82 100 L88 108 L32 108 Z" fill="#d9a441"/><path d="M16 34 q-8 20 0 40 M104 34 q8 20 0 40" stroke="#6fd3e7" stroke-width="6" fill="none" stroke-linecap="round"/>',
  notes: '<path d="M44 92 V34 l40 -10 v52" stroke="#9b7ede" stroke-width="7" fill="none"/><ellipse cx="34" cy="94" rx="13" ry="10" fill="#9b7ede"/><ellipse cx="74" cy="78" rx="13" ry="10" fill="#c4aef0"/>',
  weight: '<path d="M60 14 a14 14 0 1 1 -0.1 0 M60 28 v14" stroke="#8a8f96" stroke-width="8" fill="none"/><path d="M34 106 L44 48 Q60 40 76 48 L86 106 Z" fill="#5a6672"/><path d="M46 78 h28" stroke="#39434d" stroke-width="6" stroke-linecap="round"/>',
  bandage: '<rect x="14" y="42" width="92" height="36" rx="18" fill="#e8c39a" transform="rotate(-24 60 60)"/><rect x="46" y="44" width="28" height="32" rx="6" fill="#f4e3c8" transform="rotate(-24 60 60)"/><circle cx="60" cy="60" r="5" fill="#c75b39"/>',
  bells: '<path d="M26 76 Q28 44 42 42 Q56 44 58 76 L62 84 L22 84Z" fill="#c9852e"/><path d="M62 76 Q64 44 78 42 Q92 44 94 76 L98 84 L58 84Z" fill="#d9a441"/><path d="M44 46 Q46 18 60 16 Q74 18 76 46 L80 54 L40 54Z" fill="#f2d16b"/><circle cx="60" cy="96" r="7" fill="#f2d16b"/>',
  bigbell: '<path d="M30 88 Q34 30 60 26 Q86 30 90 88 L98 100 L22 100Z" fill="#d9a441"/><path d="M30 88 Q34 30 60 26 L60 100 L22 100Z" fill="#b9822e"/><circle cx="60" cy="110" r="8" fill="#f2d16b"/><path d="M14 20 l8 12 M106 20 l-8 12 M60 4 v14" stroke="#ffd970" stroke-width="6" stroke-linecap="round"/>',
  pitch: '<circle cx="60" cy="60" r="34" fill="none" stroke="#ffd970" stroke-width="7"/><circle cx="60" cy="60" r="12" fill="#ffd970"/><path d="M60 6 v18 M60 96 v18 M6 60 h18 M96 60 h18" stroke="#ffd970" stroke-width="6" stroke-linecap="round"/>',
  choir: '<circle cx="34" cy="46" r="15" fill="#e9e2d0"/><circle cx="86" cy="46" r="15" fill="#e9e2d0"/><circle cx="60" cy="34" r="17" fill="#f4eedd"/><path d="M16 104 Q20 68 34 66 Q48 68 52 104 M68 104 Q72 68 86 66 Q100 68 104 104 M40 108 Q44 62 60 60 Q76 62 80 108" fill="#4a3a63"/>',
  wave2: '<path d="M6 84 Q26 40 52 52 Q74 62 70 34 Q96 48 92 84 Q112 70 114 96 L6 104Z" fill="#2e7d9b"/><path d="M20 60 q10 -8 20 0 M64 76 q10 -8 20 0" stroke="#bfe8f2" stroke-width="5" fill="none" stroke-linecap="round"/>',
  skullbell: '<path d="M34 82 Q36 34 60 30 Q84 34 86 82 L92 92 L28 92Z" fill="#8a8f96"/><circle cx="48" cy="58" r="7" fill="#1c1428"/><circle cx="72" cy="58" r="7" fill="#1c1428"/><path d="M50 84 v10 M60 84 v10 M70 84 v10" stroke="#1c1428" stroke-width="5"/>',
  star: '<path d="M60 8 L74 44 L112 46 L82 70 L92 108 L60 86 L28 108 L38 70 L8 46 L46 44Z" fill="#ffd970" stroke="#d9a441" stroke-width="4" stroke-linejoin="round"/>',
};

const ART_BG = {
  Attack: ['#4a2118', '#7a3420'], Skill: ['#123a42', '#1d5a66'], Power: ['#2c2145', '#47336e'],
  Curse: ['#0a1420', '#1d3448'],
};

export function cardArtSVG(art, type) {
  const [a, b] = ART_BG[type] || ART_BG.Skill;
  const gid = `cg-${art}-${type}`;
  return `<svg viewBox="0 0 120 120" class="card-art" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/>
    </linearGradient></defs>
    <rect width="120" height="120" fill="url(#${gid})"/>
    <circle cx="98" cy="18" r="26" fill="#ffffff" opacity="0.08"/>
    ${ICONS[art] || ICONS.bell}
  </svg>`;
}
