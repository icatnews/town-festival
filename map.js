/* 小鎮慶典地圖（可愛版）：點店家，玩偶蹦蹦跳跳走過去；星星越多，店面越熱鬧 */
'use strict';
const TownMap = (() => {
  const T = THREE;
  const SHOPS = [
    { id: 'bread', name: '🥐 麥嬸早餐店', x: 0, z: -4.6, wall: 0xfff0cf, trim: 0xf08a4b, owner: 'mai', ready: true },
    { id: 'fish', name: '🎣 周伯魚池', x: -11, z: -3.4, wall: 0xdff4ff, trim: 0x4aa8e0, owner: 'zhou', ready: true },
    { id: 'flower', name: '🌷 阿禾花店', x: 11, z: -3.4, wall: 0xffe3ee, trim: 0xf2709c, owner: 'he', ready: true },
    { id: 'grocery', name: '🥫 米姨雜貨店', x: -5.8, z: 3.8, wall: 0xeafbd9, trim: 0x55bd7a, owner: 'mi', ready: true },
    { id: 'book', name: '📚 靜靜圖書館', x: 5.8, z: 3.8, wall: 0xf1e6ff, trim: 0x9a7ad6, owner: 'jing', ready: true },
    { id: 'gift', name: '🎁 小禮禮物店', x: 0, z: -4.6, wall: 0xffe8f2, trim: 0xff7fa8, owner: 'li', ready: true, town: 'sky' },
    { id: 'tile', name: '🟦 方方磁磚店', x: -11, z: -3.4, wall: 0xe2f3ff, trim: 0x3f8fc0, owner: 'wa', ready: true, town: 'sky' },
    { id: 'frog', name: '🐸 呱呱跳跳池', x: 11, z: -3.4, wall: 0xeafbd9, trim: 0x5fb84f, owner: 'gua', ready: true, town: 'sky' },
    { id: 'pizza', name: '🍕 皮皮披薩店', x: -5.8, z: 3.8, wall: 0xfff0cf, trim: 0xe2574c, owner: 'pi', ready: true, town: 'sky' },
    { id: 'scale', name: '⚖️ 平平天秤店', x: 5.8, z: 3.8, wall: 0xf1e6ff, trim: 0x9a7ad6, owner: 'ping', ready: true, town: 'sky' },
    { id: 'shell', name: '🐚 貝殼劇場', x: 0, z: -4.6, wall: 0xffe3ee, trim: 0xf2709c, owner: 'bei', ready: true, town: 'deep' },
    { id: 'octo', name: '🐙 章魚廚房', x: -11, z: -3.4, wall: 0xf3e4ff, trim: 0xa06ad8, owner: 'zhang', ready: true, town: 'deep' },
    { id: 'wreck', name: '🗝️ 沉船寶藏', x: 11, z: -3.4, wall: 0xf4dfc0, trim: 0xb0713a, owner: 'chuan', ready: true, town: 'deep' },
    { id: 'maze', name: '🐢 海龜迷宮', x: -5.8, z: 3.8, wall: 0xe0f8dc, trim: 0x4aa66a, owner: 'gui', ready: true, town: 'deep' },
    { id: 'shark', name: '🦈 鯊魚偵探社', x: 5.8, z: 3.8, wall: 0xdff0ff, trim: 0x4a7fb8, owner: 'sha', ready: true, town: 'deep' },
    { id: 'plot', name: '🥕 田田菜園', x: 0, z: -4.6, wall: 0xfff3d0, trim: 0xf0903f, owner: 'tian', ready: true, town: 'farm' },
    { id: 'patch', name: '🧵 布布拼布店', x: -11, z: -3.4, wall: 0xffe8f2, trim: 0xf08fb0, owner: 'bu', ready: true, town: 'farm' },
    { id: 'kite', name: '🪁 風風風箏店', x: 11, z: -3.4, wall: 0xe2f3ff, trim: 0x4fb0e0, owner: 'feng', ready: true, town: 'farm' },
    { id: 'fence', name: '🐑 綿綿圍籬店', x: -5.8, z: 3.8, wall: 0xeafbd9, trim: 0x6fbf55, owner: 'mian', ready: true, town: 'farm' },
    { id: 'barn', name: '🐮 牛牛穀倉', x: 5.8, z: 3.8, wall: 0xffe3d6, trim: 0xd9534a, owner: 'niu', ready: true, town: 'farm' },
    { id: 'code', name: '🤖 嗶嗶密碼艙', x: 0, z: -4.6, wall: 0xe6ecf6, trim: 0x6f86b0, owner: 'bot', ready: true, town: 'space' },
    { id: 'sudoku', name: '🔢 豆豆數獨艙', x: -11, z: -3.4, wall: 0xe0e8ff, trim: 0x6c8cff, owner: 'dou', ready: true, town: 'space' },
    { id: 'fuel', name: '🚀 小火加油艙', x: 11, z: -3.4, wall: 0xffe6dc, trim: 0xff7a59, owner: 'huo', ready: true, town: 'space' },
    { id: 'hanoi', name: '👽 外星人搬家', x: -5.8, z: 3.8, wall: 0xe6f9dc, trim: 0x8a78d8, owner: 'ali', ready: true, town: 'space' },
    { id: 'line', name: '✨ 星星連線艙', x: 5.8, z: 3.8, wall: 0xf1e6ff, trim: 0x7a5fd0, owner: 'lian', ready: true, town: 'space' },
    { id: 'music', name: '🔔 琴姐音樂屋', x: 0, z: -4.6, wall: 0xffe8f2, trim: 0xe8669a, owner: 'qin', ready: true, town: 'sea' },
    { id: 'clock', name: '🕐 鐘爺爺鐘錶行', x: -11, z: -3.4, wall: 0xe4fbf6, trim: 0x3fa89c, owner: 'zhong', ready: true, town: 'sea' },
    { id: 'post', name: '📮 阿信郵局', x: 11, z: -3.4, wall: 0xffe9e0, trim: 0xe0584a, owner: 'xin', ready: true, town: 'sea' },
    { id: 'block', name: '🧩 阿吉積木屋', x: -5.8, z: 3.8, wall: 0xfff6cf, trim: 0xf09a2f, owner: 'ji', ready: true, town: 'sea' },
    { id: 'english', name: '⚓ 船長英文碼頭', x: 5.8, z: 3.8, wall: 0xe6f0ff, trim: 0x3f66b8, owner: 'hai', ready: true, town: 'sea' },
    ...Object.entries(NEWTOWNS).flatMap(([town, d]) => d.shops.map(([id, name, wall, trim, owner], i) => ({ id, name, x: [0, -11, 11, -5.8, 5.8][i], z: [-4.6, -3.4, -3.4, 3.8, 3.8][i], wall, trim, owner, ready: true, town }))),
  ];
  // 累積星星到這些數字，店面就多一樣裝飾
  const STEPS = [{ at: 1, name: '掛上彩旗' }, { at: 15, name: '點亮燈籠' }, { at: 40, name: '綁上氣球' }, { at: 80, name: '開滿鮮花' }];
  const cloudMat = new T.MeshBasicMaterial({ color: 0xffffff });
  const RAINBOW = [0xff6b8b, 0xffd23f, 0x6bc5ff, 0x8fdc6a, 0xc79bff];

  let renderer, scene, cam, host, on = false, onPick, t0 = 0, walk = null, party = 0;
  const shops = {}, walkers = [], sparks = [], ray = new T.Raycaster(), roots = {};
  let town = 'home', airBg, deepBg, spaceBg, lands;
  // 每個小鎮第一次去的時候才蓋；動畫也分開放，沒在看的小鎮不用算
  const anims = {}, built = {}; let making = 'air';
  const anim = { push: f => (anims[making] = anims[making] || []).push(f) };

  /* ---------- 積木 ---------- */
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c }));
  function mesh(geo, c, x, y, z, p, shadow = true) {
    const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; p.add(m); return m;
  }
  const box = (w, h, d, c, x, y, z, p, s) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p, s);
  const cyl = (a, b, h, c, x, y, z, p, n = 24, s) => mesh(new T.CylinderGeometry(a, b, h, n), c, x, y, z, p, s);
  const ball = (r, c, x, y, z, p, s) => mesh(new T.SphereGeometry(r, 20, 16), c, x, y, z, p, s);
  const dome = (r, c, x, y, z, p) => mesh(new T.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), c, x, y, z, p);
  const cone = (r, h, c, x, y, z, p, n = 20) => mesh(new T.ConeGeometry(r, h, n), c, x, y, z, p);
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  function rounded(w, h, d, r, c, x, y, z, p) {
    const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r;
    s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI);
    s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    const geo = new T.ExtrudeGeometry(s, { depth: d - .3, bevelEnabled: true, bevelSize: .15, bevelThickness: .15, bevelSegments: 4, curveSegments: 10 });
    geo.translate(0, 0, -(d - .3) / 2);
    return mesh(geo, c, x, y, z, p);
  }
  // 大眼睛和腮紅：讓東西活起來
  function face(p, x, y, z, k = 1) {
    for (const s of [-1, 1]) {
      ball(.15 * k, 0x3a2a26, x + s * .42 * k, y, z, p, false).scale.set(1, 1.25, .45);
      ball(.055 * k, 0xffffff, x + s * .42 * k + .05 * k, y + .07 * k, z + .08 * k, p, false);
      ball(.16 * k, 0xff9aa2, x + s * .72 * k, y - .25 * k, z - .03 * k, p, false).scale.set(1.1, .65, .25);
    }
    const mouth = mesh(new T.TorusGeometry(.14 * k, .04 * k, 8, 16, Math.PI), 0x8a3f3a, x, y - .16 * k, z + .02, p, false);
    mouth.rotation.z = Math.PI;
  }

  /* ---------- 招牌 ---------- */
  function label(text, soon, color) {
    const cv = document.createElement('canvas'); cv.width = 560; cv.height = 180;
    const g = cv.getContext('2d');
    const pill = (x, y, w, h, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x + h / 2, y); g.arcTo(x + w, y, x + w, y + h, h / 2); g.arcTo(x + w, y + h, x, y + h, h / 2); g.arcTo(x, y + h, x, y, h / 2); g.arcTo(x, y, x + w, y, h / 2); g.fill(); };
    pill(8, 14, 544, 110, 'rgba(90,60,30,.25)');
    pill(8, 6, 544, 110, '#' + color.toString(16).padStart(6, '0')); pill(19, 16, 522, 90, '#fffaf0');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#5a4332'; g.font = 'bold 58px "PingFang TC","Microsoft JhengHei",sans-serif'; let fs = 58; while (g.measureText(text).width > 500 && fs > 26) g.font = `bold ${fs -= 4}px "PingFang TC","Microsoft JhengHei",sans-serif`; g.fillText(text, 280, 63);
    const small = typeof soon === 'string' && soon ? soon : soon ? '快開張了' : '點我！';
    pill(175, 116, 210, 58, soon ? '#b9a48c' : '#ff7a59');
    g.fillStyle = '#fff'; g.font = 'bold 32px "PingFang TC","Microsoft JhengHei",sans-serif'; g.fillText(small, 280, 146);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
    s.scale.set(5.2, 1.67, 1); s.renderOrder = 5;
    return s;
  }

  /* ---------- 五間店的造型 ---------- */
  const TOPS = {
    // 屋頂是一條大吐司麵包
    bread(g) {
      const loaf = mesh(new T.CapsuleGeometry(1.45, 1.9, 8, 24), 0xeaa752, 0, 3.55, -.2, g); loaf.rotation.z = Math.PI / 2; loaf.scale.set(.85, 1, 1);
      for (const x of [-1, 0, 1]) { const c = mesh(new T.CapsuleGeometry(.14, .8, 4, 10), 0xfff0c4, x, 4.7, -.1, g); c.rotation.set(Math.PI / 2, 0, -.5); }
      face(g, 0, 3.65, 1.22, .95);
      cyl(.22, .26, 1, 0xc0684a, 1.7, 4.7, -.6, g);
      for (let i = 0; i < 4; i++) { const s = ball(.2, 0xffffff, 1.7, 5.3, -.6, g, false); anim.push(t => { const k = (t * .35 + i / 4) % 1; s.position.set(1.7 + Math.sin(k * 5) * .25, 5.3 + k * 2, -.6); s.scale.setScalar(.4 + Math.sin(k * Math.PI)); }); }
    },
    // 藍色圓頂上趴著一條大魚，旁邊是真的有魚的池塘
    fish(g) {
      dome(2.25, 0x59b7ea, 0, 2.55, -.2, g);
      const f = group(g, 0, 5.1, -.2);
      ball(1, 0xff9a3d, 0, 0, 0, f).scale.set(1.45, .95, .8);
      const tail = cone(.75, 1, 0xff7a2f, 1.75, 0, 0, f, 4); tail.rotation.z = Math.PI / 2; tail.scale.z = .35;
      cone(.4, .6, 0xffc24d, .1, .95, 0, f, 4).scale.z = .35;
      face(f, -.35, .12, .8, .7);
      anim.push(t => { f.rotation.z = Math.sin(t * 2) * .09; tail.rotation.y = Math.sin(t * 7) * .5; });
      cyl(1.55, 1.65, .28, 0xcdbfae, -2.5, .2, 2, g, 32); cyl(1.35, 1.35, .06, 0x5fc7e8, -2.5, .36, 2, g, 32, false);
      [0xff8a3d, 0xff5f6d, 0xffd23f].forEach((c, i) => {
        const s = group(g, 0, .42, 0);
        ball(.2, c, 0, 0, 0, s, false).scale.set(.6, .45, 1.4);
        cone(.14, .24, c, 0, 0, -.35, s, 4).rotation.x = Math.PI / 2;
        anim.push(t => { const a = t * (.8 + i * .2) + i * 2.1, r = .55 + i * .28; s.position.set(-2.5 + Math.cos(a) * r, .42, 2 + Math.sin(a) * r); s.rotation.y = -a; });
      });
    },
    // 蘑菇屋頂，上面開一朵大花
    flower(g) {
      dome(2.6, 0xff7fa8, 0, 2.5, -.2, g).scale.y = .78;
      for (const [a, b] of [[.3, .55], [1.35, .45], [2.5, .6], [-.6, .9], [1.9, 1], [3.7, .7], [.8, 1.15]]) ball(.3, 0xffffff, Math.cos(a) * Math.sin(b) * 2.57, 2.5 + Math.cos(b) * 2.02, -.2 + Math.sin(a) * Math.sin(b) * 2.57, g).scale.y = .55;
      cyl(.14, .14, .8, 0x57b25a, 0, 4.8, -.2, g);
      const f = group(g, 0, 5.7, -.2);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(.45, i % 2 ? 0xffd23f : 0xffe27a, Math.cos(a) * .8, Math.sin(a) * .8, -.15, f).scale.z = .35; }
      ball(.68, 0xffb03a, 0, 0, 0, f).scale.z = .6;
      face(f, 0, .08, .42, .6);
      anim.push(t => f.rotation.z = Math.sin(t * 1.4) * .15);
    },
    // 屋頂坐著一顆大蘋果
    grocery(g) {
      cyl(2.35, 2.45, .4, 0x55bd7a, 0, 2.75, -.2, g, 32);
      const a = group(g, 0, 4.15, -.2);
      ball(1.3, 0xff5a55, 0, 0, 0, a).scale.set(1.12, 1, .9);
      cyl(.09, .11, .6, 0x8a5a36, 0, 1.45, 0, a);
      ball(.42, 0x72c94f, .45, 1.45, 0, a).scale.set(1.3, .35, .7);
      face(a, 0, .08, 1.17, .85);
      anim.push(t => { const k = Math.sin(t * 2.4) * .04; a.scale.set(1 - k, 1 + k, 1 - k); });
      box(1.2, .55, .85, 0xc48a52, -2.5, .4, 1.7, g);
      for (let i = 0; i < 5; i++) ball(.23, [0xff9a3d, 0xff5a55, 0xb9d94a][i % 3], -2.9 + i * .2, .78 + (i % 2) * .16, 1.7, g);
    },
    // 屋頂是一本打開的大書
    book(g) {
      cyl(2.3, 2.4, .35, 0x9a7ad6, 0, 2.72, -.2, g, 32);
      const b = group(g, 0, 3.5, -.2);
      for (const s of [-1, 1]) {
        const half = group(b); half.rotation.z = s * .34;
        rounded(2.3, .3, 2.2, .12, 0x6c55b5, s * 1.15, -.1, 0, half);
        rounded(2.1, .42, 2, .12, 0xfffdf4, s * 1.1, .22, 0, half);
        for (let i = 0; i < 4; i++) box(1.3 - (i % 2) * .3, .03, .09, 0xb7a9d6, s * 1.15, .45, -.6 + i * .4, half, false);
      }
      const owl = group(b, 0, 1.15, .2);
      ball(.75, 0xc98f5a, 0, 0, 0, owl).scale.y = 1.1;
      ball(.55, 0xffe6c2, 0, -.22, .32, owl).scale.set(1, 1, .7);
      for (const s of [-1, 1]) cone(.2, .45, 0xc98f5a, s * .45, .78, 0, owl, 8).rotation.z = -s * .35;
      face(owl, 0, .2, .7, .55);
      anim.push(t => owl.rotation.z = Math.sin(t * 1.3) * .12);
      [0xff6b6b, 0x4aa8e0, 0xffd23f].forEach((c, i) => rounded(1, .24, .75, .1, c, -2.5, .24 + i * .26, 1.7, g).rotation.y = i * .3 - .2);
    },
  };

  Object.assign(TOPS, {
    // 章魚廚房：頂著鍋子、揮著手的大章魚
    octo(g) {
      cyl(2.3, 2.4, .35, 0xa06ad8, 0, 2.72, -.2, g, 32);
      const b = group(g, 0, 4.2, -.2); ball(1.35, 0xff8a7a, 0, .25, 0, b).scale.set(1.08, 1.05, .95); face(b, 0, .2, 1.24, .9);
      const arms = [-2, -1.2, 1.2, 2].map(q => { const a = group(b, q * .55, -.7, .4); const m = mesh(new T.CapsuleGeometry(.24, 1.1, 6, 14), 0xff8a7a, Math.sign(q) * .55, .1, 0, a); m.rotation.z = -Math.sign(q) * 1; ball(.3, [0xffd23f, 0x8fdc6a, 0x6bc5ff, 0xffffff][Math.round(q + 2)] || 0xffd23f, Math.sign(q) * 1.15, .5, 0, a); return a; });
      anim.push(t => arms.forEach((a, i) => a.rotation.z = Math.sin(t * 3 + i * 1.7) * .4));
      cyl(.6, .5, .5, 0xffffff, 0, 1.75, 0, b); ball(.68, 0xffffff, 0, 2.15, 0, b).scale.y = .6;
    },
    // 貝殼劇場：一開一合，裡面有大珍珠
    shell(g) {
      const b = group(g, 0, 2.9, -.2); ball(2, 0xff9ab8, 0, 0, .3, b).scale.set(1.1, .3, .8);
      const lid = group(b, 0, .1, -.9);
      for (let i = -3; i <= 3; i++) { const a = i * .3, r = mesh(new T.CapsuleGeometry(.38, 1.7, 6, 14), i % 2 ? 0xffb0c8 : 0xffd6e4, Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0, lid); r.rotation.z = -a; }
      ball(.85, 0xfffafc, 0, 1, .4, b); face(b, 0, 1.05, 1.18, .6); anim.push(t => lid.rotation.x = .1 + Math.max(0, Math.sin(t * 1.3)) * .55);
    },
    // 沉船寶藏：船頭和寶箱
    wreck(g) {
      const b = group(g, 0, 3.5, -.2); b.rotation.z = -.1;
      const hull = mesh(new T.SphereGeometry(1, 32, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x9a623a, 0, .3, 0, b); hull.scale.set(2.7, 1.2, 1.4);
      cyl(1, 1, .14, 0xc48a52, 0, .3, 0, b, 36).scale.set(2.65, 1, 1.38); face(b, 0, -.3, 1.24, .85);
      cyl(.1, .12, 2.8, 0x7a4a28, -.9, 1.7, 0, b); const sail = rounded(1.7, 1.4, .3, .15, 0xfff3dc, -.9, 2, .15, b); anim.push(t => sail.rotation.y = Math.sin(t * 1.4) * .2);
      const c = group(b, 1.1, .4, .2); rounded(1.2, .7, .9, .1, 0xb0713a, 0, .35, 0, c); box(.2, .75, .96, 0xffd23f, 0, .35, 0, c); for (let i = 0; i < 6; i++) ball(.2, 0xffd23f, -.4 + i * .16, .78 + (i % 2) * .1, .1, c);
      const lid = group(c, 0, .75, -.4); rounded(1.25, .3, .9, .1, 0xc48a52, 0, .1, .4, lid); anim.push(t => lid.rotation.x = -.7 - Math.max(0, Math.sin(t * 2)) * .4);
    },
    // 海龜迷宮：背著迷宮殼的大海龜
    maze(g) {
      const b = group(g, 0, 3.1, -.2); mesh(new T.SphereGeometry(1.95, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0x4aa66a, 0, 0, 0, b).scale.y = .85;
      for (const [a, k] of [[0, 0], [.2, .75], [1.25, .75], [2.3, .75], [3.35, .75], [4.4, .75], [5.45, .75]]) { const h = cyl(.5, .5, .14, 0x9fe08a, Math.cos(a) * Math.sin(k) * 1.95, Math.cos(k) * 1.66, Math.sin(a) * Math.sin(k) * 1.95, b, 6); h.rotation.set(Math.sin(a) * k, 0, -Math.cos(a) * k); }
      const h = group(b, 0, .3, 2); ball(.85, 0xa8e08a, 0, 0, 0, h); face(h, 0, .05, .78, .72); anim.push(t => { h.position.z = 1.9 + Math.sin(t * 1.5) * .2; h.rotation.z = Math.sin(t * 1.2) * .1; });
      for (const q of [-1, 1]) { const f = ball(.6, 0xa8e08a, q * 2, 0, .8, b); f.scale.set(1.4, .35, .7); anim.push(t => f.rotation.z = Math.sin(t * 2) * .3 * q); }
    },
    // 鯊魚偵探：戴偵探帽、拿放大鏡
    shark(g) {
      cyl(2.3, 2.4, .35, 0x4a7fb8, 0, 2.72, -.2, g, 32);
      const b = group(g, 0, 4.1, -.2); ball(1.35, 0x6f9ec4, 0, 0, 0, b).scale.set(1.15, .95, .95); ball(1.05, 0xf4faff, 0, -.42, .42, b).scale.set(1.08, .62, .88); face(b, 0, .28, 1.22, .85);
      for (let i = -3; i <= 3; i++) cone(.09, .2, 0xffffff, i * .2, -.24, 1.36 - Math.abs(i) * .06, b, 4).rotation.x = Math.PI;
      for (const q of [-1, 1]) cone(.4, .9, 0x6f9ec4, q * 1.65, -.2, 0, b, 4).rotation.z = -q * 1.9;
      mesh(new T.SphereGeometry(1.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xb08050, 0, .85, 0, b).scale.y = .75; const br = ball(1.2, 0x966a3e, 0, .88, .25, b); br.scale.set(1, .1, 1.1);
      const m = group(b, 1.75, .1, 1); mesh(new T.TorusGeometry(.45, .09, 10, 28), 0xffd23f, 0, .35, 0, m); cyl(.07, .07, .7, 0x8a5a36, 0, -.45, 0, m); anim.push(t => m.rotation.z = Math.sin(t * 2) * .3);
    },
    // 禮物店：會打開一點點的大禮物
    gift(g) {
      const b = group(g, 0, 2.6, -.2);
      rounded(3, 2, 2.6, .25, 0xff8fb8, 0, 1, 0, b); box(.5, 2.04, 2.72, 0xffe14d, 0, 1, 0, b);
      const lid = group(b, 0, 2.1, 0); rounded(3.3, .55, 2.9, .18, 0xffa9c8, 0, .2, 0, lid); box(.52, .6, 3, 0xffe14d, 0, .2, 0, lid);
      for (const q of [-1, 1]) { const r = mesh(new T.TorusGeometry(.5, .17, 10, 24), 0xffe14d, q * .5, .85, 0, lid); r.rotation.z = q * .4; }
      ball(.25, 0xffc21f, 0, .6, 0, lid); face(b, 0, .85, 1.42, .95);
      anim.push(t => { const k = Math.max(0, Math.sin(t * 2)); lid.position.y = 2.1 + k * .35; lid.rotation.z = k * .08; });
    },
    // 磁磚店：彩色磁磚拼成的牆
    tile(g) {
      cyl(2.3, 2.4, .35, 0x3f8fc0, 0, 2.72, -.2, g, 32);
      const b = group(g, 0, 4.6, -.2);
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
        const q = rounded(1.02, 1.02, .6, .1, (x + y) % 2 ? 0xffffff : 0x59b7ea, (x - 1) * 1.08, (y - 1) * 1.08, 0, b);
        anim.push(t => q.position.z = Math.max(0, Math.sin(t * 2 - x - y)) * .35);
      }
      face(b, 0, .05, .72, .75);
    },
    // 青蛙：蹦蹦跳的大青蛙
    frog(g) {
      dome(2.3, 0x4fb8d8, 0, 2.5, -.2, g).scale.y = .35;
      const f = group(g, 0, 3.9, -.2);
      ball(1.3, 0x7fd066, 0, 0, 0, f).scale.set(1.2, .85, .95); ball(.9, 0xe8f9c9, 0, -.35, .55, f).scale.set(1.2, .7, .7);
      for (const q of [-1, 1]) { ball(.5, 0x7fd066, q * .7, .95, .2, f); ball(.36, 0xffffff, q * .7, 1, .45, f, false); ball(.18, 0x33241f, q * .7, 1, .75, f, false); ball(.4, 0x6abf52, q * 1.3, -.8, .4, f).scale.set(1.2, .5, 1.3); ball(.2, 0xff9aa2, q * .95, .2, 1, f, false).scale.z = .3; }
      const m = mesh(new T.TorusGeometry(.4, .06, 8, 20, Math.PI), 0x2f6a2a, 0, .15, 1.2, f, false); m.rotation.z = Math.PI;
      anim.push(t => { const k = Math.abs(Math.sin(t * 2.4)); f.position.y = 3.9 + k * .7; f.scale.set(1.06 - k * .08, .92 + k * .12, 1.06 - k * .08); });
    },
    // 披薩店：慢慢轉的大披薩
    pizza(g) {
      cyl(2.3, 2.4, .35, 0xe2574c, 0, 2.72, -.2, g, 32);
      const b = group(g, 0, 4.7, -.2), p = group(b);
      cyl(1.8, 1.8, .35, 0xe0a050, 0, 0, 0, p, 40).rotation.x = Math.PI / 2; cyl(1.55, 1.55, .1, 0xffd86b, 0, 0, .18, p, 40).rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; cyl(.24, .24, .08, 0xe2574c, Math.cos(a) * 1.15, Math.sin(a) * 1.15, .26, p, 16).rotation.x = Math.PI / 2; box(1.6, .04, .04, 0xd99a3a, Math.cos(a + .39) * .8, Math.sin(a + .39) * .8, .25, p, false).rotation.z = a + .39; }
      face(b, 0, .1, .32, .75); anim.push(t => p.rotation.z = t * .4);
    },
    // 天秤店：左右搖的天秤
    scale(g) {
      cyl(2.3, 2.4, .35, 0x9a7ad6, 0, 2.72, -.2, g, 32);
      cyl(.18, .3, 2.6, 0xffc93f, 0, 4.1, -.2, g); ball(.55, 0xffd86b, 0, 5.5, -.2, g); face(g, 0, 5.52, .3, .5);
      const arm = group(g, 0, 5.1, -.4); box(3.8, .16, .16, 0xffc93f, 0, 0, 0, arm);
      const pans = [-1, 1].map(q => { const p = group(g); cyl(.75, .5, .22, 0xffe27a, 0, -1.3, 0, p); for (const z of [-.5, .5]) box(.04, 1.3, .04, 0x8a6a4a, z, -.65, 0, p, false);
        if (q < 0) { ball(.45, 0xff5a55, 0, -.85, 0, p); cyl(.04, .04, .25, 0x8a5a36, 0, -.35, 0, p); } else for (const [x, y] of [[-.25, -1], [.25, -1], [0, -.7]]) ball(.23, 0xff6b8b, x, y, 0, p); return p; });
      anim.push(t => { const a = Math.sin(t * 1.5) * .16; arm.rotation.z = a; pans.forEach((p, i) => { const q = i ? 1 : -1; p.position.set(Math.cos(a) * 1.85 * q, 5.1 + Math.sin(a) * 1.85 * q, -.4); }); });
    },
    // 音樂屋：大鈴鐺和飄出來的音符
    music(g) {
      dome(2.3, 0xe8669a, 0, 2.55, -.2, g).scale.y = .7;
      const b = group(g, 0, 5.3, -.2);
      cyl(.45, 1.25, 1.6, 0xffd23f, 0, -.3, 0, b); ball(.45, 0xffd23f, 0, .5, 0, b); ball(.3, 0xf0a52f, 0, -1.2, 0, b);
      face(b, 0, -.2, 1.0, .7);
      anim.push(t => b.rotation.z = Math.sin(t * 3) * .2);
      [0x6a4ad0, 0xff5a7a, 0x2f9ad8].forEach((c, i) => {
        const n = group(g); ball(.22, c, 0, 0, 0, n, false).scale.y = .8; box(.07, .8, .07, c, .18, .4, 0, n, false); box(.3, .14, .07, c, .3, .76, 0, n, false);
        anim.push(t => { const k = (t * .25 + i / 3) % 1; n.position.set((i - 1) * 2 + Math.sin(k * 6) * .4, 4 + k * 3, .5); n.scale.setScalar(.4 + Math.sin(k * Math.PI)); });
      });
    },
    // 鐘錶行：屋頂一個會走的大時鐘
    clock(g) {
      cyl(2.3, 2.4, .35, 0x3fa89c, 0, 2.72, -.2, g, 32);
      const c = group(g, 0, 4.6, -.1);
      cyl(1.65, 1.65, .5, 0x3fa89c, 0, 0, 0, c, 40).rotation.x = Math.PI / 2;
      cyl(1.4, 1.4, .1, 0xfffdf6, 0, 0, .27, c, 40).rotation.x = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(.08, 0x5a4332, Math.sin(a) * 1.15, Math.cos(a) * 1.15, .34, c, false); }
      const hands = [[.75, .14, 0x3d2f28, .25], [1.1, .09, 0xe0556b, 1.5]].map(([len, w, col, speed]) => {
        const h = group(c, 0, 0, .38); box(w, len, .05, col, 0, len / 2, 0, h, false); anim.push(t => h.rotation.z = -t * speed); return h;
      });
      for (const s of [-1, 1]) ball(.5, 0xffd23f, s * 1.1, 1.55, 0, c);
    },
    // 郵局：大信封和紅郵筒
    post(g) {
      cyl(2.3, 2.4, .35, 0xe0584a, 0, 2.72, -.2, g, 32);
      const e = group(g, 0, 4.2, -.1);
      rounded(3.2, 2.1, .6, .15, 0xfffaf0, 0, 0, 0, e);
      for (const s of [-1, 1]) box(1.9, .09, .05, 0xd9b98a, s * .72, .5, .34, e, false).rotation.z = s * .55;
      ball(.28, 0xff5a7a, 0, .05, .34, e, false).scale.z = .3;
      face(e, 0, -.4, .36, .7);
      anim.push(t => { e.rotation.z = Math.sin(t * 2) * .08; e.position.y = 4.2 + Math.abs(Math.sin(t * 2)) * .25; });
      cyl(.45, .45, 1.2, 0xe0342f, -2.6, .7, 1.8, g); dome(.48, 0xe0342f, -2.6, 1.3, 1.8, g); box(.45, .08, .05, 0x5a1a18, -2.6, 1.05, 2.25, g, false);
    },
    // 積木屋：疊起來的彩色積木
    block(g) {
      cyl(2.3, 2.4, .35, 0xf09a2f, 0, 2.72, -.2, g, 32);
      const stack = [[-.75, 3.55, 1.3, 0xff6b6b], [.75, 3.55, 1.3, 0x4aa8e8], [0, 4.85, 1.25, 0x5fc96f], [0, 6, 1, 0xffd23f]];
      stack.forEach(([x, y, k, c], i) => {
        const b = group(g, x, y, -.2); rounded(k, k, k, .18, c, 0, 0, 0, b);
        if (i === 2) face(b, 0, .05, k / 2 + .03, .55);
        anim.push(t => b.rotation.y = Math.sin(t * 1.2 + i) * .18);
      });
    },
    // 英文碼頭：燈塔
    english(g) {
      cyl(2.3, 2.4, .35, 0x3f66b8, 0, 2.72, -.2, g, 32);
      for (let i = 0; i < 4; i++) cyl(.95 - i * .1, 1.05 - i * .1, .65, i % 2 ? 0xffffff : 0xe0556b, 0, 3.25 + i * .65, -.2, g);
      const lamp = ball(.55, 0xffe14d, 0, 5.85, -.2, g); lamp.material = new T.MeshBasicMaterial({ color: 0xffe14d });
      cone(.8, .7, 0x3f66b8, 0, 6.55, -.2, g);
      face(g, 0, 4.15, .72, .6);
      anim.push(t => lamp.scale.setScalar(1 + Math.sin(t * 4) * .12));
      const w = group(g, -2.5, 1, 1.9);
      mesh(new T.TorusGeometry(.6, .1, 8, 24), 0x8a5a36, 0, 0, 0, w);
      for (let i = 0; i < 4; i++) box(1.55, .1, .1, 0x8a5a36, 0, 0, 0, w, false).rotation.z = i * Math.PI / 4;
      anim.push(t => w.rotation.z = Math.sin(t) * 1.2);
    },
  });

  function building(o) {
    const g = group(roots[o.town || 'home'], o.x, 0, o.z);
    const deco = STEPS.map(() => group(g));
    cyl(3.5, 3.7, .16, 0xffe2a8, 0, .06, .4, g, 40, false);
    rounded(4.2, 2.6, 2.9, .55, o.wall, 0, 1.45, -.2, g);
    // 拱門與圓窗
    box(1.05, 1.05, .14, 0xa9683f, 0, .68, 1.3, g); cyl(.525, .525, .14, 0xa9683f, 0, 1.2, 1.3, g).rotation.x = Math.PI / 2;
    ball(.09, 0xffd23f, .3, .85, 1.42, g);
    for (const x of [-1.4, 1.4]) {
      cyl(.5, .5, .1, 0xaee6ff, x, 1.4, 1.3, g).rotation.x = Math.PI / 2;
      mesh(new T.TorusGeometry(.52, .09, 10, 24), o.trim, x, 1.4, 1.36, g);
      box(.06, .95, .04, 0xffffff, x, 1.4, 1.37, g, false); box(.95, .06, .04, 0xffffff, x, 1.4, 1.37, g, false);
      box(1.2, .22, .3, 0xa9683f, x, .72, 1.45, g);
      for (let i = 0; i < 4; i++) ball(.13, RAINBOW[(i + (x > 0 ? 2 : 0)) % 5], x - .42 + i * .28, .92, 1.5, g);
    }
    // 波浪遮雨棚
    for (let i = 0; i < 9; i++) {
      const c = i % 2 ? 0xffffff : o.trim, x = -2 + i * .5;
      box(.5, .12, .75, c, x, 2.38, 1.55, g).rotation.x = .42;
      const lip = cyl(.25, .25, .1, c, x, 2.21, 1.9, g); lip.rotation.x = Math.PI / 2;
    }
    TOPS[o.id](g);

    // 裝飾：彩旗、燈籠、氣球、鮮花
    for (let i = 0; i < 11; i++) {
      const x = -2.6 + i * .52, y = 2.85 - Math.sin(i / 10 * Math.PI) * .35;
      const flag = cone(.2, .42, RAINBOW[i % 5], x, y - .2, 2.05, deco[0], 3); flag.rotation.x = Math.PI;
      box(.54, .03, .03, 0x8a6a4a, x, y, 2.05, deco[0], false);
    }
    for (const s of [-1, 1]) {
      cyl(.07, .07, 2.2, 0x8a5a36, s * 2.75, 1.1, 1.9, deco[1]);
      const lamp = ball(.34, 0xff5a4a, s * 2.75, 2.35, 1.9, deco[1]); lamp.scale.y = 1.2;
      lamp.material = new T.MeshBasicMaterial({ color: 0xff6a4a });
      cyl(.16, .16, .1, 0xffd23f, s * 2.75, 2.75, 1.9, deco[1]); cyl(.16, .16, .1, 0xffd23f, s * 2.75, 1.95, 1.9, deco[1]);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const b = group(deco[2], s * (2.7 + (i % 2) * .45), 3.5 + i * .55, .4);
      ball(.4, RAINBOW[(i + (s > 0 ? 3 : 0)) % 5], 0, 0, 0, b).scale.y = 1.2;
      box(.03, 1.6, .03, 0x9a8a7a, 0, -1.2, 0, b, false);
      anim.push(t => b.position.y = 3.5 + i * .55 + Math.sin(t * 2 + i + s) * .14);
    }
    for (let i = 0; i < 22; i++) {
      const a = -.15 + i / 21 * (Math.PI + .3), x = Math.cos(a) * 3.3, z = .4 + Math.sin(a) * 3;
      if (Math.abs(x) > 1) flower(deco[3], x, z, RAINBOW[i % 5], 1.5);
    }

    const owner = Dolls.model(o.owner); owner.position.set(1.85, .14, 2.3); owner.scale.setScalar(1.1); g.add(owner);
    owner.traverse(m => m.isMesh && (m.castShadow = true));
    // 後排招牌在頭頂上，前排招牌放在腳邊，才不會擋到後面的店
    const front = o.z > 0;
    const sign = label(o.name, !o.ready, o.trim); sign.position.set(0, front ? .5 : 7.3, front ? 4.2 : -.2); g.add(sign);
    const hit = new T.Mesh(new T.BoxGeometry(5.6, 7, 5), new T.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 3.2, .4); hit.userData.shop = o.id; g.add(hit);
    shops[o.id] = Object.assign({}, o, { g, deco, owner, hit });
  }

  /* ---------- 風景 ---------- */
  function flower(p, x, z, color, k = 1) {
    cyl(.025 * k, .025 * k, .2 * k, 0x57b25a, x, .1 * k, z, p, 6, false);
    for (let i = 0; i < 5; i++) { const a = i * 1.256; ball(.08 * k, color, x + Math.cos(a) * .09 * k, .22 * k, z + Math.sin(a) * .09 * k, p, false).scale.y = .5; }
    ball(.06 * k, 0xfff2a8, x, .24 * k, z, p, false);
  }
  function tree(x, z, k, kind) {
    const g = group(roots.home, x, 0, z); g.scale.setScalar(k);
    cyl(.22, .32, 1.3, 0xa9754a, 0, .65, 0, g);
    const leaf = kind === 1 ? [0xffb3cb, 0xffc8da] : [0x6cc46a, 0x86d37a];
    ball(1.15, leaf[0], 0, 2, 0, g); ball(.8, leaf[1], -.7, 1.65, .35, g); ball(.75, leaf[1], .75, 1.75, .3, g); ball(.65, leaf[1], .1, 2.85, .2, g);
    if (kind === 2) for (const [a, b, c] of [[-.5, 2.2, 1], [.6, 2.5, .9], [.2, 1.6, 1.1], [-.9, 1.6, 1.05], [1, 1.7, .95]]) ball(.17, 0xff5a55, a, b, c, g, false);
    anim.push(t => g.rotation.z = Math.sin(t * 1.1 + x) * .025);
  }
  function scenery() {
    const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256;
    const c = sky.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#7fcaff'); gr.addColorStop(.35, '#d8f3ff'); gr.addColorStop(1, '#fff3d6'); c.fillStyle = gr; c.fillRect(0, 0, 4, 256);
    scene.background = new T.CanvasTexture(sky); scene.background.colorSpace = T.SRGBColorSpace;

    // 笑瞇瞇的太陽和飄動的雲（每個有天空的小鎮共用）
    const sun = group(roots.air, -15.5, 8.6, -14);
    ball(1.4, 0xffd23f, 0, 0, 0, sun, false).material = new T.MeshBasicMaterial({ color: 0xffd84a });
    face(sun, 0, .1, 1.4, .9);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ball(.25, 0xffc933, Math.cos(a) * 2, Math.sin(a) * 2, 0, sun, false); }
    anim.push(t => sun.rotation.z = Math.sin(t * .8) * .12);
    const white = new T.MeshBasicMaterial({ color: 0xffffff });
    [[-7, 9.6, .9], [6, 10.2, 1.1], [15, 8.4, .8]].forEach(([x, y, k], i) => {
      const cl = group(roots.air, x, y, -14); cl.scale.setScalar(k);
      for (const [a, b, r] of [[0, 0, 1], [-1.1, -.2, .7], [1.15, -.15, .75], [.4, .45, .7]]) ball(r, 0xffffff, a, b, 0, cl, false).material = white;
      anim.push(t => cl.position.x = x + Math.sin(t * .12 + i * 2) * 2.5);
    });
  }
  function homeScenery() {
    const isle = roots.home;
    const island = cyl(24, 24, .2, 0xa5dd72, 0, -.1, 0, isle, 64, false); island.scale.z = .75;
    for (const [x, z, r, col] of [[-19, -15, 7, 0x93d46c], [-8, -17, 8, 0xb4e27f], [6, -17, 7, 0x8fd174], [18, -15, 8, 0xb0df7c]]) dome(r, col, x, -.5, z, isle).scale.y = .55;
    // 石頭步道與噴水池（池裡有小鴨）
    for (const s of SHOPS.filter(x => !x.town)) {
      const ex = s.x * .82, ez = s.z + (s.z > 0 ? .2 : 3.2), n = Math.ceil(Math.hypot(ex, ez - .5) / .85);
      for (let i = 2; i < n; i++) cyl(.34, .36, .08, i % 2 ? 0xfff1c9 : 0xffd9a0, ex * i / n + (i % 2 ? .12 : -.12), .05, .5 + (ez - .5) * i / n, isle, 12, false);
    }
    cyl(2, 2.15, .5, 0xf1e3d2, 0, .25, .5, isle, 40); cyl(1.72, 1.72, .08, 0x67cdee, 0, .52, .5, isle, 40, false);
    cyl(.2, .3, 1.2, 0xf1e3d2, 0, 1, .5, isle); cyl(.75, .4, .22, 0xf1e3d2, 0, 1.65, .5, isle);
    for (let i = 0; i < 14; i++) {
      const d = ball(.11, 0xbfeaff, 0, 2, .5, isle, false);
      anim.push(t => { const k = (t * .7 + i / 14) % 1, a = i * 2.4; d.position.set(Math.cos(a) * k * 1.4, 1.8 + Math.sin(k * Math.PI) * 1.1 - k * 1.1, .5 + Math.sin(a) * k * 1.4); });
    }
    for (let i = 0; i < 2; i++) {
      const duck = group(isle, 0, .66, 0);
      ball(.3, 0xffe04a, 0, 0, 0, duck).scale.set(1, .8, 1.25);
      ball(.2, 0xffe04a, 0, .28, .25, duck);
      cone(.08, .18, 0xff9a2f, 0, .27, .48, duck, 8).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) ball(.035, 0x3a2a26, s * .11, .33, .41, duck, false);
      anim.push(t => { const a = t * .5 + i * Math.PI; duck.position.set(Math.cos(a) * 1.15, .66 + Math.sin(t * 3 + i) * .03, .5 + Math.sin(a) * 1.15); duck.rotation.y = -a; });
    }

    [[-16.5, -5, 1.1, 1], [-15, 2.5, 1.25, 0], [-12, 6.8, 1, 2], [16.5, -5, 1.1, 0], [15, 2.5, 1.25, 1], [12, 6.8, 1, 2], [-5, -9, 1.2, 2], [5, -9, 1.2, 1], [-14.5, -9, 1.3, 0], [14.5, -9, 1.3, 2]].forEach(a => tree(...a));
    for (let i = 0; i < 150; i++) {
      const a = i * 2.399, r = 3 + 17 * Math.sqrt(i / 150), x = Math.cos(a) * r, z = Math.sin(a) * r * .5 + .5;
      if (SHOPS.every(s => Math.hypot(x - s.x, z - s.z - 1) > 4.4) && Math.hypot(x, z - .5) > 2.6) flower(isle, x, z, i % 3 ? RAINBOW[i % 5] : 0xffffff, 1.1);
    }
    for (let x = -13; x <= 13; x += .9) if (Math.abs(x) > 2.4) { box(.22, .85, .14, 0xfffaf0, x, .42, -9.9, isle); ball(.11, 0xfffaf0, x, .88, -9.9, isle, false); }
    // 蝴蝶
    for (let i = 0; i < 6; i++) {
      const b = group(isle), wings = [-1, 1].map(s => { const w = group(b); ball(.22, RAINBOW[i % 5], s * .2, 0, 0, w, false).scale.set(1, .15, .75); return w; });
      anim.push(t => {
        const a = t * .35 + i * 1.7;
        b.position.set(Math.sin(a) * (6 + i * 1.3), 2 + Math.sin(t * 2 + i) * .5, Math.cos(a * 1.6) * 4 + 1);
        wings.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * Math.abs(Math.sin(t * 11 + i)) * 1.1);
      });
    }
  }

  // 天空島：浮在雲上，數學樂園還在蓋
  function rainbow(p, x, y, z, k) { RAINBOW.forEach((c, i) => { const r = mesh(new T.TorusGeometry((7 - i * .5) * k, .26 * k, 8, 48, Math.PI), c, x, y, z, p, false); r.receiveShadow = false; }); }
  function cloud(p, x, y, z, k) { const g = group(p, x, y, z); g.scale.setScalar(k); for (const [a, b, r] of [[0, 0, 1], [-1.1, -.2, .7], [1.15, -.15, .75], [.4, .45, .7]]) ball(r, 0xffffff, a, b, 0, g, false).material = cloudMat; return g; }
  function skyScenery() {
    const g = roots.sky;
    const top = cyl(21, 20, .5, 0xc9f0b4, 0, -.25, 0, g, 64, false); top.scale.z = .6;
    const under = cyl(20, 7, 7, 0xd9b48c, 0, -4, 0, g, 48, false); under.scale.z = .6;
    rainbow(g, 0, 0, -9, 1.5);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = cloud(g, Math.cos(a) * 24, -1.8 - (i % 3), Math.sin(a) * 14.5, 1.7 + i % 3 * .4); anim.push(t => c.position.y = -1.6 - (i % 3) + Math.sin(t + i) * .25); }
    // 雲朵步道和中間的派對蛋糕
    for (const o of SHOPS.filter(x => x.town === 'sky')) {
      const ex = o.x * .82, ez = o.z + (o.z > 0 ? .2 : 3.2), n = Math.ceil(Math.hypot(ex, ez - .5) / .95);
      for (let i = 2; i < n; i++) ball(.5, i % 2 ? 0xffffff : 0xfff0c8, ex * i / n, .02, .5 + (ez - .5) * i / n, g, false).scale.y = .2;
    }
    [[1.7, .8, 0xffc4d8], [1.25, .75, 0xfff6e0], [.8, .7, 0xbfe6ff]].reduce((y, [r, h, c]) => { cyl(r, r, h, c, 0, y + h / 2, .5, g, 36); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ball(.13, RAINBOW[i % 5], Math.cos(a) * r, y + h, .5 + Math.sin(a) * r, g, false); } return y + h; }, 0);
    cyl(.09, .09, .6, 0xff8fa8, 0, 2.55, .5, g); const fire = ball(.15, 0xffc21f, 0, 2.98, .5, g, false); fire.material = new T.MeshBasicMaterial({ color: 0xffb020 }); anim.push(t => fire.scale.set(1, 1.4 + Math.sin(t * 9) * .3, 1));
    for (const [x, z, k] of [[-17, -1, 1.3], [17, -1, 1.2], [-14, 5.5, 1], [14, 5.5, 1.1], [-5.6, -9, 1.2], [5.6, -9, 1.2]]) { // 棒棒糖樹
      const p = group(g, x, 0, z); p.scale.setScalar(k); cyl(.12, .12, 2.2, 0xffffff, 0, 1.1, 0, p);
      const c = group(p, 0, 2.7, 0); cyl(.95, .95, .35, RAINBOW[Math.abs(Math.round(x)) % 5], 0, 0, 0, c, 32).rotation.x = Math.PI / 2;
      for (const [r, y] of [[.65, .2], [.32, .2]]) mesh(new T.TorusGeometry(r, .08, 8, 28), 0xffffff, 0, 0, y, c, false);
      anim.push(t => c.rotation.z = Math.sin(t + x) * .4);
    }
    for (let i = 0; i < 80; i++) { const a = i * 2.399, r = 4 + 15 * Math.sqrt(i / 80), x = Math.cos(a) * r, z = Math.sin(a) * r * .52 + .5; if (SHOPS.every(o => Math.hypot(x - o.x, z - o.z - 1) > 4.4)) flower(g, x, z, RAINBOW[i % 5], 1.2); }
  }

  // 海邊小鎮：大海、沙灘、椰子樹、小船
  // 泡泡海底城：海草、珊瑚、水母燈、游來游去的魚群
  function deepScenery() {
    const g = roots.deep, sandy = cyl(26, 26, .25, 0xe8d6a0, 0, -.12, 0, g, 64, false); sandy.scale.z = .72;
    for (const [x, z, r, c] of [[-20, -14, 6, 0x5f7fb0], [-9, -17, 7, 0x6f8fc4], [7, -17, 7, 0x5a7ab0], [19, -14, 7, 0x7096c8]]) dome(r, c, x, -.6, z, g).scale.y = .7;
    for (const o of SHOPS.filter(x => x.town === 'deep')) {
      const ex = o.x * .82, ez = o.z + (o.z > 0 ? .2 : 3.2), n = Math.ceil(Math.hypot(ex, ez - .5) / .9);
      for (let i = 2; i < n; i++) ball(.42, i % 2 ? 0xfff6ee : 0xffd0dc, ex * i / n, .04, .5 + (ez - .5) * i / n, g, false).scale.y = .25;
    }
    // 中間的大珍珠貝
    ball(1.6, 0xffa8c4, 0, .15, .3, g).scale.set(1.1, .25, .8); const lid = group(g, 0, .2, -.6); for (let i = -3; i <= 3; i++) { const a = i * .3, r = mesh(new T.CapsuleGeometry(.27, 1, 5, 12), i % 2 ? 0xffc0d4 : 0xffe0ea, Math.sin(a) * .95, Math.cos(a) * .95, 0, lid); r.rotation.z = -a; }
    const big = ball(.62, 0xffffff, 0, .8, .35, g); big.material = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffe0f0, emissiveIntensity: .35 }); anim.push(t => { lid.rotation.x = -.1 - Math.sin(t) * .1; big.scale.setScalar(1 + Math.sin(t * 2) * .05); });
    // 海草和珊瑚
    [[-17, -2, 1.3], [17, -2, 1.2], [-15, 5, 1], [15, 5, 1.1], [-5.6, -9, 1.3], [5.6, -9, 1.2], [-19, -7, 1.4], [19, -7, 1.4]].forEach(([x, z, k], n) => {
      const p = group(g, x, 0, z); p.scale.setScalar(k);
      if (n % 2) { for (const [a, h] of [[-.5, 1.6], [-.15, 2.4], [.2, 2], [.55, 1.4]]) mesh(new T.CapsuleGeometry(.22, h, 6, 12), [0xff8fa8, 0xffa860, 0xc79bff][n % 3], a * 1.3, h / 2, 0, p).rotation.z = -a * .5; }
      else for (let j = 0; j < 4; j++) { const parts = Array.from({ length: 5 }, (_, i) => ball(.28 - i * .03, i % 2 ? 0x4cbc7c : 0x6fd890, 0, .3 + i * .55, 0, p)); parts.forEach(b => b.scale.set(.7, 1.4, .5)); anim.push(t => parts.forEach((b, i) => { b.position.x = -.75 + j * .5 + Math.sin(t * 1.5 + i * .5 + j) * i * .09; b.position.z = (j % 2) * .4; })); }
    });
    // 水母燈
    [[-15, 8.2, -9, 0xff9ad0], [-7.5, 9.4, -11, 0xc79bff], [7.5, 9.2, -11, 0x7fe0ff], [15.5, 8.4, -9, 0xffc27a]].forEach(([x, y, z, c], n) => {
      const j = group(g, x, y, z), m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .45 }); dome(1.05, c, 0, 0, 0, j).material = m; face(j, 0, .35, 1, .6);
      const legs = [-.6, -.2, .2, .6].map(q => { const l = mesh(new T.CapsuleGeometry(.09, .9, 4, 8), c, q, -.6, 0, j, false); l.material = m; return l; });
      anim.push(t => { j.position.y = y + Math.sin(t * 1.2 + n) * .5; legs.forEach((l, i) => l.rotation.z = Math.sin(t * 3 + i) * .3); });
    });
    // 魚群和一隻散步的海龜
    for (let i = 0; i < 12; i++) {
      const f = group(g), c = RAINBOW[i % 5]; ball(.36, c, 0, 0, 0, f, false).scale.set(1.5, .9, .6); const tl = cone(.3, .45, c, -.68, 0, 0, f, 4); tl.rotation.z = -Math.PI / 2; tl.scale.z = .4; ball(.07, 0x22202a, .3, .08, .2, f, false);
      anim.push(t => { const k = ((t * (.04 + i % 3 * .012) + i * .137) % 1), dir = i % 2 ? 1 : -1; f.position.set(dir * (-22 + k * 44), 6.6 + (i % 4) * 1.1 + Math.sin(t * 2 + i) * .25, -8 - i % 3); f.rotation.y = dir > 0 ? 0 : Math.PI; });
    }
    for (let i = 0; i < 26; i++) { const b = ball(.1 + (i % 4) * .05, 0xe8fbff, 0, 0, 0, g, false); b.material = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .55 }); const x = Math.cos(i * 2.4) * 19, z = -8 + (i * 7 % 13); anim.push(t => { const k = (t * (.07 + i % 4 * .02) + i * .11) % 1; b.position.set(x + Math.sin(t * 2 + i) * .3, k * 15, z); }); }
    for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 4 + 16 * Math.sqrt(i / 46), x = Math.cos(a) * r, z = Math.sin(a) * r * .5 + .5; if (SHOPS.every(o => Math.hypot(x - o.x, z - o.z - 1) > 4.4)) for (let q = 0; q < 5; q++) ball(.13, [0xffa860, 0xff8fa8, 0xfff0d0][i % 3], x + Math.cos(q * 1.256) * .17, .06, z + Math.sin(q * 1.256) * .17, g, false).scale.y = .4; }
  }

  function seaScenery() {
    const g = roots.sea;
    const sea = cyl(60, 60, .2, 0x4fc3e8, 0, -.45, -4, g, 64, false); sea.scale.z = .6;
    const sand = cyl(23, 23.5, .25, 0xffe4a8, 0, -.12, .5, g, 64, false); sand.scale.z = .62;
    for (const s of SHOPS.filter(x => x.town === 'sea')) {
      const ex = s.x * .82, ez = s.z + (s.z > 0 ? .2 : 3.2), n = Math.ceil(Math.hypot(ex, ez - .5) / .85);
      for (let i = 2; i < n; i++) box(.75, .08, .4, i % 2 ? 0xc99a62 : 0xb8854f, ex * i / n, .05, .5 + (ez - .5) * i / n, g, false);
    }
    // 中間的大海螺水池
    cyl(1.9, 2.05, .4, 0xffc9b0, 0, .2, .5, g, 40); cyl(1.6, 1.6, .08, 0x67cdee, 0, .42, .5, g, 40, false);
    for (let i = 0; i < 5; i++) ball(.85 - i * .14, i % 2 ? 0xffb0c0 : 0xfff0e0, Math.sin(i) * .1, .75 + i * .42, .5, g);
    const palm = (x, z, k) => {
      const p = group(g, x, 0, z); p.scale.setScalar(k);
      for (let i = 0; i < 5; i++) cyl(.2, .26, .65, 0xa9754a, i * i * .04, .3 + i * .6, 0, p);
      const top = group(p, .65, 3.15, 0);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const l = ball(.8, i % 2 ? 0x4cbc6c : 0x6fd07a, Math.cos(a) * .75, -.1, Math.sin(a) * .75, top); l.scale.set(1.3, .18, .45); l.rotation.set(0, -a, -.3); }
      for (const s of [-1, 1]) ball(.22, 0x8a5a36, s * .2, -.2, .2, top);
      anim.push(t => top.rotation.z = Math.sin(t * 1.3 + x) * .08);
    };
    [[-16.5, -3, 1.2], [16.5, -3, 1.1], [-14, 4, 1], [14, 4, 1.15], [-6, -9, 1], [6, -9, 1.1]].forEach(a => palm(...a));
    for (let i = 0; i < 70; i++) {
      const a = i * 2.399, r = 3.5 + 15 * Math.sqrt(i / 70), x = Math.cos(a) * r, z = Math.sin(a) * r * .5 + .5;
      if (SHOPS.every(s => Math.hypot(x - s.x, z - s.z - 1) > 4.4)) ball(.16, [0xffffff, 0xff9ab0, 0xffb060][i % 3], x, .08, z, g, false).scale.y = .45;
    }
    [[-19, 8, 0], [20, -10, 2], [-21, -12, 4]].forEach(([x, z, at]) => {
      const boat = group(g, x, -.1, z);
      cyl(1.1, .7, .6, 0xe0556b, 0, .2, 0, boat, 6).scale.x = 1.8;
      box(.1, 2.2, .1, 0x8a5a36, 0, 1.5, 0, boat);
      cone(.95, 1.7, 0xffffff, .55, 1.7, 0, boat, 3).scale.z = .1;
      anim.push(t => { boat.position.y = -.1 + Math.sin(t * 1.7 + at) * .15; boat.rotation.z = Math.sin(t * 1.3 + at) * .08; });
    });
    for (let i = 0; i < 24; i++) {
      const w = box(1.1, .06, .16, 0xd8f6ff, 0, -.3, 0, g, false), x = Math.cos(i * 2.6) * (25 + i % 5 * 3), z = -4 + Math.sin(i * 2.6) * (17 + i % 4);
      anim.push(t => w.position.set(x + Math.sin(t + i) * .8, -.3, z));
    }
  }

  /* ---------- 畫面 ---------- */
  function init(el, pick) {
    host = el; onPick = pick;
    renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // 太細緻會讓平板和筆電的顯示卡太累
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    host.prepend(renderer.domElement);
    // 玩到一半 3D 斷掉：等 3 秒，沒有自己恢復就顯示說明
    let lost = 0;
    renderer.domElement.addEventListener('webglcontextlost', () => { lost = setTimeout(show3DHelp, 3000); });
    renderer.domElement.addEventListener('webglcontextrestored', () => { clearTimeout(lost); document.getElementById('no3d').hidden = true; });
    scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0xffd9b0, 2.1));
    const sun = new T.DirectionalLight(0xfff0d8, 1.5); sun.position.set(-8, 18, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, near: 1, far: 60 });
    scene.add(sun);
    cam = new T.PerspectiveCamera(30, 1, .1, 200);
    for (const id of ['home', 'sea', 'sky', 'deep', 'farm', 'space', ...Object.keys(NEWTOWNS), 'air']) roots[id] = group(scene);
    scenery(); airBg = scene.background;
    const dc = document.createElement('canvas'); dc.width = 4; dc.height = 256; const dx = dc.getContext('2d'), dg = dx.createLinearGradient(0, 0, 0, 256);
    dg.addColorStop(0, '#5fc4ee'); dg.addColorStop(.45, '#2f86cc'); dg.addColorStop(1, '#27569c'); dx.fillStyle = dg; dx.fillRect(0, 0, 4, 256); deepBg = new T.CanvasTexture(dc); deepBg.colorSpace = T.SRGBColorSpace;
    lands = makeLands({ T, mesh, box, cyl, ball, cone, dome, group, rounded, face, label, flower, cloud, rainbow, cloudMat, anim, RAINBOW, SHOPS });
    Object.assign(TOPS, lands.tops); for (const id in NEWTOWNS) { const n = NEWLANDS[id](lands.kit); newLands[id] = n; Object.assign(TOPS, n.tops); MAKE[id] = () => n.scene(roots[id]); } spaceBg = lands.spaceSky();
    renderer.domElement.addEventListener('pointerdown', e => {
      if (walk) return;
      const r = renderer.domElement.getBoundingClientRect();
      if (trip) return trip.tap((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      const hit = ray.intersectObjects([...Object.values(shops).filter(s => (s.town || 'home') === town).map(s => s.hit), ...homes.map(h => h.hit)])[0];
      if (hit && hit.object.userData.home !== undefined) return visitHome(hit.object.userData.home);
      if (hit) onPick(shops[hit.object.userData.shop]);
    });
    addEventListener('resize', size);
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); cam.aspect = w / h;
    const d = Math.max(1, 1.75 / cam.aspect); // 窄螢幕就退遠一點
    if (trip) { trip.cam.aspect = cam.aspect; trip.cam.updateProjectionMatrix(); }
    cam.position.set(0, 2 + 14 * d, 33 * d); cam.lookAt(0, 2.4, -.5); cam.updateProjectionMatrix();
  }

  /* 孩子自己的小屋：左右兩邊各一塊，每個小鎮都有 */
  const PLOT = [[-12.7, 4], [12.7, 4]], homes = [];
  function setHomes(list) {
    for (const h of homes.splice(0)) { scene.remove(h.g); h.g.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }
    list.forEach((o, i) => {
      const g = group(scene, PLOT[i][0], 0, PLOT[i][1]), floating = o.town === 'sky' || o.town === 'space';
      const base = cyl(2.6, floating ? 1.6 : 2.7, floating ? .9 : .16, { home: 0xf2d9a0, farm: 0xe6c88a, sea: 0xfff0c4, deep: 0xffe9bd, sky: 0xffffff, space: 0xa9aed8 }[o.town] || NEWTOWNS[o.town].base, 0, floating ? -.4 : .02, .35, g, 36); base.castShadow = false;
      g.add(o.make());
      const sign = label(o.name, o.soon, o.soon ? 0xb9a48c : 0xff9a5a); sign.scale.set(3.9, 1.25, 1); sign.position.set(0, o.soon ? 2.7 : 4.1, 0); g.add(sign);
      const hit = new T.Mesh(new T.CylinderGeometry(2.5, 2.5, 4.4, 8), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 2; hit.userData.home = i; g.add(hit); homes.push({ g, hit, o });
    });
  }
  function visitHome(i) { const h = homes[i]; if (!h || walk || trip) return; goTo({ x: PLOT[i][0] * .86, z: PLOT[i][1] - .5 }, h.o.open); }
  const HOME = [[-1.3, 3.6], [1.3, 3.6]];
  const newLands = {};
  const MAKE = { home: homeScenery, sea: seaScenery, sky: skyScenery, deep: deepScenery, farm: () => lands.farm(roots.farm), space: () => lands.space(roots.space) };
  function build(id) {
    if (built[id]) return;
    built[id] = true; making = id; MAKE[id]();
    // 小屋的位置要空出來：擋到的樹和花先收起來
    for (const c of roots[id].children) if (PLOT.some(p => Math.hypot(c.position.x - p[0], c.position.z - p[1] - .3) < 3)) c.visible = false;
    SHOPS.filter(o => (o.town || 'home') === id).forEach(building);
  }
  function open(stars, dolls, where = 'home', list = []) {
    town = where; build(town);
    for (const id in roots) roots[id].visible = id === town;
    roots.air.visible = town !== 'deep' && town !== 'space' && !(newLands[town] || {}).bg; scene.background = town === 'deep' ? deepBg : town === 'space' ? spaceBg : (newLands[town] || {}).bg || airBg;
    for (const id in shops) shops[id].deco.forEach((d, i) => d.visible = (stars[id] || 0) >= STEPS[i].at);
    walkers.splice(0).forEach(w => scene.remove(w));
    dolls.forEach((d, i) => {
      const m = Dolls.model(d.doll, d.wear); m.position.set(HOME[i][0], 0, HOME[i][1]); m.scale.setScalar(1.35);
      m.traverse(o => o.isMesh && (o.castShadow = true)); scene.add(m); walkers.push(m);
    });
    walk = null; endTrip(); lastDolls = dolls; setHomes(list); size();
    if (!on) { on = true; t0 = performance.now(); requestAnimationFrame(frame); }
  }
  const close = () => { on = false; };
  const visit = id => { if (!walk && !trip && shops[id]) onPick(shops[id]); };

  function goTo(shop, done) {
    walk = { from: walkers.map(w => w.position.clone()), to: walkers.map((_, i) => new T.Vector3(shop.x - .9 + i * 1.5, 0, shop.z + 3)), done };
  }

  /* ---------- 坐船、坐飛機的過場 ---------- */
  let trip = null, lastDolls = [];
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function endTrip() {
    if (!trip) return;
    if (trip.cleanup) trip.cleanup();
    trip.scene.traverse(o => o.geometry && o.geometry.dispose());
    trip = null; host.querySelector('#fade').classList.remove('on');
  }

  function boatModel(p) {
    const v = group(p);
    const hull = mesh(new T.SphereGeometry(1, 36, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xff6b6b, 0, 0, 0, v); hull.scale.set(3.4, 1.5, 1.5);
    const rim = mesh(new T.TorusGeometry(1, .07, 10, 48), 0xffffff, 0, 0, 0, v); rim.rotation.x = Math.PI / 2; rim.scale.set(3.4, 1.5, 1.6);
    cyl(1, 1, .08, 0xd9a566, 0, -.02, 0, v, 40).scale.set(3.3, 1, 1.42);
    rounded(1.7, 1.5, 1.7, .25, 0xfffaf0, -1.5, .8, -.1, v); rounded(2, .3, 2, .12, 0x4aa8e0, -1.5, 1.65, -.1, v);
    for (const x of [-1.9, -1.1]) cyl(.24, .24, .08, 0x8fdcff, x, .95, .78, v).rotation.x = Math.PI / 2;
    cyl(.24, .28, .9, 0xffd23f, -1.5, 2.2, -.1, v); cyl(.27, .27, .2, 0xff6b6b, -1.5, 2.6, -.1, v);
    box(.07, 2.4, .07, 0x8a5a36, 2.9, 1.1, 0, v); const flag = box(.8, .5, .05, 0xffd23f, 2.5, 2.05, 0, v);
    face(v, 1.5, -.5, 1.3, .75);
    const puffs = [0, 1, 2, 3].map(() => { const b = ball(.28, 0xffffff, 0, 0, 0, v, false); b.material = cloudMat; return b; });
    v.userData.spin = t => { flag.rotation.y = Math.sin(t * 6) * .3; puffs.forEach((b, i) => { const k = (t * .5 + i / 4) % 1; b.position.set(-1.5 - k * 2.4, 2.8 + k * 1.6, -.1); b.scale.setScalar(.3 + k); }); };
    v.userData.seats = [[.25, .02, .1], [1.75, .02, .1]];
    return v;
  }
  function planeModel(p) {
    const v = group(p);
    const body = mesh(new T.CapsuleGeometry(1.25, 3.4, 20, 64), 0xffc93f, 0, 0, 0, v); body.rotation.z = Math.PI / 2;
    const belly = mesh(new T.CapsuleGeometry(1.12, 3.2, 20, 64), 0xffffff, 0, -.3, 0, v); belly.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const w = rounded(1.5, .22, 3, .1, 0xff7a59, -.2, -.25, s * 2.2, v); w.rotation.y = s * .15; }
    rounded(.9, 1.6, .25, .12, 0xff7a59, -2.7, 1.25, 0, v).rotation.z = .3; rounded(.8, .18, 2.4, .08, 0xff7a59, -2.7, .5, 0, v);
    face(v, 2, .2, 1.1, .8);
    for (const x of [.45, -.45, -1.35]) cyl(.25, .25, .08, 0x8fdcff, x, .15, 1.22, v).rotation.x = Math.PI / 2;
    for (const x of [-.45, .95]) { const r = mesh(new T.TorusGeometry(.62, .1, 8, 24), 0x8a5a36, x, 1.12, 0, v); r.rotation.x = Math.PI / 2; }
    const prop = group(v, 3.1, 0, 0); ball(.24, 0xff5a55, 0, 0, 0, prop); box(.08, 2.4, .26, 0x8a5a36, .1, 0, 0, prop); box(.08, .26, 2.4, 0x8a5a36, .1, 0, 0, prop);
    for (const [x, z] of [[1.5, .6], [1.5, -.6], [-1.8, 0]]) cyl(.32, .32, .22, 0x4a4a55, x, -1.45, z, v).rotation.x = Math.PI / 2;
    v.userData.spin = t => prop.rotation.x = t * 22;
    v.userData.seats = [[-.45, .3, 0], [.95, .3, 0]];
    return v;
  }
  // 出發地和目的地的小島
  function isle(p, x, y, town) {
    const g = group(p, x, y, -2), sky = town === 'sky', sea = town === 'sea';
    const land = cyl(9, sky ? 4 : 9.6, sky ? 5 : 1.2, sea ? 0xffe4a8 : 0xa5dd72, 0, sky ? -2.5 : -.6, 0, g, 48); land.scale.z = .6;
    const hut = (a, b, wall, roof) => { rounded(2, 1.7, 1.8, .25, wall, a, .85, b, g); cone(1.75, 1.3, roof, a, 2.3, b, g, 24); box(.5, .9, .1, 0xa9683f, a, .45, b + .93, g); };
    hut(-3.6, -2, 0xfff0cf, 0xf08a4b); hut(3.6, -2, 0xe6f0ff, 0x4aa8e0); if (!sky) hut(0, -3, 0xffe3ee, 0xf2709c);
    for (const a of [-6, 6]) { cyl(.18, .24, 1.6, 0xa9754a, a, .8, -.6, g); ball(1, sea ? 0x4cbc6c : 0xffb3cb, a, 2.1, -.6, g).scale.y = sea ? .5 : 1; }
    if (sky) rainbow(g, 0, 0, -4, .9);
    const sign = label(lands.SIGN[town], false, 0xf08a4b); sign.material.map.repeat.y = .64; sign.material.map.offset.y = .36; sign.scale.set(5.2, 1.07, 1); sign.position.set(0, sky ? 4.6 : 5.4, 0); g.add(sign);
    return g;
  }

  function travel(kind, from, to, on) {
    if (kind === 'sub') { // 潛水艇：玩法在 dive.js
      host.querySelector('#fade').classList.add('on'); walk = null;
      trip = makeDive({ T, mesh, box, cyl, ball, cone, dome, group, face, label, host, dolls: lastDolls, aspect: cam.aspect }, to === 'deep', on);
      return;
    }
    if (kind === 'train' || kind === 'rocket') { // 玩法在 lands.js
      walk = null; trip = lands[kind]({ host, dolls: lastDolls, aspect: cam.aspect, from, to, on, bg: airBg });
      return;
    }
    const nt = Object.keys(NEWTOWNS).find(t => NEWTOWNS[t].kind === kind);
    if (nt) { walk = null; trip = newLands[nt].ride({ host, dolls: lastDolls, aspect: cam.aspect, from, to, on, bg: airBg }); return; }
    const plane = kind === 'plane', DIST = plane ? 96 : 66, BOARD = 3, RIDE = (plane ? 11 : 10) / (1 + .05 * (Meteor.lv() - 1)), SKY = 9;
    const s = new T.Scene(); s.background = airBg;
    s.add(new T.HemisphereLight(0xffffff, 0xffd9b0, 2.1)); const l = new T.DirectionalLight(0xfff0d8, 1.5); l.position.set(-6, 14, 12); s.add(l);
    const c = new T.PerspectiveCamera(32, cam.aspect, .1, 300), moves = [];
    const y0 = from === 'sky' ? SKY : 0, y1 = to === 'sky' ? SKY : 0;

    const sea = cyl(150, 150, .3, 0x4fc3e8, DIST / 2, -.75, -40, s, 48, false); sea.receiveShadow = false;
    for (let i = 0; i < 90; i++) {
      const x = -25 + i / 90 * (DIST + 50), z = 7 - (i * 7 % 34), w = box(1.6, .05, .16, 0xd8f6ff, x, -.55, z, s, false);
      moves.push(t => { w.position.x = x + Math.sin(t * 1.3 + i) * .7; });
    }
    // 船靠在小島右邊／左邊；飛機在島上起降
    isle(s, plane ? 0 : -9.5, y0, from); isle(s, plane ? DIST : DIST + 9.5, y1, to);
    if (plane) for (const [x, y] of [[0, y0], [DIST, y1]]) { box(17, .06, 2.6, 0x8d93a5, x, y + .03, 0, s, false); for (let i = -3; i <= 3; i++) box(1.1, .04, .2, 0xffffff, x + i * 2.2, y + .08, 0, s, false); }
    else for (const x of [-3.9, DIST + 3.9]) for (let i = 0; i < 4; i++) box(.7, .14, 2.2, i % 2 ? 0xc99a62 : 0xb8854f, x - 1.2 + i * .75, .12, 0, s);

    // 沿路的風景
    for (let i = 0; i < (plane ? 26 : 12); i++) { const x = -10 + i * (DIST + 20) / (plane ? 26 : 12), y = plane ? 3 + (i * 5 % 11) : 9 + i % 3, cl = cloud(s, x, y, plane ? -7 - (i % 4) * 3 : -22, plane ? .9 + i % 3 * .4 : 1.6); moves.push(t => cl.position.x = x + Math.sin(t * .4 + i) * .8); }
    if (plane) {
      rainbow(s, DIST * .5, 5, -16, 1.7);
      [[.3, 0xff6b8b], [.62, 0x8fdc6a], [.74, 0xc79bff]].forEach(([k, col], i) => {
        const b = group(s, DIST * k, 10, -5); ball(1.5, col, 0, 0, 0, b).scale.y = 1.15; face(b, 0, .1, 1.45, .8);
        box(.9, .6, .9, 0xa9683f, 0, -2.5, 0, b); for (const q of [-.4, .4]) box(.04, 1.2, .04, 0x8a5a36, q, -1.8, 0, b);
        moves.push(t => b.position.y = 10 + i + Math.sin(t * .9 + i) * .6);
      });
    } else {
      for (let i = 0; i < 4; i++) { // 海豚
        const d = group(s, 15 + i * 12, 0, i % 2 ? -3.2 : -5); ball(.6, 0x6fa8d8, 0, 0, 0, d).scale.set(1.9, .85, .8); cone(.25, .7, 0x6fa8d8, -.1, .6, 0, d, 4).scale.z = .3;
        const tl = cone(.5, .6, 0x6fa8d8, -1.3, 0, 0, d, 4); tl.rotation.z = -Math.PI / 2; tl.scale.x = .5; ball(.09, 0x222222, .7, .1, .42, d, false); ball(.22, 0xffffff, .95, -.1, 0, d, false).scale.set(1.5, .7, 1);
        const x = d.position.x; moves.push(t => { const k = (t * .45 + i * .3) % 1; d.visible = k < .75; const a = k / .75 * Math.PI; d.position.set(x - 2 + k * 6, Math.sin(a) * 2.6 - 1, d.position.z); d.rotation.z = Math.cos(a) * .9; });
      }
      [[22, 0xff6b6b], [44, 0xffd23f]].forEach(([x, col], i) => { const b = group(s, x, -.4, 5); cone(.6, 1.6, col, 0, .8, 0, b); cyl(.7, .7, .3, 0xffffff, 0, .1, 0, b); moves.push(t => b.rotation.z = Math.sin(t * 2 + i) * .18); });
      [[20, -13], [37, -16], [52, -12]].forEach(([x, z], i) => { dome(2.4, 0xffe4a8, x, -.7, z, s).scale.y = .4; cyl(.16, .22, 2, 0xa9754a, x, 1, z, s); ball(1.1, 0x4cbc6c, x, 2.2, z, s).scale.y = .5; });
    }
    for (let i = 0; i < 5; i++) { // 海鷗
      const b = group(s), w = [-1, 1].map(q => { const g = group(b); ball(.5, 0xffffff, 0, 0, q * .45, g, false).scale.set(.45, .12, 1); return g; }); ball(.25, 0xffffff, 0, 0, 0, b, false).scale.x = 1.7;
      const x = 12 + i * DIST / 6; moves.push(t => { b.position.set(x + t * 1.2, (plane ? 12 : 6) + Math.sin(t + i) * .5, -3); w.forEach((g, q) => g.rotation.x = (q ? 1 : -1) * Math.sin(t * 7 + i) * .5); });
    }

    // 船／飛機和乘客
    const v = plane ? planeModel(s) : boatModel(s), base = plane ? 1.8 : .55, seats = v.userData.seats;
    const riders = lastDolls.map((d, i) => { const m = Dolls.model(d.doll, d.wear); m.scale.setScalar(plane ? .78 : .95); v.add(m); return m; });
    const height = k => plane ? y0 + (y1 - y0) * ease((k - .1) / .8) + 7 * ease((k - .1) / .25) * (1 - ease((k - .68) / .24)) : 0;

    // 路上的星星，點到就撿起來
    const stars = [], shp = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .3 : .62; shp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < 8; i++) {
      const k = .2 + i * .085, g = group(s, DIST * k, 0, 1.5), y = height(k) + (plane ? 1.8 : 4.4) + (i % 2 ? 1.6 : plane ? -2.4 : .2) + (plane ? 1.6 : 0);
      mesh(new T.ExtrudeGeometry(shp, { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }), 0xffd23f, 0, 0, 0, g).material = new T.MeshLambertMaterial({ color: 0xffd23f, emissive: 0xd08a00, emissiveIntensity: .45 });
      const h = new T.Mesh(new T.SphereGeometry(1.35, 8, 8), new T.MeshBasicMaterial({ visible: false })); g.add(h); h.userData.g = g; stars.push(h); const sway = Meteor.dress(g);
      moves.push(t => { g.position.y = y + sway(t); g.rotation.y = Math.sin(t * 2.4 + i) * .7; if (g.userData.got) { g.scale.multiplyScalar(.86); g.position.y += (1 - g.scale.x) * 2; } });
    }

    for (let i = 0; i < Meteor.traps(); i++) { // 刺刺球：點到會少 1 顆
      const j = 1.5 + i * 2, k = .2 + j * .085, g = Meteor.trap(), y = height(k) + (plane ? 4.6 : 5.6); g.position.set(DIST * k, y, 1.5); s.add(g);
      const h = new T.Mesh(new T.SphereGeometry(1.05, 8, 8), new T.MeshBasicMaterial({ visible: false })); g.add(h); h.userData.g = g; g.userData.trap = true; stars.push(h);
      moves.push(t => { g.position.y = y + Math.sin(t * 1.6 + i) * .5; g.rotation.z = Math.sin(t * 3 + i) * .2; if (g.userData.got) g.scale.multiplyScalar(.86); });
    }
    let start = 0, hop = -9, count = 0, blown = false, over = false;
    const fade = host.querySelector('#fade'); fade.classList.add('on');
    trip = {
      scene: s, cam: c,
      tap(x, y) {
        ray.setFromCamera(new T.Vector2(x, y), c);
        const hit = ray.intersectObjects(stars.filter(h => !h.userData.g.userData.got))[0];
        if (hit) { const g = hit.object.userData.g, w = g.userData.trap ? -1 : Meteor.pick(g); g.userData.got = true; count = Math.max(0, count + w); on.star(count, w); } else on.tap();
        hop = performance.now() / 1000;
      },
      finish() { if (over) return; over = true; on.done(count); },
      debug: () => ({ stars, k: DIST, x: v.position.x }),
      step(now) {
        start = start || now;
        const t = (now - start) / 1000, k = clamp((t - BOARD) / RIDE), go = ease(k);
        if (t > .1 && fade.lit !== s) { fade.lit = s; fade.classList.remove('on'); }
        if (t > BOARD - .3 && !blown) { blown = true; on.engine(); }
        moves.forEach(f => f(t)); v.userData.spin(t > BOARD - .8 || !plane ? t : 0);
        const y = height(go), slope = plane ? Math.atan2(height(Math.min(1, go + .01)) - height(Math.max(0, go - .01)), DIST * .02) : 0;
        const calm = k <= 0 || k >= 1;
        v.position.set(DIST * go, base + y + Math.sin(t * 2) * (plane ? (calm ? 0 : .15) : .12), 0);
        v.rotation.z = plane ? slope : Math.sin(t * 1.6) * .045;
        v.rotation.x = plane && !calm ? Math.sin(t * 1.1) * .06 : 0;
        riders.forEach((m, i) => {
          const [sx, sy, sz] = seats[i], b = clamp((t - .7 - i * .8) / .9), wait = Math.abs(Math.sin(t * 5 + i)) * .2;
          const jump = clamp((now / 1000 - hop - i * .1) / .6);
          m.position.set(-5.6 + i * 1.3 + (sx + 5.6 - i * 1.3) * b, (plane ? -1.7 : -.35) * (1 - b) + sy * b + Math.sin(b * Math.PI) * 2.4 + (b < 1 ? wait * (1 - b) : Math.sin(jump * Math.PI) * .9), sz + (1 - b) * .4);
          m.rotation.y = b < 1 ? 1.1 * (1 - b) + .45 * b : .45;
          m.userData.arms.forEach((a, q) => a.rotation.z = (q ? 1 : -1) * (b >= 1 ? 2.3 + Math.sin(t * 7 + i + q) * .3 : .5));
        });
        const far = Math.max(1, 1.5 / c.aspect), near = k < .12 || k > .9 ? 0 : 1;
        trip.zoom = (trip.zoom ?? 0) + (near - (trip.zoom ?? 0)) * .03;
        c.position.set(v.position.x + 1.2, y + 4.6 + trip.zoom * .8, (19 + trip.zoom * 3) * far); c.lookAt(v.position.x + 1.2, y + 2.6, 0);
        if (t > BOARD + RIDE + .6) fade.classList.add('on');
        if (t > BOARD + RIDE + 1.2) this.finish();
      },
    };
    walk = null;
  }

  // 慶祝煙火
  function celebrate(seconds = 3) { party = seconds; }
  function burst() {
    const x = (Math.random() - .5) * 20, y = 6 + Math.random() * 3, z = -5 + Math.random() * 5;
    const color = RAINBOW[Math.floor(Math.random() * 5)];
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2, sp = 3 + Math.random() * 2;
      const m = new T.Mesh(new T.SphereGeometry(.16, 6, 6), new T.MeshBasicMaterial({ color }));
      m.position.set(x, y, z); scene.add(m);
      sparks.push({ m, v: new T.Vector3(Math.cos(a) * sp, Math.sin(a) * sp, Math.random() - .5), life: 1.1 });
    }
  }

  let last = 0, next = 0;
  function frame(now) {
    if (!on) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (trip) { trip.step(now, dt); renderer.render(trip ? trip.scene : scene, trip ? trip.cam : cam); requestAnimationFrame(frame); return; }
    const t = (now - t0) / 1000;
    anims[town].forEach(f => f(t)); if (roots.air.visible) anims.air.forEach(f => f(t));
    Object.values(shops).forEach((s, k) => {
      if ((s.town || 'home') !== town) return;
      s.owner.userData.arms[1].rotation.z = 2.5 + Math.sin(t * 6 + k) * .35; // 店主揮手
      s.owner.position.y = .14 + (s.ready ? Math.abs(Math.sin(t * 3 + k)) * .3 : 0);
    });
    if (walk) {
      const k = Math.min(1, (now - (walk.start ??= now)) / 1300);
      walkers.forEach((w, i) => {
        w.position.lerpVectors(walk.from[i], walk.to[i], k);
        w.position.y = Math.abs(Math.sin(k * Math.PI * 5 + i)) * .8;
        w.rotation.y = k < 1 ? Math.atan2(walk.to[i].x - walk.from[i].x, walk.to[i].z - walk.from[i].z) : 0;
      });
      if (k >= 1) { const done = walk.done; walk = null; done(); }
    } else walkers.forEach((w, i) => w.position.y = Math.abs(Math.sin(t * 2.5 + i * 1.5)) * .18);
    if (party > 0) { party -= dt; if ((next -= dt) <= 0) { next = .45; burst(); } }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.m.position.addScaledVector(p.v, dt); p.v.y -= 4 * dt; p.v.multiplyScalar(.97);
      p.m.scale.setScalar(Math.max(.01, p.life));
      if ((p.life -= dt) <= 0) { scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); sparks.splice(i, 1); }
    }
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }

  return { init, open, close, visit, visitHome, goTo, celebrate, travel, skip: () => trip && trip.finish(), now: () => trip, STEPS };
})();
