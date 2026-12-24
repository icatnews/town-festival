/* 小鎮玩偶（大頭娃娃版）和所有配件。也能畫成透明背景的圖片 */
'use strict';
const Dolls = (() => {
  const T = THREE;
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c }));
  function mesh(geo, c, x, y, z, p) { const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); p.add(m); return m; }
  const box = (w, h, d, c, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, n = 20) => mesh(new T.CylinderGeometry(a, b, h, n), c, x, y, z, p);
  const ball = (r, c, x, y, z, p, n = 20) => mesh(new T.SphereGeometry(r, n, Math.max(8, n - 4)), c, x, y, z, p);
  const cone = (r, h, c, x, y, z, p, n = 20) => mesh(new T.ConeGeometry(r, h, n), c, x, y, z, p);
  const ring = (r, t, c, x, y, z, p, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 10, 28, arc), c, x, y, z, p);
  const capsule = (r, l, c, x, y, z, p) => mesh(new T.CapsuleGeometry(r, l, 6, 14), c, x, y, z, p);
  const group = (p, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };
  function shape(points, c, x, y, z, p, depth = .06) {
    const s = new T.Shape(); points(s);
    return mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2, curveSegments: 14 }), c, x, y, z, p);
  }
  const heart = (s, c, x, y, z, p) => shape(h => { h.moveTo(0, -s); h.bezierCurveTo(-s * 1.6, 0, -s * .8, s * 1.2, 0, s * .4); h.bezierCurveTo(s * .8, s * 1.2, s * 1.6, 0, 0, -s); }, c, x, y, z, p);
  const star = (s, c, x, y, z, p) => shape(h => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? s * .48 : s; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }, c, x, y, z, p);

  /* ---------- 角色 ---------- */
  const KIDS = [
    { skin: 0xffe1cc, hair: 0x3a2620, shirt: 0xff7f9f, pants: 0x6a78b8, style: 'long', own: { head: 'bow' } },
    { skin: 0xfbd0aa, hair: 0x4a3224, shirt: 0x4aa8e8, pants: 0x3d4a63, style: 'short', own: { head: 'cap' } },
    { skin: 0xffdcbc, hair: 0x241c1a, shirt: 0x62c274, pants: 0x4a5a78, style: 'short', own: { face: 'glasses' } },
    { skin: 0xffe1cc, hair: 0x6b4030, shirt: 0xc596ee, pants: 0x7a7ac0, style: 'twin', own: {} },
    { skin: 0xfbd0aa, hair: 0x33282a, shirt: 0xffc53a, pants: 0x8a6a48, style: 'curly', own: { head: 'strawhat' } },
    { skin: 0xffb45c, shirt: 0xff8f6b, pants: 0xffa64d, animal: 'cat', own: {} },
    { skin: 0xfff4ee, shirt: 0x8fd0ff, pants: 0xf2e4de, animal: 'bunny', own: {} },
    { skin: 0xc48a5c, shirt: 0x8ed081, pants: 0xb47a4e, animal: 'bear', own: {} },
  ];
  const OWNERS = {
    mai: { skin: 0xffdcbc, hair: 0x6b4128, shirt: 0xf2a65a, pants: 0x8a5a36, style: 'bun', own: { body: 'apron' } },
    zhou: { skin: 0xf2c39c, hair: 0xe4e4e4, shirt: 0x6d8fb9, pants: 0x55504a, style: 'short', own: {} },
    he: { skin: 0xe8b08a, hair: 0x4a3526, shirt: 0x8fbf5a, pants: 0x7a6248, style: 'short', own: { head: 'strawhat' } },
    mi: { skin: 0xffdcbc, hair: 0x5a4640, shirt: 0x5bc5c0, pants: 0x55504a, style: 'bun', own: { body: 'apron' } },
    zhang: { skin: 0xff9a8a, shirt: 0xffffff, pants: 0xff9a8a, animal: 'octo', own: { head: 'chef', body: 'apron' } },
    bei: { skin: 0xffe1cc, hair: 0x4fb8b0, shirt: 0xc79bff, pants: 0x4fb8b0, style: 'long', own: { head: 'pearlCrown' } },
    chuan: { skin: 0xe8b08a, hair: 0x3a2a24, shirt: 0xc0433a, pants: 0x3d3a4a, style: 'short', own: { head: 'pirate', face: 'mustache' } },
    gui: { skin: 0xa8e08a, shirt: 0xffe27a, pants: 0xa8e08a, animal: 'turtle', own: { back: 'turtleShell', face: 'glasses' } },
    sha: { skin: 0x7fb0d8, shirt: 0xb08050, pants: 0x7fb0d8, animal: 'shark', own: { head: 'detective' } },
    li: { skin: 0xfff4ee, shirt: 0xff8fb8, pants: 0xf2e4de, animal: 'bunny', own: { head: 'giftbox' } },
    wa: { skin: 0xfbd0aa, hair: 0x4a3224, shirt: 0x3f8fc0, pants: 0x4a5a78, style: 'short', own: { head: 'propeller', body: 'overalls' } },
    gua: { skin: 0x7fd066, shirt: 0xffd23f, pants: 0x7fd066, animal: 'bear', own: { head: 'strawhat' } },
    pi: { skin: 0xffb45c, shirt: 0xffffff, pants: 0xffa64d, animal: 'cat', own: { head: 'chef', body: 'apron' } },
    ping: { skin: 0xc48a5c, shirt: 0x9a7ad6, pants: 0xb47a4e, animal: 'bear', own: { face: 'glasses' } },
    tian: { skin: 0xfff4ee, shirt: 0xff9a3d, pants: 0xf2e4de, animal: 'bunny', own: { head: 'strawhat', body: 'overalls' } },
    bu: { skin: 0xf6d9b8, shirt: 0xff9ec4, pants: 0xe8c49c, animal: 'cat', own: { head: 'bow', body: 'apron' } },
    feng: { skin: 0xfbd0aa, hair: 0x5a3a28, shirt: 0x5fc0ee, pants: 0x4a5a78, style: 'curly', own: { back: 'cape' } },
    mian: { skin: 0xffe3cc, shirt: 0xffffff, pants: 0xffffff, animal: 'sheep', own: {} },
    niu: { skin: 0xffffff, shirt: 0xd9534a, pants: 0xffffff, animal: 'cow', own: { body: 'overalls' } },
    bot: { skin: 0xc8d4e4, shirt: 0x8fa4c4, pants: 0x7f8fa8, animal: 'robot', own: {} },
    dou: { skin: 0xffe1cc, hair: 0x2f3a6a, shirt: 0x6c8cff, pants: 0x4a5a9a, style: 'twin', own: { face: 'glasses' } },
    huo: { skin: 0xffb45c, shirt: 0xffffff, pants: 0xffa64d, animal: 'cat', own: { body: 'space' } },
    ali: { skin: 0x9fe88a, shirt: 0xb8a4f0, pants: 0x9fe88a, animal: 'alien', own: {} },
    lian: { skin: 0xffe1cc, hair: 0x7a5fd0, shirt: 0xffd23f, pants: 0x5a4bb0, style: 'long', own: { head: 'wizard', body: 'robe' } },
    qin: { skin: 0xffe1cc, hair: 0x8a3f5a, shirt: 0xff8fb8, pants: 0x6a5a80, style: 'twin', own: { head: 'flowers' } },
    zhong: { skin: 0xf2c39c, hair: 0xf0f0f0, shirt: 0x4aa8a0, pants: 0x55504a, style: 'curly', own: { face: 'glasses' } },
    xin: { skin: 0xe8b08a, hair: 0x33282a, shirt: 0x4caf6a, pants: 0x3d4a63, style: 'short', own: { head: 'cap', back: 'backpack' } },
    ji: { skin: 0xffdcbc, hair: 0x7a4a28, shirt: 0xff9a3d, pants: 0x4a5a78, style: 'curly', own: { body: 'overalls' } },
    hai: { skin: 0xe8b08a, hair: 0x5a4640, shirt: 0xffffff, pants: 0x2f4f8f, style: 'short', own: { body: 'sailor', head: 'cap', face: 'mustache' } },
    lulu: { skin: 0xffc4d6, shirt: 0xffd23f, pants: 0xffb0c8, animal: 'cat', own: { head: 'party' } },
    momo: { skin: 0xfff4ee, shirt: 0xff9ec4, pants: 0xf2e4de, animal: 'bunny', own: { head: 'bow', body: 'dress' } },
    dada: { skin: 0xffe1cc, hair: 0x6b4030, shirt: 0x4aa8e0, pants: 0x3d4a63, style: 'twin', own: { head: 'cap', back: 'balloon' } },
    popo: { skin: 0xf0c89a, shirt: 0xffffff, pants: 0xe0b888, animal: 'bear', own: { head: 'chef', body: 'apron' } },
    coco: { skin: 0xe8b08a, hair: 0xff8a3a, shirt: 0xe5484d, pants: 0x3d3a4a, style: 'curly', own: { face: 'sunglasses', back: 'cape' } },
    dodo: { skin: 0x8fd06a, shirt: 0xffb03a, pants: 0x8fd06a, animal: 'dino', own: { back: 'backpack' } },
    feifei: { skin: 0xffa8c0, shirt: 0xb08050, pants: 0xffa8c0, animal: 'dino', spike: 0xc79bff, own: { head: 'detective' } },
    didi: { skin: 0xffdcbc, hair: 0x4a3224, shirt: 0xf0a03a, pants: 0x55504a, style: 'short', own: { head: 'fireHelm', body: 'overalls' } },
    paipai: { skin: 0xffb06a, shirt: 0xffffff, pants: 0xffb06a, animal: 'dino', spike: 0xe2574c, own: { head: 'chef', body: 'apron' } },
    dandan: { skin: 0x8fd8d0, shirt: 0xffe27a, pants: 0x8fd8d0, animal: 'dino', spike: 0xff8fb0, own: { head: 'bow' } },
    zhizhi: { skin: 0xa8c8f0, shirt: 0x4a86d8, pants: 0x7f9ac0, animal: 'robot', own: { back: 'jetpack' } },
    quanquan: { skin: 0xd8c4f4, shirt: 0x9a7ad6, pants: 0xa890d0, animal: 'robot', own: { head: 'wizard' } },
    fenfen: { skin: 0xffe1cc, hair: 0xf2a65a, shirt: 0xffd23f, pants: 0x4a5a78, style: 'bun', own: { body: 'overalls' } },
    chongchong: { skin: 0xfbd0aa, hair: 0x33282a, shirt: 0x5fae4f, pants: 0x3d4a63, style: 'curly', own: { face: 'glasses', head: 'beeAntenna', back: 'beeWings' } },
    lunlun: { skin: 0xf4b890, shirt: 0xe2703f, pants: 0xb08070, animal: 'robot', own: { body: 'overalls' } },
    bingbing: { skin: 0xe4f2ff, shirt: 0x4aa8e0, pants: 0xc4dcf2, animal: 'bunny', own: { head: 'beanie' } },
    nuannuan: { skin: 0xc98a5c, shirt: 0xffe9d6, pants: 0xb87a4c, animal: 'bear', own: { body: 'apron' } },
    qiqi: { skin: 0xffdcbc, hair: 0x8a4a2a, shirt: 0xe2574c, pants: 0x3d4a63, style: 'short', own: { head: 'cap', back: 'backpack' } },
    lengleng: { skin: 0xffe8dc, hair: 0x9fc4f0, shirt: 0x7f8fe0, pants: 0x5a6aa8, style: 'long', own: { face: 'glasses' } },
    gungun: { skin: 0xf4f7fc, shirt: 0x4fb8a4, pants: 0xdce6f2, animal: 'bear', own: { head: 'beanie' } },
    liangliang: { skin: 0xffb48a, shirt: 0xe0483e, pants: 0xffa87a, animal: 'cat', own: { head: 'lantern' } },
    momoo: { skin: 0xf2c39c, hair: 0xf0f0f0, shirt: 0x5a4a6a, pants: 0x3d3a4a, style: 'bun', own: { face: 'glasses', body: 'robe' } },
    zhaozhao: { skin: 0xffe1cc, hair: 0x3a2f3a, shirt: 0x4a86d8, pants: 0x4a5a78, style: 'short', own: { head: 'detective' } },
    chuanchuan: { skin: 0xffe1cc, hair: 0x33282a, shirt: 0xe0457a, pants: 0x8a3f5a, style: 'twin', own: { head: 'flowers', body: 'apron' } },
    shuoshuo: { skin: 0xe8b08a, hair: 0x5a3a7a, shirt: 0x9a6ad0, pants: 0x3d3a4a, style: 'curly', own: { head: 'party', back: 'cape' } },
    fufu: { skin: 0xffe27a, shirt: 0x3f9fdc, pants: 0xf2cf5a, animal: 'cat', own: { face: 'sunglasses' } },
    diandian: { skin: 0xffe1cc, hair: 0xffc53a, shirt: 0xffffff, pants: 0x4a5a78, style: 'curly', own: { face: 'goggles' } },
    yingying: { skin: 0xc4b8e8, shirt: 0x6a5a9a, pants: 0xa89ad4, animal: 'cat', own: { back: 'cape' } },
    xixi: { skin: 0xf0a8a0, shirt: 0xe0483e, pants: 0xd88a84, animal: 'robot', own: { back: 'backpack' } },
    lianlian: { skin: 0xff9a5c, shirt: 0x6fae4a, pants: 0xf28a4a, animal: 'cat', own: { head: 'hibisHat' } },
    jing: { skin: 0xffe1cc, hair: 0x262a38, shirt: 0x8b9fd8, pants: 0x52506a, style: 'long', own: { face: 'glasses' } },
  };

  /* ---------- 配件（id 對應 wardrobe.js） ---------- */
  const TOP = .6; // 頭頂高度（相對頭的中心）
  const HEAD = {
    ufoHat: h => { const g = group(h, 0, .72, 0); g.rotation.z = .12; ball(.95, 0x8f9be8, 0, 0, 0, g, 30).scale.set(1, .24, 1); ball(.45, 0xaef0ff, 0, .14, 0, g, 24).scale.y = .95; ring(.93, .05, 0x5a5fc0, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * .785; ball(.09, [0xffd23f, 0xff8fc0, 0x8fe08a][i % 3], Math.sin(a) * .8, -.1, Math.cos(a) * .8, g, 10); } },
    planetHat: h => { const g = group(h, .1, .98, 0); ball(.5, 0xffa86b, 0, 0, 0, g, 28); for (const [y, r] of [[.17, .475], [-.13, .488]]) ring(r, .03, 0xffd9a8, 0, y, 0, g).rotation.x = Math.PI / 2; const o = ring(.78, .07, 0x9b8cf0, 0, 0, 0, g); o.rotation.set(1.25, .3, 0); star(.13, 0xffe14d, .62, .42, .1, g); },
    auroraCrown: h => { const g = group(h, 0, .55, 0); cyl(.62, .58, .16, 0xe8ecff, 0, 0, 0, g, 32); for (let i = 0; i < 9; i++) { const a = (i - 4) * .4, c = cone(.11, .85 - Math.abs(i - 4) * .11, [0x7df0c0, 0x7fd8ff, 0xb49cff, 0xff9ee0][i % 4], Math.sin(a) * .56, .45 - Math.abs(i - 4) * .05, Math.cos(a) * .56, g, 6); c.rotation.set(Math.cos(a) * .15, 0, -Math.sin(a) * .25); } star(.17, 0xffffff, 0, .04, .6, g); },
    beanie: h => { mesh(new T.SphereGeometry(.86, 28, 14, 0, Math.PI * 2, 0, 1.3), 0x5fb8f0, 0, .1, -.02, h); ring(.8, .13, 0xffffff, 0, .3, 0, h).rotation.x = Math.PI / 2; ball(.2, 0xffffff, 0, 1.05, 0, h); for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; ball(.055, 0xffffff, Math.sin(a) * .7, .6, Math.cos(a) * .7 - .02, h, 8); } },
    cocoaHat: h => { const g = group(h, 0, TOP - .08, 0); cyl(.4, .32, .55, 0xe2574c, 0, .24, 0, g, 28); cyl(.36, .36, .06, 0x7a4a2e, 0, .5, 0, g, 28); ring(.17, .06, 0xe2574c, .46, .24, 0, g); for (const [x, z] of [[-.12, .08], [.13, .02], [0, -.14]]) box(.16, .12, .16, 0xffffff, x, .56, z, g).rotation.y = x * 5; for (const s of [-1, 1]) ball(.035, 0x33241f, s * .12, .28, .37, g, 8); },
    starBand: h => { ring(.84, .05, 0x5a5fc0, 0, .02, 0, h, Math.PI).rotation.set(0, 0, 0); for (const s of [-1, 1]) { const a = capsule(.022, .34, 0x5a5fc0, s * .4, .95, 0, h); a.rotation.z = -s * .35; star(.24, s > 0 ? 0xffd23f : 0xff9ec4, s * .5, 1.24, 0, h); } },
    moonHat: h => { const g = group(h, 0, .5, 0); ball(.86, 0x5a5fc0, 0, -.02, -.04, g).scale.y = .68; ring(.82, .11, 0xffffff, 0, -.14, 0, g).rotation.x = Math.PI / 2; const t = cone(.42, .95, 0x5a5fc0, .42, .55, -.08, g, 22); t.rotation.z = -1; const e = ball(.15, 0xffe9a0, .84, .74, -.08, g, 14); for (const [x, y, z] of [[-.38, .32, .62], [.2, .24, .74], [0, .5, .42]]) star(.11, 0xffe9a0, x, y, z, g); },
    cometCrown: h => { const g = group(h, 0, .62, 0); cyl(.6, .56, .2, 0xffd23f, 0, 0, 0, g, 32); for (let i = 0; i < 7; i++) { const a = (i - 3) * .48, big = i === 3; star(big ? .32 : .17, big ? 0xff9ec4 : i % 2 ? 0x8fd8ff : 0xffe9a0, Math.sin(a) * .56, big ? .36 : .22, Math.cos(a) * .56 - .02, g); } for (const [x, c] of [[-.28, 0x8fd8ff], [0, 0xff6b8b], [.28, 0x8fd8ff]]) ball(.055, c, x, 0, Math.sqrt(.35 - x * x), g, 10); },
    lionHat: h => { const g = group(h, 0, .5, .02); ball(.84, 0xe0483e, 0, -.05, -.05, g).scale.y = .7; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ball(.13, i % 2 ? 0xffd23f : 0xffffff, Math.sin(a) * .82, -.1, Math.cos(a) * .8 - .03, g, 10); } for (const s of [-1, 1]) { ball(.17, 0xffffff, s * .26, .22, .62, g, 16); ball(.085, 0x33241f, s * .26, .23, .77, g, 10); ball(.16, 0xffd23f, s * .62, .42, -.05, g, 12); } ball(.13, 0x6fd07a, 0, .1, .8, g, 12); cone(.1, .3, 0xffd23f, 0, .62, .1, g, 12); },
    hibisHat: h => { const g = group(h, .42, .5, .34); g.rotation.set(.5, .5, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257; ball(.17, 0xff5f8a, Math.sin(a) * .18, Math.cos(a) * .18, 0, g, 14).scale.z = .4; } ball(.09, 0xffd23f, 0, 0, .08, g, 10); for (const s of [-1, 1]) { const l = ball(.2, 0x57b25a, s * .3, -.12, -.06, g, 12); l.scale.set(1.2, .5, .25); l.rotation.z = -s * .4; } ring(.6, .045, 0x57b25a, 0, .38, 0, h).rotation.x = Math.PI / 2; },
    circusHat: h => { cyl(.62, .62, .06, 0x3a2f4a, 0, TOP - .08, 0, h, 30); cyl(.42, .38, .6, 0xe5484d, 0, TOP + .22, 0, h, 28); cyl(.4, .4, .14, 0xffd23f, 0, TOP + .02, 0, h, 28); star(.12, 0xffffff, 0, TOP + .3, .42, h); },
    popcornHat: h => { for (let i = 0; i < 12; i++) mesh(new T.CylinderGeometry(.5, .4, .44, 3, 1, false, i * Math.PI / 6, Math.PI / 6), i % 2 ? 0xe8584c : 0xffffff, 0, TOP + .1, 0, h); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .42 * Math.sqrt(i / 16); ball(.13, i % 3 ? 0xfff3c4 : 0xffe08a, Math.cos(a) * r, TOP + .38 + (.42 - r) * .4, Math.sin(a) * r, h, 10); } },
    skullHat: h => { const s = mesh(new T.SphereGeometry(.76, 26, 12, 0, Math.PI * 2, 0, 1.15), 0xfff6e0, 0, .05, 0, h); s.castShadow = true; for (const q of [-1, 1]) { ball(.12, 0x5a4332, q * .24, .52, .52, h, 12).scale.z = .4; cone(.12, .4, 0xf0e0bc, q * .42, .82, -.05, h).rotation.z = -q * .4; } for (let i = 0; i < 5; i++) cone(.05, .14, 0xffffff, -.28 + i * .14, .3, .68, h, 8).rotation.x = Math.PI; },
    bow: h => { for (const s of [-1, 1]) ball(.17, 0xff4f7b, .28 + s * .16, .58, .12, h).scale.set(1.2, .85, .6); ball(.08, 0xff86a5, .28, .58, .17, h); },
    cap: h => { mesh(new T.SphereGeometry(.74, 24, 10, 0, Math.PI * 2, 0, 1.12), 0x3f72d5, 0, .04, 0, h); capsule(.1, .42, 0x3f72d5, 0, .34, .72, h).rotation.z = Math.PI / 2; ball(.07, 0xffffff, 0, .8, 0, h); },
    strawhat: h => { cyl(.92, .92, .07, 0xf0cc72, 0, .44, -.04, h, 32); mesh(new T.SphereGeometry(.57, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xf0cc72, 0, .44, -.04, h).scale.y = .85; cyl(.58, .58, .11, 0xe4685a, 0, .52, -.04, h, 32); },
    party: h => { cone(.34, .7, 0x6bc5ff, 0, TOP + .32, 0, h); ball(.12, 0xffd23f, 0, TOP + .7, 0, h); for (const [a, y] of [[0, .2], [2.1, .35], [4.2, .15]]) ball(.055, 0xff6b8b, Math.sin(a) * .25, TOP + y, Math.cos(a) * .25, h); },
    catEars: h => { for (const s of [-1, 1]) { const e = group(h, s * .4, .55, 0); e.rotation.z = -s * .35; cone(.22, .42, 0x4a3a3a, 0, .1, 0, e, 4); cone(.12, .26, 0xff9db5, 0, .08, .11, e, 4); } },
    bunny: h => { for (const s of [-1, 1]) { const e = group(h, s * .24, .6, 0); e.rotation.z = -s * .18; capsule(.13, .55, 0xffffff, 0, .36, 0, e); capsule(.065, .4, 0xff9db5, 0, .36, .09, e); } },
    strawberry: h => { const b = mesh(new T.SphereGeometry(.7, 28, 12, 0, Math.PI * 2, 0, 1.15), 0xff5566, 0, .1, -.02, h); b.scale.y = 1.12; for (let i = 0; i < 9; i++) { const a = i * 2.4, k = .45 + (i % 3) * .2; ball(.035, 0xfff2a0, Math.sin(a) * Math.sin(k) * .71, .1 + Math.cos(k) * .79, Math.cos(a) * Math.sin(k) * .71, h, 8); } for (let i = 0; i < 5; i++) { const l = cone(.11, .3, 0x4cbc6c, Math.sin(i * 1.256) * .16, .92, Math.cos(i * 1.256) * .16, h, 6); l.rotation.set(Math.cos(i * 1.256) * 1.3, 0, -Math.sin(i * 1.256) * 1.3); } },
    flowers: h => { const g = group(h, 0, .4, 0); g.rotation.x = -.12; ring(.56, .05, 0x57b25a, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i * .628; ball(.12, [0xff8fb0, 0xffffff, 0xffd23f, 0xc79bff][i % 4], Math.sin(a) * .57, .02, Math.cos(a) * .57, g, 10); } },
    chef: h => { cyl(.4, .36, .34, 0xffffff, 0, TOP + .1, -.02, h); ball(.46, 0xffffff, 0, TOP + .38, -.02, h).scale.y = .72; },
    propeller: h => { mesh(new T.SphereGeometry(.69, 24, 10, 0, Math.PI * 2, 0, 1), 0xff5a55, 0, .06, 0, h); cyl(.03, .03, .26, 0xffd23f, 0, .84, 0, h); for (const s of [-1, 1]) ball(.17, s < 0 ? 0x4aa8e0 : 0x4cbc6c, s * .2, .97, 0, h).scale.set(1.3, .2, .6); ball(.06, 0xffd23f, 0, .98, 0, h); },
    halo: h => { ring(.36, .065, 0xffe14d, 0, 1.02, 0, h).rotation.x = Math.PI / 2 - .25; },
    crown: h => { cyl(.4, .38, .24, 0xffc21f, 0, TOP + .08, 0, h, 24); for (let i = 0; i < 6; i++) { const a = i * 1.047; cone(.11, .3, 0xffc21f, Math.sin(a) * .31, TOP + .32, Math.cos(a) * .31, h, 8); ball(.05, 0xfff3b0, Math.sin(a) * .31, TOP + .49, Math.cos(a) * .31, h, 8); } ball(.085, 0xff4f6b, 0, TOP + .08, .4, h); },
    shark: h => { const b = mesh(new T.SphereGeometry(.73, 28, 14, 0, Math.PI * 2, 0, 1.2), 0x6f9ec4, 0, .08, -.04, h); b.scale.y = 1.1; cone(.2, .46, 0x6f9ec4, 0, .98, -.15, h, 4).rotation.x = -.45; for (const s of [-1, 1]) { ball(.085, 0xffffff, s * .3, .6, .52, h); ball(.045, 0x222228, s * .3, .6, .59, h); } for (let i = -3; i <= 3; i++) cone(.055, .13, 0xffffff, i * .13, .33 - Math.abs(i) * .012, .63 - Math.abs(i) * .035, h, 4).rotation.x = Math.PI; },
    croissant: h => { for (let i = -2; i <= 2; i++) ball(.25 - Math.abs(i) * .05, i % 2 ? 0xe9a54a : 0xf6bd62, i * .25, TOP + .16 - i * i * .045, 0, h).scale.set(1, .85, 1); },
    apple: h => { ball(.33, 0xff5a55, 0, TOP + .24, 0, h).scale.set(1.1, .95, 1); cyl(.025, .03, .18, 0x8a5a36, 0, TOP + .62, 0, h); ball(.11, 0x72c94f, .12, TOP + .63, 0, h).scale.set(1.4, .35, .8); },
    sunflower: h => { const g = group(h, -.42, .48, .3); g.rotation.set(-.4, -.45, 0); for (let i = 0; i < 10; i++) { const a = i * .628; ball(.12, 0xffd23f, Math.cos(a) * .22, Math.sin(a) * .22, 0, g, 10).scale.z = .4; } ball(.15, 0x9a5a2a, 0, 0, .05, g).scale.z = .6; },
    carrot: h => { const g = group(h, 0, TOP + .16, 0); g.scale.setScalar(.72); cone(.3, .75, 0xff8f3a, 0, .05, 0, g).rotation.z = Math.PI; for (const s of [-1, 0, 1]) capsule(.05, .26, 0x5fb84f, s * .12, .55, 0, g).rotation.z = -s * .45; },
    cowHorns: h => { mesh(new T.SphereGeometry(.7, 26, 12, 0, Math.PI * 2, 0, 1.05), 0xffffff, 0, .06, -.02, h); ball(.2, 0x4a3a36, .3, .62, .25, h).scale.set(1, .5, 1); ball(.16, 0x4a3a36, -.38, .55, -.05, h).scale.set(1, .5, 1); for (const s of [-1, 1]) { cone(.1, .36, 0xf0d8a8, s * .36, .82, 0, h, 12).rotation.z = -s * .4; ball(.16, 0xffffff, s * .74, .34, 0, h).scale.set(1.3, .6, .5); } },
    antenna: h => { ring(.66, .06, 0x7f8fa8, 0, .1, 0, h, Math.PI); for (const s of [-1, 1]) { cyl(.025, .025, .42, 0x7f8fa8, s * .26, .95, 0, h).rotation.z = -s * .25; ball(.1, s < 0 ? 0xff5a6a : 0x6fd07a, s * .32, 1.18, 0, h); cyl(.17, .17, .14, 0xff8f5a, s * .67, 0, 0, h).rotation.z = Math.PI / 2; } },
    galaxy: h => { mesh(new T.SphereGeometry(.71, 26, 12, 0, Math.PI * 2, 0, 1.05), 0x4a3f94, 0, .06, -.03, h); const r = ring(.85, .05, 0xffe27a, 0, .42, 0, h); r.rotation.x = Math.PI / 2 - .3; star(.2, 0xffe14d, 0, .72, .42, h); for (const [a, k] of [[1.2, .7], [2.4, .6], [4, .8], [5.2, .65]]) ball(.04, 0xffffff, Math.sin(a) * Math.sin(k) * .72, .06 + Math.cos(k) * .72, Math.cos(a) * Math.sin(k) * .72, h, 8); },
    rocketHat: h => { const g = group(h, 0, TOP + .32, 0); capsule(.2, .34, 0xffffff, 0, .1, 0, g); cone(.2, .3, 0xff5a55, 0, .5, 0, g); for (const s of [-1, 1]) cone(.1, .3, 0xff5a55, s * .22, -.1, 0, g, 4); ball(.08, 0x8fdcff, 0, .16, .17, g); cone(.11, .24, 0xffb03a, 0, -.27, 0, g).rotation.x = Math.PI; },
    lantern: h => { const g = group(h, 0, TOP + .3, 0); ball(.32, 0xff5a4a, 0, .05, 0, g).scale.y = 1.1; for (const y of [-.28, .38]) cyl(.15, .15, .09, 0xffd23f, 0, y, 0, g); for (const a of [-.5, 0, .5]) ring(.32, .015, 0xffd23f, 0, .05, 0, g).rotation.y = a; },
    rainbowHat: h => { [0xff6b6b, 0xffb03a, 0xffe14d, 0x6fd07a, 0x5fc0ee, 0xa98be6].forEach((c, i) => ring(.72 - i * .075, .042, c, 0, .42, 0, h, Math.PI)); for (const s of [-1, 1]) for (const [x, y, r] of [[0, 0, .17], [.14, -.04, .12], [-.14, -.03, .12]]) ball(r, 0xffffff, s * .55 + x, .48 + y, .05, h); },
    laurel: h => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = s * (.25 + i * .34); const l = ball(.13, i % 2 ? 0x4caf50 : 0x6fd07a, Math.sin(a) * .62, .4 + i * .012, Math.cos(a) * .6, h, 10); l.scale.set(.55, 1.2, .4); l.rotation.set(0, a, s * .9); } star(.13, 0xffd23f, 0, .56, .62, h); },
    giftbox: h => { box(.72, .5, .6, 0xff7fa8, 0, TOP + .22, -.02, h); box(.8, .14, .68, 0xff9dbd, 0, TOP + .5, -.02, h); box(.14, .66, .7, 0xffe14d, 0, TOP + .25, -.02, h); for (const s of [-1, 1]) ball(.15, 0xffe14d, s * .15, TOP + .66, 0, h).scale.set(1.2, .8, .6); },
    pirate: h => { mesh(new T.SphereGeometry(.7, 24, 10, 0, Math.PI * 2, 0, 1.1), 0x33303f, 0, .08, -.02, h); for (const s of [-1, 1]) ball(.5, 0x33303f, s * .42, .58, .22, h).scale.set(1.15, .6, .45); ball(.15, 0xffffff, 0, .66, .5, h).scale.z = .4; for (const s of [-1, 1]) ball(.035, 0x33303f, s * .055, .68, .57, h, 8); capsule(.03, .26, 0xffffff, 0, .5, .52, h).rotation.z = 1.2; capsule(.03, .26, 0xffffff, 0, .5, .52, h).rotation.z = -1.2; },
    detective: h => { mesh(new T.SphereGeometry(.71, 24, 10, 0, Math.PI * 2, 0, 1.15), 0xb08050, 0, .06, -.02, h); for (const z of [.62, -.62]) ball(.36, 0x966a3e, 0, .38, z, h).scale.set(1.2, .2, .9); for (const s of [-1, 1]) ball(.12, 0x966a3e, s * .1, .8, 0, h).scale.set(1.2, .6, .7); },
    pearlCrown: h => { const g = group(h, 0, .5, .02); ring(.5, .05, 0xffd23f, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(.09, 0xfffafc, Math.sin(a) * .5, .1, Math.cos(a) * .5, g, 12); } for (const [x, r] of [[-.2, .13], [0, .18], [.2, .13]]) ball(r, 0xff9ab8, x, .2, .46, g).scale.set(.8, 1.2, .5); },
    octoHat: h => { ball(.5, 0xff8a7a, 0, TOP + .3, -.02, h); for (const s of [-1, 1]) { ball(.075, 0x33241f, s * .17, TOP + .34, .45, h, 10); ball(.07, 0xffb8c0, s * .3, TOP + .2, .4, h, 10).scale.z = .4; } for (let i = 0; i < 8; i++) { const a = i * .785; ball(.17, 0xff8a7a, Math.sin(a) * .5, TOP - .08, Math.cos(a) * .5, h, 12); } },
    wizard: h => { cyl(.82, .82, .06, 0x5b4bb5, 0, .46, -.04, h, 32); const c = cone(.5, 1, 0x5b4bb5, 0, .98, -.08, h); c.rotation.x = -.12; ring(.45, .045, 0xffd23f, 0, .58, -.05, h).rotation.x = Math.PI / 2; star(.14, 0xffe14d, 0, .84, .34, h).rotation.x = -.3; },
    beeAntenna: h => { ring(.68, .045, 0x3a3030, 0, .06, 0, h, Math.PI); for (const s of [-1, 1]) { capsule(.028, .3, 0x3a3030, s * .24, .86, .02, h).rotation.z = -s * .35; ball(.11, 0xffd23f, s * .32, 1.08, .02, h); } },
    santaHat: h => { const g = group(h, 0, .42, -.04); g.rotation.z = -.1; ring(.56, .13, 0xffffff, 0, 0, 0, g).rotation.x = Math.PI / 2; cone(.56, .75, 0xe5484d, 0, .38, 0, g, 28); const t = capsule(.12, .3, 0xe5484d, .2, .72, 0, g); t.rotation.z = -1.1; ball(.15, 0xffffff, .42, .62, 0, g); },
    sweatband: h => { const g = group(h, 0, .27, .02); g.rotation.x = -.22; const r = cyl(.72, .72, .15, 0xffffff, 0, 0, 0, g, 36); r.scale.z = .98; cyl(.727, .727, .05, 0xff5a55, 0, 0, 0, g, 36).scale.z = .98; },
    pandaHat: h => { mesh(new T.SphereGeometry(.73, 28, 14, 0, Math.PI * 2, 0, 1.12), 0xffffff, 0, .07, -.03, h); for (const s of [-1, 1]) { ball(.21, 0x33303a, s * .47, .68, -.04, h); ball(.12, 0x33303a, s * .22, .58, .53, h).scale.set(.9, 1.15, .4); ball(.035, 0xffffff, s * .2, .61, .6, h, 8); } ball(.06, 0x33303a, 0, .47, .67, h, 10).scale.set(1.3, .8, .7); },
    fireHelm: h => { const b = cyl(.92, .95, .06, 0xd93a34, 0, .4, -.1, h, 32); b.scale.z = 1.08; mesh(new T.SphereGeometry(.72, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.2), 0xe5484d, 0, .16, -.05, h).scale.y = 1.12; box(.1, .12, 1.05, 0xc8302c, 0, .92, -.05, h); const p = group(h, 0, .62, .62); p.rotation.x = -.35; cyl(.2, .14, .07, 0xffd23f, 0, 0, 0, p, 6).rotation.x = Math.PI / 2; star(.09, 0xffffff, 0, 0, .03, p, .02); },
    iceCrown: h => { ring(.55, .05, 0xbfeaff, 0, .46, .02, h).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = (i - 4) * .38, k = cone(.1, .62 - Math.abs(i - 4) * .09, i % 2 ? 0xffffff : 0x8fdcff, Math.sin(a) * .55, .74 - Math.abs(i - 4) * .045, Math.cos(a) * .55 + .02, h, 6); k.rotation.z = -Math.sin(a) * .25; } ball(.075, 0x5fa8f0, 0, .52, .6, h, 6); },
    ninjaBand: h => { mesh(new T.SphereGeometry(.72, 28, 14, 0, Math.PI * 2, 0, 1.2), 0x3d4a6b, 0, .05, -.04, h); const g = group(h, 0, .3, .02); g.rotation.x = -.2; cyl(.725, .725, .15, 0xe5484d, 0, 0, 0, g, 32); box(.34, .17, .06, 0xd5dce6, 0, 0, .72, g); star(.055, 0x3d4a6b, 0, 0, .745, g, .01); for (const s of [-1, 1]) { const t = box(.12, .5, .04, 0xe5484d, s * .16, -.22, -.78, g); t.rotation.z = s * .4; } },
    knightHelm: h => { mesh(new T.SphereGeometry(.75, 30, 16, 0, Math.PI * 2, 0, 1.32), 0xc8d0da, 0, .04, -.05, h); ring(.735, .05, 0xffc21f, 0, .22, -.03, h).rotation.x = Math.PI / 2 - .2; box(.1, .5, .08, 0xffc21f, 0, .5, .56, h).rotation.x = -.72; for (let i = 0; i < 6; i++) ball(.17 - i * .012, 0xe5484d, 0, .96 - i * i * .025, -.02 - i * .17, h, 14); },
  };
  const FACE = {
    starGlasses: h => { for (const s of [-1, 1]) { star(.27, 0xffd23f, s * .27, .01, .62, h); star(.17, 0x5a5fc0, s * .27, .01, .7, h); } box(.12, .05, .05, 0xffd23f, 0, .03, .7, h); },
    goggles: h => { for (const s of [-1, 1]) { ring(.2, .055, 0xc98a3a, s * .24, .02, .64, h); const l = cyl(.18, .18, .03, 0x9fe8ff, s * .24, .02, .63, h, 24); l.rotation.x = Math.PI / 2; l.material = new T.MeshLambertMaterial({ color: 0x9fe8ff, transparent: true, opacity: .35 }); } box(.12, .06, .05, 0xc98a3a, 0, .04, .68, h); ring(.66, .04, 0x6b4a30, 0, .05, 0, h).rotation.x = Math.PI / 2; },
    sunglasses: h => { for (const s of [-1, 1]) { ball(.2, 0x26242e, s * .25, -.02, .6, h).scale.set(1.05, .85, .42); ball(.05, 0xffffff, s * .25 - .06, .05, .685, h, 8).scale.set(1.3, .5, .3); } box(.14, .05, .05, 0x26242e, 0, .03, .68, h); },
    whiskers: h => { ball(.075, 0xff7f95, 0, -.13, .69, h, 12).scale.set(1.25, .9, .7); for (const s of [-1, 1]) for (const k of [-1, 0, 1]) box(.27, .018, .018, 0x4a3a3a, s * .47, -.2 + k * .06, .54, h).rotation.set(0, s * .5, s * k * .16); },
    snorkel: h => { const m = ball(.36, 0xaee6ff, 0, -.01, .56, h, 28); m.scale.set(1.35, .72, .5); m.material = new T.MeshLambertMaterial({ color: 0xaee6ff, transparent: true, opacity: .35 }); const r = ring(.34, .055, 0xff9a3d, 0, -.01, .66, h); r.scale.set(1.4, .76, 1); capsule(.055, .75, 0xff9a3d, .68, .3, .25, h); ball(.085, 0xffd23f, .68, .76, .25, h); },
    glasses: h => { for (const s of [-1, 1]) ring(.17, .028, 0x3b3b48, s * .24, -.02, .66, h); box(.1, .03, .03, 0x3b3b48, 0, .02, .68, h); },
    hearts: h => { for (const s of [-1, 1]) { const g = group(h, s * .25, -.02, .65); heart(.14, 0xff4f7b, 0, 0, 0, g); heart(.07, 0xffd0dc, 0, .01, .07, g); } box(.12, .03, .03, 0xff4f7b, 0, .02, .69, h); },
    starry: h => { for (const s of [-1, 1]) { star(.2, 0xffc21f, s * .25, -.02, .65, h); ball(.07, 0x5a3a20, s * .25, -.02, .73, h).scale.z = .3; } box(.12, .03, .03, 0xffc21f, 0, .02, .69, h); },
    mustache: h => { for (const s of [-1, 1]) capsule(.055, .18, 0x4a2f22, s * .13, -.23, .66, h).rotation.z = Math.PI / 2 - s * .35; },
    sticker: h => { star(.1, 0xffd23f, .4, -.19, .52, h).rotation.y = .62; },
    mask: h => { for (const s of [-1, 1]) { ring(.16, .07, 0x2f55c8, s * .24, -.01, .62, h).scale.z = .5; } box(.16, .1, .05, 0x2f55c8, 0, 0, .65, h); },
    clown: h => { ball(.11, 0xff4444, 0, -.14, .7, h); },
  };
  const BACK = {
    galaxyWings: b => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = .5 + i * .42, l = .95 - i * .14, f = capsule(.14 - i * .012, l, [0x5a5fd0, 0x7f6fe8, 0xb48cf5, 0xff9ee0][i], s * (.3 + Math.sin(a) * l * .55), .95 + Math.cos(a) * l * .55, -.45 - i * .02, b); f.rotation.z = -s * a; f.scale.z = .4; star(.1, 0xffe14d, s * (.3 + Math.sin(a) * l * 1.02), .95 + Math.cos(a) * l * 1.02, -.5, b); } },
    orbitBack: b => { const g = group(b, 0, .95, -.5); ball(.34, 0xffd23f, 0, 0, 0, g, 24); for (const [r, x, z, c, q] of [[.62, 1.2, .35, 0x6fc3ff, .6], [.85, 1.3, -.4, 0xff8fc0, 2.4]]) { const o = group(g); o.rotation.set(x, 0, z); ring(r, .025, 0xcfd4ff, 0, 0, 0, o); ball(.13, c, Math.cos(q) * r, Math.sin(q) * r, 0, o, 14); ball(.1, 0x8fe08a, Math.cos(q + 3) * r, Math.sin(q + 3) * r, 0, o, 12); } },
    leafCape: b => { for (const [x, r] of [[-.34, -.45], [.34, .45], [0, 0]]) { const l = ball(.42, x ? 0x6fbf55 : 0x8fd86a, x, .62, -.42 - (x ? 0 : .05), b); l.scale.set(.62, 1.5, .16); l.rotation.z = r; } for (const s of [-1, 1]) ball(.09, 0xffb03a, s * .2, 1.06, .2, b); },
    gearBack: b => { for (const [r, c, x, y] of [[.42, 0xffb03a, -.42, .95], [.3, 0x5fb0f0, .42, 1.2], [.24, 0xff8fa8, .48, .6]]) { const g = group(b, x, y, -.42); cyl(r, r, .12, c, 0, 0, 0, g, 26).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; box(r * .32, r * .3, .12, c, Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0, g).rotation.z = a; } cyl(r * .35, r * .35, .15, 0xffffff, 0, 0, 0, g, 18).rotation.x = Math.PI / 2; } },
    turtleShell: b => { ball(.52, 0x4aa66a, 0, .78, -.36, b).scale.set(1, 1.1, .55); for (const [x, y] of [[0, .8], [-.26, 1], [.26, 1], [-.26, .58], [.26, .58]]) ball(.15, 0x9fe08a, x, y, -.6, b, 6).scale.z = .35; },
    angel: b => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const f = capsule(.13 - i * .015, .5 - i * .1, 0xffffff, s * (.55 - i * .03), .92 - i * .2, -.38, b); f.rotation.z = -s * (1.0 + i * .3); f.scale.z = .45; } },
    butterfly: b => { for (const s of [-1, 1]) { ball(.42, 0xff8fd0, s * .58, 1.08, -.38, b).scale.set(1.1, 1, .15); ball(.3, 0x8fd0ff, s * .48, .55, -.38, b).scale.set(1, 1, .15); ball(.14, 0xfff2a0, s * .66, 1.12, -.3, b).scale.z = .15; } },
    skiBack: b => { for (const s of [-1, 1]) { const g = group(b, s * .42, 1.05, -.5); g.rotation.z = -s * .5; box(.2, 2, .05, s > 0 ? 0xe5484d : 0x3f8fe0, 0, 0, 0, g); ball(.09, s > 0 ? 0xe5484d : 0x3f8fe0, 0, 1, .03, g, 10); box(.21, .12, .06, 0xffffff, 0, .7, 0, g); } for (const s of [-1, 1]) box(.09, .55, .05, 0x3d4a6b, s * .22, .82, .34, b).rotation.x = -.1; },
    fanBack: b => { const g = group(b, 0, .75, -.45); for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325, q = box(.24, .85, .03, i % 2 ? 0xffd23f : 0xe0483e, Math.sin(a) * .55, Math.cos(a) * .55, i % 2 * .02, g); q.rotation.z = -a; } ball(.12, 0xffd23f, 0, 0, .05, g); },
    moonBack: b => { const g = group(b, 0, .95, -.5); const m = ring(.58, .19, 0xffe9a0, 0, 0, 0, g, Math.PI * 1.3); m.rotation.z = 2; star(.2, 0xffd23f, .34, .2, 0, g); star(.13, 0xff9ec4, .62, -.12, 0, g); },
    cometBack: b => { const g = group(b, 0, .72, -.62); g.scale.setScalar(1.1); [[0xffe9a0, -.5, 1.1], [0xff9ec4, 0, 1.3], [0x8fd8ff, .5, 1.1]].forEach(([c, a, l]) => { const t = cone(.17, l, c, Math.sin(a) * .5, .12 + Math.cos(a) * .45, -.06, g, 16); t.rotation.z = -a; star(.15, 0xffd23f, Math.sin(a) * (.5 + l * .42), .12 + Math.cos(a) * (.45 + l * .42), -.02, g); }); star(.36, 0xffd23f, 0, -.05, -.02, g); },
    magnetBack: b => { const g = group(b, 0, 1, -.5); g.scale.setScalar(1.75); ring(.42, .15, 0xe5484d, 0, 0, 0, g, Math.PI).rotation.z = Math.PI; for (const s of [-1, 1]) { cyl(.15, .15, .3, 0xe5484d, s * .42, .14, 0, g, 18); cyl(.15, .15, .2, 0xe8eef6, s * .42, .38, 0, g, 18); } },
    backpack: b => { box(.6, .6, .3, 0xff7043, 0, .72, -.45, b); box(.4, .24, .1, 0xffb74d, 0, .56, -.62, b); for (const s of [-1, 1]) box(.09, .55, .05, 0xc8502f, s * .22, .82, .34, b).rotation.x = -.1; },
    cape: b => { const c = cyl(.25, .7, 1.05, 0xe5484d, 0, .58, -.22, b); c.scale.z = .42; for (const s of [-1, 1]) ball(.08, 0xffd23f, s * .22, 1.05, .22, b); },
    balloon: b => { box(.02, 1.4, .02, 0x8a7a6a, .78, 1.55, -.2, b).rotation.z = -.12; ball(.36, 0xff5a7a, .87, 2.4, -.2, b).scale.y = 1.2; ball(.07, 0xffffff, .76, 2.52, .12, b); },
    jetpack: b => { for (const s of [-1, 1]) { capsule(.17, .42, 0xc8d0da, s * .22, .8, -.5, b); cone(.13, .3, 0xff9a2f, s * .22, .28, -.5, b).rotation.x = Math.PI; cone(.07, .2, 0xffe14d, s * .22, .28, -.42, b).rotation.x = Math.PI; } },
    kiteBack: b => { const g = group(b, 0, 1.15, -.5); g.rotation.z = .2; const k = mesh(new T.CylinderGeometry(.8, .8, .06, 4), 0xffd23f, 0, 0, 0, g); k.rotation.x = Math.PI / 2; k.scale.z = 1.25; for (const [x, y, c] of [[-.24, .32, 0xff6b8b], [.24, -.32, 0x6bc5ff]]) ball(.2, c, x, y, -.02, g).scale.z = .3; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) cone(.08, .18, [0xff8fb0, 0x8fdc6a, 0xc79bff][i], s * .08 + .95 + i * .12, -.75 - i * .22, 0, g, 4).rotation.z = s * 1.57; },
    sunBack: b => { const g = group(b, 0, 1.2, -.5); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const p = ball(.24, i % 2 ? 0xffd23f : 0xffe27a, Math.cos(a) * .85, Math.sin(a) * .85, 0, g); p.scale.set(1.3, .7, .3); p.rotation.z = a; } ball(.62, 0x9a5a2a, 0, 0, 0, g).scale.z = .3; },
    goldWings: b => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = capsule(.11, .7 - i * .08, i % 2 ? 0xffe27a : 0xffc21f, s * (.64 - i * .03), 1.34 - i * .16, -.4, b); f.rotation.z = -s * (.7 + i * .22); f.scale.z = .4; } },
    rainbowWings: b => { const C = [0xff6b6b, 0xffb03a, 0xffe14d, 0x6fd07a, 0x5fc0ee, 0xa98be6]; for (const s of [-1, 1]) C.forEach((c, i) => { const f = capsule(.1, .62 - i * .06, c, s * (.62 - i * .03), 1.3 - i * .17, -.4, b); f.rotation.z = -s * (.75 + i * .24); f.scale.z = .4; }); },
    beeWings: b => { const m = new T.MeshLambertMaterial({ color: 0xe8f8ff, transparent: true, opacity: .75 }); for (const s of [-1, 1]) for (const [x, y, r, k] of [[.62, 1.2, .42, .5], [.52, .74, .3, .2]]) { const w = ball(r, 0xffffff, s * x, y, -.38, b); w.material = m; w.scale.set(1.15, .68, .12); w.rotation.z = s * k; } },
    giftSack: b => { ball(.52, 0xc08a50, 0, .82, -.62, b).scale.set(1.05, 1.1, .85); ball(.18, 0xc08a50, 0, 1.42, -.55, b); ring(.15, .05, 0xffd23f, 0, 1.32, -.55, b).rotation.x = Math.PI / 2; box(.24, .24, .24, 0xff6b8b, .26, 1.45, -.5, b).rotation.set(.3, .4, .3); box(.2, .2, .2, 0x6bc5ff, -.25, 1.42, -.52, b).rotation.set(.2, .2, -.4); },
    oxyTank: b => { for (const s of [-1, 1]) { capsule(.16, .5, 0xffc53a, s * .19, .82, -.48, b); cyl(.07, .07, .12, 0x7f8fa8, s * .19, 1.28, -.48, b); } box(.7, .08, .12, 0x34405c, 0, .82, -.42, b); },
    iceWings: b => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const k = cone(.12, .85 - i * .1, i % 2 ? 0xffffff : 0x9fe0ff, s * (.62 - i * .03), 1.34 - i * .17, -.42, b, 4); k.rotation.z = -s * (.75 + i * .27); k.scale.z = .4; } },
    scroll: b => { const g = group(b, 0, .9, -.48); g.rotation.z = .75; cyl(.17, .17, .95, 0x5fae5a, 0, 0, 0, g, 18); for (const y of [-.52, .52]) { cyl(.2, .2, .1, 0xffd23f, 0, y, 0, g, 18); } cyl(.18, .18, .16, 0xe5484d, 0, 0, 0, g, 18); },
    shieldBack: b => { const g = group(b, 0, .88, -.48); cyl(.56, .56, .1, 0x3f72d5, 0, 0, 0, g, 32).rotation.x = Math.PI / 2; ring(.55, .06, 0xffc21f, 0, 0, 0, g); const st = star(.3, 0xffe14d, 0, 0, -.1, g); st.rotation.y = Math.PI; },
  };
  const BODY = {
    galaxyRobe: b => { cyl(.31, .64, .92, 0x3d3f8f, 0, .58, 0, b, 30); ring(.6, .05, 0xb48cf5, 0, .15, 0, b).rotation.x = Math.PI / 2; ring(.33, .07, 0xb48cf5, 0, 1.04, 0, b).rotation.x = Math.PI / 2; for (const [x, y, z, s] of [[-.2, .72, .42, .1], [.2, .5, .47, .12], [-.1, .34, .54, .07], [.12, .88, .36, .06]]) star(s, 0xffe14d, x, y, z, b); },
    meteorSuit: b => { cyl(.37, .46, .7, 0x4a55c8, 0, .72, 0, b, 28); for (const y of [.42, 1.03]) ring(.44 - (y - .42) * .12, .055, 0xffd23f, 0, y, 0, b).rotation.x = Math.PI / 2; star(.19, 0xffd23f, .03, .76, .43, b); for (const [y, c] of [[.68, 0xff9ec4], [.76, 0xffffff], [.84, 0x8fe8ff]]) box(.2, .045, .04, c, -.23, y, .39, b).rotation.set(0, -.5, 0); },
    ringmaster: b => { cyl(.33, .48, .7, 0xe5484d, 0, .7, 0, b, 28); box(.24, .6, .06, 0xffffff, 0, .72, .37, b).rotation.x = -.2; for (const s of [-1, 1]) { box(.05, .62, .05, 0xffd23f, s * .15, .72, .4, b).rotation.x = -.2; ball(.1, 0xffd23f, s * .36, 1.02, 0, b); } for (const y of [.55, .72, .88]) ball(.035, 0x3a2f4a, 0, y, .47 - (y - .5) * .2, b, 8); for (const s of [-1, 1]) ball(.1, 0xffd23f, s * .1, 1.04, .32, b).scale.set(1.2, .8, .5); },
    robotSuit: b => { cyl(.4, .46, .66, 0xdfe8f4, 0, .72, 0, b, 28); box(.46, .3, .08, 0x2a3a5a, 0, .78, .38, b).rotation.x = -.08; for (let i = 0; i < 3; i++) ball(.05, [0xff5a6a, 0xffd23f, 0x6fe08a][i], -.13 + i * .13, .84, .44, b, 10); heart(.07, 0x7fe8ff, 0, .7, .44, b); for (const y of [.42, 1.02]) ring(.43 - (y > 1 ? .07 : -.03), .05, 0x7f9ac0, 0, y, 0, b).rotation.x = Math.PI / 2; },
    beeSuit: b => { cyl(.32, .42, .66, 0xffd23f, 0, .72, 0, b, 28); for (const y of [.5, .72, .94]) { const r = .43 - (y - .39) * .15; cyl(r, r + .012, .1, 0x3a3030, 0, y, 0, b, 28); } cone(.09, .25, 0x3a3030, 0, .5, -.5, b).rotation.x = -Math.PI / 2; },
    santaSuit: b => { cyl(.33, .48, .72, 0xe5484d, 0, .7, 0, b, 28); ring(.46, .075, 0xffffff, 0, .36, 0, b).rotation.x = Math.PI / 2; ring(.3, .075, 0xffffff, 0, 1.04, .02, b).rotation.x = Math.PI / 2; box(.1, .52, .05, 0xffffff, 0, .74, .4, b).rotation.x = -.2; cyl(.435, .445, .1, 0x33303a, 0, .62, 0, b, 28); box(.17, .14, .06, 0xffd23f, 0, .62, .45, b); },
    jersey: b => { cyl(.33, .445, .6, 0x3f8fe0, 0, .73, 0, b, 28); for (const x of [-.22, .22]) box(.09, .5, .04, 0xffffff, x, .72, .33, b).rotation.set(-.2, x * 1.5, 0); star(.13, 0xffe14d, 0, .8, .36, b).rotation.x = -.18; cyl(.45, .46, .1, 0xffffff, 0, .42, 0, b, 28); },
    pandaSuit: b => { cyl(.33, .46, .68, 0xffffff, 0, .71, 0, b, 28); cyl(.32, .375, .24, 0x33303a, 0, .94, 0, b, 28); ball(.28, 0xf6f2ea, 0, .58, .22, b).scale.set(1, .85, .8); for (const x of [-.19, .19]) { capsule(.14, .1, 0x33303a, x, .24, 0, b); ball(.185, 0x33303a, x, .09, .05, b).scale.set(1, .65, 1.3); } },
    fireCoat: b => { cyl(.34, .5, .76, 0x34405c, 0, .68, 0, b, 28); for (const y of [.42, .74]) { const r = .5 - (y - .3) * .21; cyl(r - .005, r + .012, .08, 0xffe14d, 0, y, 0, b, 28); } box(.06, .6, .05, 0xffe14d, 0, .7, .43, b).rotation.x = -.2; for (const s of [-1, 1]) ball(.04, 0xd5dce6, s * .1, .9, .37, b, 8); },
    iceDress: b => { cyl(.28, .66, .72, 0xa8e4ff, 0, .6, 0, b, 28); cyl(.27, .3, .1, 0xffffff, 0, .94, 0, b, 24); ring(.64, .055, 0xffffff, 0, .25, 0, b).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i * 2.4, y = .36 + i % 4 * .13, r = .66 - (y - .24) * .53; ball(.035, 0xffffff, Math.sin(a) * r, y, Math.cos(a) * r, b, 6); } },
    ninjaSuit: b => { cyl(.33, .44, .66, 0x3d4a6b, 0, .72, 0, b, 28); for (const s of [-1, 1]) { const k = box(.1, .42, .05, 0x5f6f98, s * .1, .9, .33, b); k.rotation.set(-.2, 0, s * .5); } cyl(.43, .44, .12, 0xe5484d, 0, .58, 0, b, 28); for (const s of [-1, 1]) box(.09, .26, .04, 0xe5484d, .1 + s * .06, .44, .44, b).rotation.z = s * .25; },
    armor: b => { cyl(.35, .45, .62, 0xc8d0da, 0, .76, 0, b, 28); cyl(.44, .52, .14, 0x9aa6b8, 0, .43, 0, b, 28); for (const s of [-1, 1]) ball(.17, 0xaeb8c6, s * .39, 1.0, 0, b).scale.set(1, .75, 1); star(.15, 0xffc21f, 0, .8, .36, b).rotation.x = -.16; cyl(.445, .45, .07, 0xffc21f, 0, .52, 0, b, 28); },
    apron: b => { box(.46, .5, .06, 0xfff8ea, 0, .66, .39, b).rotation.x = -.15; box(.2, .14, .04, 0xff9aa2, 0, .6, .45, b).rotation.x = -.15; },
    dress: b => { cyl(.27, .66, .68, 0xff9ec4, 0, .6, 0, b, 28); ring(.62, .05, 0xffffff, 0, .28, 0, b).rotation.x = Math.PI / 2; ring(.34, .045, 0xffffff, 0, .9, 0, b).rotation.x = Math.PI / 2; heart(.08, 0xffffff, 0, .75, .4, b); },
    hero: b => { cyl(.34, .44, .66, 0x2f6fd8, 0, .72, 0, b); cyl(.445, .455, .12, 0xffd23f, 0, .44, 0, b); star(.17, 0xffd23f, 0, .8, .4, b); },
    dino: b => { cyl(.35, .47, .7, 0x62c254, 0, .72, 0, b); ball(.3, 0xfff0b0, 0, .65, .22, b).scale.set(1, 1.2, .8); for (let i = 0; i < 4; i++) cone(.11, .22, 0xffb03a, 0, 1.05 - i * .2, -.38 - i * .04, b, 4).rotation.x = -1.35; const t = cone(.2, .8, 0x62c254, 0, .4, -.68, b); t.rotation.x = -1.9; },
    overalls: b => { cyl(.4, .45, .36, 0x4a7ec8, 0, .56, 0, b); box(.4, .3, .08, 0x4a7ec8, 0, .82, .35, b).rotation.x = -.14; for (const s of [-1, 1]) { box(.07, .34, .06, 0x4a7ec8, s * .18, 1.0, .3, b).rotation.x = -.25; ball(.045, 0xffd23f, s * .16, .91, .39, b); } },
    tang: b => { cyl(.33, .48, .7, 0xe0483e, 0, .7, 0, b, 28); cyl(.27, .3, .12, 0xffd23f, 0, 1.03, 0, b, 24); for (const y of [.56, .72, .88]) { const z = .47 - (y - .5) * .24; capsule(.025, .16, 0xffd23f, 0, y, z, b).rotation.z = Math.PI / 2; ball(.04, 0xffd23f, 0, y, z + .02, b, 8); } ring(.46, .045, 0xffd23f, 0, .4, 0, b).rotation.x = Math.PI / 2; },
    labCoat: b => { cyl(.33, .52, .78, 0xffffff, 0, .66, 0, b, 28); box(.2, .42, .05, 0x5fb0f0, 0, .82, .37, b).rotation.x = -.22; for (const s of [-1, 1]) { box(.1, .4, .05, 0xe4ecf6, s * .15, .84, .38, b).rotation.set(-.22, 0, s * .22); box(.15, .12, .04, 0xe4ecf6, s * .24, .5, .43, b); } cyl(.02, .02, .14, 0xe5484d, .24, .6, .46, b, 8); for (const y of [.42, .56]) ball(.03, 0x8fa4c0, 0, y, .5, b, 8); },
    swimRing: b => { const g = group(b, 0, .5, 0); ring(.52, .17, 0xffffff, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const r = ring(.52, .178, 0xff6b8b, 0, 0, 0, g, .7); r.rotation.set(Math.PI / 2, 0, i * 1.571); } ball(.17, 0xffe04a, 0, .22, .62, g); cone(.06, .14, 0xff9a2f, 0, .2, .82, g, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) ball(.025, 0x33241f, s * .07, .27, .77, g, 8); },
    sailor: b => { for (const s of [-1, 1]) box(.28, .09, .06, 0x2f4f8f, s * .11, .96, .33, b).rotation.set(-.25, 0, s * .7); ball(.08, 0xff4f5a, 0, .84, .4, b); cyl(.43, .46, .1, 0x2f4f8f, 0, .46, 0, b); },
    space: b => { cyl(.37, .47, .72, 0xf4f6fa, 0, .72, 0, b); ring(.34, .1, 0xc8d0da, 0, 1.08, 0, b).rotation.x = Math.PI / 2; box(.24, .18, .08, 0x4aa8e0, 0, .76, .42, b); ball(.035, 0xff5a55, -.06, .76, .47, b); ball(.035, 0xffd23f, .06, .76, .47, b); },
    patchwork: b => { cyl(.35, .56, .72, 0xffe9c8, 0, .66, 0, b, 28); [0xff9ec4, 0x9fd8ff, 0xffe27a, 0xb8e986, 0xd7b8ff, 0xffb888].forEach((c, i) => { const a = (i % 3 - 1) * .6, y = .82 - Math.floor(i / 3) * .3, r = .43 + Math.floor(i / 3) * .08; box(.26, .27, .05, c, Math.sin(a) * r, y, Math.cos(a) * r, b).rotation.set(-.25, a, 0); }); },
    mermaid: b => { cyl(.3, .36, .34, 0xff9ec4, 0, .9, 0, b); cyl(.38, .5, .5, 0x4fc0b0, 0, .5, 0, b); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; ball(.1, i % 2 ? 0x8fe8d8 : 0x6fd8c8, Math.sin(a) * .46, .52 + (i % 2) * .16, Math.cos(a) * .44, b, 10).scale.z = .4; } for (const s of [-1, 1]) ball(.26, 0x3fa89c, s * .34, .16, .18, b).scale.set(1.3, .35, .8); ball(.09, 0xffffff, 0, .9, .36, b); },
    robe: b => { cyl(.3, .62, .92, 0x5b4bb5, 0, .58, 0, b, 28); ring(.58, .045, 0xffd23f, 0, .15, 0, b).rotation.x = Math.PI / 2; for (const [x, y, z] of [[-.2, .66, .42], [.22, .38, .48], [.08, .88, .36]]) star(.08, 0xffe14d, x, y, z, b); },
  };
  const PET = {
    alienPet: p => { const c = 0x8fe08a; ball(.22, c, 0, .24, 0, p).scale.y = 1.1; ball(.33, c, 0, .7, .02, p, 24).scale.set(1.15, .92, .95); for (const s of [-1, 1]) { ball(.11, 0x2a2440, s * .15, .72, .29, p, 14).scale.set(.85, 1.15, .5); ball(.035, 0xffffff, s * .15 + .03, .77, .35, p, 8); const a = capsule(.022, .22, c, s * .16, 1.08, 0, p); a.rotation.z = -s * .35; ball(.065, 0xffd23f, s * .22, 1.23, 0, p, 10); capsule(.05, .14, c, s * .25, .3, .05, p).rotation.z = s * .8; } ring(.05, .014, 0x3d7a4a, 0, .57, .33, p, Math.PI).rotation.z = Math.PI; },
    starDragon: p => { const c = 0x7a84f0, k = 0xd9d4ff; ball(.28, c, 0, .32, 0, p); ball(.2, k, 0, .29, .14, p); ball(.27, c, 0, .78, .05, p, 22); ball(.15, k, 0, .69, .26, p, 14).scale.set(1.2, .8, .8); for (const s of [-1, 1]) { ball(.04, 0x33241f, s * .11, .84, .28, p, 8); ball(.04, 0xff9ec4, s * .19, .74, .25, p, 8).scale.z = .4; const h = cone(.05, .22, 0xffd23f, s * .13, 1.08, 0, p, 8); h.rotation.z = -s * .25; const w = ball(.26, 0xb48cf5, s * .36, .55, -.16, p, 16); w.scale.set(1, .75, .16); w.rotation.z = s * .6; ball(.1, c, s * .17, .07, .08, p, 12).scale.y = .7; } star(.13, 0xffe14d, .4, .2, -.25, p); const t = capsule(.07, .3, c, .22, .14, -.2, p); t.rotation.z = -1.1; },
    coasterCar: p => { const b = box(.62, .3, .42, 0xe5484d, 0, .26, 0, p); ball(.24, 0xe5484d, .28, .26, 0, p).scale.set(.8, .75, .9); ball(.17, 0xffe1cc, -.05, .52, 0, p); for (const s of [-1, 1]) { ball(.025, 0x33241f, -.05 + s * .06, .55, .15, p, 8); for (const x of [-.2, .2]) cyl(.1, .1, .06, 0x4a3b34, x, .1, s * .22, p, 14).rotation.x = Math.PI / 2; } star(.1, 0xffd23f, 0, .27, .24, p); },
    babyDino: p => { const c = 0x8fd06a; ball(.27, c, 0, .3, 0, p); ball(.2, 0xd8f4b8, 0, .27, .13, p); ball(.24, c, 0, .72, .05, p); ball(.14, 0xd8f4b8, 0, .64, .23, p, 14).scale.set(1.2, .8, .8); for (const s of [-1, 1]) { ball(.035, 0x33241f, s * .1, .78, .26, p, 8); ball(.1, c, s * .16, .07, .08, p, 12).scale.y = .7; } for (let i = 0; i < 4; i++) cone(.06, .14, 0xffb03a, 0, .97 - i * .16, -.06 - i * .07, p, 4); },
    dinoEgg: p => { ball(.32, 0xfff0cf, 0, .38, 0, p).scale.y = 1.22; for (const [x, y] of [[-.13, .5], [.12, .38], [-.05, .22], [.1, .62]]) ball(.055, 0xffb03a, x, y, .26, p, 10).scale.z = .5; for (const s of [-1, 1]) ball(.03, 0x33241f, s * .09, .44, .3, p, 8); ring(.05, .013, 0x9a4a40, 0, .37, .32, p, Math.PI).rotation.z = Math.PI; },
    snowPet: p => { ball(.28, 0xffffff, 0, .27, 0, p); ball(.21, 0xffffff, 0, .68, 0, p); cone(.045, .2, 0xff9a2f, 0, .68, .28, p, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(.03, 0x33241f, s * .08, .75, .18, p, 8); const a = capsule(.02, .22, 0x8a5a36, s * .34, .42, 0, p); a.rotation.z = -s * 1; } ring(.17, .05, 0xe5484d, 0, .52, 0, p).rotation.x = Math.PI / 2; for (const y of [.2, .34]) ball(.03, 0x33241f, 0, y, .27, p, 8); cyl(.16, .16, .03, 0x3a3a4a, 0, .86, 0, p, 18); cyl(.1, .1, .16, 0x3a3a4a, 0, .95, 0, p, 18); },
    bunPet: p => { ball(.36, 0xfffaf0, 0, .3, 0, p).scale.y = .82; for (let i = 0; i < 8; i++) { const a = i * .785; const q = capsule(.025, .13, 0xeee0cc, Math.sin(a) * .13, .56, Math.cos(a) * .13, p); q.rotation.set(Math.cos(a) * .9, 0, -Math.sin(a) * .9); } ball(.07, 0xfffaf0, 0, .62, 0, p); for (const s of [-1, 1]) { ball(.03, 0x33241f, s * .12, .34, .33, p, 8); ball(.05, 0xffa8b8, s * .2, .26, .3, p, 10).scale.z = .4; } ring(.045, .013, 0x9a4a40, 0, .27, .36, p, Math.PI).rotation.z = Math.PI; cyl(.4, .4, .06, 0xd9a566, 0, .03, 0, p, 28); },
    starPet: p => { star(.44, 0xffd84a, 0, .48, -.08, p); for (const s of [-1, 1]) { ball(.05, 0x33241f, s * .12, .5, .13, p, 10); ball(.045, 0xff9aa8, s * .2, .4, .12, p, 10).scale.z = .4; } ring(.05, .014, 0x9a4a40, 0, .43, .13, p, Math.PI).rotation.z = Math.PI; },
    moonRabbit: p => { ball(.27, 0xfdf6ff, 0, .28, 0, p); ball(.24, 0xfdf6ff, 0, .68, .04, p); for (const s of [-1, 1]) { const e = capsule(.06, .3, 0xfdf6ff, s * .1, 1.02, 0, p); e.rotation.z = -s * .14; const q = capsule(.03, .22, 0xffb8cc, s * .1, 1.02, .045, p); q.rotation.z = -s * .14; ball(.032, 0x33241f, s * .09, .71, .26, p, 8); ball(.04, 0xffa8b8, s * .16, .63, .22, p, 8).scale.z = .4; } const m = ring(.17, .055, 0xffe27a, 0, .32, .3, p, Math.PI * 1.3); m.rotation.z = 2; },
    planetPet: p => { ball(.3, 0xffa86b, 0, .5, 0, p, 24); for (const [y, r] of [[.6, .285], [.42, .29]]) { const b = ring(r, .02, 0xffd0a0, 0, y, 0, p); b.rotation.x = Math.PI / 2; } const o = ring(.47, .045, 0x9b8cf0, 0, .5, 0, p); o.rotation.set(1.25, .25, 0); for (const s of [-1, 1]) { ball(.035, 0x33241f, s * .1, .54, .28, p, 8); ball(.04, 0xff7f8f, s * .17, .46, .25, p, 8).scale.z = .4; } ring(.04, .012, 0x9a4a40, 0, .47, .295, p, Math.PI).rotation.z = Math.PI; },
    parrot: p => { ball(.24, 0xe5484d, 0, .34, 0, p).scale.y = 1.2; ball(.21, 0xe5484d, 0, .72, .04, p); const k = cone(.08, .17, 0xffc53a, 0, .69, .26, p, 10); k.rotation.x = 2; for (const s of [-1, 1]) { ball(.075, 0xffffff, s * .1, .75, .17, p, 12); ball(.03, 0x33241f, s * .11, .76, .235, p, 8); const w = ball(.18, s > 0 ? 0x3f8fe0 : 0x3f8fe0, s * .24, .38, -.03, p); w.scale.set(.35, 1.2, .8); ball(.06, 0xffc53a, s * .09, .04, .08, p, 10).scale.y = .5; } for (const [x, c] of [[-.06, 0xffd23f], [.06, 0x57b25a]]) { const t = capsule(.05, .3, c, x, .12, -.28, p); t.rotation.x = .9; } cone(.05, .16, 0xffd23f, 0, .96, 0, p, 8); },
    ladybug: p => { const b = ball(.32, 0xff5a4a, 0, .28, -.05, p); b.scale.set(1, .8, 1); box(.03, .3, .5, 0x3a3030, 0, .42, -.08, p); for (const [x, y, z] of [[-.17, .46, .02], [.17, .46, .02], [-.2, .38, -.2], [.2, .38, -.2]]) ball(.06, 0x3a3030, x, y, z, p, 10); ball(.19, 0x3a3030, 0, .3, .28, p); for (const s of [-1, 1]) { ball(.05, 0xffffff, s * .07, .34, .44, p, 10); ball(.025, 0x33241f, s * .07, .34, .485, p, 8); capsule(.015, .14, 0x3a3030, s * .08, .52, .3, p).rotation.z = -s * .4; ball(.035, 0xffd23f, s * .12, .61, .3, p, 8); } },
    soccerball: p => { ball(.32, 0xffffff, 0, .32, 0, p, 28); for (const [x, y, z] of [[0, 0, 1], [.85, .3, .42], [-.85, .3, .42], [0, .95, .3], [.5, -.75, .42], [-.5, -.75, .42]]) { const l = Math.hypot(x, y, z); ball(.1, 0x33303a, x / l * .27, .32 + y / l * .27, z / l * .27, p, 8); } },
    babyPanda: p => { ball(.26, 0xffffff, 0, .27, 0, p); ball(.25, 0xffffff, 0, .64, .05, p); for (const s of [-1, 1]) { ball(.09, 0x33303a, s * .18, .85, .02, p); ball(.07, 0x33303a, s * .1, .66, .25, p, 12).scale.set(.9, 1.2, .5); ball(.022, 0xffffff, s * .095, .68, .3, p, 8); ball(.1, 0x33303a, s * .25, .33, .06, p).scale.set(.7, 1.3, .8); ball(.1, 0x33303a, s * .13, .07, .1, p); } ball(.035, 0x33303a, 0, .57, .3, p, 8); },
    penguin: p => { ball(.27, 0x3d4a6b, 0, .32, 0, p).scale.y = 1.15; ball(.2, 0xffffff, 0, .29, .12, p).scale.y = 1.15; ball(.21, 0x3d4a6b, 0, .7, .02, p); for (const s of [-1, 1]) { ball(.1, 0xffffff, s * .07, .69, .14, p); ball(.03, 0x33241f, s * .08, .72, .23, p, 8); ball(.13, 0x3d4a6b, s * .28, .36, 0, p).scale.set(.4, 1.3, .8); ball(.08, 0xffb03a, s * .11, .04, .12, p).scale.set(1.1, .5, 1.4); } cone(.05, .13, 0xffb03a, 0, .64, .27, p, 8).rotation.x = Math.PI / 2; },
    hedgehog: p => { ball(.3, 0x8a6248, 0, .3, -.06, p); for (let i = 0; i < 26; i++) { const a = i * 2.4, k = .25 + i / 26 * 1.25, x = Math.sin(a) * Math.sin(k), y = Math.cos(k), z = -Math.abs(Math.cos(a) * Math.sin(k)); const q = cone(.055, .17, 0x6b4836, x * .33, .32 + y * .33, -.04 + z * .33, p, 6); q.lookAt(p.localToWorld(new T.Vector3(x * 9, .32 + y * 9, z * 9))); q.rotateX(Math.PI / 2); } ball(.2, 0xf6dcc0, 0, .27, .17, p); ball(.04, 0x33241f, 0, .28, .37, p, 8); for (const s of [-1, 1]) { ball(.03, 0x33241f, s * .08, .35, .33, p, 8); ball(.07, 0x8a6248, s * .17, .5, .1, p); } },
    reindeer: p => { ball(.26, 0xb07a4a, 0, .32, 0, p); ball(.21, 0xb07a4a, 0, .72, .08, p); ball(.13, 0xf0d0a8, 0, .66, .24, p); ball(.055, 0xff4444, 0, .7, .37, p, 12); for (const s of [-1, 1]) { ball(.03, 0x33241f, s * .09, .78, .26, p, 8); ball(.08, 0xb07a4a, s * .23, .8, .04, p).scale.set(1.3, .6, .5); capsule(.025, .2, 0x7a5030, s * .13, 1.0, .02, p).rotation.z = -s * .35; capsule(.022, .1, 0x7a5030, s * .23, 1.05, .02, p).rotation.z = -s * 1.0; cyl(.05, .05, .16, 0x7a5030, s * .12, .08, .06, p); } ring(.18, .04, 0xe5484d, 0, .54, .04, p).rotation.x = Math.PI / 2; },
    chick: p => { ball(.24, 0xffe04a, 0, .26, 0, p); ball(.17, 0xffe04a, 0, .55, .05, p); cone(.06, .13, 0xff9a2f, 0, .53, .25, p, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) ball(.028, 0x33241f, s * .07, .59, .2, p, 8); },
    puppy: p => { ball(.25, 0xf0c48a, 0, .26, 0, p); ball(.24, 0xf0c48a, 0, .62, .06, p); for (const s of [-1, 1]) { ball(.11, 0xa8703f, s * .23, .68, .03, p).scale.set(.7, 1.4, .7); ball(.033, 0x33241f, s * .09, .66, .28, p, 8); } ball(.05, 0x33241f, 0, .58, .3, p, 8); capsule(.05, .16, 0xf0c48a, .2, .4, -.22, p).rotation.z = -.7; },
    kitten: p => { ball(.24, 0xb8b8c8, 0, .25, 0, p); ball(.24, 0xb8b8c8, 0, .6, .05, p); for (const s of [-1, 1]) { cone(.09, .18, 0xb8b8c8, s * .14, .84, .05, p, 4); ball(.04, 0x2f6f4f, s * .09, .63, .27, p, 8); } ball(.028, 0xff8fa3, 0, .55, .29, p, 8); ring(.18, .045, 0xb8b8c8, .26, .34, -.12, p, 4); },
    frog: p => { ball(.28, 0x6fc858, 0, .24, 0, p).scale.y = .8; for (const s of [-1, 1]) { ball(.11, 0x6fc858, s * .14, .48, .08, p); ball(.065, 0xffffff, s * .14, .5, .16, p); ball(.032, 0x22301f, s * .14, .5, .22, p, 8); } ring(.1, .018, 0x2f6a2a, 0, .29, .28, p, Math.PI).rotation.z = Math.PI; },
    fishbowl: p => { const g = group(p, 0, .95, 0); const glass = ball(.33, 0xbfeaff, 0, 0, 0, g); glass.material = new T.MeshLambertMaterial({ color: 0xbfeaff, transparent: true, opacity: .35 }); ball(.14, 0xff8a3d, 0, -.04, 0, g).scale.set(1.35, .9, .7); cone(.09, .16, 0xff8a3d, .24, -.04, 0, g, 4).rotation.z = Math.PI / 2; ball(.03, 0x222222, -.11, 0, .1, g, 8); ring(.19, .03, 0x8fd0ff, 0, .3, 0, g).rotation.x = Math.PI / 2; },
    dragon: p => { const g = group(p, 0, .45, 0); ball(.24, 0x8ad0a0, 0, .2, 0, g); ball(.23, 0x8ad0a0, 0, .55, .08, g); ball(.13, 0xb8e8c0, 0, .5, .27, g); for (const s of [-1, 1]) { cone(.055, .18, 0xffd23f, s * .12, .8, .02, g, 8); ball(.035, 0x22301f, s * .09, .62, .28, g, 8); ball(.24, 0xffb03a, s * .3, .34, -.14, g).scale.set(1.2, .6, .18); } const t = cone(.1, .45, 0x8ad0a0, 0, .05, -.28, g); t.rotation.x = -1.9; },
    cloudlet: p => { const g = group(p, 0, 1, 0); for (const [x, y, r] of [[0, 0, .3], [-.25, -.05, .2], [.25, -.04, .21], [.05, .18, .2]]) ball(r, 0xffffff, x, y, 0, g); for (const s of [-1, 1]) { ball(.04, 0x33241f, s * .1, .02, .28, g, 8); ball(.05, 0xff9aa6, s * .19, -.05, .25, g, 8).scale.z = .4; } [0xff6b6b, 0xffd23f, 0x5fc0ee].forEach((c, i) => ring(.42 - i * .07, .035, c, 0, .02, -.18, g, Math.PI)); },
    seahorse: p => { const g = group(p, 0, .75, 0); ball(.2, 0xffc24d, 0, .3, 0, g); capsule(.06, .16, 0xffc24d, 0, .26, .22, g).rotation.x = Math.PI / 2; ball(.19, 0xffc24d, 0, -.02, -.04, g).scale.y = 1.3; ring(.13, .055, 0xffb03a, 0, -.38, .06, g, 4.4).rotation.y = Math.PI / 2; for (const s of [-1, 1]) ball(.034, 0x33241f, s * .12, .35, .14, g, 8); for (let i = 0; i < 3; i++) cone(.05, .14, 0xff8a5a, 0, .52 - i * .16, -.13 - i * .05, g, 6).rotation.x = -.7; },
    jellypet: p => { const g = group(p, 0, 1, 0); mesh(new T.SphereGeometry(.32, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xd8a0ff, 0, 0, 0, g).material = new T.MeshLambertMaterial({ color: 0xd8a0ff, emissive: 0xb060ff, emissiveIntensity: .35 }); for (const x of [-.2, -.07, .07, .2]) capsule(.03, .3, 0xe8c4ff, x, -.18, 0, g); for (const s of [-1, 1]) ball(.034, 0x33241f, s * .1, .12, .28, g, 8); },
    lamb: p => { for (const [x, y, z, r] of [[0, .35, 0, .28], [-.2, .38, 0, .2], [.2, .38, 0, .2], [0, .55, -.05, .22]]) ball(r, 0xffffff, x, y, z, p); ball(.2, 0xffe3cc, 0, .62, .18, p); ball(.15, 0xffffff, 0, .82, .1, p); for (const s of [-1, 1]) { ball(.08, 0xffe3cc, s * .23, .66, .1, p).scale.set(1.4, .6, .5); ball(.03, 0x33241f, s * .08, .65, .36, p, 8); cyl(.05, .05, .16, 0x5a4a46, s * .12, .08, .08, p); } },
    ufo: p => { const g = group(p, 0, 1.05, 0); ball(.4, 0xb8a4f0, 0, 0, 0, g).scale.y = .32; ball(.2, 0x9fe88a, 0, .16, 0, g); for (const s of [-1, 1]) { ball(.032, 0x33241f, s * .07, .2, .18, g, 8); ball(.045, 0xffe14d, s * .15, .42, 0, g, 8); } for (let i = 0; i < 6; i++) { const a = i * 1.047; ball(.05, [0xff6b8b, 0xffd23f, 0x6bc5ff][i % 3], Math.cos(a) * .36, -.04, Math.sin(a) * .36, g, 8); } },
    whale: p => { const g = group(p, 0, .7, 0); ball(.36, 0x5fa8e0, 0, 0, 0, g).scale.set(1, .85, 1); ball(.3, 0xe8f6ff, 0, -.1, .09, g).scale.set(1, .6, 1); for (const s of [-1, 1]) { ball(.035, 0x33241f, s * .17, .04, .31, g, 8); ball(.13, 0x5fa8e0, s * .38, -.08, 0, g).scale.set(1.3, .35, .8); ball(.08, 0xbfeaff, s * .1, .52, 0, g, 10); } cyl(.03, .03, .2, 0xbfeaff, 0, .4, 0, g); },
    hen: p => { ball(.27, 0xffffff, 0, .3, 0, p); ball(.19, 0xffffff, 0, .62, .06, p); cone(.06, .14, 0xffb03a, 0, .6, .27, p, 8).rotation.x = Math.PI / 2; for (const z of [-.04, .06, .15]) ball(.055, 0xff5a55, 0, .83, z, p, 8); ball(.05, 0xff5a55, 0, .5, .22, p, 8); for (const s of [-1, 1]) { ball(.028, 0x33241f, s * .08, .66, .21, p, 8); ball(.15, 0xf2ece0, s * .25, .32, 0, p).scale.set(.4, .8, 1.1); } },
    robo: p => { const g = group(p, 0, .1, 0); box(.4, .34, .3, 0x8fa4c4, 0, .24, 0, g); box(.5, .4, .36, 0xc8d4e4, 0, .64, 0, g); for (const s of [-1, 1]) { ball(.06, 0x7fe8ff, s * .11, .67, .19, g, 10); ball(.08, 0xff8f5a, s * .28, .28, 0, g, 10); } cyl(.02, .02, .18, 0x7f8fa8, 0, .92, 0, g); ball(.06, 0xff5a6a, 0, 1.03, 0, g, 10); },
    unicorn: p => { ball(.26, 0xffffff, 0, .28, 0, p); ball(.23, 0xffffff, 0, .65, .08, p); ball(.13, 0xffd6e4, 0, .6, .27, p); cone(.05, .28, 0xffd23f, 0, .97, .1, p, 10); [0xff8fb0, 0xc79bff, 0x6bc5ff].forEach((c, i) => ball(.11, c, 0, .84 - i * .17, -.13 - i * .03, p)); for (const s of [-1, 1]) { cone(.06, .15, 0xffffff, s * .14, .88, .03, p, 8); ball(.033, 0x33241f, s * .1, .7, .28, p, 8); } },
  };
  const WEAR = { head: HEAD, face: FACE, back: BACK, body: BODY, pet: PET };

  /* ---------- 捏娃娃：可以自己選的樣子 ---------- */
  const LOOKS = [
    { key: 'style', name: '髮型', kid: true, list: [['long', '長髮'], ['short', '短髮'], ['bob', '妹妹頭'], ['twin', '雙馬尾'], ['pony', '側馬尾'], ['braids', '麻花辮'], ['bun', '丸子頭'], ['curly', '捲捲頭'], ['spiky', '刺刺頭'], ['afro', '爆炸頭']] },
    { key: 'hair', name: '髮色', kid: true, colors: [0x3a2620, 0x241c1a, 0x6b4030, 0xa8683a, 0xe8b45a, 0xd9603a, 0xff8fb8, 0xb58af0, 0x5f9af0, 0x4fc0a8, 0xf0f0f0, 0x7d8597] },
    { key: 'skin', name: '膚色', kid: true, colors: [0xffe9dc, 0xffe1cc, 0xfbd0aa, 0xf0bd92, 0xd99a6c, 0xa86f48] },
    { key: 'skin', name: '毛色', animal: true, colors: [0xffb45c, 0xfff4ee, 0xc48a5c, 0x8a8f9c, 0x5a4a46, 0xffc4d6, 0xc9b6ff, 0xa8dcff, 0xb8e8b0, 0xffe58a] },
    { key: 'iris', name: '眼睛', colors: [0x6b4636, 0x3f8a5a, 0x3f7fd0, 0x7a5fd0, 0xd0608a, 0xe09a2a, 0x2fa8a8, 0x5a5f70] },
    { key: 'lash', name: '眼神', list: [['', '圓圓的'], ['lash', '長睫毛'], ['star', '閃亮亮']] },
    { key: 'mark', name: '臉上', list: [['', '乾淨'], ['freckle', '小雀斑'], ['plaster', 'OK 繃'], ['mole', '美人痣']] },
    { key: 'shirt', name: '衣服', colors: [0xff7f9f, 0xff5a55, 0xff9a3d, 0xffc53a, 0x62c274, 0x3fb8a8, 0x4aa8e8, 0x5b78e0, 0xc596ee, 0xffffff, 0x4a4a58] },
    { key: 'pattern', name: '花樣', list: [['', '素色'], ['stripe', '條紋'], ['dots', '點點'], ['heart', '愛心'], ['star', '星星']] },
    { key: 'pants', name: '褲子', colors: [0x6a78b8, 0x3d4a63, 0x8a6a48, 0xff9ec4, 0x62a874, 0xd9534a, 0xf0e6da, 0x4a4a58] },
    { key: 'bare', name: '飾品', own: true, list: [['', '戴著'], ['off', '拿掉']] },
  ];
  const tone = (c, k) => { const t = new T.Color(c); k > 0 ? t.lerp(new T.Color(0xffffff), k) : t.lerp(new T.Color(0x000000), -k); return t.getHex(); };
  const styled = (def, look) => { if (!look) return def; const c = Object.assign({}, def); for (const k in look) if (look[k] !== undefined) c[k] = look[k]; if (def.animal && look.skin !== undefined && look.pants === undefined) c.pants = look.skin; return c; };

  /* ---------- 身體 ---------- */
  function eyes(head, z, c, mood) {
    const g = group(head), iris = c.iris === undefined ? 0x6b4636 : c.iris;
    for (const s of [-1, 1]) {
      ball(.11, 0xff9aa6, s * .41, -.22, z - .11, head).scale.set(1.15, .7, .3);
      if (mood === 'cheer') { ring(.115, .028, 0x33221f, s * .24, -.07, z + .055, g, Math.PI); continue; } // 笑到瞇瞇眼
      if (mood === 'blink') { ring(.105, .024, 0x33221f, s * .24, .0, z + .055, g, Math.PI).rotation.z = Math.PI; continue; }
      ball(.13, 0x33221f, s * .24, -.03, z, g).scale.set(.95, 1.25, .5);
      ball(.088, iris, s * .24, -.07, z + .03, g).scale.set(1, 1.05, .5);
      ball(.05, tone(iris, .35), s * .24, -.11, z + .048, g, 12).scale.set(1.1, .6, .5);
      if (c.lash === 'star') star(.05, 0xffffff, s * .24 + .035, .035, z + .06, g, .01); else ball(.047, 0xffffff, s * .24 + .045, .045, z + .07, g, 10);
      ball(.022, 0xffffff, s * .24 - .045, -.09, z + .075, g, 8);
      if (c.lash === 'lash') for (const k of [0, 1, 2]) capsule(.013, .06, 0x33221f, s * (.33 + k * .022), .07 - k * .045, z + .02, g).rotation.z = -s * (.7 + k * .3);
    }
    if (mood === 'sad') ball(.05, 0x8fd8ff, .34, -.22, z + .02, head, 12).scale.set(.8, 1.3, .7);
    if (c.mark === 'freckle') for (const s of [-1, 1]) for (const [x, y] of [[.33, -.15], [.4, -.18], [.36, -.23]]) ball(.017, 0xc98260, s * x, y, z - .02, head, 6);
    if (c.mark === 'mole') ball(.02, 0x5a3a2c, .2, -.3, z + .01, head, 8);
    if (c.mark === 'plaster') { const p = group(head, -.36, -.2, z - .03); p.rotation.set(0, -.55, .5); box(.24, .09, .03, 0xf2c48a, 0, 0, 0, p); box(.08, .092, .035, 0xffe3bf, 0, 0, 0, p); }
    return g;
  }
  function brows(head, c, mood) {
    const col = c.animal ? tone(c.skin, -.45) : tone(c.hair, c.hair === 0xf0f0f0 ? -.25 : -.1);
    for (const s of [-1, 1]) { const b = capsule(.018, .1, col, s * .25, mood === 'cheer' ? .19 : .165, .6, head); b.rotation.z = Math.PI / 2 + (mood === 'sad' ? s * .38 : -s * .12); }
  }
  function animalHead(head, c, mood) {
    const fur = c.skin;
    if (c.animal === 'cat') for (const s of [-1, 1]) { const e = group(head, s * .42, .52, 0); e.rotation.z = -s * .4; cone(.26, .44, fur, 0, .08, 0, e, 4); cone(.14, .28, 0xffb8c8, 0, .06, .13, e, 4); }
    if (c.animal === 'bunny') for (const s of [-1, 1]) { const e = group(head, s * .27, .56, -.04); e.rotation.z = -s * .22; capsule(.15, .58, fur, 0, .38, 0, e); capsule(.075, .42, 0xffb8c8, 0, .38, .11, e); }
    if (c.animal === 'bear') for (const s of [-1, 1]) { ball(.23, fur, s * .48, .48, -.02, head); ball(.12, 0xf0c8a0, s * .48, .48, .16, head); }
    if (c.animal === 'dino') { for (let i = 0; i < 5; i++) { const a = -.55 + i * .5; cone(.13, .3, c.spike || 0xffb03a, 0, Math.cos(a) * .7, -Math.sin(a) * .7, head, 4).rotation.x = -a; } for (const s of [-1, 1]) ball(.09, tone(fur, -.12), s * .5, .3, .32, head, 10).scale.z = .4; }
    if (c.animal === 'penguin') { ball(.55, 0xffffff, 0, -.06, .17, head, 28).scale.set(1.02, .95, 1); cone(.05, .2, fur, 0, .72, 0, head, 8); }
    if (c.animal === 'bird') for (const [x, r] of [[-.16, .3], [0, 0], [.16, -.3]]) capsule(.055, .22, tone(fur, -.15), x, .74, -.03, head).rotation.z = r;
    if (c.animal === 'octo') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(.17, fur, Math.sin(a) * .5, -.5, Math.cos(a) * .42, head, 14); }
    if (c.animal === 'sheep') { for (const [x, y, z, r] of [[0, .55, .1, .3], [-.32, .48, .05, .27], [.32, .48, .05, .27], [-.52, .22, -.15, .27], [.52, .22, -.15, .27], [0, .35, -.4, .42], [-.35, -.05, -.42, .34], [.35, -.05, -.42, .34]]) ball(r, 0xffffff, x, y, z, head); for (const s of [-1, 1]) ball(.17, fur, s * .72, .05, .05, head).scale.set(1.4, .6, .5); }
    if (c.animal === 'cow') { for (const s of [-1, 1]) { ball(.18, fur, s * .72, .25, 0, head).scale.set(1.4, .65, .5); cone(.09, .3, 0xf0d8a8, s * .3, .68, 0, head, 10).rotation.z = -s * .35; } ball(.27, 0x4a3a36, -.38, .32, .38, head).scale.z = .6; ball(.22, 0x4a3a36, .52, -.02, .3, head).scale.z = .5; }
    if (c.animal === 'robot') { cyl(.03, .03, .32, 0x7f8fa8, 0, .78, 0, head); ball(.1, 0xff5a6a, 0, .98, 0, head); for (const s of [-1, 1]) cyl(.17, .17, .16, 0xff8f5a, s * .67, 0, 0, head).rotation.z = Math.PI / 2; }
    if (c.animal === 'alien') for (const s of [-1, 1]) { cyl(.03, .03, .42, fur, s * .3, .76, 0, head).rotation.z = -s * .45; ball(.1, 0xffe14d, s * .4, .97, 0, head); }
    if (c.animal === 'shark') for (const s of [-1, 1]) cone(.16, .36, fur, s * .62, .2, -.1, head, 4).rotation.z = -s * 1.1;
    const g = eyes(head, .6, c, mood);
    if (['octo', 'turtle', 'robot', 'alien'].includes(c.animal)) return g;
    if (c.animal === 'cow') { ball(.24, 0xffb8c0, 0, -.24, .5, head).scale.set(1.35, .75, .75); for (const s of [-1, 1]) ball(.03, 0x8a4a50, s * .1, -.19, .69, head, 8); return g; }
    if (c.animal === 'dino') { ball(.25, tone(fur, .25), 0, -.22, .5, head).scale.set(1.3, .8, .85); for (const s of [-1, 1]) ball(.028, 0x4a5a3a, s * .1, -.14, .71, head, 8); return g; }
    if (c.animal === 'penguin' || c.animal === 'bird') { const b = cone(.11, .24, 0xff9a2f, 0, -.13, .74, head, 12); b.rotation.x = Math.PI / 2; b.scale.x = 1.4; return g; }
    ball(.2, c.animal === 'bear' ? tone(fur, .6) : 0xffffff, 0, -.21, .52, head).scale.set(1.25, .8, .8);
    ball(.055, c.animal === 'bear' ? 0x4a2a20 : 0xff7f95, 0, -.14, .71, head, 10).scale.set(1.3, .9, .8);
    if (c.animal === 'cat') for (const s of [-1, 1]) for (const k of [-1, 1]) box(.26, .016, .016, 0x6a4a3a, s * .52, -.16 + k * .05, .48, head).rotation.set(0, s * .35, s * k * .14);
    return g;
  }
  function hair(head, c, covered) {
    const H = c.hair, shine = tone(H, .28);
    mesh(new T.SphereGeometry(.67, 32, 18, 0, Math.PI * 2, 0, Math.PI * .5), H, 0, .02, -.04, head).rotation.x = -.55;
    if (!covered) {
      for (const [x, y, r] of [[-.36, .42, .2], [-.13, .49, .22], [.13, .49, .21], [.36, .42, .19]]) ball(r, H, x, y, .39, head).scale.set(1.15, .72, .75);
      for (const [x, y, z, w] of [[-.17, .585, .5, .1], [.09, .6, .505, .055]]) { const b = ball(w, shine, x, y, z, head, 12); b.scale.set(1.2, .28, .3); b.rotation.z = -x * .5; } // 頭髮的光澤
    }
    if (c.style === 'long') { ball(.6, H, 0, -.2, -.24, head).scale.set(1.14, 1.3, .72); for (const s of [-1, 1]) ball(.17, H, s * .57, -.2, .08, head).scale.set(.8, 1.9, .9); }
    if (c.style === 'bob') { ball(.62, H, 0, -.06, -.2, head).scale.set(1.17, 1.02, .82); for (const s of [-1, 1]) ball(.2, H, s * .57, -.12, .1, head).scale.set(.8, 1.5, 1.05); }
    if (c.style === 'twin') for (const s of [-1, 1]) { ball(.26, H, s * .74, .02, -.1, head).scale.set(.9, 1.35, .9); ball(.1, 0xffd23f, s * .61, .2, -.06, head); }
    if (c.style === 'pony') { ball(.2, H, .6, .38, -.12, head); ball(.09, 0xff6b8b, .56, .3, -.02, head); for (const [x, y, r] of [[.78, .24, .2], [.86, .0, .19], [.82, -.24, .15], [.74, -.4, .09]]) ball(r, H, x, y, -.12, head); }
    if (c.style === 'braids') for (const s of [-1, 1]) { [[.62, -.12, .16], [.66, -.34, .145], [.67, -.54, .13], [.66, -.71, .1]].forEach(([x, y, r]) => ball(r, H, s * x, y, .06, head).scale.set(1.1, .85, 1)); ball(.075, 0xff6b8b, s * .66, -.81, .06, head); ball(.08, H, s * .65, -.91, .06, head); }
    if (c.style === 'bun') { ball(.3, H, 0, .66, -.18, head); ring(.2, .05, 0xff9ec4, 0, .5, -.14, head).rotation.x = Math.PI / 2; }
    if (c.style === 'curly') for (let i = 0; i < 9; i++) { const a = 1.2 + i * .485; ball(.2, H, Math.sin(a) * .58, .28 + (i % 2) * .14, Math.cos(a) * .5 - .06, head); }
    if (c.style === 'spiky' && !covered) for (const [x, y, z, r] of [[0, .72, .08, 0], [-.27, .66, .06, .45], [.27, .66, .06, -.45], [-.5, .46, 0, .95], [.5, .46, 0, -.95], [-.14, .68, -.25, .2], [.16, .68, -.25, -.2]]) { const k = cone(.19, .42, H, x, y, z, head, 10); k.rotation.z = r; }
    if (c.style === 'afro') { ball(.8, H, 0, .2, -.24, head, 28).scale.set(1.08, .98, .85); if (!covered) for (let i = 0; i < 11; i++) { const a = -1.75 + i * .35; ball(.2, H, Math.sin(a) * .78, .22 + Math.cos(a) * .7, -.05, head, 14); } }
  }
  const SLEEVE = { tang: 0xe0483e, labCoat: 0xffffff, ringmaster: 0xe5484d, robotSuit: 0xb8c8dc, space: 0xf4f6fa, dino: 0x62c254, beeSuit: 0x3a3030, santaSuit: 0xe5484d, jersey: 0xffffff, pandaSuit: 0x33303a, fireCoat: 0x34405c, iceDress: 0xc9f0ff, ninjaSuit: 0x3d4a6b, armor: 0xc8d0da, galaxyRobe: 0x3d3f8f, meteorSuit: 0x4a55c8 };

  function build(def, wear = {}, mood = '', id) {
    const g = new T.Group(), c = styled(def, wear.look && wear.look[id]);
    const look = Object.assign({}, c.bare ? {} : c.own, wear); // 衣櫃裡沒選的部位，保留角色原本的打扮
    for (const x of [-.19, .19]) { capsule(.13, .16, c.pants, x, .26, 0, g); ball(.17, c.animal ? c.skin : 0x7a4a3a, x, .09, .05, g).scale.set(1, .65, 1.3); if (!c.animal) ball(.175, 0xf4e6d4, x, .035, .05, g).scale.set(1.02, .22, 1.32); }
    cyl(.3, .42, .62, c.shirt, 0, .72, 0, g, 28);
    ball(.3, c.shirt, 0, 1.0, 0, g);
    if (c.pattern && !look.body) {
      const light = c.shirt === 0xffffff ? 0xff8fb0 : 0xffffff;
      if (c.pattern === 'stripe') for (const y of [.5, .67, .84]) { const r = .42 - (y - .41) * .194; cyl(r + .004, r + .02, .07, light, 0, y, 0, g, 28); }
      if (c.pattern === 'dots') for (let i = 0; i < 18; i++) { const a = i * 2.4, y = .48 + i % 5 * .11, r = .42 - (y - .41) * .194; ball(.04, light, Math.sin(a) * r, y, Math.cos(a) * r, g, 8); }
      if (c.pattern === 'heart') heart(.12, light, 0, .74, .33, g).rotation.x = -.18;
      if (c.pattern === 'star') star(.15, c.shirt === 0xffc53a ? 0xffffff : 0xffe14d, 0, .74, .33, g).rotation.x = -.18;
    }
    const arms = g.userData.arms = [];
    for (const s of [-1, 1]) {
      const a = group(g, s * .34, 1.0, 0); arms.push(a);
      capsule(.095, .24, SLEEVE[look.body] || c.shirt, 0, -.18, 0, a);
      ball(.125, c.skin, 0, -.42, 0, a);
      a.rotation.z = s * (mood === 'cheer' ? 2.45 : mood === 'sad' ? 2.7 : .42);
      if (mood === 'sad') a.rotation.x = -.45;
    }
    const head = group(g, 0, 1.68, 0);
    ball(.65, c.skin, 0, 0, 0, head, 36);
    if (c.animal) g.userData.eyes = animalHead(head, c, mood);
    else { g.userData.eyes = eyes(head, .58, c, mood); hair(head, c, ['cap', 'strawberry', 'shark', 'propeller', 'strawhat', 'cowHorns', 'galaxy', 'pandaHat', 'fireHelm', 'ninjaBand', 'knightHelm', 'skullHat'].includes(look.head)); ball(.035, tone(c.skin, -.12), 0, -.13, .65, head, 8); for (const s of [-1, 1]) ball(.12, c.skin, s * .63, -.06, 0, head); }
    if (!['robot', 'octo'].includes(c.animal) && !FACE_COVER.includes(look.face)) brows(head, c, mood);
    const my = c.animal ? -.33 : -.28, mz = c.animal ? .62 : .59;
    if (mood === 'sad') ring(.09, .024, 0x9a4a40, 0, my - .07, mz, head, Math.PI);
    else if (mood === 'cheer') { const m = mesh(new T.CircleGeometry(.13, 20, Math.PI, Math.PI), 0xa8403c, 0, my + .04, mz + .06, head); m.scale.y = 1.1; ball(.06, 0xff8a94, 0, my - .04, mz + .045, head, 10).scale.z = .3; }
    else ring(.09, .024, 0x9a4a40, 0, my + .02, mz + (c.animal ? .01 : .02), head, Math.PI).rotation.z = Math.PI;

    for (const slot of ['body', 'back']) if (WEAR[slot][look[slot]]) WEAR[slot][look[slot]](g);
    for (const slot of ['head', 'face']) if (WEAR[slot][look[slot]]) WEAR[slot][look[slot]](head);
    if (PET[look.pet]) PET[look.pet](group(g, -.98, 0, .15));
    return g;
  }
  const FACE_COVER = ['mask', 'sunglasses', 'snorkel'];

  /* ---------- 眨眼：地圖上的 3D 玩偶，和畫面上的大圖片 ---------- */
  const pics = new Set();
  function live(img, open, shut) { img.src = open; img._open = open; img._shut = shut; pics.add(img); }
  setInterval(() => { for (const img of pics) {
    if (!img.isConnected) { pics.delete(img); continue; }
    if (img.getAttribute('src') !== img._open || !img.offsetParent || Math.random() < .3) continue;
    img.src = img._shut(); setTimeout(() => { if (img.getAttribute('src') === img._shut()) img.src = img._open; }, 150);
  } }, 2300);

  /* ---------- 畫成圖片 ---------- */
  let renderer, scene, cam;
  const cache = new Map();
  function stage(size) {
    if (!renderer) {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      scene = new T.Scene();
      scene.add(new T.HemisphereLight(0xffffff, 0xf0c4a8, 2.3));
      const sun = new T.DirectionalLight(0xfff4e0, 1.3); sun.position.set(2, 4, 5); scene.add(sun);
      cam = new T.PerspectiveCamera(27, 1, .1, 30);
      cam.position.set(0, 2.2, 7.5); cam.lookAt(0, 1.5, 0);
    }
    if (renderer.domElement.width !== size) renderer.setSize(size, size);
  }
  // 家具的圖片：自動對準、放滿畫面
  let cam2;
  function thing(key, make, cat, size = 220) {
    if (cache.has(key)) return cache.get(key);
    stage(size); cam2 = cam2 || new T.PerspectiveCamera(27, 1, .1, 60);
    const m = make(), b = new T.Box3().setFromObject(m), s = b.getBoundingSphere(new T.Sphere()); scene.add(m);
    const dir = (cat === 'w' ? new T.Vector3(.25, .12, 1) : cat === 'r' ? new T.Vector3(.35, 1.15, 1) : new T.Vector3(.55, .5, 1)).normalize();
    cam2.position.copy(s.center).addScaledVector(dir, s.radius * 4.0); cam2.lookAt(s.center);
    renderer.render(scene, cam2); const url = renderer.domElement.toDataURL(); scene.remove(m); m.traverse(o => o.geometry && o.geometry.dispose());
    cache.set(key, url); return url;
  }
  function picture(key, def, wear = {}, mood = '', angle = 0, size = 360) {
    const k = [key, JSON.stringify(wear), mood, angle.toFixed(2), size].join(':');
    if (cache.has(k)) return cache.get(k);
    if (cache.size > 420) for (const old of cache.keys()) { cache.delete(old); if (cache.size <= 340) break; } // 平板記憶體有限，舊的先丟掉
    stage(size);
    const m = build(def, wear, mood, key); m.rotation.y = angle; scene.add(m);
    renderer.render(scene, cam);
    const url = renderer.domElement.toDataURL();
    scene.remove(m);
    m.traverse(o => o.geometry && o.geometry.dispose());
    cache.set(k, url); return url;
  }
  // 流星小舖才換得到的配件：[部位, 編號, 名字, 圖示, 要幾顆流星, 第幾層貨架]。新的只能加在最後面
  const COIN = [['head', 'starBand', '星星髮箍', '⭐', 10], ['pet', 'starPet', '星星寶寶', '🌟', 18], ['back', 'moonBack', '月亮背飾', '🌙', 20], ['head', 'moonHat', '月亮睡帽', '🌙', 26], ['pet', 'moonRabbit', '月兔', '🐇', 32], ['back', 'cometBack', '流星尾巴', '☄️', 42], ['pet', 'planetPet', '小行星寶寶', '🪐', 50], ['head', 'cometCrown', '流星皇冠', '🌠', 60],
    ['face', 'starGlasses', '星星眼鏡', '🤩', 30, 2], ['head', 'ufoHat', '飛碟帽', '🛸', 36, 2], ['head', 'planetHat', '行星帽', '🪐', 54, 2], ['pet', 'alienPet', '外星小寶', '👽', 62, 2], ['body', 'galaxyRobe', '銀河長袍', '🌌', 72, 2],
    ['back', 'orbitBack', '星球環繞', '💫', 90, 3], ['body', 'meteorSuit', '流星戰衣', '🦸', 110, 3], ['head', 'auroraCrown', '極光皇冠', '👑', 130, 3], ['back', 'galaxyWings', '銀河翅膀', '🪽', 150, 3], ['pet', 'starDragon', '星星小龍', '🐉', 180, 3]];
  return {
    COIN,
    count: KIDS.length,
    kid: (i, wear, mood, angle) => picture(i, KIDS[i], wear, mood, angle),
    big: (i, wear, angle, mood = '') => picture(i, KIDS[i], wear, mood, angle, 600), // 衣櫃裡的大玩偶，畫細一點
    mai: mood => picture('mai', OWNERS.mai, {}, mood),
    owner: who => picture(who, OWNERS[who]),
    model: (who, wear) => { const m = build(typeof who === 'number' ? KIDS[who] : OWNERS[who], wear, '', who); const e = m.userData.eyes, seed = Math.random() * 3.7; e.children[0].onBeforeRender = () => { e.scale.y = (performance.now() / 1000 + seed) % 3.7 < .14 ? .12 : 1; }; return m; },
    live, thing, kit: { box, cyl, ball, cone, ring, capsule, heart, star, group, mesh },
    isAnimal: i => !!KIDS[i].animal,
    looks: i => LOOKS.filter(x => x.own ? Object.keys(KIDS[i].own).length : KIDS[i].animal ? !x.kid : !x.animal),
    base: i => KIDS[i],
  };
})();
