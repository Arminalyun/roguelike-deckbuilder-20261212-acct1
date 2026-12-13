// All art is hand-built inline SVG: the flooded tower interior with its
// great clock and volumetric light, the lantern-keeper, nine rusted
// automatons, and a little illustrated scene for every card.

let uidCounter = 0;
const uid = () => `g${++uidCounter}`;

function gear(cx, cy, r, teeth, fill, opacity = 1) {
  let path = '';
  const inner = r * 0.78;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts = [
      [cx + inner * Math.cos(a0), cy + inner * Math.sin(a0)],
      [cx + r * Math.cos(a0 + step * 0.18), cy + r * Math.sin(a0 + step * 0.18)],
      [cx + r * Math.cos(a0 + step * 0.42), cy + r * Math.sin(a0 + step * 0.42)],
      [cx + inner * Math.cos(a0 + step * 0.6), cy + inner * Math.sin(a0 + step * 0.6)],
    ];
    path += `${i === 0 ? 'M' : 'L'}${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' L')} `;
  }
  return `<path d="${path}Z" fill="${fill}" opacity="${opacity}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="#0a222c" opacity="${opacity}"/>`;
}

// The tower interior behind every screen: arched windows, light shafts,
// the great drowned clock, hanging gears, floodwater with reflections.
export function towerScene(mood = 'battle') {
  const id = uid();
  const rays = [210, 640, 1070].map((x, i) => `
    <polygon points="${x - 58},86 ${x + 58},86 ${x + 190},640 ${x - 210},640"
      fill="url(#ray${id})" opacity="${0.16 + i * 0.035}"/>`).join('');
  const windows = [210, 640, 1070].map((x) => `
    <g>
      <path d="M${x - 74},330 L${x - 74},150 Q${x},58 ${x + 74},150 L${x + 74},330 Z"
        fill="url(#win${id})" stroke="#3d2c10" stroke-width="10"/>
      <path d="M${x},84 L${x},330 M${x - 74},210 L${x + 74},210" stroke="#3d2c10" stroke-width="7"/>
      <path d="M${x - 74},150 Q${x},58 ${x + 74},150" fill="none" stroke="#c9973f" stroke-width="3" opacity=".7"/>
    </g>`).join('');
  const ripples = Array.from({ length: 26 }, (_, i) => {
    const y = 648 + (i % 7) * 21 + Math.floor(i / 7) * 6;
    const x = (i * 173) % 1240 + 20;
    const w = 40 + ((i * 37) % 90);
    return `<rect x="${x}" y="${y}" width="${w}" height="3.4" rx="1.7" fill="#9fd8e8" opacity="${0.1 + (i % 5) * 0.045}"/>`;
  }).join('');
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="wall${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#11404f"/><stop offset=".55" stop-color="#0a2c38"/><stop offset="1" stop-color="#051a21"/>
    </linearGradient>
    <radialGradient id="win${id}" cx=".5" cy=".32" r=".85">
      <stop offset="0" stop-color="#cfeef2"/><stop offset=".45" stop-color="#6fb6c4"/><stop offset="1" stop-color="#1d5a6e"/>
    </radialGradient>
    <linearGradient id="ray${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="clock${id}" cx=".5" cy=".42" r=".62">
      <stop offset="0" stop-color="#f7ecc9"/><stop offset=".72" stop-color="#e2c78f"/><stop offset="1" stop-color="#a87f3d"/>
    </radialGradient>
    <linearGradient id="water${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0e4256"/><stop offset="1" stop-color="#03141b"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#wall${id})"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 184 - 40}" y="0" width="86" height="640" fill="#000" opacity="${i % 2 ? 0.13 : 0.05}"/>`).join('')}
  ${windows}
  <g opacity=".92">
    <circle cx="640" cy="252" r="150" fill="url(#clock${id})" stroke="#6b4a1f" stroke-width="14"/>
    <circle cx="640" cy="252" r="128" fill="none" stroke="#8a5f27" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 640 + 108 * Math.cos(a), y1 = 252 + 108 * Math.sin(a);
      const x2 = 640 + 124 * Math.cos(a), y2 = 252 + 124 * Math.sin(a);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#43300f" stroke-width="${i % 3 === 0 ? 9 : 5}"/>`;
    }).join('')}
    <line x1="640" y1="252" x2="640" y2="158" stroke="#2c1c0c" stroke-width="11" stroke-linecap="round"/>
    <line x1="640" y1="252" x2="716" y2="292" stroke="#2c1c0c" stroke-width="8" stroke-linecap="round"/>
    <circle cx="640" cy="252" r="15" fill="#6b4a1f" stroke="#2c1c0c" stroke-width="4"/>
    <path d="M516,352 Q640,402 764,352" fill="none" stroke="#6b4a1f" stroke-width="5" opacity=".55"/>
  </g>
  ${gear(118, 470, 74, 10, '#123c4a', 0.85)}
  ${gear(1168, 452, 88, 12, '#123c4a', 0.85)}
  ${gear(1086, 556, 46, 9, '#0d2f3c', 0.9)}
  ${gear(196, 566, 40, 9, '#0d2f3c', 0.9)}
  ${rays}
  <rect y="632" width="1280" height="168" fill="url(#water${id})"/>
  <rect y="632" width="1280" height="4" fill="#9fd8e8" opacity=".35"/>
  <ellipse cx="640" cy="660" rx="330" ry="17" fill="#ffe9b8" opacity=".10"/>
  ${ripples}
  ${mood === 'boss' ? '<rect width="1280" height="800" fill="#3a0d08" opacity=".22"/>' : ''}
