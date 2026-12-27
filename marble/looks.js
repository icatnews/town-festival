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
    ['koala', '動物', '無尾熊', 300, g => { shade(g, '#e2e6ea', '#a4adb8', '#545d69'); for (const s of [-1, 1]) { dot(g, s * .72, -.55, .34, '#8a939f'); dot(g, s * .72, -.55, .19, '#f2d3da'); } eyes(g, -.12, .4, .1); oval(g, 0, .18, .2, .3, '#2e333b'); smile(g, .4, .2); }],
    ['lotus', '花草', '蓮花', 250, g => { shade(g, '#d8f6ee', '#63b9a2', '#1f5f55'); oval(g, 0, .55, .95, .34, '#2f8a55'); for (const a of [-1.25, 1.25, -.7, .7, 0]) { g.save(); g.translate(0, .45); g.rotate(a); oval(g, 0, -.52, .22, .55, Math.abs(a) > 1 ? '#f58ab4' : '#ffb3d0'); line(g, '#fff6', .05, 0, -.9, 0, -.3); g.restore(); } dot(g, 0, .38, .15, '#ffd84d'); }],
    ['daisy', '花草', '雛菊', 160, g => { shade(g, '#e3f1ff', '#7fb4ee', '#2a5590'); for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * TAU / 14); oval(g, 0, -.55, .14, .36, '#fff'); g.restore(); } dot(g, 0, 0, .3, '#ffc21f'); dot(g, -.08, -.08, .1, '#fff3a8'); }, 1],
    ['tulip', '花草', '鬱金香', 180, g => { shade(g, '#fffbea', '#ffe9b0', '#c99a3c'); line(g, '#3f8a3c', .13, 0, .1, 0, .95); oval(g, -.34, .55, .13, .38, '#4ea348', -.7); oval(g, .34, .55, .13, .38, '#4ea348', .7); g.fillStyle = '#e8334f'; g.beginPath(); g.moveTo(-.55, -.6); g.lineTo(-.24, -.28); g.lineTo(0, -.72); g.lineTo(.24, -.28); g.lineTo(.55, -.6); g.quadraticCurveTo(.66, .28, 0, .3); g.quadraticCurveTo(-.66, .28, -.55, -.6); g.fill(); oval(g, -.24, -.12, .08, .24, '#ff8a9c'); }],
    ['maple', '花草', '楓葉', 200, g => { shade(g, '#fff2cf', '#ffca5c', '#a85c0c'); g.fillStyle = '#d63a1a'; g.beginPath(); [[0, -.9], [.18, -.45], [.46, -.6], [.38, -.12], [.85, -.28], [.66, .08], [.82, .2], [.3, .36], [.36, .6], [0, .48], [-.36, .6], [-.3, .36], [-.82, .2], [-.66, .08], [-.85, -.28], [-.38, -.12], [-.46, -.6], [-.18, -.45]].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); line(g, '#7a1c08', .08, 0, -.5, 0, .85); line(g, '#7a1c08', .05, -.5, -.15, 0, .2, .5, -.15); }, 1],
    ['cactus', '花草', '仙人掌', 220, g => { shade(g, '#fff1dd', '#f7c58c', '#a8642c'); line(g, '#3f8f45', .42, 0, -.4, 0, .5); line(g, '#3f8f45', .24, -.55, -.2, -.55, .12, -.1, .12); line(g, '#3f8f45', .24, .55, -.38, .55, -.04, .1, -.04); line(g, '#8fd07a', .05, 0, -.45, 0, .45); dot(g, 0, -.66, .17, '#ff5f92'); g.fillStyle = '#b5522c'; g.fillRect(-.5, .5, 1, .55); g.fillStyle = '#d0693a'; g.fillRect(-.6, .42, 1.2, .18); }],
    ['peony', '花草', '牡丹', 280, g => { shade(g, '#ffd9ec', '#ef6aa8', '#8d1f58'); for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 7 - ring; i++) { const a = i / (7 - ring) * TAU + ring * .5, d = .66 - ring * .23; dot(g, Math.cos(a) * d, Math.sin(a) * d, .34 - ring * .06, ['#f57fb6', '#ff9cc8', '#ffc0dc'][ring]); arc(g, '#c23d7e', .04, Math.cos(a) * d, Math.sin(a) * d, .26 - ring * .05, a - 1.2, a + 1.2); } dot(g, 0, 0, .12, '#ffd84d'); }, 1],

    ['jelly', '海洋', '水母', 250, g => { shade(g, '#8fd8ff', '#2569b8', '#0a1f4a'); for (const x of [-.42, -.16, .12, .4]) line(g, '#ffc4f0', .09, x, .05, x + .12, .3, x - .08, .55, x + .08, .84); g.fillStyle = '#ff9fe0'; g.beginPath(); g.arc(0, .06, .64, Math.PI, TAU); g.quadraticCurveTo(0, .3, -.64, .06); g.fill(); eyes(g, -.17, .22, .09); smile(g, -.1, .14); }],
    ['turtle', '海洋', '海龜', 260, g => { shade(g, '#d6f8ff', '#4cc3dc', '#0f5f7c'); for (const [x, y, t] of [[-.55, -.3, -.6], [.55, -.3, .6], [-.5, .42, .6], [.5, .42, -.6]]) oval(g, x, y, .3, .14, '#7ec86a', t); dot(g, 0, -.6, .24, '#8fd67a'); eyes(g, -.64, .1, .06); oval(g, 0, .12, .5, .56, '#3f7f3a'); for (const [x, y] of [[0, .12], [0, -.22], [0, .46], [-.27, -.05], [.27, -.05], [-.27, .3], [.27, .3]]) dot(g, x, y, .13, '#a9c96a'); }, 1],
    ['whale', '海洋', '鯨魚', 300, g => { shade(g, '#eafaff', '#9fdcf5', '#3b86b0'); oval(g, -.05, .2, .72, .5, '#2f6fc0'); oval(g, -.12, .46, .55, .24, '#dcefff'); g.fillStyle = '#2f6fc0'; g.beginPath(); g.moveTo(.55, .1); g.lineTo(.96, -.34); g.lineTo(.76, -.04); g.lineTo(1, .14); g.fill(); dot(g, -.44, .08, .09, '#111'); arc(g, '#123', .05, -.44, .2, .17, .3, 1.9); line(g, '#fff', .08, -.14, -.32, -.14, -.62, -.36, -.72); line(g, '#fff', .08, -.14, -.62, .08, -.74); }],
    ['octopus', '海洋', '章魚', 270, g => { shade(g, '#e8f7ff', '#8fc8ee', '#31628f'); for (const x of [-.66, -.34, 0, .34, .66]) line(g, '#e8506a', .2, x * .5, .18, x, .52, x + (x < 0 ? -.14 : .14), .76); dot(g, 0, -.14, .56, '#f2627a'); eyes(g, -.16, .22, .13); oval(g, 0, .14, .09, .11, '#8a1f36'); dot(g, -.38, .06, .1, '#ffb0bb'); dot(g, .38, .06, .1, '#ffb0bb'); }],
    ['crab', '海洋', '螃蟹', 200, g => { shade(g, '#fff4d8', '#f4d692', '#a9782a'); for (const s of [-1, 1]) { line(g, '#c8321c', .1, s * .4, .35, s * .75, .45, s * .72, .7); line(g, '#c8321c', .1, s * .45, .2, s * .85, .2); line(g, '#c8321c', .12, s * .35, 0, s * .62, -.32); dot(g, s * .62, -.46, .23, '#e8462c'); line(g, '#f4d692', .09, s * .62, -.46, s * .62, -.74); line(g, '#c8321c', .07, s * .18, -.02, s * .2, -.24); dot(g, s * .2, -.3, .13, '#fff'); dot(g, s * .2, -.3, .07, '#111'); } oval(g, 0, .28, .56, .38, '#e8462c'); smile(g, .18, .2); }],
    ['tang', '海洋', '藍刀鯛', 230, g => { shade(g, '#9fd0ff', '#2463d6', '#0a1f66'); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(.42, .02); g.lineTo(1, -.5); g.lineTo(1, .54); g.fill(); line(g, '#08112e', .2, -.25, -.3, .15, -.42, .42, 0, .1, .2, -.15, .02); dot(g, -.55, -.14, .16, '#fff'); dot(g, -.57, -.14, .09, '#111'); arc(g, '#08112e', .06, -.72, .2, .17, .2, 1.8); oval(g, -.12, .36, .2, .1, '#ffd21f', .5); }]
    // 「限定」的價錢是任務章，只能靠每日任務拿
    ,['q_medal', '限定', '任務勳章', 6, g => { shade(g, '#fff6c2', '#e5ac22', '#7a4f00'); arc(g, '#8a5a00', .1, 0, 0, .74); g.fillStyle = '#c8252f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? .24 : .56; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); }, 1]
    ,['q_firework', '限定', '煙火', 10, g => { shade(g, '#3a4a9a', '#141a48', '#03040f'); [['#ff5f7e', -.25, -.2, .55], ['#ffd84d', .35, .2, .42], ['#5ce6c8', -.15, .45, .3]].forEach(([c, x, y, r]) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; line(g, c, .06, x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, x + Math.cos(a) * r, y + Math.sin(a) * r); dot(g, x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15, .035, '#fff'); } }); }, 1]
    ,['q_crown', '限定', '皇冠', 14, g => { shade(g, '#d8b8ff', '#6a2fa8', '#260a45'); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-.62, .36); g.lineTo(-.68, -.36); g.lineTo(-.3, -.04); g.lineTo(0, -.56); g.lineTo(.3, -.04); g.lineTo(.68, -.36); g.lineTo(.62, .36); g.fill(); g.fillStyle = '#e0a814'; g.fillRect(-.62, .42, 1.24, .17); for (const [x, y] of [[-.68, -.4], [0, -.62], [.68, -.4]]) dot(g, x, y, .1, '#fff0a0'); dot(g, 0, .14, .13, '#e0324f'); dot(g, -.34, .2, .08, '#3fb8ff'); dot(g, .34, .2, .08, '#3fb8ff'); }]
    ,['q_unicorn', '限定', '獨角獸', 18, g => { shade(g, '#fff', '#f8e9ff', '#b99ad0'); ['#ff8fb4', '#ffc85c', '#8fdcef', '#b7a6ff'].forEach((c, i) => arc(g, c, .16, .25, .15, .9 - i * .14, -1.5, .7)); g.fillStyle = '#ffcb3a'; g.beginPath(); g.moveTo(-.34, -.42); g.lineTo(-.1, -.98); g.lineTo(.02, -.4); g.fill(); arc(g, '#4a2a5a', .08, -.36, -.04, .16, .2, 2.9); dot(g, -.5, .3, .13, '#ffa8c8'); smile(g, .2, .2, '#4a2a5a'); }]
    ,['q_moon', '限定', '月兔', 24, g => { shade(g, '#4a5a9a', '#1b2458', '#070a22'); dot(g, .1, -.02, .7, '#ffe9a0'); oval(g, -.08, -.22, .09, .3, '#fff', -.25); oval(g, .18, -.24, .09, .3, '#fff', .2); dot(g, .04, .14, .24, '#fff'); oval(g, .1, .44, .34, .22, '#fff'); dot(g, -.05, .1, .04, '#c0405a'); dot(g, .14, .1, .04, '#c0405a'); for (const [x, y] of [[-.7, -.3], [-.55, .55], [.3, -.85]]) dot(g, x, y, .05, '#fff'); }]
    ,['q_dragon', '限定', '青龍', 30, g => { shade(g, '#d8fff0', '#27a884', '#04503c'); for (let y = 0; y < 4; y++) for (let x = -3; x <= 3; x++) arc(g, '#7fe8c077', .05, x * .34 + (y & 1) * .17, .3 + y * .24, .18, .1, Math.PI - .1); for (const s of [-1, 1]) { line(g, '#ffd23f', .12, s * .3, -.5, s * .5, -.86); line(g, '#ffd23f', .09, s * .42, -.7, s * .66, -.72); dot(g, s * .34, -.18, .2, '#fff'); dot(g, s * .32, -.16, .1, '#111'); line(g, '#ffd23f', .05, s * .22, .22, s * .9, .02); dot(g, s * .13, .18, .05, '#063'); } smile(g, .12, .32, '#063'); }]
    ,['q_phoenix', '限定', '鳳凰', 36, g => { shade(g, '#fff3b0', '#ff7a1a', '#8a0a18'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) oval(g, s * (.36 + i * .1), -.12 + i * .22, .4 - i * .07, .11, ['#ffe27a', '#ffb02e', '#e8361f'][i], s * (-.6 + i * .25)); oval(g, 0, .08, .19, .36, '#fff0a0'); dot(g, 0, -.34, .18, '#fff0a0'); for (const x of [-.18, 0, .18]) line(g, '#ffd23f', .07, 0, -.46, x, -.78); for (const x of [-.24, 0, .24]) line(g, '#ffd23f', .08, 0, .4, x, .84); dot(g, -.07, -.36, .035, '#111'); dot(g, .07, -.36, .035, '#111'); }]
    ,['q_diamond', '限定', '七彩鑽', 45, g => { shade(g, '#fff', '#cfe4ff', '#5a6ab0'); const c = ['#ff9ab8', '#ffd27a', '#c8f58a', '#7ae8d8', '#8fb8ff', '#d0a0ff']; for (let i = 0; i < 6; i++) { g.fillStyle = c[i] + 'cc'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i / 6 * TAU) * .82, Math.sin(i / 6 * TAU) * .82); g.lineTo(Math.cos((i + 1) / 6 * TAU) * .82, Math.sin((i + 1) / 6 * TAU) * .82); g.fill(); } const p = []; for (let i = 0; i < 7; i++) p.push(Math.cos(i / 6 * TAU) * .46, Math.sin(i / 6 * TAU) * .46); line(g, '#ffffffcc', .06, ...p); dot(g, -.14, -.16, .14, '#fff'); }, 1]
  ];

  // 圖案球：底色＋金邊＋中間一個圖（畫布放大再寫字，iPhone 上小字才不會走樣）
  const badge = (icon_, a, b, c) => g => { shade(g, a, b, c); arc(g, '#ffffff66', .07, 0, 0, .8); g.save(); g.scale(.01, .01); g.font = '104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(icon_, 0, 8); g.restore(); };
  // 更多任務限定：[名字, 圖, 底色三階, 幾個任務章]
  [['草莓', '🍓', '#fff0f3', '#ff9bb0', '#b03058', 8], ['杯子蛋糕', '🧁', '#fff6e8', '#ffd0a0', '#b5704a', 8], ['棒棒糖', '🍭', '#f0fbff', '#9fe0ff', '#2f78b0', 9], ['壽司', '🍣', '#f4fff0', '#b8e89a', '#4c8a32', 10],
   ['漢堡', '🍔', '#fff8d8', '#ffd45a', '#a86c10', 10], ['拉麵', '🍜', '#ffe8e0', '#ff9a7a', '#a0341c', 11], ['生日蛋糕', '🎂', '#f8ecff', '#d0a8f0', '#6a3a9a', 12], ['氣球', '🎈', '#e8f8ff', '#9ad4f4', '#2a6a9c', 12],
   ['火箭', '🚀', '#8a9ae0', '#2a3480', '#070a28', 14], ['飛碟', '🛸', '#a0f0d0', '#1f7a68', '#04241e', 15], ['吉他', '🎸', '#fff0d0', '#e8b060', '#7a4210', 15], ['鋼琴', '🎹', '#fff', '#c8ccd8', '#4a5068', 16],
   ['調色盤', '🎨', '#fff', '#f0e8d8', '#9a8a68', 16], ['閃電', '⚡', '#8a70d0', '#35207a', '#0c0630', 18], ['雪花', '❄️', '#e8fbff', '#72c0e8', '#1c5a90', 18], ['狐狸', '🦊', '#fff2e0', '#ffc080', '#a85a18', 20],
   ['老虎', '🐯', '#fff8c8', '#ffcf40', '#9a6a00', 20], ['獅子', '🦁', '#fff0c8', '#e8a838', '#7a4a00', 22], ['貓頭鷹', '🦉', '#d0c0f0', '#6a54a8', '#221650', 22], ['蝴蝶', '🦋', '#ffe8fa', '#f8a0d8', '#8a2a78', 24],
   ['紅鶴', '🦩', '#d8fff4', '#70d8c0', '#146a58', 24], ['恐龍', '🦖', '#f0ffd0', '#b0e060', '#4a7a10', 26], ['幽靈', '👻', '#9080c0', '#3a2a68', '#0e0828', 26], ['機器人', '🤖', '#e0f0ff', '#88b0d8', '#2c4a70', 28],
   ['海島', '🏝️', '#e0fbff', '#60cce8', '#0e6a8a', 30], ['富士山', '🗻', '#fff0f4', '#f8b0c8', '#8a3a60', 30], ['摩天輪', '🎡', '#ffe8d0', '#f89860', '#8a3010', 32], ['帆船', '⛵', '#e8f4ff', '#80b8f0', '#1a4a90', 34],
   ['蒸汽火車', '🚂', '#ffd8c0', '#c86848', '#501808', 36], ['宇宙飛行員', '🧑‍🚀', '#7a8ad8', '#1c245e', '#03051a', 40]
  ].forEach(([name, icon_, a, b, c, cost], i) => ORBS.push([`q_x${i}`, '限定', name, cost, badge(icon_, a, b, c), 0]));

  // ── 2026-12-27 加開的一大批：[id, 分類, 名字, 價錢, 畫法, 會不會跟著滾] ──
  const add = (id, cat, name, price, draw, roll = 1) => ORBS.push([id, cat, name, price, draw, roll]);
  const bands = (g, c, w, ...ys) => { g.fillStyle = c; for (const y of ys) g.fillRect(-1, y, 2, w); };
  const heart = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .8); g.bezierCurveTo(x - s * 1.3, y - s * .1, x - s * .6, y - s, x, y - s * .35); g.bezierCurveTo(x + s * .6, y - s, x + s * 1.3, y - s * .1, x, y + s * .8); g.fill(); };
  const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); };
  const grid = (step, f) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) f(i * step, j * step, i, j); };

  // 玻璃彈珠：透明底色裡轉著彩色葉片
  const swirl = (light, mid, dark, blades) => g => {
    shade(g, light, mid, dark);
    blades.forEach((c, i) => { g.save(); g.rotate(i * TAU / blades.length); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.3, -.45, .75, -.35, .72, -.68); g.bezierCurveTo(.3, -.72, -.08, -.42, 0, 0); g.fill(); g.restore(); });
    dot(g, 0, 0, .1, '#ffffffaa'); arc(g, '#ffffff55', .05, 0, 0, .86);
  };
  [['紅貓眼', 120, '#fff', '#ffd9d9', '#c86a6a', ['#e0233c', '#ff7a4d', '#e0233c']], ['藍貓眼', 120, '#fff', '#d6ecff', '#5a86c0', ['#1f5fd0', '#3fc4e8', '#1f5fd0']],
   ['綠貓眼', 120, '#fff', '#dcf8e0', '#5aa070', ['#178a3e', '#a8d83a', '#178a3e']], ['黃貓眼', 120, '#fff', '#fff5cc', '#c8a040', ['#f0a400', '#ffd83a', '#f0a400']],
   ['紫旋風', 160, '#f4e8ff', '#c9a6f0', '#5a2e96', ['#7a2fc0', '#ff8ad8', '#4a2fc0', '#ffffffcc']], ['海浪珠', 160, '#e8fdff', '#8fdcef', '#0f5f8a', ['#0f7fb8', '#ffffffdd', '#22b8b0', '#ffffffdd']],
   ['火焰珠', 180, '#fff2b8', '#ff9a2e', '#8a1a08', ['#e0261a', '#ffd83a', '#e0261a', '#ffd83a', '#e0261a']], ['薄荷旋', 140, '#f4fffb', '#b8f0dc', '#3f9a80', ['#2fbf8f', '#ffffff', '#2fbf8f', '#ffffff']],
   ['彩虹旋', 300, '#fff', '#f4f4ff', '#9a9ac0', ['#ef4d6a', '#f58a23', '#f5d023', '#3fb85a', '#2f8fd6', '#8a5fd0']], ['黑金旋', 300, '#8a8578', '#2a2620', '#000', ['#e8c04a', '#fff0a8', '#e8c04a']],
   ['焦糖珠', 140, '#fff0d0', '#d89a4e', '#5a2e0a', ['#8a4a12', '#ffe0a8', '#8a4a12']], ['櫻桃蘇打', 180, '#fff0f4', '#ff9bb8', '#9a1848', ['#d81e5a', '#ffffffcc', '#ff5f8a', '#ffffffcc']],
   ['橘子汽水', 140, '#fff8e0', '#ffc060', '#b85a00', ['#ff7a00', '#fff2b0', '#ff7a00', '#fff2b0']], ['葡萄汽水', 140, '#f6eaff', '#b890e8', '#3f1a78', ['#6a2fb8', '#e0c8ff', '#6a2fb8', '#e0c8ff']]
  ].forEach(([name, price, a, b, c, bl], i) => add(`n_sw${i}`.replace('n_', 'w_'), '彈珠', name, price, swirl(a, b, c, bl)));
  add('w_dust', '彈珠', '星塵珠', 250, g => { shade(g, '#6a78c8', '#232c66', '#060a20'); for (let i = 0; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i / 40) * .9; dot(g, Math.cos(a) * d, Math.sin(a) * d, i % 7 ? .035 : .08, i % 3 ? '#fff' : '#ffe08a'); } });
  add('w_bubble', '彈珠', '泡泡珠', 200, g => { shade(g, '#fff', '#d8f4ff', '#7ab0d0'); for (const [x, y, r] of [[-.35, .25, .3], [.35, -.15, .24], [.2, .48, .17], [-.15, -.45, .14], [.58, .25, .1]]) { dot(g, x, y, r, '#ffffff55'); arc(g, '#3f9ac8', .04, x, y, r); dot(g, x - r * .35, y - r * .35, r * .2, '#fff'); } }, 0);

  // 花紋
  const pat = (a, b, c, f) => g => { shade(g, a, b, c); f(g); const gr = g.createRadialGradient(-.35, -.4, .1, 0, 0, 1.05); gr.addColorStop(0, '#ffffff44'); gr.addColorStop(.6, '#ffffff00'); gr.addColorStop(1, '#00000066'); fill(g, gr); };
  add('p_stripe', '花紋', '紅白條紋', 100, pat('#fff', '#f4f0ec', '#c0b8b0', g => bands(g, '#e02a3a', .2, -.9, -.5, -.1, .3, .7)));
  add('p_dots', '花紋', '藍底白點', 100, pat('#9ac8ff', '#2f6fd0', '#10306a', g => grid(.42, (x, y, i, j) => dot(g, x + (j & 1) * .21, y, .11, '#fff'))));
  add('p_check', '花紋', '黑白格子', 120, pat('#fff', '#f2f2f2', '#bbb', g => grid(.34, (x, y, i, j) => { if ((i + j) & 1) { g.fillStyle = '#1c1c1c'; g.fillRect(x - .17, y - .17, .34, .34); } })));
  add('p_heart', '花紋', '粉紅愛心', 180, pat('#ffe4ee', '#ffb0c8', '#c0547a', g => { heart(g, 0, 0, .42, '#e0245e'); for (const [x, y] of [[-.6, -.45], [.62, -.4], [-.55, .55], [.55, .58]]) heart(g, x, y, .2, '#fff'); }), 0);
  add('p_star', '花紋', '金色星星', 220, pat('#5a68b8', '#232c70', '#0a0e30', g => { star(g, 0, 0, .46, '#ffd23f'); for (const [x, y, r] of [[-.62, -.42, .2], [.6, -.5, .16], [-.55, .55, .15], [.6, .48, .22]]) star(g, x, y, r, '#ffe27a'); }), 0);
  add('p_wave', '花紋', '海軍波浪', 150, pat('#e8f4ff', '#b8d8f4', '#5a80a8', g => { for (let y = -.8; y <= .9; y += .42) for (let x = -1.2; x < 1.2; x += .4) arc(g, '#1a3a7a', .11, x, y, .2, .15, Math.PI - .15); }));
  add('p_camo', '花紋', '迷彩', 150, pat('#c8c890', '#8a9458', '#3a4020', g => { [['#4a5a2a', -.45, -.3, .42, .26, .5], ['#6a5430', .4, -.45, .36, .22, -.6], ['#2a3018', .25, .3, .4, .24, .9], ['#4a5a2a', .65, .3, .26, .3, 0], ['#6a5430', -.45, .5, .38, .2, -.3], ['#2a3018', -.1, -.7, .3, .16, .2], ['#c8b878', -.05, -.05, .24, .18, -.8]].forEach(([c, x, y, a, b, t]) => oval(g, x, y, a, b, c, t)); }));
  add('p_leopard', '花紋', '豹紋', 250, pat('#ffe0a0', '#eaa83a', '#8a5608', g => grid(.46, (x, y, i, j) => { const ox = x + (j & 1) * .23, a = (i * 7 + j * 3) % 6; dot(g, ox, y, .08, '#b8741c'); arc(g, '#2a1606', .08, ox, y, .15, a, a + 2.2); arc(g, '#2a1606', .08, ox, y, .15, a + 3, a + 4.8); })));
  add('p_zebra', '花紋', '斑馬紋', 200, pat('#fff', '#f4f4f0', '#bcbcb4', g => { for (let i = -3; i <= 3; i++) line(g, '#141414', .13, -1, i * .32 - .1, -.4, i * .32 + .12, 0, i * .32 - .08, .45, i * .32 + .14, 1, i * .32 - .06); }));
  add('p_cow', '花紋', '乳牛紋', 180, pat('#fff', '#f6f4ee', '#c0bcae', g => { for (const [x, y, a, b, t] of [[-.55, -.4, .36, .28, .6], [.45, -.55, .3, .2, -.4], [.3, .15, .28, .36, .2], [-.35, .55, .34, .22, -.7], [.75, .5, .24, .24, 0]]) oval(g, x, y, a, b, '#1a1a1a', t); }));
  add('p_tartan', '花紋', '蘇格蘭格', 200, pat('#e85a5a', '#b81e2e', '#5a0810', g => { for (const [x, w, c] of [[-.65, .28, '#0f4a2ecc'], [.25, .28, '#0f4a2ecc'], [-.2, .06, '#ffd766'], [.68, .06, '#fff']]) { g.fillStyle = c; g.fillRect(x, -1, w, 2); g.fillRect(-1, x, 2, w); } }));
  add('p_rings', '花紋', '彩虹圈', 250, pat('#fff', '#eee', '#aaa', g => ['#ef4d6a', '#f58a23', '#f5d023', '#3fb85a', '#2f8fd6', '#8a5fd0'].forEach((c, i) => dot(g, 0, 0, 1 - i * .16, c))));
  add('p_honey', '花紋', '蜂巢', 180, pat('#fff0a8', '#f0b820', '#8a5a00', g => grid(.4, (x, y, i, j) => { const p = []; for (let k = 0; k < 7; k++) p.push(x + (j & 1) * .2 + Math.cos(k * TAU / 6 + .52) * .22, y * .87 + Math.sin(k * TAU / 6 + .52) * .22); line(g, '#8a4e00', .05, ...p); })));
  add('p_argyle', '花紋', '菱形格', 180, pat('#f4e8d0', '#d8c098', '#806840', g => grid(.5, (x, y, i, j) => { g.fillStyle = (i + j) & 1 ? '#2a5a7a' : '#a8323a'; const ox = x + (j & 1) * .25; g.beginPath(); g.moveTo(ox, y - .25); g.lineTo(ox + .18, y); g.lineTo(ox, y + .25); g.lineTo(ox - .18, y); g.fill(); })));
  add('p_sunset', '花紋', '夕陽漸層', 220, pat('#fff', '#eee', '#999', g => { const gr = g.createLinearGradient(0, -1, 0, 1); [[0, '#3a2a7a'], [.35, '#c04a8a'], [.6, '#ff7a4a'], [.8, '#ffd060'], [1, '#fff0b0']].forEach(([p, c]) => gr.addColorStop(p, c)); fill(g, gr); dot(g, 0, .25, .34, '#fff4c0'); bands(g, '#7a2a5a', .07, .3, .46, .62); }), 0);
  add('p_splash', '花紋', '潑墨彩點', 250, pat('#fff', '#fbf8f2', '#c8c0b0', g => { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt(i / 34) * .95; dot(g, Math.cos(a) * d, Math.sin(a) * d, .05 + (i * 7 % 5) * .03, ['#ef4d6a', '#2f8fd6', '#f5b423', '#3fb85a', '#8a5fd0'][i % 5]); } }));

  // 寶石、星球
  [['紅寶石', 200, '#ffd8de', '#d8183c', '#5e0014'], ['祖母綠', 200, '#d4ffe6', '#0f9a58', '#00391e'], ['黃水晶', 150, '#fff8c8', '#f0b800', '#7a5200'], ['粉晶', 150, '#fff0f6', '#ff9ac0', '#a03a68'],
   ['海藍寶', 180, '#eaffff', '#48c8d8', '#0a5a70'], ['石榴石', 180, '#f0b0a8', '#8a1420', '#2a0006']].forEach(([name, price, a, b, c], i) => add(`g_${i}`, '寶石', name, price, gem(a, b, c)));
  add('g_turq', '寶石', '土耳其石', 220, g => { shade(g, '#d0fff8', '#22b8b0', '#0a5a58'); for (const p of [[-1, -.3, -.4, -.1, -.2, -.55, .2, -.9], [-.2, -.55, .3, -.2, 1, -.35], [-.4, -.1, -.15, .4, -.55, .9], [-.15, .4, .4, .45, .9, .2], [.4, .45, .5, 1]]) line(g, '#3a2a14aa', .05, ...p); });
  add('g_jade', '寶石', '翡翠', 300, g => { shade(g, '#eafff0', '#63c088', '#14603a'); for (let i = 0; i < 9; i++) { const a = i * 2.4; oval(g, Math.cos(a) * .5, Math.sin(a) * .5, .32, .13, i % 2 ? '#ffffff44' : '#1f7a4a55', a); } arc(g, '#e8c46a', .09, 0, 0, .93); });
  const crater = (g, c, list) => { for (const [x, y, r] of list) { dot(g, x, y, r, c); arc(g, '#fff6', .03, x, y, r, .3, 2.5); } };
  add('s_mercury', '星球', '水星', 160, g => { shade(g, '#e8e0d8', '#9a9088', '#3a342e'); crater(g, '#6a625a99', [[-.4, -.35, .2], [.3, -.1, .13], [-.1, .2, .1], [.35, .45, .2], [-.55, .3, .12], [.1, -.6, .1], [.65, -.35, .08]]); });
  add('s_venus', '星球', '金星', 180, g => { shade(g, '#fff6d0', '#e8b860', '#8a5a18'); for (let i = 0; i < 7; i++) arc(g, i % 2 ? '#fff0c077' : '#b8782877', .14, (i % 3 - 1) * .4, -.9 + i * .3, .6, .4, 2.6); });
  add('s_uranus', '星球', '天王星', 220, g => { shade(g, '#eaffff', '#7ad8e0', '#1c6a80'); bands(g, '#ffffff33', .12, -.4, .2); g.strokeStyle = '#e8ffffbb'; g.lineWidth = .08; g.beginPath(); g.ellipse(0, 0, .3, .95, .35, 0, TAU); g.stroke(); }, 0);
  add('s_neptune', '星球', '海王星', 220, g => { shade(g, '#b8d8ff', '#2f5fe0', '#0a1a68'); bands(g, '#ffffff33', .08, -.45, .35); oval(g, -.25, .05, .24, .14, '#0a1a68aa'); oval(g, .3, -.2, .3, .05, '#fff9'); });
  add('s_pluto', '星球', '冥王星', 250, g => { shade(g, '#f4e4d0', '#b89478', '#4a3020'); heart(g, .12, .18, .42, '#fff4e4'); crater(g, '#6a4a3888', [[-.55, -.3, .16], [-.1, -.55, .11], [.55, -.4, .09]]); });
  add('s_comet', '星球', '彗星', 280, g => { shade(g, '#4a5aa0', '#161e50', '#04061a'); for (const [c, w] of [['#5ad1ff66', .5], ['#a8e8ffaa', .28], ['#fff', .1]]) line(g, c, w, .25, -.25, -.75, .7); dot(g, .25, -.25, .3, '#fff'); dot(g, .25, -.25, .18, '#ffe9a0'); for (const [x, y] of [[-.6, -.45], [.55, .4], [.05, .7], [.7, -.05]]) dot(g, x, y, .045, '#fff'); }, 0);
  add('s_nebula', '星球', '星雲', 350, g => { shade(g, '#3a2a68', '#160c34', '#04020e'); for (const [c, x, y, r] of [['#ff5fa8', -.25, -.15, .5], ['#5ab8ff', .3, .2, .55], ['#b86aff', .05, -.35, .4], ['#5ce6c8', -.3, .45, .35]]) for (let k = 1; k <= 4; k++) dot(g, x, y, r * k / 4, c + '22'); for (let i = 0; i < 24; i++) { const a = i * 2.4, d = Math.sqrt(i / 24) * .9; dot(g, Math.cos(a) * d, Math.sin(a) * d, i % 6 ? .025 : .06, '#fff'); } });
  add('s_red', '星球', '紅巨星', 300, g => { shade(g, '#ffd890', '#e8481a', '#6a0a00'); for (let i = 0; i < 30; i++) { const a = i * 2.4, d = Math.sqrt(i / 30) * .92; dot(g, Math.cos(a) * d, Math.sin(a) * d, .07 + (i % 3) * .03, i % 2 ? '#ffb02e66' : '#a81c0066'); } });

  // 水果切片與圖案水果
  const slice = (skin, pith, flesh) => g => { fill(g, skin); dot(g, 0, 0, .84, pith); for (let i = 0; i < 9; i++) { g.fillStyle = flesh; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, .74, i / 9 * TAU + .07, (i + 1) / 9 * TAU - .07); g.fill(); } dot(g, 0, 0, .1, pith); };
  add('f_lemon', '水果', '檸檬片', 100, slice('#f0c800', '#fffbe0', '#ffe23a'));
  add('f_lime', '水果', '萊姆片', 100, slice('#3f8a1c', '#f4ffe0', '#a8d83a'));
  add('f_grape', '水果', '葡萄柚片', 120, slice('#f0a838', '#fff0e0', '#ff6a6a'));
  add('f_kiwi', '水果', '奇異果', 150, g => { fill(g, '#8a6a2a'); dot(g, 0, 0, .88, '#8cc63a'); for (let i = 0; i < 24; i++) line(g, '#b8e06a', .05, 0, 0, Math.cos(i / 24 * TAU) * .74, Math.sin(i / 24 * TAU) * .74); dot(g, 0, 0, .28, '#f4f4d0'); for (let i = 0; i < 14; i++) dot(g, Math.cos(i / 14 * TAU) * .46, Math.sin(i / 14 * TAU) * .46, .05, '#141408'); });
  add('f_dragon', '水果', '火龍果', 180, g => { fill(g, '#e0287a'); dot(g, 0, 0, .82, '#fbf8f4'); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt(i / 46) * .72; oval(g, Math.cos(a) * d, Math.sin(a) * d, .045, .032, '#161616', a); } });
  add('f_water', '水果', '西瓜片', 180, g => { fill(g, '#1f7a2a'); dot(g, 0, 0, .86, '#e8f8c8'); dot(g, 0, 0, .74, '#f0384a'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; oval(g, Math.cos(a) * .46, Math.sin(a) * .46, .09, .05, '#1a0a0a', a); } });
  const icons = (cat, prefix, list) => list.forEach(([name, icon_, price, a, b, c], i) => add(`${prefix}${i}`, cat, name, price, badge(icon_, a, b, c), 0));
  icons('水果', 'fx', [['蘋果', '🍎', 120, '#f4ffe8', '#b8e890', '#4a8a2a'], ['水蜜桃', '🍑', 150, '#fff8f0', '#ffd0b0', '#c06a48'], ['葡萄', '🍇', 150, '#f8fff0', '#d8f0a0', '#6a8a20'], ['櫻桃', '🍒', 160, '#fff', '#d8f4ff', '#4a90b0'], ['鳳梨', '🍍', 180, '#e8fbff', '#90dcf0', '#1a7a98'], ['芒果', '🥭', 200, '#f0fff8', '#a8ecd0', '#2a8a6a']]);
  icons('點心', 'dx', [['冰淇淋', '🍦', 150, '#fff0f8', '#ffc0e0', '#b04a80'], ['布丁', '🍮', 150, '#f0f8ff', '#b8d8f8', '#3a68a8'], ['巧克力', '🍫', 180, '#fff4e0', '#f0c880', '#8a5a20'], ['爆米花', '🍿', 160, '#e8f0ff', '#90a8f0', '#283a98'], ['披薩', '🍕', 200, '#f4ffe8', '#b0e088', '#3a7a20'], ['飯糰', '🍙', 130, '#fff0f0', '#ffb0a8', '#b03a30'], ['珍珠奶茶', '🧋', 250, '#f8f0ff', '#d0b0f0', '#5a2a98'], ['鬆餅', '🧇', 180, '#e8fffb', '#90e8d8', '#188070']]);
  icons('動物', 'ax', [['小狗', '🐶', 200, '#e8f8ff', '#a0d8f8', '#2a70a8'], ['小熊', '🐻', 200, '#fff8e0', '#ffdc80', '#a87810'], ['猴子', '🐵', 180, '#f0ffe8', '#b8e898', '#408a28'], ['小牛', '🐮', 200, '#f0fbff', '#b0e0f0', '#3080a0'], ['倉鼠', '🐹', 220, '#fff0f6', '#ffc0d8', '#b0487a'], ['小老鼠', '🐭', 150, '#fffbe0', '#ffe890', '#a89018'], ['浣熊', '🦝', 250, '#f0f8e8', '#c8e0a0', '#607a28'], ['海豚', '🐬', 250, '#fff4e8', '#ffd0a0', '#b06820'], ['刺蝟', '🦔', 250, '#f4f0ff', '#c8b8f8', '#4a389a'], ['大象', '🐘', 280, '#fff0f0', '#ffc0b8', '#a84840'], ['長頸鹿', '🦒', 300, '#e8f4ff', '#a8c8f8', '#2a50a0'], ['斑馬', '🦓', 280, '#f8ffe0', '#e0f080', '#788a10'], ['松鼠', '🐿️', 220, '#e8fff4', '#a0e8c0', '#208050']]);
  icons('交通', 'vx', [['汽車', '🚗', 150, '#e8f8ff', '#a0d8f8', '#2a70a8'], ['公車', '🚌', 150, '#f0f0ff', '#b8b8f8', '#3a3a9a'], ['警車', '🚓', 180, '#fff8d8', '#ffe070', '#a88000'], ['消防車', '🚒', 180, '#f0fbff', '#c0e8f8', '#3a88a8'], ['救護車', '🚑', 180, '#f0ffec', '#b0e8a0', '#3a8a2a'], ['拖拉機', '🚜', 200, '#fff8e8', '#ffd890', '#a86a10'], ['賽車', '🏎️', 250, '#d0d0e0', '#5a5a78', '#14141f'], ['腳踏車', '🚲', 120, '#f4ffe8', '#c8ec90', '#5a8a18'], ['機車', '🛵', 150, '#fff0f8', '#ffc0e0', '#a83a78'], ['飛機', '✈️', 250, '#e0f4ff', '#70c0f8', '#0a58a8'], ['直升機', '🚁', 250, '#fff4e8', '#ffc898', '#b05a18'], ['大船', '🚢', 300, '#e8fdff', '#80d8e8', '#0a6878']]);

  // 表情
  const mood = f => g => { shade(g, '#fff9c0', '#ffd428', '#b88200'); f(g); };
  const ink = '#4a2c00', open_ = (g, x, y, rx, ry) => oval(g, x, y, rx, ry, ink);
  const face = (id, name, price, f) => add(id, '表情', name, price, mood(f), 0);
  face('e_wink', '眨眼', 100, g => { open_(g, -.34, -.2, .1, .15); arc(g, ink, .09, .34, -.14, .17, 3.6, 5.8); smile(g, .05, .5, ink); });
  face('e_cool', '耍酷墨鏡', 200, g => { g.fillStyle = '#141414'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .36, -.2, .3, .2, 0, 0, TAU); g.fill(); } line(g, '#141414', .08, -.9, -.32, .9, -.32); line(g, '#ffffff88', .05, -.5, -.26, -.38, -.34); line(g, '#ffffff88', .05, .22, -.26, .34, -.34); arc(g, ink, .09, .1, .2, .34, .2, 2.4); });
  face('e_love', '愛心眼', 180, g => { heart(g, -.36, -.18, .26, '#e0243c'); heart(g, .36, -.18, .26, '#e0243c'); oval(g, 0, .38, .3, .2, ink); });
  face('e_wow', '哇！', 120, g => { eyes(g, -.25, .32, .13, ink); oval(g, 0, .34, .2, .27, ink); });
  face('e_sleep', '睡著了', 120, g => { arc(g, ink, .08, -.34, -.2, .17, .3, 2.8); arc(g, ink, .08, .34, -.2, .17, .3, 2.8); oval(g, 0, .34, .12, .1, ink); line(g, '#2f6fd0', .07, .42, -.75, .66, -.75, .42, -.52, .66, -.52); });
  face('e_tongue', '吐舌頭', 150, g => { open_(g, -.32, -.22, .1, .14); arc(g, ink, .08, .34, -.18, .16, 3.5, 5.9); arc(g, ink, .09, 0, .12, .42, .15, 3); oval(g, .1, .55, .18, .22, '#f0506a'); line(g, '#b02a44', .04, .1, .46, .1, .68); });
  face('e_cry', '大哭', 150, g => { for (const s of [-1, 1]) { arc(g, ink, .09, s * .34, -.12, .17, 3.6, 5.8); g.fillStyle = '#4ab8f8'; g.fillRect(s * .34 - .1, -.08, .2, 1); } oval(g, 0, .42, .28, .24, ink); });
  face('e_angry', '生氣', 150, g => { dot(g, 0, 0, 1.2, '#e8401855'); for (const s of [-1, 1]) { line(g, ink, .11, s * .58, -.46, s * .16, -.26); dot(g, s * .34, -.1, .11, ink); } arc(g, ink, .09, 0, .66, .34, 1.2 * Math.PI, 1.8 * Math.PI); });
  face('e_shy', '害羞', 180, g => { arc(g, ink, .08, -.32, -.14, .15, 3.5, 5.9); arc(g, ink, .08, .32, -.14, .15, 3.5, 5.9); oval(g, -.55, .18, .2, .13, '#ff6a7acc'); oval(g, .55, .18, .2, .13, '#ff6a7acc'); smile(g, .14, .2, ink); });
  face('e_laugh', '大笑', 180, g => { line(g, ink, .09, -.52, -.34, -.24, -.2, -.52, -.06); line(g, ink, .09, .52, -.34, .24, -.2, .52, -.06); g.fillStyle = ink; g.beginPath(); g.arc(0, .14, .52, 0, Math.PI); g.fill(); oval(g, 0, .52, .26, .13, '#f0506a'); });

  // 更多球類
  add('b_bowl', '球類', '保齡球', 150, g => { shade(g, '#8aa8ff', '#24359a', '#080c34'); for (let i = 0; i < 5; i++) arc(g, '#ffffff22', .12, -.5 + i * .3, .4 - i * .15, .5, i, i + 2); for (const [x, y] of [[-.12, -.45], [.22, -.4], [.08, -.12]]) dot(g, x, y, .12, '#05071c'); });
  add('b_pong', '球類', '乒乓球', 80, g => { shade(g, '#fff', '#ffa42e', '#a85400'); arc(g, '#fff8', .04, 0, -1.3, 1.2); g.fillStyle = '#7a3a00'; g.font = 'bold .3px sans-serif'; g.textAlign = 'center'; g.fillText('★★★', 0, .28); });
  add('b_beach', '球類', '海灘球', 150, g => { ['#ef4d5a', '#fff', '#2f8fd6', '#fff', '#f5c023', '#fff'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-.1, -.15); g.arc(-.1, -.15, 1.4, i * TAU / 6, (i + 1) * TAU / 6); g.fill(); }); dot(g, -.1, -.15, .18, '#fff'); });
  add('b_rugby', '球類', '橄欖球', 150, g => { shade(g, '#d8905a', '#8a4420', '#3a1604'); arc(g, '#fff', .09, -1.5, 0, 1.0, -.6, .6); arc(g, '#fff', .09, 1.5, 0, 1.0, Math.PI - .6, Math.PI + .6); line(g, '#fff', .08, -.32, 0, .32, 0); for (let x = -2; x <= 2; x++) line(g, '#fff', .06, x * .13, -.13, x * .13, .13); });
  [['1 號球', '1', '#fff0a0', '#f0b800', '#8a6000'], ['3 號球', '3', '#ffb0a8', '#d81e28', '#6a0008']].forEach(([name, n, a, b, c], i) => add(`b_n${i}`, '球類', name, 150, g => { shade(g, a, b, c); dot(g, 0, 0, .52, '#fff'); g.fillStyle = '#111'; g.font = 'bold .8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, .06); }));

  // 每月限定（1～12 月）
  const MONTHS = [['新春紅包', '🧧', '#ffd8b0', '#e02a30', '#6a0008'], ['情人愛心', '💘', '#fff0f6', '#ff88b0', '#a01c58'], ['櫻花季', '🌸', '#fff8fb', '#ffc0d8', '#b85a80'], ['春雨小傘', '☔', '#e8f4ff', '#88b8e8', '#2a5288'],
    ['母親節花束', '💐', '#fff4f8', '#f8a8c0', '#983a60'], ['端午龍舟', '🐲', '#e8ffe0', '#60c070', '#105028'], ['夏日剉冰', '🍧', '#f0fdff', '#80e0f0', '#10708a'], ['向陽盛夏', '🌻', '#fffbd0', '#ffd030', '#a06000'],
    ['中秋月餅', '🥮', '#8090d0', '#283270', '#080c28'], ['南瓜燈', '🎃', '#c090e0', '#582890', '#180830'], ['楓紅', '🍁', '#fff0c8', '#f0a040', '#802800'], ['聖誕樹', '🎄', '#fff', '#e04050', '#700010']]
    .map(([name, icon_, a, b, c]) => [name, badge(icon_, a, b, c)]);

  // 編號珠：用號碼決定配色和花紋，幾乎不會重複
  function numbered(n) {
    let seed = n * 7919 % 2147483647 || 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    rnd(); rnd();
    const h = rnd() * 360 | 0, h2 = (h + 90 + rnd() * 180) | 0, kind = rnd() * 6 | 0, many = 3 + (rnd() * 4 | 0), ink = `hsl(${h2},85%,62%)`;
    return g => {
      shade(g, `hsl(${h},95%,90%)`, `hsl(${h},75%,55%)`, `hsl(${h},80%,18%)`);
      if (kind === 0) for (let i = 0; i < many; i++) line(g, ink, .7 / many, -1, -1 + (i + .5) * 2 / many, 0, -.7 + (i + .5) * 2 / many, 1, -1 + (i + .5) * 2 / many);
      if (kind === 1) for (let i = 0; i < many * 4; i++) dot(g, rnd() * 1.8 - .9, rnd() * 1.8 - .9, .06 + rnd() * .12, ink);
      if (kind === 2) for (let i = 0; i < many; i++) { g.save(); g.rotate(i * TAU / many); arc(g, ink, .22, .5, 0, .5, 3.1, 5.6); g.restore(); }
      if (kind === 3) for (let i = 1; i < many; i++) arc(g, ink, .3 / many, 0, 0, i / many);
      if (kind === 4) { g.fillStyle = ink; g.beginPath(); for (let i = 0; i < many * 4; i++) { const a = i / (many * 4) * TAU, d = i % 2 ? .34 : .82; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); dot(g, 0, 0, .22, '#fff'); }
      if (kind === 5) for (let y = -many; y < many; y++) for (let x = -many; x < many; x++) if ((x + y) & 1) { g.fillStyle = ink; g.fillRect(x / many, y / many, 1 / many, 1 / many); }
    };
  }
  function find(id) {
    if (id.startsWith('m_')) { const m = MONTHS[+id.slice(2) - 1]; return m && [id, '月限定', m[0], 0, m[1], 0]; }
    if (id.startsWith('n_')) return [id, '編號珠', `編號 ${id.slice(2)}`, 0, numbered(+id.slice(2)), 1];
    return ORBS.find(v => v[0] === id);
  }

  function orb(g, id, px, py, r, roll = 0) {
    const o = id && find(id); if (!o) return false;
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
    ['aurora', '極光', 400, '#4fd1b5', '#2a3f8f', '#111c3d', 'aurora', ['#2a7f8f', '#57d6c2', '#c5fff0'], '#fff'],
    ['q_starry', '限定星夜', 20, '#e8c46a', '#7a5a14', '#141c4a', 'snowfall', ['#8a6a1a', '#e0b43c', '#fff0a8'], '#ffe58a'],
    ['q_royal', '限定紅毯', 40, '#f0cc62', '#8a6410', '#8e1630', 'check', ['#9a7410', '#e8c04a', '#fff3b8'], '#f0cc62'],
    ['s_gold30', '三十天金磚', 0, '#fff0a8', '#b8860b', '#f2cf5b', 'check', ['#8a6400', '#d9a92a', '#fff2b0'], '#fff6c8']
  ];

  BOARDS.push(
    ['brick', '紅磚地', 200, '#8a8f96', '#454a52', '#c0603c', 'brick', ['#4a4e56', '#8a909a', '#d0d6de'], '#f4d8c8'],
    ['waves', '海浪', 220, '#2f8ab0', '#14526e', '#bfe8f4', 'waves', ['#14526e', '#2f8ab0', '#8ad0e8'], '#2f7fa8'],
    ['deepsea', '深海', 300, '#1f6a80', '#082e3e', '#0c2e50', 'waves', ['#1a7a8a', '#3fc0c8', '#b8f8f0'], '#5ad0e8'],
    ['dusk', '沙漠落日', 250, '#a8503a', '#5a2014', '#f6b878', 'waves', ['#7a2a1a', '#b84a30', '#f08a60'], '#c85a30'],
    ['stars', '星星紙', 200, '#e8b840', '#8a6410', '#fff6d8', 'stars', ['#a87a10', '#e0aa2a', '#ffdc78'], '#e0a828'],
    ['cosmos', '星際', 400, '#7a5ac0', '#2e1c68', '#141030', 'stars', ['#4a3a9a', '#8a78e0', '#d8d0ff'], '#fff0a8'],
    ['lovely', '愛心粉', 220, '#e86a90', '#a02a58', '#ffe4ee', 'hearts', ['#b02a5a', '#e85a88', '#ffa8c4'], '#f07aa0'],
    ['soda', '氣泡水', 220, '#3fb8c0', '#14707a', '#dcfaf8', 'bubbles', ['#14707a', '#2fa8b0', '#90e0e0'], '#3fa8c0'],
    ['honey', '蜂蜜', 260, '#c88a10', '#6e4800', '#ffd860', 'honey', ['#6e3a00', '#a86410', '#e8a840'], '#b87800'],
    ['petals', '櫻花毯', 280, '#d87a98', '#8a3050', '#fff0f4', 'petals', ['#6a4030', '#9a6a50', '#d0a890'], '#f08aac'],
    ['autumn', '秋葉', 280, '#8a5a20', '#4a2c08', '#f4ddb0', 'petals', ['#5a3010', '#8a5428', '#c89058'], '#d0601c'],
    ['cork', '軟木塞', 150, '#6a4a2a', '#342210', '#cda274', 'chips', ['#2e4a3a', '#4f7a60', '#98c4a8'], '#000'],
    ['nightstone', '黑石', 300, '#8a8f9e', '#3a3f4c', '#262a33', 'vein', ['#6a7080', '#b0b8c8', '#f0f4fc'], '#c8d0e0'],
    ['rosestone', '玫瑰石', 300, '#d8a0a0', '#8a4a52', '#f8e0dc', 'vein', ['#8a5a48', '#c89078', '#f0c8b0'], '#c86a78'],
    ['jadestone', '翡翠石', 350, '#d8b860', '#7a5a14', '#bfe4cc', 'vein', ['#1f5a40', '#3f8a68', '#90c8a8'], '#2f8a5a'],
    ['mint', '薄荷格子', 180, '#48b098', '#1c6a58', '#e2faf2', 'check', ['#1c6a58', '#38a088', '#90d8c4'], '#48b098'],
    ['lemonade', '檸檬格子', 180, '#e8c020', '#8a6a00', '#fffad8', 'check', ['#4a7a1c', '#74a834', '#b8e07a'], '#e8c020'],
    ['navy', '海軍藍', 200, '#c8a050', '#6e5010', '#1c2c52', 'twill', ['#8a7a58', '#d8c490', '#fff4d0'], '#a8c0f0'],
    ['cherrydot', '紅底點點', 200, '#f0e0c0', '#a08858', '#c8303c', 'dots', ['#a89068', '#e8d4a8', '#fff8e4'], '#fff'],
    ['blueprint', '藍圖紙', 220, '#c8d4e8', '#6a7898', '#2458a8', 'grid', ['#7a90b8', '#c0d0f0', '#fff'], '#c8e0ff'],
    ['frosting', '糖霜', 250, '#f0a0c0', '#a85078', '#fdf4ff', 'dots', ['#6a58a8', '#a088d8', '#d8c8f8'], '#e870a8'],
    ['silent', '雪夜', 300, '#8ab0d8', '#3a5a88', '#1a2850', 'snowfall', ['#5a7aa8', '#a8c8f0', '#f0f8ff'], '#fff']
  );

  BOARDS.push(
    ['lily', '荷葉池', 300, '#c8a860', '#6e5418', '#2f7a78', 'lily', ['#14502c', '#2f8a4a', '#9ad87a'], '#5fbf6a'],
    ['moss', '青苔', 250, '#8a6a44', '#452e16', '#6c8c34', 'moss', ['#4a3a26', '#80684a', '#c8ae88'], '#b8d860'],
    ['grove', '竹林', 280, '#c9a86a', '#70511c', '#e6f0cc', 'grove', ['#4a3018', '#80582c', '#c09058'], '#5a9a32'],
    ['lava', '熔岩', 400, '#8a8078', '#3c342e', '#8c6254', 'cracks', ['#3c3430', '#7a6c62', '#cabcae'], '#ff7a20'],
    ['glacier', '冰川', 350, '#a8d0ec', '#4a78a0', '#d4eefc', 'cracks', ['#2a5a88', '#4a88bc', '#b0dcf8'], '#4a90c8'],
    ['oasis', '沙漠綠洲', 300, '#b8743c', '#66340e', '#f2d492', 'dunes', ['#2f6a3a', '#4f9a54', '#a8dc90'], '#c88838'],
    ['sky', '藍天白雲', 220, '#f4f0e4', '#9a9478', '#8cccf6', 'clouds', ['#2a5a8a', '#4a88c0', '#b8e0fc'], '#ffffff'],
    ['rainbowsky', '彩虹', 350, '#f4b0c8', '#a85078', '#dcf2ff', 'rainbow', ['#4a4a8a', '#7474c0', '#c0c0f4'], '#ff8aa8'],
    ['reef', '珊瑚海', 400, '#f08a6a', '#9a3c22', '#1f86a4', 'reef', ['#0a3c52', '#14647e', '#8adcee'], '#ff9a6a'],
    ['caustic', '水光', 300, '#e8d8a8', '#8a7438', '#48c4d4', 'caustic', ['#0e5a70', '#1a8aa0', '#a8ecf4'], '#e8ffff'],
    ['moonnight', '月夜', 350, '#c8c8e0', '#5a5a88', '#18224a', 'moon', ['#4a5488', '#8490c8', '#e0e6ff'], '#fff2b8'],
    ['milkyway', '銀河', 450, '#9a80e0', '#3a2278', '#0c0a24', 'galaxy', ['#3a2a7a', '#6e58c0', '#c8b8fc'], '#c890ff'],
    ['seigaiha', '青海波', 300, '#d8b860', '#7a5a14', '#1e3c72', 'seigaiha', ['#8a6a20', '#d0a840', '#ffe8a0'], '#a8c8f4'],
    ['asanoha', '麻葉紋', 300, '#8a5a3a', '#43240e', '#f4ead2', 'asanoha', ['#5a3a20', '#8a6038', '#c8a070'], '#a87848'],
    ['stained', '彩繪玻璃', 450, '#6a6a72', '#26262c', '#f4f1ea', 'stained', ['#26262c', '#55555e', '#b0b0bc'], '#202028'],
    ['splash', '潑墨', 300, '#e4e0d8', '#8a847a', '#fbf8f2', 'splash', ['#222228', '#4a4a54', '#9a9aa4'], '#e8506a'],
    ['inkhill', '水墨山水', 400, '#9a7a52', '#4a3418', '#f2ecdc', 'inkhill', ['#3a3430', '#6a605a', '#b0a69c'], '#3a4448'],
    ['taijiboard', '太極', 500, '#d8b860', '#70541a', '#dce8e0', 'taiji', ['#2a3a38', '#4a625e', '#a0bcb4'], '#22302e'],
    ['circuit', '電路板', 350, '#c8a850', '#6a5210', '#0e5a3c', 'circuit', ['#8a6a10', '#d0a828', '#fce480'], '#e8c850'],
    ['pixel', '像素草原', 250, '#a8743c', '#523210', '#78c850', 'pixel', ['#5a3818', '#98682f', '#d8a860'], '#3f8a2a'],
    ['neon', '霓虹格線', 400, '#40e0e0', '#107078', '#140a2a', 'neon', ['#8a1a80', '#e040c8', '#ffb0f4'], '#30e8f0'],
    ['chess', '西洋棋盤', 300, '#8a5a30', '#3c2008', '#f0d9b5', 'chess', ['#3a2410', '#6a4824', '#b08858'], '#b58863'],
    ['blocks', '彩色積木', 300, '#f4f4f4', '#9a9a9a', '#f8f4ea', 'blocks', ['#34343c', '#60606c', '#b0b0bc'], '#3a7ad0'],
    ['dart', '飛鏢靶', 350, '#8a6a44', '#452e16', '#f0e8d4', 'target', ['#3a2a1c', '#6a5038', '#b89c78'], '#d8343c'],
    ['luckycoin', '新年金幣', 350, '#f4cc58', '#8a6008', '#b8141e', 'coins', ['#8a6000', '#d8a820', '#ffe880'], '#ffd858'],
    ['firework', '煙火', 400, '#7a80c0', '#242860', '#0e1030', 'firework', ['#40447a', '#767cc0', '#c8ccfc'], '#ffd860'],
    ['lantern', '燈籠', 350, '#e8b448', '#7a5008', '#3a1420', 'lantern', ['#7a5008', '#c88c18', '#ffd870'], '#ff4a30'],
    ['pumpkin', '萬聖南瓜', 350, '#f08a20', '#8a4400', '#2a1c48', 'pumpkin', ['#8a4400', '#e07814', '#ffbc68'], '#ff9018'],
    ['cane', '拐杖糖', 250, '#3a9a5a', '#10522a', '#fff6f4', 'cane', ['#10522a', '#2a8a4a', '#90d8a4'], '#e8404a'],
    ['party', '生日彩帶', 250, '#60c0e8', '#1c6a90', '#fffaf0', 'party', ['#6a3a8a', '#9a5cc0', '#d8b0f0'], '#f05a80'],
    ['gingham', '野餐格紋', 200, '#c89a5a', '#6e4a18', '#fff6f2', 'gingham', ['#6e4a18', '#a87830', '#e0b870'], '#e0485a'],
    ['melonskin', '西瓜', 250, '#4a9a3a', '#1c5414', '#f4586a', 'melon', ['#1c5414', '#3a8a2c', '#a8e090'], '#301418'],
    ['paws', '貓掌', 300, '#e8a860', '#8a5418', '#ffeedc', 'paws', ['#6a3c20', '#a06438', '#d8a070'], '#f09a8a'],
    ['sprinkle', '糖粒甜甜圈', 250, '#c88850', '#70400c', '#ff9cc4', 'sprinkle', ['#70400c', '#b07430', '#f0c080'], '#ffffff'],
    ['cow', '乳牛斑點', 250, '#e86a80', '#8a2438', '#fbfaf6', 'cow', ['#8a2438', '#d04a64', '#ffa8b8'], '#26242a'],
    ['gum', '彩色糖果', 300, '#a080e0', '#48287a', '#fff4fc', 'gum', ['#48287a', '#7854bc', '#c8b0f4'], '#ff70a0']
  );

  // ── 2026-12-27 特殊檯面的畫法 ──
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.fill(); };
  const scatter = (W, H, rnd, step, fn) => { for (let y = step / 2; y < H + step / 2; y += step) for (let x = step / 2; x < W + step / 2; x += step) fn(x + (rnd() - .5) * step * .6, y + (rnd() - .5) * step * .6); };
  const WASH = { stained: .66, taiji: .68, target: .35, cracks: .25, blocks: .55, cow: .6, chess: .4, circuit: .4, inkhill: .4, splash: .3, coins: .35, pumpkin: .3, lantern: .3 };
  const EXTRA = {
    lily(g, W, H, rnd, ink) { scatter(W, H, rnd, 62, (x, y) => { for (let k = 1; k < 4; k++) arc(g, '#ffffff2a', 1, x + 22, y + 20, k * 7);
      const r = 10 + rnd() * 11, a = rnd() * TAU; g.fillStyle = ink + 'cc'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, a + TAU - .7); g.fill();
      if (rnd() < .3) { for (let k = 0; k < 6; k++) oval(g, x + Math.cos(k) * 4, y + Math.sin(k) * 4, 5, 2.5, '#ffd0e0', k); dot(g, x, y, 2.5, '#ffd840'); } }); },
    moss(g, W, H, rnd, ink) { scatter(W, H, rnd, 26, (x, y) => { const c = [ink, '#4a6a1c', '#8aa83c'][rnd() * 3 | 0]; for (let k = 0; k < 9; k++) dot(g, x + rnd() * 18 - 9, y + rnd() * 18 - 9, 2 + rnd() * 3, c + '88'); }); },
    grove(g, W, H, rnd, ink) { for (let x = 14; x < W; x += 34) { const c = ink + (rnd() < .5 ? '55' : '33'), off = rnd() * 40; line(g, c, 9, x, 0, x, H); for (let y = off; y < H; y += 46) { line(g, '#ffffffaa', 2, x - 5, y, x + 5, y); oval(g, x + 12, y + 14, 11, 3.2, ink + '88', .6); oval(g, x - 12, y + 26, 10, 3, ink + '66', -.6); } } },
    cracks(g, W, H, rnd, ink) { scatter(W, H, rnd, 44, (x, y) => { const p = [x, y]; let a = rnd() * TAU; for (let k = 0; k < 4; k++) { a += rnd() * 1.6 - .8; x += Math.cos(a) * 14; y += Math.sin(a) * 14; p.push(x, y); } line(g, ink + '44', 7, ...p); line(g, ink, 2, ...p); }); },
    dunes(g, W, H, rnd, ink) { for (let y = 20, r = 0; y < H + 30; y += 34, r++) { g.fillStyle = ink + '30'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x / 34 + r * 2) * 9); g.lineTo(W, y + 34); g.lineTo(0, y + 34); g.fill(); }
      scatter(W, H, rnd, 96, (x, y) => { if (rnd() < .5) return; line(g, '#8a5a2a99', 3, x, y, x + 3, y - 16); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .75; oval(g, x + 3 + Math.cos(a) * 8, y - 16 + Math.sin(a) * 6, 9, 2.6, '#3f9a4aaa', a); } }); },
    clouds(g, W, H, rnd, ink) { scatter(W, H, rnd, 70, (x, y) => { const s = 8 + rnd() * 7, c = ink + 'd0'; for (const [dx, dy, r] of [[-1, .2, .75], [0, -.2, 1], [1, .2, .7]]) dot(g, x + dx * s, y + dy * s, s * r, c); }); },
    rainbow(g, W, H, rnd) { const c = ['#ff6a78', '#ffa640', '#ffd93a', '#62cc6a', '#48a8f0', '#9a70e0']; for (const [cx, cy, R0] of [[W * .2, H * .46, W * .5], [W * .82, H * .98, W * .62]]) c.forEach((col, i) => arc(g, col + '99', 8, cx, cy, R0 - i * 8, Math.PI, TAU));
      scatter(W, H, rnd, 80, (x, y) => { dot(g, x, y, 3, '#fff'); dot(g, x + 6, y + 1, 4, '#fff'); dot(g, x + 12, y, 3, '#fff'); }); },
    reef(g, W, H, rnd, ink) { const c = [ink, '#ff70a0', '#ffd050', '#b080f0']; scatter(W, H, rnd, 58, (x, y) => { const col = c[rnd() * 4 | 0] + 'bb', k = rnd();
      if (k < .4) { oval(g, x, y, 9, 5, col, 0); poly(g, col, x - 7, y, x - 15, y - 6, x - 15, y + 6); dot(g, x + 4, y - 1, 1.4, '#123'); }
      else if (k < .75) { for (let j = -2; j < 3; j++) { line(g, col, 3, x, y + 12, x + j * 6, y - 2 - rnd() * 8); dot(g, x + j * 6, y - 4 - rnd() * 6, 2.4, col); } }
      else for (let j = 0; j < 3; j++) arc(g, '#ffffff77', 1.2, x + j * 4, y - j * 9, 2 + j); }); },
    caustic(g, W, H, rnd, ink) { const s = 30, P = []; for (let j = -1; j <= H / s + 1; j++) { P[j] = []; for (let i = -1; i <= W / s + 1; i++) P[j][i] = [i * s + rnd() * 18, j * s + rnd() * 18]; }
      for (let j = -1; j <= H / s; j++) for (let i = -1; i <= W / s; i++) { const a = P[j][i]; for (const b of [P[j][i + 1], P[j + 1][i]]) { line(g, ink + '30', 5, ...a, ...b); line(g, ink + '99', 1.5, ...a, ...b); } } },
    moon(g, W, H, rnd, ink) { for (let i = 0; i < 110; i++) dot(g, rnd() * W, rnd() * H, .5 + rnd() * 1.4, '#ffffff' + (rnd() < .5 ? 'aa' : '66'));
      for (let k = 3; k > 0; k--) dot(g, W * .73, H * .2, W * .13 + k * 9, ink + '14'); dot(g, W * .73, H * .2, W * .13, ink); for (const [a, b, r] of [[-.4, -.2, .22], [.3, .3, .16], [.2, -.45, .1]]) dot(g, W * .73 + a * W * .13, H * .2 + b * W * .13, r * W * .13, '#d8c07866');
      for (const [y, c] of [[.82, '#2a356a'], [.9, '#101838']]) { const p = [0, H]; for (let x = 0; x <= 8; x++) p.push(x * W / 8, H * y - rnd() * H * .08); poly(g, c, ...p, W, H); } },
    galaxy(g, W, H, rnd, ink) { for (let i = 0; i < 90; i++) { const t = i / 90, x = t * W + (rnd() - .5) * W * .3, y = H * (.85 - t * .7) + (rnd() - .5) * H * .2, r = 10 + rnd() * 26, gr = g.createRadialGradient(x, y, 0, x, y, r), c = [ink, '#5a9aff', '#ff80c0'][rnd() * 3 | 0]; gr.addColorStop(0, c + '30'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 300; i++) dot(g, rnd() * W, rnd() * H, rnd() < .05 ? 2 : .7, '#ffffff' + (rnd() < .5 ? 'cc' : '66')); },
    seigaiha(g, W, H, rnd, ink, floor) { for (let y = 0, r = 0; y < H + 28; y += 13, r++) for (let x = (r % 2) * 26; x < W + 26; x += 52) { dot(g, x, y, 26, floor); for (let k = 0; k < 4; k++) arc(g, ink + 'aa', 1.6, x, y, 25 - k * 7); } },
    asanoha(g, W, H, rnd, ink) { const s = 34, h = s * .866; for (let y = 0, r = 0; y < H + h; y += h, r++) for (let x = (r % 2) * s / 2 - s; x < W + s; x += s) for (const d of [1, -1]) { const a = [x, y], b = [x + s, y], c = [x + s / 2, y + d * h], m = [x + s / 2, y + d * h / 3];
        line(g, ink + '88', 1.2, ...a, ...b, ...c, ...a); for (const p of [a, b, c]) line(g, ink + '88', 1, ...p, ...m); } },
    stained(g, W, H, rnd, ink) { const c = ['#d8485a', '#e8982c', '#e8cc40', '#4aa860', '#3a88d0', '#7a5ac8', '#3ab0b0'], s = 40, P = []; for (let j = 0; j <= H / s + 1; j++) { P[j] = []; for (let i = 0; i <= W / s + 1; i++) P[j][i] = [(i - .3) * s + rnd() * 20, (j - .3) * s + rnd() * 20]; }
      for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < P[0].length - 1; i++) { const a = P[j][i], b = P[j][i + 1], d = P[j + 1][i + 1], e = P[j + 1][i]; for (const t of [[a, b, d], [a, d, e]]) { poly(g, c[rnd() * c.length | 0] + 'cc', ...t.flat()); line(g, ink, 2.5, ...t.flat(), ...t[0]); } } },
    splash(g, W, H, rnd, ink) { const c = [ink, '#2f8ae0', '#f0b020', '#30a870', '#8a5ad0']; scatter(W, H, rnd, 66, (x, y) => { const col = c[rnd() * c.length | 0] + '99', r = 6 + rnd() * 12; dot(g, x, y, r, col); for (let k = 0; k < 11; k++) { const a = rnd() * TAU, d = r + rnd() * 16; dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, .8 + rnd() * 3, col); } }); },
    inkhill(g, W, H, rnd, ink) { dot(g, W * .76, H * .15, W * .08, '#d85a3acc'); [[.42, '2e'], [.62, '48'], [.84, '70']].forEach(([base, a]) => { g.fillStyle = ink + a; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * base); for (let x = 0; x < W; x += W / 4) g.quadraticCurveTo(x + W / 8, H * (base - .12 - rnd() * .16), x + W / 4, H * (base + rnd() * .04 - .02)); g.lineTo(W, H); g.fill(); });
      for (let i = 0; i < 5; i++) { const x = W * (.2 + rnd() * .4), y = H * (.12 + rnd() * .12); line(g, ink + '99', 1.3, x - 6, y - 3, x, y, x + 6, y - 3); } },
    taiji(g, W, H, rnd, ink) { const x = W / 2, y = H / 2, r = Math.min(W, H) * .3; dot(g, x, y, r, '#ffffffb0'); g.fillStyle = ink + '88'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.arc(x, y + r / 2, r / 2, Math.PI / 2, -Math.PI / 2); g.arc(x, y - r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); g.fill();
      dot(g, x, y - r / 2, r / 7, ink + '88'); dot(g, x, y + r / 2, r / 7, '#ffffffc0'); arc(g, ink + '66', 2, x, y, r);
      for (let k = 0; k < 8; k++) { g.save(); g.translate(x, y); g.rotate(k * TAU / 8); for (let j = 0; j < 3; j++) { const yy = -r * 1.25 - j * r * .11, w = r * .22; if ((k >> j) & 1) line(g, ink + '77', r * .055, -w, yy, w, yy); else { line(g, ink + '77', r * .055, -w, yy, -w * .25, yy); line(g, ink + '77', r * .055, w * .25, yy, w, yy); } } g.restore(); } },
    circuit(g, W, H, rnd, ink) { scatter(W, H, rnd, 30, (x, y) => { x = Math.round(x / 8) * 8; y = Math.round(y / 8) * 8; const dx = (rnd() < .5 ? -1 : 1) * 16, dy = (rnd() < .5 ? -1 : 1) * 16; line(g, ink + '77', 1.8, x, y, x + dx, y, x + dx + dy / 2, y + dy / 2); dot(g, x, y, 3, ink + 'bb'); arc(g, ink + 'bb', 1.4, x + dx + dy / 2, y + dy / 2, 2.6); });
      scatter(W, H, rnd, 100, (x, y) => { g.fillStyle = '#14201c'; g.fillRect(x - 11, y - 8, 22, 16); for (let k = -8; k <= 8; k += 5) { line(g, '#c8ccd0', 1.5, x + k, y - 11, x + k, y - 8); line(g, '#c8ccd0', 1.5, x + k, y + 8, x + k, y + 11); } }); },
    pixel(g, W, H, rnd, ink) { const s = 8; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const k = rnd(); if (k < .3) { g.fillStyle = k < .15 ? ink + '66' : '#a8e87066'; g.fillRect(x, y, s, s); } }
      scatter(W, H, rnd, 48, (x, y) => { x = x / s | 0; y = y / s | 0; const c = ['#fff', '#ffd840', '#ff7090'][rnd() * 3 | 0]; g.fillStyle = c; for (const [a, b] of [[1, 0], [0, 1], [2, 1], [1, 2]]) g.fillRect((x + a) * s / 2 * 2, (y + b) * s, s, s); g.fillStyle = '#e8a010'; g.fillRect((x + 1) * s, (y + 1) * s, s, s); }); },
    neon(g, W, H, rnd, ink) { const hz = H * .3; for (let i = 0; i < 70; i++) dot(g, rnd() * W, rnd() * hz, .8, '#ffffff88'); const gr = g.createLinearGradient(0, hz - 50, 0, hz); gr.addColorStop(0, '#ffd040'); gr.addColorStop(1, '#ff3090'); g.fillStyle = gr; g.beginPath(); g.arc(W / 2, hz, W * .18, Math.PI, TAU); g.fill();
      for (let y = hz, d = 8; y < H; y += d, d *= 1.18) line(g, ink + '88', 1.4, 0, y, W, y); for (let k = -10; k <= 10; k++) line(g, ink + '88', 1.4, W / 2 + k * W * .04, hz, W / 2 + k * W * .22, H); },
    chess(g, W, H, rnd, ink) { const s = W / 8; for (let y = 0, r = 0; y < H; y += s, r++) for (let i = 0; i < 8; i++) if ((i + r) & 1) { g.fillStyle = ink; g.fillRect(i * s, y, s + .5, s + .5); } },
    blocks(g, W, H, rnd) { const c = ['#e8484c', '#3a7ad0', '#f4c020', '#3aa858']; for (let y = 2, r = 0; y < H; y += 30, r++) for (let x = (r % 2) * -30 + 2; x < W; x += 60) { const col = c[rnd() * 4 | 0]; g.fillStyle = col + '66'; g.fillRect(x, y, 56, 26); for (const d of [15, 41]) { dot(g, x + d, y + 14, 8, col + '55'); dot(g, x + d, y + 12, 8, col + '99'); } } },
    target(g, W, H, rnd, ink) { const x = W / 2, y = H / 2, R0 = Math.hypot(W, H) / 2; for (let i = 0; i < 20; i++) if (i & 1) { g.fillStyle = '#4a40302e'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R0, i * TAU / 20, (i + 1) * TAU / 20); g.fill(); }
      for (const [r, c] of [[.44, ink], [.28, '#2a8a50'], [.12, ink]]) arc(g, c + 'cc', W * .035, x, y, W * r); dot(g, x, y, W * .04, '#2a8a50'); },
    coins(g, W, H, rnd, ink) { scatter(W, H, rnd, 52, (x, y) => { const r = 9 + rnd() * 6; dot(g, x, y, r, ink + 'bb'); arc(g, '#8a5a0088', 1.5, x, y, r * .78); g.fillStyle = '#b8141e'; g.fillRect(x - r * .25, y - r * .25, r * .5, r * .5); }); },
    firework(g, W, H, rnd, ink) { const c = [ink, '#ff6090', '#60e8ff', '#90ff80', '#c890ff']; scatter(W, H, rnd, 76, (x, y) => { const col = c[rnd() * c.length | 0], r = 14 + rnd() * 18; for (let k = 0; k < 14; k++) { const a = k * TAU / 14; line(g, col + '99', 1.4, x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); dot(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.5, col); } }); },
    lantern(g, W, H, rnd, ink) { scatter(W, H, rnd, 66, (x, y) => { line(g, '#ffd87077', 1, x, y - 30, x, y - 13); dot(g, x, y, 22, '#ffb04018'); oval(g, x, y, 14, 11, ink + 'dd', 0); for (const k of [-6, 0, 6]) line(g, '#ffd87099', 1, x + k, y - 10, x + k * 1.2, y, x + k, y + 10); g.fillStyle = '#ffd870'; g.fillRect(x - 6, y - 14, 12, 4); g.fillRect(x - 6, y + 10, 12, 4); line(g, '#ffd870cc', 2, x, y + 14, x, y + 22); }); },
    pumpkin(g, W, H, rnd, ink) { for (let i = 0; i < 70; i++) dot(g, rnd() * W, rnd() * H, .8, '#fff6'); scatter(W, H, rnd, 64, (x, y) => { if (rnd() < .65) { for (const [dx, rx] of [[-6, 8], [6, 8], [0, 8]]) { oval(g, x + dx, y, rx, 11, ink, 0); arc(g, '#8a440066', 1, x + dx, y, 8); } line(g, '#5a8a2a', 3, x, y - 10, x + 3, y - 15); poly(g, '#3a1800', x - 7, y - 3, x - 2, y - 3, x - 4.5, y - 7); poly(g, '#3a1800', x + 2, y - 3, x + 7, y - 3, x + 4.5, y - 7); poly(g, '#3a1800', x - 8, y + 3, x, y + 8, x + 8, y + 3, x, y + 5); }
      else poly(g, '#0a0618', x, y - 3, x - 14, y - 9, x - 9, y, x - 5, y - 2, x, y + 5, x + 5, y - 2, x + 9, y, x + 14, y - 9); }); },
    cane(g, W, H, rnd, ink) { for (let x = -H; x < W; x += 44) line(g, ink + '55', 13, x, H, x + H, 0); for (let x = -H + 17; x < W; x += 44) line(g, '#2a9a5a40', 3, x, H, x + H, 0); },
    party(g, W, H, rnd, ink) { const c = [ink, '#30a0e0', '#f4b820', '#40b870', '#9a60d8']; scatter(W, H, rnd, 24, (x, y) => { const col = c[rnd() * c.length | 0] + 'cc', k = rnd(); if (k < .4) { const p = []; for (let i = 0; i < 5; i++) p.push(x + i * 4, y + (i % 2 ? -4 : 2)); line(g, col, 2.2, ...p); } else if (k < .7) oval(g, x, y, 4, 2, col, rnd() * 6); else dot(g, x, y, 2.6, col); }); },
    gingham(g, W, H, rnd, ink) { g.fillStyle = ink + '4d'; for (let x = 0; x < W; x += 36) g.fillRect(x, 0, 18, H); for (let y = 0; y < H; y += 36) g.fillRect(0, y, W, 18); },
    melon(g, W, H, rnd, ink) { for (let x = 0; x < W; x += 56) { g.fillStyle = '#ff8a9030'; g.fillRect(x, 0, 24, H); } scatter(W, H, rnd, 42, (x, y) => oval(g, x, y, 3, 5.5, ink + 'cc', rnd() - .5)); },
    paws(g, W, H, rnd, ink) { scatter(W, H, rnd, 56, (x, y) => { g.save(); g.translate(x, y); g.rotate(rnd() * 1.4 - .7); oval(g, 0, 4, 8, 6.5, ink + 'aa', 0); for (const [a, b] of [[-9, -3], [-3.5, -8], [3.5, -8], [9, -3]]) dot(g, a, b, 3, ink + 'aa'); g.restore(); }); },
    sprinkle(g, W, H, rnd) { const c = ['#fff', '#ffe040', '#50d0e0', '#8ae060', '#a070e0']; scatter(W, H, rnd, 20, (x, y) => { const a = rnd() * TAU; line(g, c[rnd() * c.length | 0], 3.4, x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8); }); },
    cow(g, W, H, rnd, ink) { scatter(W, H, rnd, 72, (x, y) => { for (let k = 0; k < 4; k++) oval(g, x + rnd() * 22 - 11, y + rnd() * 22 - 11, 7 + rnd() * 9, 6 + rnd() * 7, ink + 'b8', rnd() * 3); }); },
    gum(g, W, H, rnd, ink) { const c = [ink, '#50b0f0', '#ffc830', '#60cc70', '#a878e8', '#ff9050']; scatter(W, H, rnd, 34, (x, y) => { const r = 6 + rnd() * 7; dot(g, x, y, r, c[rnd() * c.length | 0] + 'aa'); dot(g, x - r * .35, y - r * .35, r * .25, '#ffffffcc'); }); },
  };

  // 商店和收藏櫃裡的檯面分類
  const BOARDCATS = [
    ['材質', 'bamboo tatami marble blackgold chalk graph denim velvet cork terrazzo brick nightstone rosestone jadestone blueprint navy'.split(' ')],
    ['自然', 'grass sand snow petals autumn honey lily moss grove lava glacier oasis'.split(' ')],
    ['海天', 'waves deepsea dusk stars cosmos aurora silent soda sky rainbowsky reef caustic moonnight milkyway'.split(' ')],
    ['和風藝術', 'seigaiha asanoha stained splash inkhill taijiboard'.split(' ')],
    ['復古遊戲', 'circuit pixel neon chess blocks dart'.split(' ')],
    ['節慶', 'noel s_gold30 luckycoin firework lantern pumpkin cane party'.split(' ')],
    ['甜蜜可愛', 'matcha lavender peach choco mint lemonade cherrydot frosting lovely gingham melonskin paws sprinkle cow gum'.split(' ')],
  ];

  function paint(g, b, W, H, rnd) {
    const [, , , , , floor, kind, , ink] = b;
    g.fillStyle = floor; g.fillRect(0, 0, W, H);
    if (EXTRA[kind]) {
      EXTRA[kind](g, W, H, rnd, ink, floor);
      if (WASH[kind]) { g.globalAlpha = WASH[kind]; g.fillStyle = floor; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }   // 花樣刷淡，牆、洞、球才看得清楚
      return;
    }
    const soft = a => ink + Math.round(a * 255).toString(16).padStart(2, '0');
    const full = ink.length === 4 ? (i => '#' + [...ink.slice(1)].map(c => c + c).join('') + i) : null;
    const col = a => full ? full(Math.round(a * 255).toString(16).padStart(2, '0')) : soft(a);
    const speck = (n, r, a) => { for (let i = 0; i < n; i++) dot(g, rnd() * W, rnd() * H, r * (.4 + rnd()), col(a * (.5 + rnd() * .5))); };
    if (kind === 'brick') for (let y = 0, r = 0; y < H; y += 14, r++) { line(g, col(.45), 1.5, 0, y, W, y); for (let x = (r % 2) * 16; x < W; x += 32) line(g, col(.45), 1.5, x, y, x, y + 14); }
    if (kind === 'waves') for (let y = 10; y < H; y += 20) for (let x = -10 + (y % 40 ? 0 : 12); x < W + 12; x += 24) arc(g, col(.3), 1.6, x, y, 12, .2, Math.PI - .2);
    if (kind === 'stars' || kind === 'hearts' || kind === 'petals') for (let i = 0; i < (kind === 'petals' ? 90 : 46); i++) {
      const x = rnd() * W, y = rnd() * H, r = 4 + rnd() * 5;
      if (kind === 'petals') { oval(g, x, y, r, r * .55, col(.25 + rnd() * .35), rnd() * 6); continue; }
      g.fillStyle = col(.25 + rnd() * .3); g.beginPath();
      if (kind === 'stars') for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, d = k % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      else { g.moveTo(x, y + r * .8); g.bezierCurveTo(x - r * 1.3, y - r * .1, x - r * .6, y - r, x, y - r * .35); g.bezierCurveTo(x + r * .6, y - r, x + r * 1.3, y - r * .1, x, y + r * .8); }
      g.fill();
    }
    if (kind === 'bubbles') for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 9; arc(g, col(.45), 1.2, x, y, r); dot(g, x - r * .35, y - r * .35, r * .22, col(.5)); }
    if (kind === 'honey') for (let y = 0, row = 0; y < H + 16; y += 21, row++) for (let x = (row % 2) * 12; x < W + 16; x += 24) { const p = []; for (let k = 0; k < 7; k++) p.push(x + Math.cos(k * TAU / 6 + Math.PI / 6) * 14, y + Math.sin(k * TAU / 6 + Math.PI / 6) * 14); line(g, col(.35), 1.6, ...p); }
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

  return { ORBS, BOARDS, BOARDCATS, WOOD, MONTHS, find, orb, board, paint, preview };
})();
