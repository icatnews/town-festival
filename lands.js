/* 彩虹農場、星星太空站：屋頂造型、風景，還有火車和火箭的旅行過場。
   k 是 map.js 給的積木工具。 */
'use strict';
function makeLands(k) {
  const { T, mesh, box, cyl, ball, cone, dome, group, rounded, face, label, flower, cloud, anim, RAINBOW, SHOPS } = k;
  const glow = (m, c, i = .5) => { m.material = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: i }); return m; };
  const wool = (r, x, y, z, p) => ball(r, 0xffffff, x, y, z, p);
  // 店門口到廣場中間的小路
  function path(town, g, step, draw) {
    for (const o of SHOPS.filter(x => x.town === town)) {
      const ex = o.x * .82, ez = o.z + (o.z > 0 ? .2 : 3.2), n = Math.ceil(Math.hypot(ex, ez - .5) / step);
      for (let i = 2; i < n; i++) draw(i, ex * i / n, .5 + (ez - .5) * i / n);
    }
  }
  const open = (town, x, z, r = 4.4) => SHOPS.filter(o => o.town === town).every(o => Math.hypot(x - o.x, z - o.z - 1) > r);

  /* ================= 屋頂 ================= */
  const tops = {
    // 菜園：從土裡冒出來的大紅蘿蔔
    plot(g) {
      cyl(2.3, 2.4, .5, 0x9a6a42, 0, 2.75, -.2, g, 32); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(.3, 0x7a5232, Math.cos(a) * 2, 3, -.2 + Math.sin(a) * 2, g).scale.y = .6; }
      const c = group(g, 0, 4.3, -.2); const b = ball(1.35, 0xff8f3a, 0, 0, 0, c); b.scale.set(1, 1.2, .95); for (const [y, x] of [[.75, -.5], [-.35, .75], [.35, .8], [-.6, -.65]]) box(.5, .05, .05, 0xe0741f, x, y, 1.02, c, false);
      face(c, 0, .1, 1.24, .9); const leaves = group(c, 0, 1.5, 0); for (let i = -2; i <= 2; i++) { const l = mesh(new T.CapsuleGeometry(.2, 1, 6, 12), i % 2 ? 0x5fb84f : 0x7fd066, i * .32, .5, 0, leaves); l.rotation.z = -i * .32; }
      anim.push(t => { const q = Math.max(0, Math.sin(t * 1.8)); c.position.y = 4.15 + q * .4; leaves.rotation.z = Math.sin(t * 2.6) * .15; });
    },
    // 拼布店：一條彩色拼布被子晾在屋頂
    patch(g) {
      cyl(2.3, 2.4, .35, 0xf08fb0, 0, 2.72, -.2, g, 32); for (const x of [-1.9, 1.9]) cyl(.1, .1, 3.2, 0xa9754a, x, 4.4, -.2, g); box(4, .1, .1, 0xa9754a, 0, 6, -.2, g);
      const q = group(g, 0, 4.55, -.1), C = [0xff9ec4, 0xffe27a, 0x9fd8ff, 0xb8e986, 0xd7b8ff, 0xffb888]; const parts = [];
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) parts.push([rounded(1.06, .88, .3, .08, C[(x * 2 + y * 3) % 6], (x - 1) * 1.08, (1 - y) * .9, 0, q), x, y]);
      face(q, 0, .02, .3, .75); anim.push(t => parts.forEach(([m, x, y]) => m.position.z = Math.sin(t * 2 + x + y * .6) * .1 * (y + .5)));
      ball(.5, 0xff6b8b, -2.6, .55, 1.8, g); ball(.4, 0x6bc5ff, -2, .45, 2.2, g); for (let i = 0; i < 3; i++) { const r = mesh(new T.TorusGeometry(.46, .04, 6, 24), 0xffb0c4, -2.6, .55, 1.8, g, false); r.rotation.set(i, i * .8, 0); }
    },
    // 圍籬店：綿綿羊跳過圍籬
    fence(g) {
      dome(2.4, 0x8fd06a, 0, 2.45, -.2, g).scale.y = .4; for (let i = -3; i <= 3; i++) { box(.24, 1, .16, 0xfffaf0, i * .6, 3.7, .9, g); cone(.17, .25, 0xfffaf0, i * .6, 4.3, .9, g, 4); } for (const y of [3.5, 3.95]) box(4.1, .13, .1, 0xfffaf0, 0, y, .85, g);
      const s = group(g, 0, 5, -.3); for (const [x, y, z, r] of [[0, 0, 0, .95], [-.7, .15, 0, .65], [.7, .15, 0, .65], [0, .65, 0, .75], [-.45, -.4, .3, .55], [.45, -.4, .3, .55]]) wool(r, x, y, z, s);
      const h = group(s, 0, .3, .85); ball(.62, 0xffe3cc, 0, 0, 0, h); wool(.4, 0, .55, 0, h); wool(.3, -.35, .45, 0, h); wool(.3, .35, .45, 0, h); for (const q of [-1, 1]) ball(.24, 0xffe3cc, q * .7, .1, 0, h).scale.set(1.4, .6, .5); face(h, 0, .02, .56, .55);
      anim.push(t => { const q = Math.abs(Math.sin(t * 2)); s.position.y = 4.9 + q * 1; s.rotation.z = Math.sin(t * 2) * .12; });
    },
    // 風箏店：飛在天上的大風箏
    kite(g) {
      cone(2.6, 1.5, 0x5fc0ee, 0, 3.2, -.2, g, 32); cyl(.05, .05, 1.5, 0x8a6a4a, 0, 4.4, -.2, g);
      const f = group(g, 0, 5.6, -.1); const s = new T.Shape(); s.moveTo(0, 1.6); s.lineTo(1.3, .3); s.lineTo(0, -1.6); s.lineTo(-1.3, .3); s.closePath();
      mesh(new T.ExtrudeGeometry(s, { depth: .18, bevelEnabled: true, bevelSize: .08, bevelThickness: .06, bevelSegments: 2 }), 0xffd23f, 0, 0, 0, f); for (const [a, c] of [[0, 0xff6b8b], [1, 0x8fdc6a]]) { const q = new T.Shape(); a ? (q.moveTo(0, 1.5), q.lineTo(1.2, .3), q.lineTo(0, .3)) : (q.moveTo(0, -1.5), q.lineTo(-1.2, .3), q.lineTo(0, .3)); mesh(new T.ExtrudeGeometry(q, { depth: .05, bevelEnabled: false }), c, 0, 0, .25, f, false); }
      face(f, 0, .12, .36, .7); const tail = Array.from({ length: 5 }, (_, i) => { const b = group(f, 0, -2 - i * .4, 0); for (const q of [-1, 1]) cone(.14, .3, RAINBOW[i], q * .15, 0, .1, b, 4).rotation.z = q * Math.PI / 2; return b; });
      anim.push(t => { f.rotation.z = Math.sin(t * 1.5) * .22; f.position.set(Math.sin(t * .9) * .4, 5.7 + Math.sin(t * 1.9) * .2, .1); tail.forEach((b, i) => b.position.x = Math.sin(t * 3 - i * .8) * .12 * (i + 1)); });
    },
    // 穀倉：乳牛探出頭來
    barn(g) {
      const r = mesh(new T.CylinderGeometry(2, 2, 3.4, 5, 1), 0xd9534a, 0, 3.1, -.4, g); r.rotation.set(0, 0, Math.PI / 2); r.scale.set(.75, 1, 1);
      const c = group(g, 0, 4.5, .5); ball(1.2, 0xffffff, 0, 0, 0, c).scale.set(1.05, 1, .9); ball(.5, 0x4a3a36, -.65, .5, .55, c).scale.set(1, 1.1, .7); ball(.35, 0x4a3a36, .85, -.15, .5, c).scale.z = .7;
      ball(.75, 0xffb8c0, 0, -.5, .72, c).scale.set(1.15, .65, .6); for (const q of [-1, 1]) { ball(.08, 0x8a4a50, q * .25, -.45, 1.17, c, false); ball(.35, 0xffffff, q * 1.3, .35, 0, c).scale.set(1.3, .55, .5); cone(.15, .45, 0xf0d8a8, q * .5, 1.2, 0, c, 10).rotation.z = -q * .3; }
      face(c, 0, .22, 1.08, .75); anim.push(t => c.rotation.z = Math.sin(t * 1.6) * .1);
      cyl(.75, .75, 1, 0xf2cf66, -2.5, .75, 1.8, g, 24).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(.4, .05, 6, 20), 0xd9ad3f, -2.5, .75, 2.32, g, false);
    },
    // 數獨艙：發光的九宮格
    sudoku(g) {
      cyl(2.3, 2.4, .35, 0x6c8cff, 0, 2.72, -.2, g, 32); const b = group(g, 0, 4.7, -.1); rounded(3.5, 3.5, .5, .3, 0x4a5fc0, 0, 0, -.2, b);
      const lit = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const m = rounded(.95, .95, .3, .1, 0xffffff, (x - 1) * 1.05, (y - 1) * 1.05, .1, b); glow(m, [0x8fd0ff, 0xffe27a, 0xffa8c8][(x + y) % 3], .25); lit.push(m); }
      face(b, 0, .03, .4, .7); anim.push(t => lit.forEach((m, i) => m.material.emissiveIntensity = .15 + Math.max(0, Math.sin(t * 2.5 - i * .7)) * .5));
    },
    // 密碼艙：機器人的頭，燈一閃一閃
    code(g) {
      cyl(2.3, 2.4, .35, 0x7f8fa8, 0, 2.72, -.2, g, 32); const b = group(g, 0, 4.4, -.1); rounded(3, 2.4, 2.2, .5, 0xc8d4e4, 0, 0, 0, b); rounded(2.4, 1.6, .3, .35, 0x2a3a5a, 0, .1, 1.15, b);
      for (const q of [-1, 1]) { glow(ball(.26, 0x7fe8ff, q * .55, .28, 1.4, b, false), 0x7fe8ff, .8); cyl(.35, .35, .4, 0xff8f5a, q * 1.65, 0, 0, b).rotation.z = Math.PI / 2; }
      const m = mesh(new T.TorusGeometry(.25, .06, 8, 18, Math.PI), 0x7fe8ff, 0, -.1, 1.38, b, false); m.rotation.z = Math.PI; cyl(.06, .06, .8, 0x7f8fa8, 0, 1.6, 0, b); const l = glow(ball(.26, 0xff5a6a, 0, 2.1, 0, b), 0xff5a6a, .7);
      const lamps = [0xff5a6a, 0xffd23f, 0x6fd07a].map((c, i) => glow(ball(.15, c, (i - 1) * .5, -.95, 1.15, b, false), c, .3)); anim.push(t => { l.material.emissiveIntensity = .3 + Math.abs(Math.sin(t * 3)) * .7; lamps.forEach((x, i) => x.material.emissiveIntensity = Math.floor(t * 2) % 3 === i ? 1 : .1); b.rotation.z = Math.sin(t * 1.4) * .07; });
    },
    // 加油艙：準備發射的火箭
    fuel(g) {
      cyl(2.3, 2.4, .35, 0xff7a59, 0, 2.72, -.2, g, 32); const r = group(g, 0, 3.2, -.2); const b = mesh(new T.CapsuleGeometry(.95, 1.6, 12, 32), 0xffffff, 0, 1.7, 0, r); b.scale.z = .95; mesh(new T.SphereGeometry(.97, 28, 12, 0, Math.PI * 2, 0, 1.1), 0xff5a55, 0, 2.52, 0, r).scale.y = 1.25;
      for (const a of [0, 2.1, 4.2]) { const f = group(r, 0, .7, 0); f.rotation.y = a; rounded(.9, 1.1, .3, .12, 0xff5a55, 1.05, -.1, 0, f).rotation.z = .35; } face(r, 0, 1.6, .9, .7); const fire = glow(cone(.5, 1, 0xffb03a, 0, .15, 0, r), 0xffb03a, .8); fire.rotation.x = Math.PI;
      anim.push(t => { r.position.y = 3.4 + Math.abs(Math.sin(t * 1.3)) * .5; r.position.x = Math.sin(t * 22) * .02; fire.scale.y = .7 + Math.sin(t * 18) * .25; });
    },
    // 搬家艙：外星人坐飛碟，頂著一疊行李
    hanoi(g) {
      const u = group(g, 0, 4, -.2); ball(2.1, 0xb8a4f0, 0, 0, 0, u).scale.set(1, .3, .85); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; glow(ball(.16, RAINBOW[i % 5], Math.cos(a) * 1.95, -.02, Math.sin(a) * 1.65, u, false), RAINBOW[i % 5], .6); }
      ball(1, 0x9fe88a, 0, .75, 0, u).scale.y = 1.05; face(u, 0, .8, .94, .75); for (const q of [-1, 1]) { cyl(.05, .05, .5, 0x9fe88a, q * .75, 1.7, 0, u).rotation.z = -q * .5; ball(.16, 0xffe14d, q * .9, 1.95, 0, u); }
      [[.95, 0x5fc0ee], [.72, 0xffb03a], [.5, 0xff6b8b]].forEach(([r, c], i) => { mesh(new T.TorusGeometry(r * .62, .2, 10, 26), c, 0, 2 + i * .36, 0, u).rotation.x = Math.PI / 2; }); anim.push(t => { u.position.y = 4.1 + Math.sin(t * 1.8) * .25; u.rotation.z = Math.sin(t * 1.3) * .08; u.rotation.y = Math.sin(t * .7) * .25; });
    },
    // 連線艙：大星星和星座
    line(g) {
      dome(2.3, 0x5a4bb0, 0, 2.5, -.2, g).scale.y = .7; const P = [[-1.9, 4.9], [-1, 6.5], [1, 6.5], [1.9, 4.9]]; P.forEach(([x, y], i) => { const s = glow(ball(.24, 0xfff2a0, x, y, -.2, g), 0xffe27a, .7); anim.push(t => s.scale.setScalar(1 + Math.sin(t * 3 + i) * .25)); if (i) { const [a, b] = P[i - 1], l = box(Math.hypot(x - a, y - b), .06, .06, 0xffffff, (x + a) / 2, (y + b) / 2, -.2, g, false); l.rotation.z = Math.atan2(y - b, x - a); } });
      const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .75 : 1.35; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      const s = group(g, 0, 5, .1); glow(mesh(new T.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: true, bevelSize: .2, bevelThickness: .15, bevelSegments: 4 }), 0xffd23f, 0, 0, -.2, s), 0xffd23f, .25); face(s, 0, 0, .42, .75); anim.push(t => s.rotation.z = Math.sin(t * 1.5) * .18);
    },
  };

  /* ================= 風景 ================= */
  function windmill(p, x, z, k2) {
    const g = group(p, x, 0, z); g.scale.setScalar(k2); cyl(.75, 1.15, 3.4, 0xfffaf0, 0, 1.7, 0, g); cone(1, 1, 0xe2574c, 0, 3.9, 0, g); box(.5, .9, .1, 0xa9683f, 0, .45, 1.1, g);
    const w = group(g, 0, 3.2, .95); ball(.2, 0xffd23f, 0, 0, .1, w); for (let i = 0; i < 4; i++) { const b = group(w); b.rotation.z = i * Math.PI / 2; box(.12, 2, .06, 0xa9683f, 0, 1, 0, b); box(.6, 1.4, .05, [0xffb0c4, 0xffe27a, 0x9fd8ff, 0xb8e986][i], .3, 1.25, 0, b); }
    anim.push(t => w.rotation.z = -t * .7);
  }
  function sheep(p, x, z, i) {
    const g = group(p, x, 0, z); for (const [a, b, c, r] of [[0, .6, 0, .5], [-.35, .65, 0, .38], [.35, .62, 0, .38], [0, .9, 0, .36]]) wool(r, a, b, c, g); ball(.27, 0x5a4a46, .68, .75, .1, g); for (const q of [-1, 1]) { ball(.05, 0xffffff, .8, .82, .1 + q * .13, g, false); for (const a of [-.25, .25]) cyl(.06, .06, .35, 0x5a4a46, a, .17, q * .2, g, 8); }
    anim.push(t => { const q = t * .16 + i * 2; g.position.x = x + Math.sin(q) * 1.6; g.rotation.y = Math.cos(q) > 0 ? 0 : Math.PI; g.position.y = Math.abs(Math.sin(t * 3 + i)) * .1; });
  }
  function farm(g) {
    const land = cyl(25, 25, .2, 0xb5e27a, 0, -.1, 0, g, 64, false); land.scale.z = .75;
    for (const [x, z, r, c] of [[-19, -15, 7, 0xa3d868], [-7, -17, 8, 0xf2d873], [7, -17, 8, 0x9ed36a], [19, -15, 8, 0xffd98a]]) dome(r, c, x, -.5, z, g).scale.y = .5;
    k.rainbow(g, 0, -1, -15, 1.7);
    path('farm', g, .85, (i, x, z) => cyl(.36, .38, .08, i % 2 ? 0xe0b98a : 0xd0a472, x, .04, z, g, 10, false));
    // 中間：一格一格的菜圃（面積！）
    rounded(4.6, .5, 3.6, .2, 0xa9754a, 0, .1, .5, g); for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) { const cx = -1.58 + x * 1.05, cz = -.55 + z * 1.05; box(.95, .16, .95, (x + z) % 2 ? 0x8a5a36 : 0x9a6a42, cx, .42, cz, g); const kind = (x + z * 2) % 4;
      const v = group(g, cx, .5, cz); if (kind === 0) { cone(.2, .5, 0xff8f3a, 0, .05, 0, v).rotation.x = Math.PI; ball(.18, 0x5fb84f, 0, .4, 0, v); } else if (kind === 1) { ball(.3, 0xff9a3d, 0, .22, 0, v).scale.y = .8; cyl(.04, .04, .15, 0x5a8a3a, 0, .5, 0, v); } else if (kind === 2) for (const q of [0, 1.57, 3.14, 4.71]) ball(.2, 0x8fdc6a, Math.cos(q) * .15, .18, Math.sin(q) * .15, v); else { cyl(.03, .03, .5, 0x5fb84f, 0, .25, 0, v); ball(.17, 0xff5a55, .1, .4, .05, v); ball(.15, 0xff5a55, -.1, .25, .08, v); }
      anim.push(t => v.scale.y = 1 + Math.sin(t * 2 + x + z) * .08); }
    windmill(g, -17, -5, 1.25); windmill(g, 17, -5, 1.2); sheep(g, -14.5, 5.8, 0); sheep(g, 14.5, 5.6, 1); sheep(g, -6, -8.6, 2);
    for (const [x, z] of [[-15.5, 1.8], [15.5, 1.8], [5.6, -9], [-19.5, -9], [19.5, -9]]) { cyl(.85, .85, 1.1, 0xf2cf66, x, .85, z, g, 24).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(.45, .06, 6, 20), 0xd9ad3f, x, .85, z + .57, g, false); }
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, x = Math.cos(a) * 22.5, z = Math.sin(a) * 15.5; if (z < 3) { box(.2, .9, .14, 0xfffaf0, x, .45, z, g); } }
    for (let i = 0; i < 9; i++) { const x = -8.8 + i * 2.2, s = group(g, x, 0, -10.6); cyl(.08, .08, 1.9, 0x57b25a, 0, .95, 0, s); for (let q = 0; q < 9; q++) { const a = q / 9 * Math.PI * 2; ball(.22, 0xffd23f, Math.cos(a) * .42, 2.1 + Math.sin(a) * .42, .1, s, false).scale.z = .4; } ball(.32, 0x8a5a36, 0, 2.1, .16, s, false).scale.z = .6; anim.push(t => s.rotation.z = Math.sin(t * 1.3 + i) * .07); }
    for (let i = 0; i < 90; i++) { const a = i * 2.399, r = 4 + 16 * Math.sqrt(i / 90), x = Math.cos(a) * r, z = Math.sin(a) * r * .52 + .5; if (open('farm', x, z) && Math.hypot(x, z - .5) > 3.4) flower(g, x, z, i % 3 ? RAINBOW[i % 5] : 0xffffff, 1.1); }
  }

  function space(g) {
    const land = cyl(22, 21, .6, 0xb9b4e0, 0, -.3, 0, g, 64, false); land.scale.z = .66; const under = cyl(20.5, 10, 5, 0x8d86c4, 0, -3, 0, g, 48, false); under.scale.z = .66;
    for (const [x, z, r] of [[-15.5, 3.5, 1.3], [15.5, 3, 1.5], [-6, -8.4, 1], [6.5, -8.6, 1.2], [-17.5, -5.5, 1.1], [17.6, -5.6, 1], [0, 7.6, .9]]) { cyl(r, r, .08, 0x9f99d0, x, .03, z, g, 28, false); const m = mesh(new T.TorusGeometry(r, .16, 8, 28), 0xcac6ee, x, .05, z, g, false); m.rotation.x = Math.PI / 2; }
    path('space', g, .95, (i, x, z) => glow(cyl(.38, .38, .08, 0x9fe8ff, x, .05, z, g, 20, false), i % 2 ? 0x9fe8ff : 0xffd6f2, .35));
    // 中間：會轉的星球
    cyl(1.5, 1.8, .5, 0x7f78c0, 0, .25, .5, g, 32); const pl = group(g, 0, 2.3, .5); ball(1.15, 0xffb070, 0, 0, 0, pl); face(pl, 0, .1, 1.08, .7); const ring = mesh(new T.TorusGeometry(1.75, .16, 8, 48), 0xffe6a0, 0, 0, 0, pl); ring.rotation.x = 1.35; anim.push(t => { pl.position.y = 2.3 + Math.sin(t * 1.4) * .2; ring.rotation.z = t * .5; ring.rotation.y = Math.sin(t * .8) * .15; });
    // 天上的星球和流星
    for (const [x, y, z, r, c, c2] of [[-15, 9, -14, 2, 0xff9ab8, 0xffd0de], [14.5, 9.6, -14, 1.7, 0x7fd8e8, 0xd0f6ff], [6.5, 11, -16, .9, 0xffe27a, 0xfff6d0]]) { const p = group(g, x, y, z); ball(r, c, 0, 0, 0, p, false); face(p, 0, .1, r * .94, r * .55); const q = mesh(new T.TorusGeometry(r * 1.55, r * .09, 8, 48), c2, 0, 0, 0, p, false); q.rotation.x = 1.3; anim.push(t => { p.position.y = y + Math.sin(t * .8 + x) * .3; q.rotation.z = t * .3; }); }
    for (let i = 0; i < 5; i++) { const m = group(g); const h = ball(.2, 0xfff2b0, 0, 0, 0, m, false); h.material = new T.MeshBasicMaterial({ color: 0xfff6c8 }); const tl = cone(.16, 2.6, 0xffe9a0, 1.2, .55, 0, m, 8); tl.material = new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .5 }); tl.rotation.z = -1.14; anim.push(t => { const q = (t * .13 + i * .21) % 1; m.position.set(20 - q * 46 + i * 3, 15 - q * 11 + i, -17); m.visible = q < .75; }); }
    for (const [x, z, s] of [[-13.6, 6.4, 1], [13.6, 6.4, 1.1], [-19, -1.5, 1.2], [19, -1.5, 1.1]]) { const c = group(g, x, 0, z); c.scale.setScalar(s); for (const [a, h, col] of [[-.45, 1.3, 0x9fe8ff], [0, 2, 0xd7b8ff], [.5, 1.1, 0xffb0dc]]) { const q = glow(mesh(new T.ConeGeometry(.36, h, 6), col, a, h / 2, a * .4, c), col, .3); q.rotation.z = -a * .35; anim.push(t => q.material.emissiveIntensity = .25 + Math.sin(t * 2 + a * 5 + x) * .15); } }
    // 太空車慢慢繞
    const car = group(g); rounded(1.4, .5, .9, .15, 0xffffff, 0, .55, 0, car); const cab = ball(.42, 0x9fe8ff, .2, .9, 0, car); cab.scale.y = .8; for (const a of [-.45, .45]) for (const b of [-.45, .45]) cyl(.24, .24, .18, 0x5a5680, a, .25, b, car).rotation.x = Math.PI / 2; box(.05, .8, .05, 0x8a86b0, -.5, 1.1, 0, car); glow(ball(.1, 0xff5a6a, -.5, 1.5, 0, car), 0xff5a6a, .8);
    anim.push(t => { const a = t * .18; car.position.set(Math.cos(a) * 18.6, 0, Math.sin(a) * 11.6); car.rotation.y = -a - Math.PI / 2; });
  }
  // 太空的背景：深藍紫色，點點星星
  function spaceSky() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, '#1f2560'); gr.addColorStop(.55, '#4a3f94'); gr.addColorStop(1, '#8a5fae'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 260; i++) { x.fillStyle = ['#ffffff', '#ffe9b0', '#bfe6ff'][i % 3]; x.globalAlpha = .35 + (i * 37 % 60) / 100; x.beginPath(); x.arc(i * 733 % 1024, i * 419 % 640, .8 + i % 4 * .5, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  /* ================= 旅行：火車、火箭 ================= */
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const SIGN = { home: '🏡 微光小鎮', sea: '🏖️ 海邊小鎮', sky: '☁️ 天空島', deep: '🫧 泡泡海底城', farm: '🌾 彩虹農場', space: '🚀 星星太空站' };
  function sign(town, p, x, y, z) { const s = label(SIGN[town], false, 0xf08a4b); s.material.map.repeat.y = .64; s.material.map.offset.y = .36; s.scale.set(5.2, 1.07, 1); s.position.set(x, y, z); p.add(s); }
  const starShape = () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .3 : .62; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); };
  // 旅行共用：場景、鏡頭、點得到的東西、結束
  function stage(o, bg) {
    const s = new T.Scene(); s.background = bg; s.add(new T.HemisphereLight(0xffffff, 0xffd9b0, 2.1)); const l = new T.DirectionalLight(0xfff0d8, 1.5); l.position.set(-6, 14, 12); s.add(l);
    const cam = new T.PerspectiveCamera(32, o.aspect, .1, 300), moves = [], hits = [], ray = new T.Raycaster(), fade = o.host.querySelector('#fade'); fade.classList.add('on');
    const target = (g, r, fn) => { const h = new T.Mesh(new T.SphereGeometry(r, 8, 8), new T.MeshBasicMaterial({ visible: false })); g.add(h); h.userData.fn = fn; hits.push(h); return h; };
    const st = { s, cam, moves, hits, target, count: 0, over: false, start: 0, hop: -9, fade };
    st.take = g => { g.userData.got = true; const w = Meteor.pick(g); st.count += w; o.on.star(st.count, w); };
    st.lose = () => { st.count = Math.max(0, st.count - 1); o.on.star(st.count, -1); };
    st.star = (x, y, z, cap) => {
      const g = group(s, x, y, z); glow(mesh(starShape(), 0xffd23f, 0, 0, 0, g), 0xffd23f, .4);
      target(g, 1.4, h => { if (g.userData.got) return; hits.splice(hits.indexOf(h), 1); st.take(g); });
      const sway = Meteor.dress(g, cap);
      moves.push(t => { g.rotation.y = Math.sin(t * 2.4 + x) * .7; g.position.y = y + sway(t); if (g.userData.got) g.scale.multiplyScalar(.86); }); return g;
    };
    st.trip = {
      scene: s, cam,
      tap(x, y) { ray.setFromCamera(new T.Vector2(x, y), cam); const h = ray.intersectObjects(hits)[0]; if (h) h.object.userData.fn(h.object); else o.on.tap(); st.hop = performance.now() / 1000; },
      finish() { if (st.over) return; st.over = true; o.on.done(st.count); },
    };
    st.riders = (p, k2) => o.dolls.map(d => { const m = Dolls.model(d.doll, d.wear); m.scale.setScalar(k2); p.add(m); return m; });
    return st;
  }

  function trainModel(p) {
    const v = group(p), wheels = [], wheel = (x, r, g) => { const w = group(g, x, r, 1.05); cyl(r, r, .22, 0xffffff, 0, 0, 0, w).rotation.x = Math.PI / 2; cyl(r * .75, r * .75, .26, 0xe2574c, 0, 0, 0, w).rotation.x = Math.PI / 2; for (const a of [0, 1.57]) box(r * 1.3, .1, .3, 0xffffff, 0, 0, 0, w, false).rotation.z = a; wheels.push([w, r]); };
    const boiler = cyl(.95, .95, 2.6, 0x4cbc7c, 1.9, 1.75, 0, v, 32); boiler.rotation.z = Math.PI / 2; ball(.95, 0x6fd89a, 3.2, 1.75, 0, v).scale.x = .5; for (const x of [1.1, 2.4]) { const b = cyl(.98, .98, .16, 0xffd23f, x, 1.75, 0, v, 32); b.rotation.z = Math.PI / 2; }
    rounded(1.7, 2.3, 2, .25, 0xff7a59, -.2, 2, 0, v); rounded(2.1, .3, 2.4, .12, 0xffd23f, -.2, 3.25, 0, v); box(.8, .75, .06, 0xaee6ff, -.2, 2.35, 1.03, v, false); cyl(.3, .2, .9, 0x5a5a68, 2.5, 3, 0, v); cyl(.4, .4, .16, 0xffd23f, 2.5, 3.5, 0, v); ball(.3, 0xffd23f, 1.5, 2.75, 0, v); face(v, 1.75, 1.75, .92, .75); box(4.6, .35, 1.7, 0x5a5a68, 1.2, .75, 0, v);
    for (const x of [-.4, .8, 1.9, 2.9]) wheel(x, x < 0 ? .6 : .45, v);
    const seats = []; for (const [i, c] of [[0, 0x6bc5ff], [1, 0xffb0c8]]) { const w = group(v, -3.3 - i * 3, 0, 0); rounded(2.5, 1.1, 1.9, .2, c, 0, 1.25, 0, w); box(2.2, .3, 1.6, 0xfff6e0, 0, 1.75, 0, w); box(.9, .16, .2, 0x5a5a68, 1.5, .8, 0, w); wheel(-.7, .42, w); wheel(.7, .42, w); seats.push([-3.3 - i * 3, 1.35, 0]); }
    const puffs = Array.from({ length: 6 }, () => { const b = ball(.35, 0xffffff, 0, 0, 0, v, false); b.material = k.cloudMat; return b; });
    v.userData = { seats, spin: (dist, t, moving) => { wheels.forEach(([w, r]) => w.rotation.z = -dist / r); puffs.forEach((b, i) => { const q = (t * .6 + i / 6) % 1; b.visible = moving; b.position.set(2.5 - q * 5, 3.7 + q * 2.2, 0); b.scale.setScalar(.35 + q * 1.4); }); } };
    return v;
  }
  function train(o) {
    const DIST = 92, st = stage(o, o.bg), { s, cam, moves } = st;
    const land = cyl(170, 170, .3, 0xa5dd72, DIST / 2, -.2, -40, s, 48, false); land.receiveShadow = false;
    for (let i = 0; i < 16; i++) dome(6 + i % 3 * 2, [0x93d46c, 0xb4e27f, 0xf2d873, 0x8fd174][i % 4], -20 + i * 9, -.8, -20 - i % 2 * 5, s).scale.y = .5;
    box(DIST + 70, .16, 3, 0xd9bc94, DIST / 2, .02, 0, s, false); for (const z of [-.85, 1.05]) box(DIST + 70, .14, .14, 0x8d93a5, DIST / 2, .26, z, s, false); for (let i = 0; i < 90; i++) box(.35, .1, 2.5, 0x9a6a42, -30 + i * 1.75, .14, 0, s, false);
    // 兩邊的車站
    for (const [x, town] of [[-2, o.from], [DIST - 2, o.to]]) { box(13, .7, 3.4, 0xf1e3d2, x, .35, -4, s); box(13, .1, .3, 0xffd23f, x, .72, -2.4, s, false); for (const a of [-4, 4]) cyl(.12, .12, 3.4, 0xa9683f, x + a, 2.3, -4.6, s); rounded(11, .4, 3.4, .15, 0xff8f6b, x, 4.1, -4.4, s); sign(town, s, x, 5.6, -3.5); }
    // 沿路：向日葵、樹、風車、草堆
    for (let i = 0; i < 26; i++) { const x = 6 + i * 3.1, z = -5 - i % 4 * 2.2; if (i % 3 === 0) { cyl(.2, .28, 1.6, 0xa9754a, x, .7, z, s); ball(1.15, [0x6cc46a, 0xffb3cb, 0x86d37a][i % 3 + i % 2], x, 2.3, z, s); } else if (i % 3 === 1) { cyl(.06, .06, 1.6, 0x57b25a, x, .8, z, s); ball(.55, 0xffd23f, x, 1.8, z, s, false).scale.z = .4; ball(.28, 0x8a5a36, x, 1.8, z + .2, s, false).scale.z = .5; } else cyl(.8, .8, 1, 0xf2cf66, x, .8, z, s).rotation.x = Math.PI / 2; }
    for (const x of [26, 58]) { const g = group(s, x, 0, -13); cyl(.8, 1.2, 4, 0xfffaf0, 0, 2, 0, g); cone(1.1, 1, 0xe2574c, 0, 4.4, 0, g); const w = group(g, 0, 3.7, 1); for (let i = 0; i < 4; i++) { const b = group(w); b.rotation.z = i * 1.57; box(.55, 2, .06, 0xffb0c4, .2, 1.1, 0, b); } moves.push(t => w.rotation.z = -t); }
    for (let i = 0; i < 10; i++) { const c = cloud(s, i * 11, 11 + i % 3 * 1.4, -20, 1.4 + i % 2 * .5); moves.push(t => c.position.x = i * 11 + Math.sin(t * .3 + i)); } k.rainbow(s, DIST * .55, 1, -26, 2);
    for (let i = 0; i < 8; i++) st.star(14 + i * 9.2, 5.2 + i % 2 * 1.5, 1);
    for (let i = 0; i < Meteor.traps(); i++) { const g = Meteor.trap(), [x, y] = [23.2 + i * 18.4 - 4.6, 7.6]; g.position.set(x, y, 1); s.add(g); let hit = 0; st.target(g, 1.05, h => { if (hit) return; hit = performance.now() / 1000; st.hits.splice(st.hits.indexOf(h), 1); st.lose(); }); moves.push(t => { g.position.y = y + Math.sin(t * 1.6 + i) * .5; g.rotation.z = Math.sin(t * 3 + i) * .2; if (hit) g.scale.setScalar(Math.max(.001, 1 - (performance.now() / 1000 - hit) * 3)); }); }
    // 牛牛擋住鐵軌：點一下牠就讓開（等太久也會自己走）
    const cows = [30, 62].map((x, n) => { const g = group(s, x, .2, 0); ball(.9, 0xffffff, 0, 1.2, 0, g).scale.set(1.35, .95, .9); ball(.4, 0x4a3a36, .4, 1.5, .55, g).scale.z = .5; ball(.35, 0x4a3a36, -.5, 1.1, .68, g).scale.z = .4; const h = group(g, -1.35, 1.8, .2); ball(.58, 0xffffff, 0, 0, 0, h); ball(.36, 0xffb8c0, -.2, -.22, .38, h).scale.set(1.2, .7, .7); face(h, -.05, .1, .52, .42); for (const q of [-1, 1]) for (const z of [-.4, .4]) cyl(.15, .15, .7, 0xffffff, q * .7, .35, z, g); const c = { g, x, away: 0, wait: 0 }; st.target(g, 1.9, () => { if (!c.away && c.near) { c.away = performance.now() / 1000; o.on.engine(); o.on.star(++st.count); } }).position.y = 1.2; moves.push(t => { if (!c.away) g.rotation.z = Math.sin(t * 2 + n) * .05; }); return c; });

    const v = trainModel(s), riders = st.riders(v, .85), BOARD = 3; let x = 0, speed = 0, arrived = 0, blown = false, last = 0; v.position.y = .25;
    st.trip.step = now => {
      st.start = st.start || now; const t = (now - st.start) / 1000, dt = Math.min(.05, t - last); last = t; const T1 = performance.now() / 1000;
      if (t > .1 && st.fade.lit !== st) { st.fade.lit = st; st.fade.classList.remove('on'); }
      if (t > BOARD - .3 && !blown) { blown = true; o.on.engine(); }
      const block = cows.find(c => !c.away && c.x > x), gap = block ? block.x - 6.6 - x : 99; if (block && gap < 1) { block.near = true; block.wait += dt; if (block.wait > 5) block.away = T1; } else if (block && gap < 9) block.near = true;
      const want = t < BOARD ? 0 : Math.min(9.5, Math.max(0, gap) * 1.6, Math.max(.25, (DIST - x) * 1.1)); speed += (want - speed) * Math.min(1, dt * 2.2); if (block) x = Math.min(x + speed * dt, block.x - 6.4); else x = Math.min(DIST, x + speed * dt);
      cows.forEach(c => { if (c.away) { const q = clamp((T1 - c.away) / 1.3); c.g.position.z = q * 6; c.g.position.y = .2 + Math.abs(Math.sin(q * 12)) * .5; c.g.rotation.y = q * 1.4; } });
      moves.forEach(f => f(t)); v.position.x = x; v.position.y = .25 + (speed > 1 ? Math.abs(Math.sin(x * 2.2)) * .05 : 0); v.userData.spin(x, t, speed > .4);
      riders.forEach((m, i) => { const [sx, sy] = v.userData.seats[i], b = clamp((t - .7 - i * .8) / .9), j = clamp((now / 1000 - st.hop - i * .1) / .6); m.position.set(sx, .5 * (1 - b) + sy * b + Math.sin(b * Math.PI) * 2 + (b < 1 ? Math.abs(Math.sin(t * 5 + i)) * .2 * (1 - b) : Math.sin(j * Math.PI) * .9), (1 - b) * -3.6); m.rotation.y = .4; m.userData.arms.forEach((a, q) => a.rotation.z = (q ? 1 : -1) * (b >= 1 ? 2.3 + Math.sin(t * 7 + i + q) * .3 : .5)); });
      const far = Math.max(1, 1.5 / cam.aspect); cam.position.set(x + 1, 5.6, 21 * far); cam.lookAt(x + 1, 3.4, 0);
      if (x > DIST - .6) arrived = arrived || t; if (arrived && t > arrived + .8) st.fade.classList.add('on'); if (arrived && t > arrived + 1.4) st.trip.finish();
    };
    return st.trip;
  }

  function rocket(o) {
    const up = o.to === 'space', H = 78, st = stage(o, o.bg.clone()), { s, cam, moves } = st, C = h => new T.Color(h);
    s.background = C(up ? 0x9fdcff : 0x2a2a70); const low = C(0x9fdcff), mid = C(0x5a6fd0), high = C(0x2a2a70);
    // 地面（起點或終點）和太空站
    const other = up ? o.from : o.to, ground = group(s, 0, 0, 0); const land = cyl(16, 17, 2, other === 'sea' ? 0xffe4a8 : 0xa5dd72, 0, -1, -2, ground, 48, false); land.scale.z = .6; cyl(3, 3.3, .4, 0xc8d0da, 0, .2, 0, ground, 32); for (const x of [-9, 9, -6, 6]) { cyl(.18, .24, 1.6, 0xa9754a, x, .8, -4, ground); ball(1, 0x6cc46a, x, 2.1, -4, ground); } sign(other, ground, 6.2, 5.2, -2);
    const base = group(s, 0, H, 0); const moon = cyl(12, 8, 3, 0xb9b4e0, 0, -1.5, -2, base, 48, false); moon.scale.z = .6; cyl(3, 3.3, .4, 0x9fe8ff, 0, .2, 0, base, 32); for (const [x, c] of [[-6.5, 0xffa8c8], [7, 0x8fd0ff]]) { dome(2, c, x, 0, -4, base); ball(.3, 0xffe14d, x, 2.2, -4, base); } sign('space', base, 0, 7.6, -5);
    for (let i = 0; i < 16; i++) { const y = 10 + i * 1.9, x = (i % 2 ? 1 : -1) * (4 + i * 37 % 7), c = cloud(s, x, y, -5 - i % 3 * 3, .8 + i % 3 * .35); moves.push(t => c.position.x = x + Math.sin(t * .5 + i)); }
    for (let i = 0; i < 90; i++) { const b = ball(.09 + i % 3 * .05, 0xffffff, Math.sin(i * 9.7) * 24, 42 + i * .62, -10 - i % 6, s, false); b.material = k.cloudMat; }
    for (const [x, y, r, c] of [[-10, 52, 2.4, 0xff9ab8], [10.5, 63, 2, 0x7fd8e8]]) { const p = group(s, x, y, -9); ball(r, c, 0, 0, 0, p, false); face(p, 0, .1, r * .94, r * .5); const q = mesh(new T.TorusGeometry(r * 1.5, .16, 8, 40), 0xffe6a0, 0, 0, 0, p, false); q.rotation.x = 1.3; moves.push(t => q.rotation.z = t * .4); }
    const ship = group(s), body = mesh(new T.CapsuleGeometry(1.35, 2.6, 16, 40), 0xffffff, 0, 2.6, 0, ship); body.scale.z = .95; mesh(new T.SphereGeometry(1.37, 32, 14, 0, Math.PI * 2, 0, 1.05), 0xff5a55, 0, 3.92, 0, ship).scale.y = 1.35; ball(.22, 0xffd23f, 0, 5.85, 0, ship);
    for (const a of [0]) { const f = group(ship, 0, 1.2, 0); f.rotation.y = a + Math.PI / 2; rounded(1.3, 1.6, .35, .15, 0xff5a55, 1.5, -.2, 0, f).rotation.z = .35; } for (const q of [-1, 1]) rounded(1.1, 1.5, .35, .15, 0xff5a55, q * 1.6, 1, 0, ship).rotation.z = -q * -.3;
    face(ship, 0, 1.75, 1.28, .8); const win = cyl(.98, .98, .1, 0xffd23f, 0, 3.35, 1.2, ship, 36); win.rotation.x = Math.PI / 2; const pane = cyl(.84, .84, .12, 0xbfeaff, 0, 3.35, 1.22, ship, 36); pane.rotation.x = Math.PI / 2;
    const fire = group(ship, 0, .1, 0); glow(cone(.75, 2.4, 0xff9a2f, 0, -1, 0, fire), 0xff9a2f, .8).rotation.x = Math.PI; glow(cone(.42, 1.5, 0xffe14d, 0, -.6, .2, fire), 0xffe14d, .9).rotation.x = Math.PI;
    const riders = st.riders(ship, .5), smoke = Array.from({ length: 12 }, (_, i) => { const b = ball(.8, 0xffffff, 0, 0, 0, s, false); b.material = k.cloudMat; return b; });
    for (let i = 0; i < 8; i++) st.star((i % 2 ? 1 : -1) * (3.2 + i % 3), 15 + i * 6.6, 1);
    for (let i = 0; i < Meteor.traps(); i++) { const g = Meteor.trap(), [x, y] = [i % 2 ? 3.4 : -3.4, 24.9 + i * 13.2]; g.position.set(x, y, 1); s.add(g); let hit = 0; st.target(g, 1.05, h => { if (hit) return; hit = performance.now() / 1000; st.hits.splice(st.hits.indexOf(h), 1); st.lose(); }); moves.push(t => { g.position.y = y + Math.sin(t * 1.6 + i) * .5; g.rotation.z = Math.sin(t * 3 + i) * .2; if (hit) g.scale.setScalar(Math.max(.001, 1 - (performance.now() / 1000 - hit) * 3)); }); }
    // 隕石：點一下就變成星星
    for (let i = 0; i < 5; i++) { const y = 26 + i * 9.5, g = group(s, 0, y, 2), m = mesh(new T.DodecahedronGeometry(1, 0), 0xb08a70, 0, 0, 0, g); face(g, 0, .05, .85, .5); const side = i % 2 ? 1 : -1; let hit = 0; st.target(g, 1.7, () => { if (hit) return; hit = performance.now() / 1000; o.on.star(++st.count); }); moves.push(t => { g.position.x = side * (5.4 + Math.sin(t * .9 + i) * 1.6); m.rotation.y = t; if (hit) g.scale.setScalar(Math.max(.001, 1 - (performance.now() / 1000 - hit) * 3)); }); }

    const BOARD = 3.4, RIDE = 12 / (1 + .05 * (Meteor.lv() - 1)); let blown = false, said = 0; const hud = $('goal');
    st.trip.step = now => {
      st.start = st.start || now; const t = (now - st.start) / 1000, q = clamp((t - BOARD) / RIDE), e = q * q * (3 - 2 * q), k2 = up ? e : 1 - e, y = .4 + k2 * H, flying = q > 0 && q < 1;
      if (t > .1 && st.fade.lit !== st) { st.fade.lit = st; st.fade.classList.remove('on'); } const n = 3 - Math.floor(t - .4); if (t > .4 && n > 0 && n !== said) { said = n; hud.textContent = `🚀 ${n}…`; beep(520, .15); }
      if (t > BOARD && !blown) { blown = true; hud.textContent = '🚀 發射！點星星和隕石！'; o.on.engine(); }
      moves.forEach(f => f(t)); ship.position.set(flying ? Math.sin(t * 1.1) * .5 : 0, y + (t < BOARD ? Math.sin(t * 40) * .03 * clamp(t - 2) : 0), 0); ship.rotation.z = flying ? Math.sin(t * 1.1) * -.06 : 0; ship.rotation.y = Math.sin(t * .8) * .12;
      fire.visible = flying || t > BOARD - .7 && t < BOARD; fire.scale.set(1, .8 + Math.sin(t * 30) * .2, 1);
      smoke.forEach((b, i) => { const a = (t * .9 + i / 12) % 1; b.visible = t > BOARD - .7 && k2 < .35; b.position.set(Math.sin(i * 2.4) * a * 5, Math.max(.3, y - 1 - a * 3.5), Math.cos(i * 2.4) * a * 2 + .5); b.scale.setScalar(.4 + a * 1.2); });
      riders.forEach((m, i) => { const j = clamp((now / 1000 - st.hop - i * .1) / .6), x = (riders.length > 1 ? (i ? .38 : -.38) : 0); m.position.set(x, 2.62 + Math.sin(j * Math.PI) * .12, 1.12); m.rotation.y = 0; m.userData.arms.forEach((a, z) => a.rotation.z = (z ? 1 : -1) * (2.3 + Math.sin(t * 7 + i + z) * .3)); });
      const col = k2 < .5 ? low.clone().lerp(mid, k2 * 2) : mid.clone().lerp(high, k2 * 2 - 1); s.background.copy(col);
      const far = Math.max(1, 1.4 / cam.aspect); cam.position.set(0, y + 4.4, 24 * far); cam.lookAt(0, y + 3.2, 0);
      if (t > BOARD + RIDE + .7) st.fade.classList.add('on'); if (t > BOARD + RIDE + 1.3) st.trip.finish();
    };
    return st.trip;
  }
  for (const t in NEWTOWNS) SIGN[t] = NEWTOWNS[t].sign;
  return { tops, farm, space, spaceSky, train, rocket, SIGN, kit: Object.assign({ glow, path, open, stage, sign, clamp, ease }, k) };
}