</svg>`;
}

// The lantern-keeper: hooded, oilskin coat, brass lantern held high.
export function heroArt(height = 300) {
  const id = uid();
  return `<svg width="${height * 0.72}" height="${height}" viewBox="0 0 216 300">
  <defs>
    <linearGradient id="coat${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2e6f7e"/><stop offset=".55" stop-color="#17424e"/><stop offset="1" stop-color="#0b2831"/>
    </linearGradient>
    <radialGradient id="lamp${id}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff6d8"/><stop offset=".4" stop-color="#ffd873"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="skin${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2c79b"/><stop offset="1" stop-color="#cf9a68"/>
    </linearGradient>
  </defs>
  <circle cx="176" cy="96" r="66" fill="url(#lamp${id})" opacity=".85"/>
  <path d="M62,292 L74,168 Q78,116 108,104 Q138,116 144,168 L156,292 Q108,306 62,292Z" fill="url(#coat${id})" stroke="#04141a" stroke-width="4"/>
  <path d="M108,112 L104,292 M78,196 Q108,208 140,196" stroke="#c9973f" stroke-width="4" fill="none" opacity=".8"/>
  <rect x="82" y="222" width="54" height="13" rx="5" fill="#43300f" stroke="#c9973f" stroke-width="2.5"/>
  <circle cx="109" cy="228" r="8" fill="#d9a94f" stroke="#5a3a0e" stroke-width="2.5"/>
  <path d="M74,150 Q44,196 40,238 L64,248 Q72,206 88,172Z" fill="#123c47" stroke="#04141a" stroke-width="4"/>
  <path d="M140,146 Q168,124 178,104 L196,116 Q182,146 152,168Z" fill="#1d5566" stroke="#04141a" stroke-width="4"/>
  <path d="M70,96 Q72,38 109,32 Q146,38 148,96 Q146,128 128,140 L90,140 Q72,128 70,96Z" fill="#0f3742" stroke="#04141a" stroke-width="4"/>
  <ellipse cx="109" cy="94" rx="27" ry="32" fill="url(#skin${id})"/>
  <path d="M82,84 Q109,58 136,84 L136,70 Q109,44 82,70Z" fill="#5a3a22"/>
  <circle cx="99" cy="94" r="3.6" fill="#241708"/><circle cx="119" cy="94" r="3.6" fill="#241708"/>
  <path d="M100,114 Q109,119 118,114" stroke="#8a5a38" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M84,126 Q109,140 134,126 L130,148 Q109,158 88,148Z" fill="#8a3324"/>
  <g>
    <path d="M176,58 Q190,44 204,58" fill="none" stroke="#8a5f27" stroke-width="5"/>
    <rect x="162" y="58" width="56" height="14" rx="5" fill="#6b4a1f" stroke="#2c1c0c" stroke-width="3"/>
    <rect x="166" y="72" width="48" height="56" rx="7" fill="#ffca55" stroke="#6b4a1f" stroke-width="5"/>
    <path d="M190,84 Q204,104 190,120 Q176,104 190,84Z" fill="#fff3c4"/>
    <path d="M178,72 L178,128 M202,72 L202,128" stroke="#6b4a1f" stroke-width="4"/>
    <rect x="160" y="128" width="60" height="13" rx="5" fill="#6b4a1f" stroke="#2c1c0c" stroke-width="3"/>
  </g>
  ${gear(52, 262, 21, 8, '#8a5f27')}
