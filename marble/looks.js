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

  return { ORBS, BOARDS, WOOD, MONTHS, find, orb, board, paint, preview };
})();
