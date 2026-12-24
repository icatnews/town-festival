/* 金幣商店的鋼珠和檯面，全部用畫的 */
'use strict';
const Looks = (() => {
  const TAU = Math.PI * 2;
  // 以下都在半徑 1 的圓裡畫
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const oval = (g, x, y, a, b, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const arc = (g, c, w, x, y, r, a = 0, b = TAU) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const fill = (g, c) => { g.fillStyle = c; g.fillRect(-1, -1, 2, 2); };
  const shade = (g, a, b, c) => { const gr = g.createRadialGradient(-.35, -.4, .05, 0, 0, 1.05); gr.addColorStop(0, a); gr.addColorStop(.55, b); gr.addColorStop(1, c); fill(g, gr); };
  const eyes = (g, y = -.1, x = .34, r = .13, c = '#222') => { dot(g, -x, y, r, c); dot(g, x, y, r, c); dot(g, -x - .04, y - .04, r * .35, '#fff'); dot(g, x - .04, y - .04, r * .35, '#fff'); };
  const smile = (g, y = .2, r = .34, c = '#222') => arc(g, c, .09, 0, y, r, .2 * Math.PI, .8 * Math.PI);
  const gem = (a, b, c) => g => {
    shade(g, a, b, c);
    const p = []; for (let i = 0; i < 7; i++) p.push(Math.cos(i / 6 * TAU) * .55, Math.sin(i / 6 * TAU) * .55);
    line(g, '#ffffff77', .06, ...p);
    for (let i = 0; i < 6; i++) line(g, '#ffffff55', .05, p[i * 2], p[i * 2 + 1], p[i * 2] * 1.9, p[i * 2 + 1] * 1.9);
  };

  /* [id, 分類, 名字, 價錢, 畫法, 會不會跟著滾] */
  const ORBS = [
    ['amethyst', '寶石', '紫水晶', 120, gem('#f3e2ff', '#a064d8', '#4a2275'), 1],
    ['sapphire', '寶石', '藍寶石', 150, gem('#dbe8ff', '#2f62d0', '#0f2466'), 1],
    ['amber', '寶石', '琥珀', 150, g => { shade(g, '#fff0b8', '#e8921f', '#7a3d06'); oval(g, .15, .15, .2, .09, '#5a2c05', .7); line(g, '#5a2c05', .05, -.02, .02, .32, .28); }, 1],
    ['obsidian', '寶石', '黑曜石', 200, gem('#9aa3b5', '#23262f', '#000'), 1],
    ['pearl', '寶石', '珍珠', 250, g => { shade(g, '#fff', '#f4e8ee', '#b9a7bd'); dot(g, .25, .3, .35, '#cfe8ff55'); dot(g, -.1, .4, .25, '#ffd6e855'); }],
    ['opal', '寶石', '蛋白石', 350, g => { shade(g, '#fff', '#dff5f0', '#8fb8c8'); [['#ff8fb1', -.35, .2], ['#7fe0a0', .3, -.25], ['#ffd766', .35, .35], ['#8fb8ff', -.1, -.45], ['#c79bff', 0, .15]].forEach(([c, x, y]) => oval(g, x, y, .28, .16, c + 'aa', x * 3)); }, 1],

    ['basket', '球類', '籃球', 100, g => { shade(g, '#ffb268', '#e2701c', '#8a3c08'); line(g, '#2a1405', .08, 0, -1, 0, 1); line(g, '#2a1405', .08, -1, 0, 1, 0); arc(g, '#2a1405', .08, -1.25, 0, .85); arc(g, '#2a1405', .08, 1.25, 0, .85); }, 1],
    ['tennis', '球類', '網球', 100, g => { shade(g, '#f3ff9c', '#c6e32a', '#6e8a08'); arc(g, '#fff', .11, -1.15, 0, .85); arc(g, '#fff', .11, 1.15, 0, .85); }, 1],
    ['baseball', '球類', '棒球', 100, g => { shade(g, '#fff', '#f2eee4', '#b3ab98'); for (const s of [-1, 1]) { arc(g, '#c8342c', .05, s * 1.2, 0, .8); for (let i = -3; i <= 3; i++) { const a = (s < 0 ? 0 : Math.PI) + i * .2, x = s * 1.2 + Math.cos(a) * .8, y = Math.sin(a) * .8; line(g, '#c8342c', .07, x - .09, y - .05 * s, x + .09, y + .05 * s); } } }, 1],
    ['volley', '球類', '排球', 150, g => { shade(g, '#fff', '#fbf3d0', '#b9a96a'); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); arc(g, '#2b62c4', .17, .75, -.2, .75, 2.2, 3.9); arc(g, '#f0b51f', .12, .9, .2, .7, 2.4, 3.8); g.restore(); } }, 1],
    ['eight', '球類', '8 號球', 200, g => { shade(g, '#777', '#181818', '#000'); dot(g, 0, 0, .52, '#fff'); g.fillStyle = '#111'; g.font = 'bold .8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', 0, .06); }],
    ['golf', '球類', '高爾夫', 120, g => { shade(g, '#fff', '#e9edf0', '#9aa4ab'); for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) dot(g, x * .3 + (y & 1) * .15, y * .27, .08, '#9aa4ab66'); }, 1],

    ['mars', '星球', '火星', 180, g => { shade(g, '#ffb08a', '#c8502a', '#5c1c0a'); for (const [x, y, r] of [[-.3, .2, .22], [.35, -.15, .14], [.2, .45, .11], [-.1, -.45, .1]]) dot(g, x, y, r, '#7a2a1388'); oval(g, 0, -.9, .4, .15, '#fff9'); }, 1],
    ['jupiter', '星球', '木星', 220, g => { shade(g, '#fff0d8', '#d9a873', '#6b4526'); for (const [y, h, c] of [[-.6, .16, '#a8683caa'], [-.2, .2, '#f7e3c3cc'], [.15, .18, '#b5734899'], [.55, .14, '#8a522ecc']]) { g.fillStyle = c; g.fillRect(-1, y, 2, h); } oval(g, .3, .25, .24, .15, '#c2452a'); }, 1],
    ['saturn', '星球', '土星', 300, g => { shade(g, '#fff3c4', '#e0bb5e', '#7d5c17'); oval(g, 0, .05, 1.05, .3, '#8a6a2a66', -.35); arc(g, '#8a6a2a', .05, 0, -.1, .6, Math.PI, TAU); g.strokeStyle = '#fff6d8'; g.lineWidth = .14; g.beginPath(); g.ellipse(0, .05, .92, .27, -.35, 0, TAU); g.stroke(); }],
    ['moon', '星球', '月亮', 160, g => { shade(g, '#fff', '#cfd2d8', '#6c7080'); for (const [x, y, r] of [[-.35, -.2, .26], [.3, .25, .2], [.25, -.45, .12], [-.2, .45, .14], [.6, -.1, .09]]) { dot(g, x, y, r, '#8a8f9c99'); arc(g, '#fff8', .04, x, y, r, .2, 2.6); } }, 1],
    ['sun', '星球', '太陽', 400, g => { shade(g, '#fffbe0', '#ffc21f', '#e05a00'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; dot(g, Math.cos(a) * .72, Math.sin(a) * .72, .17, '#ff7a0077'); } eyes(g, -.08, .26, .1, '#7a3200'); smile(g, .08, .28, '#7a3200'); }],

    ['melon', '點心', '西瓜', 120, g => { shade(g, '#9be36a', '#3f9e3a', '#14521d'); for (let i = -2; i <= 2; i++) line(g, '#0f4a1a', .14, i * .42, -1, i * .42 + .12, -.4, i * .42 - .08, .1, i * .42 + .1, .6, i * .42, 1); }, 1],
    ['candy', '點心', '漩渦糖', 150, g => { shade(g, '#fff', '#ffe3ee', '#d98aa8'); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); arc(g, i % 2 ? '#ff4f7b' : '#35b8c9', .24, .5, 0, .5, 3.1, 5.6); g.restore(); } dot(g, 0, 0, .14, '#ffd23f'); }, 1],
    ['donut', '點心', '甜甜圈', 200, g => { shade(g, '#f6cd93', '#d69449', '#7d4a17'); dot(g, 0, 0, .74, '#ff8fbd'); dot(g, 0, 0, .27, '#7d4a17'); ['#fff', '#ffe14d', '#5ad1ff', '#8ee36a', '#fff', '#b98cff', '#ffe14d', '#5ad1ff'].forEach((c, i) => { const a = i / 8 * TAU; line(g, c, .09, Math.cos(a) * .46, Math.sin(a) * .46, Math.cos(a + .25) * .58, Math.sin(a + .25) * .58); }); }, 1],
    ['orange', '點心', '柳橙片', 150, g => { fill(g, '#f28c1a'); dot(g, 0, 0, .84, '#ffe9b8'); for (let i = 0; i < 8; i++) { g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, .74, i / 8 * TAU + .08, (i + 1) / 8 * TAU - .08); g.fill(); } dot(g, 0, 0, .1, '#ffe9b8'); }, 1],
    ['cookie', '點心', '巧克力餅乾', 180, g => { shade(g, '#f2c985', '#c98c44', '#6e4418'); for (const [x, y, r] of [[-.4, -.3, .18], [.3, -.4, .13], [.4, .2, .19], [-.2, .35, .16], [0, -.02, .11], [-.6, .15, .09]]) dot(g, x, y, r, '#4a2508'); }, 1],

    ['cat', '動物', '橘貓', 250, g => { shade(g, '#ffd08a', '#f0942e', '#9c5208'); for (const s of [-1, 1]) { line(g, '#fff0', .1, 0, 0, 0, 0); g.fillStyle = '#ffb4a8'; g.beginPath(); g.moveTo(s * .25, -.6); g.lineTo(s * .7, -.85); g.lineTo(s * .68, -.35); g.fill(); line(g, '#fff', .04, s * .3, .2, s * .95, .08); line(g, '#fff', .04, s * .3, .32, s * .92, .4); } for (const x of [-.14, 0, .14]) line(g, '#9c5208', .07, x, -.8, x, -.55); oval(g, 0, .33, .4, .28, '#fff3e0'); eyes(g, -.08); dot(g, 0, .2, .08, '#c4505a'); arc(g, '#222', .05, -.11, .3, .11, .2, 2.6); arc(g, '#222', .05, .11, .3, .11, .5, 2.9); }],
    ['panda', '動物', '熊貓', 300, g => { shade(g, '#fff', '#f1f1ec', '#a9a9a0'); dot(g, -.68, -.66, .34, '#1b1b1b'); dot(g, .68, -.66, .34, '#1b1b1b'); oval(g, -.34, -.05, .2, .27, '#1b1b1b', .6); oval(g, .34, -.05, .2, .27, '#1b1b1b', -.6); dot(g, -.31, -.09, .08, '#fff'); dot(g, .31, -.09, .08, '#fff'); oval(g, 0, .32, .13, .09, '#1b1b1b'); smile(g, .32, .2); }],
    ['frog', '動物', '青蛙', 200, g => { shade(g, '#b9f07a', '#5cbf3a', '#216b14'); for (const s of [-1, 1]) { dot(g, s * .42, -.42, .3, '#fff'); dot(g, s * .4, -.4, .15, '#111'); dot(g, s * .62, .2, .14, '#ff9a8a99'); } smile(g, -.02, .55, '#14400c'); }],
    ['pig', '動物', '小豬', 250, g => { shade(g, '#ffe0e6', '#ff9fb4', '#b6506a'); for (const s of [-1, 1]) { g.fillStyle = '#e8718e'; g.beginPath(); g.moveTo(s * .3, -.65); g.lineTo(s * .78, -.75); g.lineTo(s * .66, -.25); g.fill(); } eyes(g, -.18, .34, .11); oval(g, 0, .26, .42, .3, '#f57f9b'); oval(g, -.14, .26, .07, .11, '#8c2b45'); oval(g, .14, .26, .07, .11, '#8c2b45'); }],
    ['ladybug', '動物', '瓢蟲', 180, g => { shade(g, '#ff8a7a', '#dc2626', '#6e0c0c'); g.fillStyle = '#161616'; g.beginPath(); g.arc(0, -1.15, .75, 0, TAU); g.fill(); line(g, '#161616', .09, 0, -.45, 0, 1); for (const [x, y] of [[-.45, -.1], [.45, -.1], [-.55, .42], [.55, .42], [-.22, .68], [.22, .68]]) dot(g, x, y, .15, '#161616'); }, 1],
    ['chick', '動物', '小雞', 220, g => { shade(g, '#fffbc0', '#ffd92e', '#b88a00'); eyes(g, -.15, .33, .12); g.fillStyle = '#f07818'; g.beginPath(); g.moveTo(-.22, .12); g.lineTo(.22, .12); g.lineTo(0, .45); g.fill(); dot(g, -.6, .2, .14, '#ff8a6a88'); dot(g, .6, .2, .14, '#ff8a6a88'); }],

    ['xmas', '特別', '聖誕彩球', 200, g => { shade(g, '#ff9b8f', '#c81e2c', '#5e0710'); g.fillStyle = '#1f8a4c'; g.fillRect(-1, -.18, 2, .36); line(g, '#ffd766', .07, -1, -.22, 1, -.22); line(g, '#ffd766', .07, -1, .22, 1, .22); for (let x = -3; x <= 3; x++) line(g, '#fff', .07, x * .3 - .06, -.05, x * .3 + .06, .07); for (const [x, y] of [[-.4, -.55], [.35, -.62], [0, .55], [-.55, .48], [.55, .5]]) dot(g, x, y, .08, '#fff'); }, 1],
    ['taiji', '特別', '太極', 300, g => { fill(g, '#f4f1e8'); g.fillStyle = '#17191c'; g.beginPath(); g.arc(0, 0, 1, -Math.PI / 2, Math.PI / 2); g.arc(0, .5, .5, Math.PI / 2, -Math.PI / 2); g.arc(0, -.5, .5, Math.PI / 2, -Math.PI / 2, true); g.fill(); dot(g, 0, -.5, .16, '#f4f1e8'); dot(g, 0, .5, .16, '#17191c'); arc(g, '#d9b45a', .1, 0, 0, .95); }, 1],
    ['smile', '特別', '笑臉', 80, g => { shade(g, '#fff7b0', '#ffd21f', '#b57f00'); eyes(g, -.22, .34, .13); smile(g, .05, .55); }],
    ['glass', '特別', '彩花彈珠', 250, g => { shade(g, '#fff', '#d4f1f7', '#5c97a8'); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); g.fillStyle = ['#ef4d6a', '#f5b423', '#2f6fd6'][i]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.75, -.15, .5, -.7); g.quadraticCurveTo(.2, -.3, 0, 0); g.fill(); g.restore(); } }, 1],
    ['galaxy', '特別', '銀河', 500, g => { shade(g, '#8f7bff', '#2b1d6e', '#070418'); for (let i = 0; i < 26; i++) { const a = i * .62, d = .08 + i * .033; dot(g, Math.cos(a) * d, Math.sin(a) * d, .1 - i * .002, i % 3 ? '#cbb8ffaa' : '#fff'); dot(g, -Math.cos(a) * d, -Math.sin(a) * d, .08 - i * .002, '#ff9bd6aa'); } }, 1],

    ['sakura', '花草', '櫻花', 150, g => { shade(g, '#fff4f8', '#ffc9da', '#c86a8a'); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); oval(g, 0, -.46, .27, .4, '#ff8fb4'); line(g, '#fff4f8', .07, 0, -.88, 0, -.7); g.restore(); } dot(g, 0, 0, .18, '#ffd84d'); }, 1],
    ['sunflower', '花草', '向日葵', 180, g => { fill(g, '#5b8f2e'); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); oval(g, 0, -.66, .19, .38, i % 2 ? '#ffc31f' : '#ffd94a'); g.restore(); } dot(g, 0, 0, .42, '#6b3d10'); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 6) dot(g, x * .15, y * .15, .04, '#2e1703'); }, 1],
    ['rose', '花草', '玫瑰', 220, g => { shade(g, '#ff7b8f', '#d11f45', '#5e0618'); for (let i = 0; i < 9; i++) arc(g, i % 2 ? '#ffb0bd' : '#7c0a24', .1, Math.cos(i * 2.4) * .08, Math.sin(i * 2.4) * .08, .1 + i * .09, i * 2.4, i * 2.4 + 3.6); }, 1],
    ['clover', '花草', '幸運草', 150, g => { shade(g, '#f2ffe0', '#cdeea0', '#6f9c3a'); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + .78); dot(g, -.17, -.5, .24, '#2f8f3a'); dot(g, .17, -.5, .24, '#2f8f3a'); oval(g, 0, -.3, .2, .3, '#2f8f3a'); line(g, '#8fd07a', .05, 0, 0, 0, -.45); g.restore(); } }, 1],

    ['nemo', '海洋', '小丑魚', 220, g => { shade(g, '#ffc07a', '#f4731c', '#8f3600'); for (const [x, w] of [[-.18, .24], [.5, .18]]) { line(g, '#161616', w + .12, x, -1, x + .12, 0, x, 1); line(g, '#fff', w, x, -1, x + .12, 0, x, 1); } dot(g, -.6, -.14, .17, '#fff'); dot(g, -.62, -.14, .1, '#111'); arc(g, '#111', .06, -.72, .16, .18, .2, 1.9); }],
    ['puffer', '海洋', '河豚', 250, g => { shade(g, '#fff3b0', '#e8c13c', '#8a6a0c'); oval(g, 0, .75, .9, .55, '#fffaf0'); for (const [x, y] of [[-.6, -.4], [0, -.65], [.6, -.4], [-.8, .1], [.8, .1], [-.3, -.4], [.3, -.4]]) line(g, '#8a6a0c', .07, x, y, x * 1.2, y * 1.2 - .04); eyes(g, -.08, .36, .17); oval(g, 0, .32, .14, .17, '#d9576b'); }],
    ['starfish', '海洋', '海星', 180, g => { shade(g, '#d6fbff', '#58c8de', '#14657e'); g.fillStyle = '#ff8c42'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? .4 : .9; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; dot(g, Math.cos(a) * .55, Math.sin(a) * .55, .07, '#ffd0a0'); } eyes(g, -.05, .14, .07); smile(g, .08, .14); }, 1],
    ['shell', '海洋', '貝殼', 160, g => { shade(g, '#fff6ee', '#ffc7a8', '#b0664a'); for (let i = -4; i <= 4; i++) line(g, i % 2 ? '#fff6' : '#c9745699', .09, 0, .72, Math.sin(i * .3) * 1.3, .72 - Math.cos(i * .3) * 1.5); oval(g, 0, .74, .34, .15, '#d98866'); }, 1],

    ['snowman', '動物', '雪人', 200, g => { shade(g, '#fff', '#eef6ff', '#9db8d0'); g.fillStyle = '#c8252f'; g.fillRect(-1, .52, 2, .26); eyes(g, -.22, .32, .12); g.fillStyle = '#f5821f'; g.beginPath(); g.moveTo(-.06, -.02); g.lineTo(.62, .12); g.lineTo(-.06, .2); g.fill(); for (const x of [-.34, -.16, .02, .2]) dot(g, x, .36 + Math.abs(x + .07) * -.2, .045, '#222'); g.fillStyle = '#222'; g.fillRect(-.55, -1, 1.1, .34); g.fillRect(-.8, -.72, 1.6, .13); }],
    ['rabbit', '動物', '兔子', 250, g => { shade(g, '#fff', '#f6f0ee', '#b9a9a4'); for (const s of [-1, 1]) { oval(g, s * .34, -.66, .17, .44, '#ffb8c6', s * .2); } eyes(g, -.02, .34, .12, '#7a2b3a'); dot(g, 0, .24, .09, '#f0788f'); arc(g, '#8a6a66', .05, -.13, .33, .13, .2, 2.8); arc(g, '#8a6a66', .05, .13, .33, .13, .3, 2.9); dot(g, -.6, .28, .14, '#ffb8c688'); dot(g, .6, .28, .14, '#ffb8c688'); }],
    ['penguin', '動物', '企鵝', 280, g => { shade(g, '#5a6478', '#232a3a', '#070a12'); oval(g, -.27, -.08, .36, .42, '#fff'); oval(g, .27, -.08, .36, .42, '#fff'); oval(g, 0, .48, .66, .52, '#fff'); eyes(g, -.1, .26, .11); g.fillStyle = '#ffa31a'; g.beginPath(); g.moveTo(-.2, .14); g.lineTo(.2, .14); g.lineTo(0, .4); g.fill(); }],
    ['koala', '動物', '無尾熊', 300, g => { shade(g, '#e2e6ea', '#a4adb8', '#545d69'); for (const s of [-1, 1]) { dot(g, s * .72, -.55, .34, '#8a939f'); dot(g, s * .72, -.55, .19, '#f2d3da'); } eyes(g, -.12, .4, .1); oval(g, 0, .18, .2, .3, '#2e333b'); smile(g, .4, .2); }]
  ];

  function orb(g, id, px, py, r, roll = 0) {
    const o = ORBS.find(v => v[0] === id); if (!o) return false;
    g.save(); g.translate(px, py); g.scale(r, r);
    g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.clip();
    if (o[5]) g.rotate(roll);
    o[4](g);
    g.restore();
    dot(g, px - r * .38, py - r * .42, r * .17, '#ffffffb0');        // 反光
    arc(g, '#0004', Math.max(1, r * .08), px, py, r * .96);
    return true;
  }

  /* [id, 名字, 價錢, 外框淺, 外框深, 底色, 紋路, 牆(深,中,亮), 紋路顏色] */
  const WOOD = ['#9a6a34', '#d6a766', '#f1d29c'];
  const BOARDS = [
    ['bamboo', '竹蓆', 150, '#b9a35a', '#6f5f26', '#e4d69a', 'weave', ['#5f7a2e', '#8fae4a', '#cfe28a'], '#8a7a2e'],
    ['tatami', '榻榻米', 180, '#4d6b4a', '#27402a', '#cfd39a', 'weave', ['#6b4a26', '#a3753f', '#d9ad72'], '#7d8a45'],
    ['marble', '白色大理石', 250, '#c9c4bd', '#77716a', '#f1eee9', 'vein', ['#8a7a5c', '#c8b183', '#f2e3bd'], '#8f939c'],
    ['blackgold', '黑金', 500, '#d9b24a', '#6e5210', '#17171b', 'vein', ['#7a5a10', '#d6a92c', '#ffe58a'], '#d9b24a'],
    ['chalk', '黑板', 200, '#b07f4a', '#6a4422', '#2f4a3e', 'chalk', ['#9aa79f', '#e8eee9', '#fff'], '#e8eee9'],
    ['graph', '方格紙', 120, '#6f9fd8', '#355f96', '#fbfaf3', 'grid', ['#2c4a7a', '#4a72ad', '#8fb0dd'], '#5b8ac4'],
    ['grass', '草地', 180, '#8a6a3c', '#4f3818', '#8cc65a', 'grass', ['#7a6a5a', '#b7a58e', '#e2d5c0'], '#3f7a26'],
    ['sand', '沙灘', 180, '#3fa9b8', '#1c6270', '#f0d9a4', 'speck', ['#2f7f8c', '#4fb0bd', '#a8e2e6'], '#a8834a'],
    ['snow', '雪地', 200, '#8fb6d9', '#4a7097', '#f6fbff', 'speck', ['#4f7fa8', '#83b4d8', '#d6ecfa'], '#8fb6d9'],
    ['terrazzo', '水磨石', 220, '#8c8884', '#4e4b48', '#e9e5de', 'chips', ['#5c5855', '#8f8a85', '#c4beb7'], '#000'],
    ['denim', '牛仔布', 200, '#c98a3c', '#7a4f1a', '#4a72a8', 'twill', ['#a8632a', '#e09a4a', '#ffd49a'], '#c7dcf5'],
    ['matcha', '抹茶', 150, '#8a9f5a', '#4c5e27', '#d5e0a8', 'speck', ['#5d3f22', '#8f673c', '#c99d6c'], '#6d8a2a'],
    ['lavender', '薰衣草', 200, '#a993d6', '#5f4a91', '#e8e0f7', 'dots', ['#6a4fa3', '#9a7fd0', '#d3c3f2'], '#9a7fd0'],
    ['peach', '蜜桃格子', 200, '#f2a27e', '#b25c3c', '#ffe6d8', 'check', ['#c4604a', '#ee8a70', '#ffc4b0'], '#f2a27e'],
    ['velvet', '藍絲絨', 300, '#d5b469', '#8a6a24', '#1f2f5e', 'dots', ['#8a8f9e', '#cfd4e0', '#fff'], '#d5b469'],
    ['choco', '巧克力', 250, '#7b4a2c', '#3a1e0e', '#8a5634', 'check', ['#c99a62', '#f0d3a0', '#fff0d0'], '#4a2814'],
    ['noel', '聖誕夜', 250, '#c0293a', '#6a0d18', '#1e5b3f', 'snowfall', ['#8a1622', '#d5364a', '#ff9aa6'], '#fff'],
    ['aurora', '極光', 400, '#4fd1b5', '#2a3f8f', '#111c3d', 'aurora', ['#2a7f8f', '#57d6c2', '#c5fff0'], '#fff']
  ];

  function paint(g, b, W, H, rnd) {
    const [, , , , , floor, kind, , ink] = b;
    g.fillStyle = floor; g.fillRect(0, 0, W, H);
    const soft = a => ink + Math.round(a * 255).toString(16).padStart(2, '0');
    const full = ink.length === 4 ? (i => '#' + [...ink.slice(1)].map(c => c + c).join('') + i) : null;
    const col = a => full ? full(Math.round(a * 255).toString(16).padStart(2, '0')) : soft(a);
    const speck = (n, r, a) => { for (let i = 0; i < n; i++) dot(g, rnd() * W, rnd() * H, r * (.4 + rnd()), col(a * (.5 + rnd() * .5))); };
    if (kind === 'weave') for (let y = 0; y < H; y += 9) for (let x = (y / 9 % 2) * 9; x < W; x += 18) { g.fillStyle = col(.18); g.fillRect(x, y, 9, 9); line(g, col(.3), 1, x, y + 4.5, x + 9, y + 4.5); }
    if (kind === 'vein') for (let i = 0; i < 11; i++) { let x = rnd() * W, y = rnd() * H; const p = [x, y]; for (let k = 0; k < 7; k++) p.push(x += rnd() * 46 - 16, y += rnd() * 46 - 16); line(g, col(.15 + rnd() * .3), .6 + rnd() * 1.8, ...p); }
    if (kind === 'chalk') { speck(260, 1, .2); for (let i = 0; i < 9; i++) { const x = rnd() * W, y = rnd() * H; arc(g, col(.18), 1.5, x, y, 6 + rnd() * 14, rnd() * 6, rnd() * 6 + 3); } }
    if (kind === 'grid') { for (let x = 0; x < W; x += 16) line(g, col(.3), 1, x, 0, x, H); for (let y = 0; y < H; y += 16) line(g, col(.3), 1, 0, y, W, y); }
    if (kind === 'grass') for (let i = 0; i < 420; i++) { const x = rnd() * W, y = rnd() * H; line(g, col(.25 + rnd() * .35), 1.3, x, y, x + rnd() * 5 - 2.5, y - 4 - rnd() * 4); }
    if (kind === 'speck') speck(520, 1.3, .55);
    if (kind === 'chips') { const c = ['#c4785a', '#5f8f8a', '#3f3b38', '#d9b45a', '#9a8fb0']; for (let i = 0; i < 190; i++) oval(g, rnd() * W, rnd() * H, 1.5 + rnd() * 5, 1 + rnd() * 3, c[i % c.length], rnd() * 6); }
    if (kind === 'twill') for (let x = -H; x < W; x += 6) line(g, col(.16), 1.5, x, H, x + H, 0);
    if (kind === 'dots') for (let y = 8; y < H; y += 22) for (let x = 8 + (Math.round(y / 22) % 2) * 11; x < W; x += 22) dot(g, x, y, 2, col(.4));
    if (kind === 'check') for (let y = 0; y < H; y += 24) for (let x = (y / 24 % 2) * 24; x < W; x += 48) { g.fillStyle = col(.2); g.fillRect(x, y, 24, 24); }
    if (kind === 'snowfall') for (let i = 0; i < 60; i++) { const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 4; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, dx = Math.cos(a) * r, dy = Math.sin(a) * r; line(g, col(.35), 1, x - dx, y - dy, x + dx, y + dy); } }
    if (kind === 'aurora') { ['#4fffc0', '#59a8ff', '#c77bff'].forEach((c, i) => { const gr = g.createLinearGradient(0, H * (.05 + i * .25), 0, H * (.45 + i * .25)); gr.addColorStop(0, c + '00'); gr.addColorStop(.5, c + '55'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, H * (.15 + i * .25)); g.bezierCurveTo(W * .3, H * (i * .2), W * .6, H * (.4 + i * .25), W, H * (.1 + i * .25)); g.lineTo(W, H * (.4 + i * .25)); g.bezierCurveTo(W * .6, H * (.7 + i * .2), W * .3, H * (.25 + i * .25), 0, H * (.45 + i * .25)); g.fill(); }); speck(90, 1.1, .8); }
  }

  const board = id => BOARDS.find(b => b[0] === id);

  /* 商店裡的小縮圖 */
  function preview(c, kind, id) {
    const g = c.getContext('2d'), s = c.width;
    if (kind === 'orb') return orb(g, id, s / 2, s / 2, s * .46);
    const b = board(id); if (!b) return;
    let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    g.fillStyle = b[3]; g.fillRect(0, 0, s, s);
    g.save(); g.beginPath(); g.rect(7, 7, s - 14, s - 14); g.clip(); paint(g, b, s, s, rnd);
    line(g, b[7][0], 9, s * .1, s * .62, s * .62, s * .62); line(g, b[7][1], 6, s * .1, s * .61, s * .62, s * .61);
    dot(g, s * .72, s * .3, s * .11, '#0008'); g.restore();
  }

  return { ORBS, BOARDS, WOOD, orb, board, paint, preview };
})();