</svg>`;
}

const ENEMY_BUILDERS = {
  mite: (id) => `
    ${gear(100, 92, 58, 9, '#7a4a26')}
    <ellipse cx="100" cy="98" rx="46" ry="40" fill="url(#body${id})" stroke="#241708" stroke-width="4"/>
    <circle cx="84" cy="88" r="9" fill="#ff5a3c"/><circle cx="116" cy="88" r="9" fill="#ff5a3c"/>
    <circle cx="84" cy="88" r="3.5" fill="#fff3c4"/><circle cx="116" cy="88" r="3.5" fill="#fff3c4"/>
    <path d="M78,118 L88,132 L98,118 L108,132 L118,118" stroke="#e8dcc0" stroke-width="5" fill="none"/>
    ${[-1, 1].map((s) => `<path d="M${100 + s * 42},110 Q${100 + s * 78},128 ${100 + s * 84},162 M${100 + s * 38},84 Q${100 + s * 74},76 ${100 + s * 88},44" stroke="#43300f" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M100,58 L100,30 M88,34 L112,34" stroke="#8a5f27" stroke-width="6" stroke-linecap="round"/>`,
  valet: (id) => `
    <path d="M58,196 L66,96 Q100,78 134,96 L142,196 Q100,208 58,196Z" fill="url(#body${id})" stroke="#241708" stroke-width="4"/>
    <path d="M84,92 L100,150 L116,92 L106,86 L100,98 L94,86Z" fill="#e8dcc0"/>
    <path d="M94,98 L100,124 L106,98 L100,92Z" fill="#8a3324"/>
    <circle cx="100" cy="58" r="34" fill="url(#head${id})" stroke="#241708" stroke-width="4"/>
    <rect x="64" y="16" width="72" height="16" rx="7" fill="#2c2c34" stroke="#000" stroke-width="3"/>
    <rect x="78" y="-2" width="44" height="24" rx="5" fill="#3a3a44" stroke="#000" stroke-width="3" transform="translate(0 8)"/>
    <circle cx="88" cy="56" r="6" fill="#ffd23c"/><circle cx="112" cy="56" r="6" fill="#ffd23c"/>
    <path d="M86,76 Q100,70 114,76" stroke="#241708" stroke-width="4" fill="none"/>
    <path d="M62,108 Q30,140 26,176 M138,108 Q168,92 182,66" stroke="#43300f" stroke-width="11" fill="none" stroke-linecap="round"/>
    <ellipse cx="186" cy="60" rx="26" ry="7" fill="#c9973f" stroke="#5a3a0e" stroke-width="3"/>
    <path d="M174,58 Q186,34 198,58Z" fill="#d9a94f" stroke="#5a3a0e" stroke-width="3"/>
    ${gear(100, 168, 20, 8, '#c9973f')}`,
  ringer: (id) => `
    <path d="M100,8 Q146,44 142,104 L58,104 Q54,44 100,8Z" fill="url(#bell${id})" stroke="#3a2a0c" stroke-width="4"/>
    <rect x="50" y="100" width="100" height="15" rx="7" fill="#8a5f27" stroke="#3a2a0c" stroke-width="3"/>
    <circle cx="100" cy="128" r="15" fill="#43300f"/>
    <path d="M66,196 L76,140 Q100,130 124,140 L134,196 Q100,206 66,196Z" fill="url(#body${id})" stroke="#241708" stroke-width="4"/>
    <circle cx="84" cy="66" r="8" fill="#7ee8fa"/><circle cx="116" cy="66" r="8" fill="#7ee8fa"/>
    <path d="M82,88 Q100,98 118,88" stroke="#241708" stroke-width="5" fill="none"/>
    <path d="M70,146 Q38,160 30,190 M130,146 Q164,132 176,104" stroke="#43300f" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M176,104 L188,76" stroke="#6b4a1f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="190" cy="70" r="11" fill="#d9a94f" stroke="#5a3a0e" stroke-width="3"/>`,
  hound: (id) => `
    <ellipse cx="102" cy="128" rx="62" ry="42" fill="url(#body${id})" stroke="#241708" stroke-width="4"/>
    ${gear(88, 124, 27, 9, '#8a5f27')}
    <path d="M146,96 L196,116 L188,146 L140,140Z" fill="url(#head${id})" stroke="#241708" stroke-width="4"/>
    <path d="M188,146 L196,116 L206,140 L196,156Z" fill="#5a4632" stroke="#241708" stroke-width="3"/>
    <circle cx="166" cy="112" r="7" fill="#ff5a3c"/><circle cx="166" cy="112" r="2.8" fill="#fff3c4"/>
    <path d="M150,140 L158,154 L166,140 L174,154 L182,140" stroke="#e8dcc0" stroke-width="4.5" fill="none"/>
    <path d="M138,88 L128,56 L154,74Z M158,86 L162,52 L178,78Z" fill="#43300f" stroke="#241708" stroke-width="3"/>
    ${[58, 92, 128].map((x) => `<path d="M${x},160 L${x - 4},198" stroke="#43300f" stroke-width="11" stroke-linecap="round"/>`).join('')}
    <path d="M44,116 Q14,100 10,72" stroke="#43300f" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="10" cy="66" r="9" fill="#c9973f" stroke="#5a3a0e" stroke-width="3"/>`,
  wraith: (id) => `
    <path d="M100,22 Q148,40 146,110 L158,196 L128,172 L108,202 L88,172 L62,198 L56,108 Q54,40 100,22Z"
      fill="url(#ghost${id})" stroke="#0b3542" stroke-width="4" opacity=".96"/>
    <ellipse cx="100" cy="76" rx="34" ry="38" fill="#0a222c"/>
    <circle cx="87" cy="72" r="7" fill="#ffd873"/><circle cx="113" cy="72" r="7" fill="#ffd873"/>
    <ellipse cx="100" cy="96" rx="9" ry="13" fill="#ffd873" opacity=".85"/>
    <path d="M58,118 Q26,132 20,162 M142,118 Q172,104 182,78" stroke="#2e6f7e" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="186" cy="66" r="27" fill="url(#lamp${id})"/>
    <rect x="174" y="46" width="24" height="34" rx="5" fill="#ffca55" stroke="#6b4a1f" stroke-width="4"/>
    <path d="M186,54 Q194,66 186,76 Q178,66 186,54Z" fill="#fff3c4"/>`,
  widow: (id) => `
    ${[-1, 1].map((s) => [0, 1, 2].map((i) => `<path d="M${100 + s * 34},${104 + i * 22} Q${100 + s * 92},${84 + i * 34} ${100 + s * 96},${168 + i * 14}" stroke="#2c1c2e" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="100" cy="132" rx="54" ry="50" fill="url(#body${id})" stroke="#180c1c" stroke-width="4"/>
    ${gear(100, 138, 30, 10, '#c9973f')}
    <circle cx="100" cy="74" r="32" fill="url(#head${id})" stroke="#180c1c" stroke-width="4"/>
    <path d="M70,60 Q100,26 130,60 L124,44 Q100,22 76,44Z" fill="#2c1c2e"/>
    ${[-16, 0, 16].map((dx) => `<circle cx="${100 + dx}" cy="72" r="6" fill="#ff5a8a"/>`).join('')}
    <path d="M84,92 L92,106 L100,92 L108,106 L116,92" stroke="#e8dcc0" stroke-width="4.5" fill="none"/>`,
  knight: (id) => `
    <path d="M52,202 L60,104 Q100,84 140,104 L148,202 Q100,214 52,202Z" fill="url(#armor${id})" stroke="#1c242c" stroke-width="4"/>
    ${gear(100, 150, 26, 9, '#d9a94f')}
    <path d="M66,66 Q66,18 100,14 Q134,18 134,66 L128,96 Q100,108 72,96Z" fill="url(#armor${id})" stroke="#1c242c" stroke-width="4"/>
    <path d="M100,14 Q118,-8 142,2 Q122,12 112,26Z" fill="#8a3324"/>
    <rect x="76" y="58" width="48" height="10" rx="5" fill="#0a141c"/>
    <circle cx="90" cy="63" r="4" fill="#7ee8fa"/><circle cx="110" cy="63" r="4" fill="#7ee8fa"/>
    <path d="M84,80 L84,94 M100,82 L100,98 M116,80 L116,94" stroke="#1c242c" stroke-width="5"/>
    <path d="M56,112 Q24,140 22,182 M144,112 Q172,96 180,66" stroke="#3d4c5e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M180,66 L196,6 L208,12 L192,74Z" fill="#c8d6e2" stroke="#3d4c5e" stroke-width="3"/>
    <path d="M14,150 Q44,138 52,168 L46,208 Q24,196 14,150Z" fill="#2e6f7e" stroke="#c9973f" stroke-width="4"/>`,
  choir: (id) => `
    ${[52, 100, 148].map((x, i) => `
      <path d="M${x},${26 + (i === 1 ? -14 : 8)} Q${x + 30},${52 + (i === 1 ? -14 : 8)} ${x + 27},${96 + (i === 1 ? -8 : 10)} L${x - 27},${96 + (i === 1 ? -8 : 10)} Q${x - 30},${52 + (i === 1 ? -14 : 8)} ${x},${26 + (i === 1 ? -14 : 8)}Z"
        fill="url(#bell${id})" stroke="#3a2a0c" stroke-width="3.5"/>
      <circle cx="${x - 9}" cy="${64 + (i === 1 ? -12 : 8)}" r="5.5" fill="#ffd23c"/>
      <circle cx="${x + 9}" cy="${64 + (i === 1 ? -12 : 8)}" r="5.5" fill="#ffd23c"/>`).join('')}
    <path d="M48,202 L62,124 Q100,110 138,124 L152,202 Q100,214 48,202Z" fill="url(#body${id})" stroke="#241708" stroke-width="4"/>
    ${gear(100, 164, 24, 9, '#d9a94f')}
    <path d="M58,140 Q28,158 24,190 M142,140 Q172,158 176,190" stroke="#43300f" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  hourking: (id) => `
    <path d="M34,214 L52,116 Q100,92 148,116 L166,214 Q100,228 34,214Z" fill="url(#robe${id})" stroke="#180c1c" stroke-width="5"/>
    <circle cx="100" cy="152" r="42" fill="url(#clockface${id})" stroke="#6b4a1f" stroke-width="7"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<line x1="${(100 + 30 * Math.cos(a)).toFixed(1)}" y1="${(152 + 30 * Math.sin(a)).toFixed(1)}" x2="${(100 + 38 * Math.cos(a)).toFixed(1)}" y2="${(152 + 38 * Math.sin(a)).toFixed(1)}" stroke="#43300f" stroke-width="4"/>`;
    }).join('')}
    <line x1="100" y1="152" x2="100" y2="122" stroke="#2c1c0c" stroke-width="6" stroke-linecap="round"/>
    <line x1="100" y1="152" x2="124" y2="166" stroke="#2c1c0c" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="66" r="40" fill="url(#head${id})" stroke="#180c1c" stroke-width="4"/>
    <path d="M62,44 L70,4 L88,32 L100,-4 L112,32 L130,4 L138,44 Q100,58 62,44Z" fill="url(#bell${id})" stroke="#5a3a0e" stroke-width="3.5" transform="translate(0 10)"/>
    <circle cx="84" cy="64" r="7" fill="#ff5a3c"/><circle cx="116" cy="64" r="7" fill="#ff5a3c"/>
    <path d="M80,90 Q100,78 120,90 L114,104 Q100,96 86,104Z" fill="#e8dcc0"/>
    <path d="M48,128 Q12,152 8,196 M152,128 Q186,106 192,64" stroke="#2c1c2e" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M192,64 L192,128" stroke="#6b4a1f" stroke-width="7"/>
    ${gear(192, 48, 24, 9, '#d9a94f')}
    <circle cx="192" cy="48" r="8" fill="#ff5a3c"/>`,
};

export function enemyArt(kind, height = 240) {
  const id = uid();
  const build = ENEMY_BUILDERS[kind] || ENEMY_BUILDERS.mite;
  return `<svg width="${height}" height="${height}" viewBox="0 0 200 220">
  <defs>
    <linearGradient id="body${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a6a44"/><stop offset=".5" stop-color="#5d4630"/><stop offset="1" stop-color="#33241a"/>
    </linearGradient>
    <linearGradient id="head${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c8a878"/><stop offset="1" stop-color="#7a5a38"/>
    </linearGradient>
    <linearGradient id="bell${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#d9a94f"/><stop offset="1" stop-color="#8a5f27"/>
    </linearGradient>
    <linearGradient id="armor${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a8bccb"/><stop offset=".5" stop-color="#5e7488"/><stop offset="1" stop-color="#2c3a46"/>
    </linearGradient>
    <linearGradient id="ghost${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7fc4d8"/><stop offset="1" stop-color="#1d5a6e"/>
    </linearGradient>
    <linearGradient id="robe${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4a2c5e"/><stop offset=".55" stop-color="#2c1c3e"/><stop offset="1" stop-color="#160c22"/>
    </linearGradient>
    <radialGradient id="clockface${id}" cx=".5" cy=".42" r=".65">
      <stop offset="0" stop-color="#f7ecc9"/><stop offset="1" stop-color="#c8a45e"/>
    </radialGradient>
    <radialGradient id="lamp${id}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#ffd873"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${build(id)}
</svg>`;
}

// Little illustrated scenes for card art windows, keyed by the card's `art`.
const CARD_SCENES = {
  jab: ['#7a3c14', '🔦'], shield: ['#1d4d66', '🛡️'], flame: ['#8a2c08', '🔥'],
  cog: ['#4a3a14', '⚙️'], wave: ['#0e4256', '🌊'], key: ['#5e4a10', '🗝️'],
  bell: ['#6b4a10', '🔔'], moon: ['#1c2c4e', '🌙'], nail: ['#4e3a22', '📌'],
  wind: ['#175263', '🍃'], pendulum: ['#3a2c4e', '🕰️'], bells: ['#6b4a10', '🔔'],
  heart: ['#6e1f2e', '❤️'], shard: ['#2e4a5e', '💎'], breath: ['#1f5e4a', '💨'],
  hourglass: ['#5e4410', '⏳'], spring: ['#3d4c5e', '🌀'], gate: ['#0e3a4a', '🚪'],
  watch: ['#4a3410', '⌚'], barnacle: ['#2e5e52', '🐚'], midnight: ['#14082a', '🌌'],
  stopclock: ['#4e1f3a', '⏱️'], eternal: ['#7a1f08', '🕯️'], judgment: ['#5e2c08', '⚖️'],
  oath: ['#1c4a3a', '✋'], storm: ['#26324e', '⛈️'],
};

export function cardArt(kind) {
  const [bg, icon] = CARD_SCENES[kind] || CARD_SCENES.cog;
  const id = uid();
  return `<svg viewBox="0 0 160 92" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="cs${id}" cx=".5" cy=".38" r=".85">
      <stop offset="0" stop-color="#ffe9b8" stop-opacity=".55"/>
      <stop offset=".55" stop-color="${bg}"/>
      <stop offset="1" stop-color="#04141a"/>
    </radialGradient>
  </defs>
  <rect width="160" height="92" fill="url(#cs${id})"/>
  ${gear(24, 78, 26, 9, '#000', 0.28)}
  ${gear(140, 14, 20, 8, '#000', 0.25)}
  <polygon points="58,0 102,0 128,92 32,92" fill="#ffe9b8" opacity=".13"/>
  <text x="80" y="66" font-size="52" text-anchor="middle">${icon}</text>
</svg>`;
}
