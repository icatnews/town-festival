/* 新小鎮的立體景物（一）：遊樂園、恐龍谷、機器人工廠；還有共用的「搭車小遊戲」。 */
'use strict';
const NEWLANDS = {};
/* ================= 搭車小遊戲：點一下往上飄（fly）或跳（jump），躲東西、撿星星；撞到只會晃一下，一定到得了 ================= */
function makeRide(k, o, cfg) {
  const { T, mesh, box, cyl, ball, cone, dome, group, rounded, cloud, stage, sign, clamp } = k;
  const DIST = cfg.dist || 92, fly = cfg.mode === 'fly', st = stage(o, o.bg), { s, cam, moves } = st, BOARD = 3;
  const station = (x, town) => {
    const d = NEWTOWNS[town] || {}, g = group(s, x, 0, 0), sea = town === 'sea', land = cyl(9.5, 10, 1.2, d.land || (sea ? 0xffe4a8 : 0xa5dd72), 0, -.6, -2, g, 48, false); land.scale.z = .62;
    for (const [a, c, r] of [[-5, 0xfff0cf, 0xf08a4b], [5, 0xe6f0ff, 0x4aa8e0]]) { rounded(2, 1.7, 1.8, .25, c, a, .85, -4.4, g); cone(1.75, 1.3, r, a, 2.3, -4.4, g, 24); box(.5, .9, .1, 0xa9683f, a, .45, -3.46, g); }
    sign(town, g, 0, 6.4, -4);
  };
  cfg.scene(s, moves, DIST, st); station(0, o.from); station(DIST, o.to);
  const v = cfg.vehicle(s), seats = v.userData.seats, riders = st.riders(v, cfg.riderSize || .8), low = cfg.low || 0, stars = [], foes = [];
  for (let i = 0; i < 10; i++) { const x = 13 + i * (DIST - 24) / 9, y = fly ? 3.4 + (i * 37 % 5) * 1.15 : i % 2 ? 4.6 : 2.2; stars.push(st.star(x, y, .6, fly ? 1.6 : .8)); }
  for (let i = 0; i < 6; i++) { const x = 19 + i * (DIST - 34) / 5, g = group(s, x, 0, .4), y = fly ? 3 + (i * 53 % 4) * 1.5 : 0; const f = { g, x, y, hit: 0, tick: cfg.foe(g, i) }; g.position.y = y; foes.push(f); }
  let x = 0, y = low, vy = 0, last = 0, bump = -9, arrived = 0, blown = false; const tap0 = st.trip.tap;
  st.trip.tap = (a, b) => { tap0(a, b); if (x > .5 && x < DIST - 2) { if (fly) vy = 5.2; else if (y <= low + .05) vy = 10.5; } };
  st.trip.debug = () => ({ x, y, foes, stars });
  st.trip.step = now => {
    st.start = st.start || now; const t = (now - st.start) / 1000, dt = Math.min(.05, t - last); last = t; if (t > .1 && !arrived) st.fade.classList.remove('on');
    if (t > BOARD - .3 && !blown) { blown = true; o.on.engine(); }
    const go = t > BOARD, slow = t - bump < .9, end = x > DIST - 9; x = Math.min(DIST, x + (go ? Math.min((cfg.speed || 8.6) * (1 + .04 * (Meteor.lv() - 1)), Math.max(.6, (DIST - x) * 1.1), (t - BOARD) * 5 + .5) * (slow ? .35 : 1) : 0) * dt);
    if (fly) { const floor = !go || end ? low + Math.max(0, Math.min(2.4, (DIST - 1 - x) * .35)) * (go ? 1 : 0) : low + Math.min(2.4, x * .5); vy -= 6.4 * dt; y += vy * dt; if (y < floor) { y += (floor - y) * Math.min(1, dt * 4); vy = Math.max(vy, 0); } if (end) y += (floor - y) * dt * 2.5; if (y > 8.6) { y = 8.6; vy = 0; } if (!go) y = low; }
    else { vy -= 24 * dt; y += vy * dt; if (y < low) { y = low; vy = 0; } }
    const mid = y + (cfg.body || 1.2);
    for (const g of stars) if (!g.userData.got && Math.abs(g.position.x - x) < 1.9 && Math.abs(g.position.y - mid) < 2) st.take(g);
    for (const f of foes) { if (!f.hit && Math.abs(f.g.position.x - x) < 1.7 && Math.abs(f.g.position.y + (fly ? 0 : .7) - (fly ? mid : y + .7)) < (fly ? 1.5 : 1.15)) { f.hit = t; bump = t; beep(200, .25, 0, 'triangle', .2); beep(150, .25, .12, 'triangle', .2); if (!fly) vy = 5; } f.tick(t, f.hit ? clamp((t - f.hit) / .8) : 0, f); }
    moves.forEach(f => f(t, x)); v.position.set(x, y, 0); v.rotation.z = slow ? Math.sin(t * 26) * .12 : fly ? Math.sin(t * 1.6) * .05 : 0; v.userData.spin(t, go && x < DIST - .3, x, y);
    riders.forEach((m, i) => { const [a, b, c] = seats[i], q = clamp((t - .7 - i * .8) / .9), j = clamp((now / 1000 - st.hop - i * .1) / .6); m.position.set(a - 3 * (1 - q), b * q + (.1 - low) * (1 - q) + Math.sin(q * Math.PI) * 2 + (q >= 1 && !fly ? 0 : 0) + (q >= 1 ? Math.sin(j * Math.PI) * .25 : 0), c + (1 - q) * 2.4); m.rotation.y = .4 * q; m.userData.arms.forEach((r, n) => r.rotation.z = (n ? 1 : -1) * (q >= 1 ? 2.3 + Math.sin(t * 7 + i + n) * .3 : .5)); });
    const far = Math.max(1, 1.5 / cam.aspect); cam.position.set(x + 2.5, 5.6, 21 * far); cam.lookAt(x + 2.5, 4.4, 0);
    if (x > DIST - .4) arrived = arrived || t; if (arrived && t > arrived + .8) st.fade.classList.add('on'); if (arrived && t > arrived + 1.4) st.trip.finish();
  };
  return st.trip;
}
/* 大底板、步道、花：每個小鎮都一樣的部分 */
function newGround(k, town, g, col, hills, stone, petals = 70) {
  const { cyl, dome, path, open, flower, RAINBOW } = k; const land = cyl(25, 25, .2, col, 0, -.1, 0, g, 64, false); land.scale.z = .75;
  for (const [x, z, r, c] of [[-19, -15, 7, hills[0]], [-7, -17, 8, hills[1]], [7, -17, 8, hills[0]], [19, -15, 8, hills[1]]]) dome(r, c, x, -.5, z, g).scale.y = .5;
  path(town, g, .85, (i, x, z) => cyl(.36, .38, .08, stone[i % stone.length], x, .04, z, g, 12, false));
  for (let i = 0; i < petals; i++) { const a = i * 2.399, r = 4 + 16 * Math.sqrt(i / petals), x = Math.cos(a) * r, z = Math.sin(a) * r * .52 + .5; if (open(town, x, z) && Math.hypot(x, z - .5) > 3.4) flower(g, x, z, RAINBOW[i % 5], 1.1); }
}
const skyTexture = (T, stops) => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

/* ================= 🎡 夢幻遊樂園 ================= */
NEWLANDS.park = k => {
  const { T, mesh, box, cyl, ball, cone, dome, group, rounded, face, cloud, rainbow, anim, RAINBOW, glow } = k;
  const torus = (r, t, c, x, y, z, p, arc) => mesh(new T.TorusGeometry(r, t, 10, 40, arc), c, x, y, z, p);
  function ferris(p, x, y, z, R, n) {
    const g = group(p, x, y, z), w = group(g, 0, R + 1, 0), cabs = []; for (const q of [-1, 1]) { const l = box(.22, R + 1.4, .22, 0xffffff, q * R * .32, (R + 1) / 2, 0, g); l.rotation.z = q * .3; }
    torus(R, .1, 0xff8fb0, 0, 0, 0, w); torus(R * .62, .07, 0xffd23f, 0, 0, 0, w); ball(.35, 0xffd23f, 0, 0, .1, w); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = box(.07, R, .07, 0xffffff, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, w, false); b.rotation.z = a - Math.PI / 2; const c = group(g); ball(R * .17, RAINBOW[i % 5], 0, -R * .13, 0, c); box(R * .2, .06, R * .18, 0xffffff, 0, -R * .02, 0, c); cabs.push([c, a]); }
    anim.push(t => { w.rotation.z = t * .25; cabs.forEach(([c, a]) => c.position.set(Math.cos(a + t * .25) * R, R + 1 + Math.sin(a + t * .25) * R, 0)); });
  }
  function tent(p, x, z, s, a, b) { const g = group(p, x, 0, z); g.scale.setScalar(s); for (let i = 0; i < 12; i++) { const c = mesh(new T.CylinderGeometry(1.5, 1.5, 1.7, 3, 1, true, i / 12 * Math.PI * 2, Math.PI / 6), i % 2 ? a : b, 0, .85, 0, g); const d = mesh(new T.ConeGeometry(1.9, 1.5, 3, 1, true, i / 12 * Math.PI * 2, Math.PI / 6), i % 2 ? a : b, 0, 2.4, 0, g); c.material.side = d.material.side = T.DoubleSide; } ball(.18, 0xffd23f, 0, 3.25, 0, g); box(.7, 1.1, .1, 0x8a4a6a, 0, .55, 1.5, g); }
  return {
    tops: {
      // 雲霄飛車：軌道繞一圈，小車在上面跑
      coaster(g) {
        const pts = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return new T.Vector3(Math.sin(a) * 2.5, 4 + Math.sin(a * 2 + .6) * 1.05, Math.cos(a) * 1.35 - .2); }), c = new T.CatmullRomCurve3(pts, true); mesh(new T.TubeGeometry(c, 120, .1, 8, true), 0xe2574c, 0, 0, 0, g); for (let i = 0; i < 48; i += 6) { const q = pts[i]; cyl(.06, .06, q.y - 2.5, 0xffffff, q.x, (q.y + 2.5) / 2, q.z, g); }
        [0xffd23f, 0x5fb0f0, 0x77cf72].forEach((col, i) => { const v = group(g); rounded(.75, .5, .6, .15, col, 0, .32, 0, v); ball(.2, 0xffe1cc, 0, .72, 0, v); if (!i) face(v, 0, .3, .32, .4); anim.push(t => { const q = (t * .13 - i * .062 + 1) % 1; c.getPointAt(q, v.position); const d = c.getTangentAt(q); v.rotation.set(0, Math.atan2(d.x, d.z) - Math.PI / 2, 0); v.rotateZ(Math.asin(d.y)); }); });
      },
      // 大轉盤
      lucky(g) {
        const w = group(g, 0, 4.9, .3), C = [0xff6b6b, 0xffd23f, 0x5fb0f0, 0x77cf72, 0xb08cf0, 0xff9ec4]; for (let i = 0; i < 12; i++) mesh(new T.CylinderGeometry(2, 2, .3, 6, 1, false, i / 12 * Math.PI * 2, Math.PI / 6), C[i % 6], 0, 0, 0, w).rotation.x = Math.PI / 2; torus(2.02, .16, 0xffffff, 0, 0, 0, w); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; glow(ball(.12, 0xffe27a, Math.cos(a) * 2.02, Math.sin(a) * 2.02, .18, w, false), 0xffe27a, .7); }
        ball(.62, 0xfff6e0, 0, 4.9, .45, g).scale.z = .5; face(g, 0, 4.92, .76, .5); const a = cone(.32, .7, 0xe0457a, 0, 7.05, .5, g); a.rotation.x = Math.PI; for (const q of [-1, 1]) box(.2, 2.6, .2, 0xc98a3a, q * 1, 3.6, -.3, g).rotation.z = q * .3; anim.push(t => { const q = t % 6; w.rotation.z = q < 4 ? -Math.pow(1 - q / 4, 3) * 14 : 0; });
      },
      // 大衣架和衣服
      dress(g) {
        dome(2.2, 0xff9ec4, 0, 2.5, -.2, g).scale.y = .55; const h = group(g, 0, 5.2, .1); torus(.32, .08, 0xffd23f, 0, 1.35, 0, h, 4.4).rotation.z = -.6; for (const q of [-1, 1]) { const b = cyl(.1, .1, 1.9, 0xc98a5a, q * .85, .7, 0, h); b.rotation.z = q * 1.12; } rounded(1.9, 1.7, .6, .28, 0xff6b8b, 0, -.35, 0, h); for (const q of [-1, 1]) { const s = rounded(.75, 1, .55, .22, 0xff6b8b, q * 1.25, 0, 0, h); s.rotation.z = q * .7; } rounded(1.95, .25, .64, .1, 0xffffff, 0, -1.05, 0, h); face(h, 0, -.25, .34, .8); anim.push(t => h.rotation.z = Math.sin(t * 1.6) * .12);
      },
      // 長條圖一上一下
      chart(g) {
        rounded(4.2, .35, 2.2, .15, 0xffffff, 0, 2.95, -.1, g); [0xff8fa8, 0x5fb8f0, 0xffc53a, 0x8fd06a].forEach((c, i) => { const b = group(g, -1.45 + i * .97, 3.1, 0); const m = rounded(.72, 1, .9, .15, c, 0, .5, 0, b); if (i === 1) { const f = group(g, -1.45 + .97, 0, 0); face(f, 0, 0, .52, .5); anim.push(t => f.position.y = 3.1 + (1.7 + Math.sin(t * 1.5 + i * 1.7) * .8) * .7); } anim.push(t => m.scale.y = 1.7 + Math.sin(t * 1.5 + i * 1.7) * .8 , t => m.position.y = m.scale.y / 2); });
      },
      // 爆米花桶
      popcorn(g) {
        const b = group(g, 0, 2.6, 0); for (let i = 0; i < 14; i++) mesh(new T.CylinderGeometry(1.55, 1.15, 2.1, 3, 1, false, i / 14 * Math.PI * 2, Math.PI / 7), i % 2 ? 0xe8584c : 0xffffff, 0, 1.05, 0, b); face(b, 0, 1.1, 1.36, .9); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 1.35 * Math.sqrt(i / 22); ball(.34, i % 3 ? 0xfff3c4 : 0xffe08a, Math.cos(a) * r, 2.25 + (1.35 - r) * .45, Math.sin(a) * r, b); }
        for (let i = 0; i < 5; i++) { const q = ball(.2, 0xfff3c4, 0, 0, 0, b, false); anim.push(t => { const u = (t * .6 + i / 5) % 1; q.position.set(Math.sin(i * 2.3) * u * 1.8, 2.6 + Math.sin(u * Math.PI) * 1.6, Math.cos(i * 2.3) * u * .8 + .3); q.scale.setScalar(u < .92 ? 1 : .01); }); }
      },
    },
    scene(g) {
      newGround(k, 'park', g, 0xffdbe8, [0xffc4da, 0xd9c9ff], [0xffffff, 0xffb0cb, 0xffe08a]);
      ferris(g, -13.5, 0, -10.5, 4, 10); rainbow(g, 2, -1, -15, 1.5); tent(g, 13.5, -10.5, 1.45, 0xff6b8b, 0xffffff); tent(g, 18, -6.5, .95, 0x5fb0f0, 0xfff3c4); tent(g, -19, -5, .95, 0xffc53a, 0xffffff); tent(g, 6.5, -10.5, .9, 0xb08cf0, 0xffffff);
      // 中間：旋轉木馬
      const c = group(g, 0, 0, .7); c.scale.setScalar(.72); cyl(2.4, 2.5, .4, 0xffb0cb, 0, .2, 0, c, 40); cyl(.32, .32, 3, 0xffd23f, 0, 1.8, 0, c); for (let i = 0; i < 12; i++) mesh(new T.ConeGeometry(2.6, 1.3, 3, 1, false, i / 12 * Math.PI * 2, Math.PI / 6), i % 2 ? 0xff8fb0 : 0xffffff, 0, 3.8, 0, c); ball(.22, 0xffd23f, 0, 4.55, 0, c);
      const w = group(c); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, h = group(w, Math.cos(a) * 1.65, 1.1, Math.sin(a) * 1.65); h.rotation.y = -a; cyl(.04, .04, 2.4, 0xffd23f, 0, .6, 0, h, 8); const col = [0xffffff, 0xffe0b8, 0xd9c9ff][i % 3]; ball(.32, col, 0, 0, 0, h).scale.z = 1.6; ball(.2, col, 0, .42, .5, h).scale.set(.8, 1, 1.3); ball(.12, RAINBOW[i % 5], 0, .55, .25, h); for (const q of [-.35, .35]) cyl(.05, .05, .4, col, 0, -.35, q, h, 8); anim.push(t => h.position.y = 1.15 + Math.sin(t * 2 + i * 2) * .22); } anim.push(t => w.rotation.y = t * .5);
      // 氣球、彩旗燈柱、棉花糖樹
      for (let i = 0; i < 7; i++) { const b = group(g, -20 + i * 6.6, 0, -12.5 - i % 2 * 1.5), y = 7.5 + i * 1.3 % 3; ball(.8, RAINBOW[i % 5], 0, 0, 0, b, false).scale.y = 1.18; face(b, 0, .05, .78, .45); box(.03, 1.6, .03, 0xffffff, 0, -1.7, 0, b, false); anim.push(t => b.position.y = y + Math.sin(t * .8 + i) * .5); }
      for (const [x, z] of [[-8.2, -7.6], [8.2, -7.6], [-9.3, 1.2], [9.3, 1.2], [-17.6, 1], [17.6, 1]]) { cyl(.1, .12, 1.5, 0xffffff, x, .75, z, g); for (const [a, b, r] of [[0, 2.1, .85], [-.5, 1.9, .55], [.5, 1.95, .55], [0, 2.7, .55]]) ball(r, (x > 0) === (z > 0) ? 0xffb8d8 : 0xb8e0ff, x + a, b, z, g); }
      for (const [x, z] of [[-3.4, 7.6], [3.4, 7.6]]) { cyl(.07, .07, 2.3, 0xffffff, x, 1.15, z, g); glow(ball(.28, 0xffe9a0, x, 2.45, z, g), 0xffe27a, .7); }
    },
    ride: o => makeRide(k, o, {
      mode: 'fly', body: 1.9, low: .2, riderSize: .62,
      scene(s, moves, D) {
        const land = cyl(170, 170, .3, 0xa5dd72, D / 2, -.9, -40, s, 48, false); land.receiveShadow = false; for (let i = 0; i < 14; i++) dome(6 + i % 3 * 2, [0x93d46c, 0xffc4da, 0xf2d873, 0xb4e27f][i % 4], -18 + i * 10, -1.2, -20 - i % 2 * 5, s).scale.y = .5;
        for (let i = 0; i < 20; i++) { const x = 3 + i * 4.6, z = -6 - i % 3 * 3; cyl(.18, .24, 1.5, 0xa9754a, x, .1, z, s); ball(1, [0x6cc46a, 0xffb3cb, 0x86d37a][i % 3], x, 1.4, z, s); }
        for (let i = 0; i < 12; i++) { const c = cloud(s, i * 9, 9.5 + i % 4 * 1.2, -11 - i % 3 * 3, 1 + i % 3 * .4); moves.push(t => c.position.x = i * 9 + Math.sin(t * .4 + i)); } rainbow(s, D * .5, 0, -26, 2.2);
      },
      vehicle(p) {
        const v = group(p), b = group(v, 0, 4.6, 0); for (let i = 0; i < 12; i++) mesh(new T.SphereGeometry(2.1, 4, 18, i / 12 * Math.PI * 2, Math.PI / 6), [0xff6b8b, 0xffd23f, 0x5fb0f0, 0xffffff][i % 4], 0, 0, 0, b).scale.y = 1.12; face(b, 0, .1, 2.08, 1.1); cone(.75, .7, 0xff8f5a, 0, -2.35, 0, b).rotation.x = Math.PI; rounded(2.3, 1, 1.5, .2, 0xc98a5a, 0, .65, 0, v); rounded(2.5, .22, 1.7, .1, 0xe0a870, 0, 1.15, 0, v); for (const q of [-1, 1]) for (const z of [-.6, .6]) box(.05, 1.7, .05, 0x8a5a36, q * .95, 1.9, z, v); const fire = glow(cone(.28, .7, 0xff9a2f, 0, 2.2, 0, v), 0xff9a2f, .9); v.userData = { seats: [[-.5, .75, 0], [.5, .75, 0]], spin: (t, on) => { fire.visible = on; fire.scale.y = .7 + Math.sin(t * 25) * .3; b.rotation.y = Math.sin(t * .5) * .15; } }; return v;
      },
      foe(g, i) { const c = [0x5fb0f0, 0xffb03a, 0xff8fb0][i % 3]; ball(.55, c, 0, 0, 0, g).scale.x = 1.2; ball(.35, 0xffffff, -.1, -.15, .28, g); const h = group(g, -.55, .3, 0); ball(.36, c, 0, 0, 0, h); const b = cone(.13, .35, 0xff9a2f, -.42, -.03, 0, h); b.rotation.z = Math.PI / 2; for (const q of [-1, 1]) ball(.07, 0x33241f, -.2, .1, q * .26, h, false); const w = [-1, 1].map(q => { const x = group(g, 0, .1, q * .4); ball(.5, c, 0, 0, q * .4, x).scale.set(.7, .16, 1); return x; }); return (t, hit, f) => { w.forEach((x, q) => x.rotation.x = (q ? 1 : -1) * Math.sin(t * 9 + i) * .6); g.position.y = f.y + Math.sin(t * 1.6 + i) * .6 + hit * 5; g.rotation.z = hit * 9; }; },
    }),
  };
};

/* ================= 🦕 恐龍谷 ================= */
NEWLANDS.dino = k => {
  const { T, mesh, box, cyl, ball, cone, dome, group, rounded, face, cloud, glow } = k; let anim = k.anim;
  const egg = (r, c, x, y, z, p, dots = 0xffffff) => { const g = group(p, x, y, z); ball(r, c, 0, 0, 0, g).scale.y = 1.25; for (const [a, b, d] of [[-.4, .4, .75], [.35, .1, .9], [-.1, -.45, .85], [.45, .75, .5]]) ball(r * .16, dots, a * r, b * r, d * r, g, false).scale.z = .4; return g; };
  function palm(p, x, z, s = 1) { const g = group(p, x, 0, z); g.scale.setScalar(s); for (let i = 0; i < 4; i++) cyl(.17 - i * .015, .22 - i * .015, .75, i % 2 ? 0xa9754a : 0xb98658, Math.sin(i * .3) * .3, .35 + i * .68, 0, g); const t = group(g, .28, 3, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, l = ball(.9, i % 2 ? 0x5fb84f : 0x78cc5c, Math.cos(a) * .85, -.1, Math.sin(a) * .85, t); l.scale.set(1, .14, .32); l.rotation.y = -a; l.rotation.z = -.35; } for (const q of [-.2, .2]) ball(.17, 0x8a5a36, q, -.15, .2, t); anim.push(q => t.rotation.z = Math.sin(q + x) * .06); return g; }
  // 長脖子恐龍；回傳可以動的部分
  function longneck(p, c, c2) { const v = group(p); ball(1.3, c, 0, 1.7, 0, v).scale.set(1.35, 1, .95); ball(1.05, c2, .1, 1.35, 0, v).scale.set(1.3, .85, .92); for (const a of [-.9, .9]) for (const b of [-.5, .5]) cyl(.27, .3, 1, c, a, .5, b, v); for (let i = 0; i < 5; i++) ball(.62 - i * .1, c, -1.7 - i * .52, 1.7 - i * .2, 0, v); const n = group(v, 1.4, 2, 0); for (let i = 0; i < 6; i++) ball(.52 - i * .03, c, i * .17, i * .5, 0, n); const h = group(n, 1.15, 3, 0); ball(.62, c, 0, 0, 0, h).scale.x = 1.15; ball(.36, c2, .5, -.14, 0, h); for (const q of [-1, 1]) { ball(.1, 0x33241f, .3, .2, q * .5, h, false); ball(.12, 0xff9aa6, .34, -.08, q * .52, h, false).scale.z = .4; } for (let i = 0; i < 6; i++) cone(.16, .35, 0xffb03a, -1.1 + i * .45, 2.98 - Math.abs(i - 2.5) * .1, 0, v, 4); return { v, n, h }; }
  function ptero(p, c) { const g = group(p); ball(.42, c, 0, 0, 0, g).scale.x = 1.4; const h = group(g, -.65, .25, 0); ball(.3, c, 0, 0, 0, h); const b = cone(.12, .7, 0xffc46a, -.5, -.05, 0, h); b.rotation.z = Math.PI / 2; const r = cone(.12, .5, 0xe2744c, .3, .2, 0, h); r.rotation.z = -1.1; for (const q of [-1, 1]) ball(.06, 0x33241f, -.12, .08, q * .24, h, false); const w = [-1, 1].map(q => { const x = group(g, 0, .1, q * .3), m = cone(.6, 1.7, c, 0, 0, q * .8, x, 3); m.rotation.x = q * Math.PI / 2; m.scale.set(1, 1, .14); return x; }); return { g, flap: t => w.forEach((x, q) => x.rotation.x = (q ? 1 : -1) * Math.sin(t * 6) * .55) }; }
  function volcano(p, x, z, s) { const g = group(p, x, 0, z); g.scale.setScalar(s); mesh(new T.CylinderGeometry(1.1, 4.4, 5, 28), 0x9a7058, 0, 2.3, 0, g); mesh(new T.CylinderGeometry(1.14, 1.9, 1.2, 28), 0xe2603a, 0, 4.25, 0, g); glow(cyl(.95, .95, .12, 0xffb03a, 0, 4.86, 0, g), 0xff7a2f, .8); face(g, 0, 2.7, 2.75, 1.7); for (const [a, h] of [[-.6, 1.5], [.5, 2], [1.4, 1.1]]) glow(rounded(.35, h, .2, .1, 0xff8f3a, a, 4.2 - h / 2, 1.62 + h * .25, g), 0xff7a2f, .6).rotation.x = -.6; for (let i = 0; i < 7; i++) { const b = ball(.3, i % 2 ? 0xffb03a : 0xff6b3a, 0, 5, 0, g, false); glow(b, 0xff7a2f, .7); anim.push(t => { const q = (t * .4 + i / 7) % 1; b.position.set(Math.sin(i * 2.4) * q * 3, 5 + Math.sin(q * Math.PI) * 2.6 - q * 1.5, Math.cos(i * 2.4) * q * 1.6); b.scale.setScalar(1 - q * .7); }); } }
  return {
    tops: {
      eggs(g) { cyl(2, 1.7, .5, 0xa9754a, 0, 2.85, -.1, g, 24); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, s = box(1.1, .13, .13, i % 2 ? 0xc99257 : 0xe0b070, Math.cos(a) * 1.9, 3.05 + i % 3 * .1, Math.sin(a) * 1.8 - .1, g); s.rotation.y = -a + 1.3; } const e = [egg(.95, 0xfff0cf, -.95, 4.1, 0, g, 0xffb03a), egg(.95, 0xcdeccf, .95, 4.1, 0, g, 0x6fae4a)]; const b = group(g, 0, 4.5, .1); const s = egg(1.1, 0xffd0dc, 0, 0, .35, b, 0xff8fa8); s.scale.y = .72; ball(.72, 0x8fd06a, 0, .95, .2, b); face(b, 0, .98, .88, .65); for (let i = 0; i < 3; i++) cone(.13, .3, 0xffb03a, 0, 1.75 - i * .1, .1 - i * .28, b, 4); const cap = mesh(new T.SphereGeometry(.5, 20, 8, 0, 6.3, 0, 1.2), 0xffd0dc, 0, 1.32, .15, b); anim.push(t => { b.position.y = 4.4 + Math.abs(Math.sin(t * 1.5)) * .25; e.forEach((x, i) => x.rotation.z = Math.sin(t * 2 + i * 2) * .1); cap.rotation.z = Math.sin(t * 1.5) * .15; }); },
      track(g) { dome(2.3, 0x8fc65a, 0, 2.5, -.2, g).scale.y = .8; const f = group(g, 0, 5.1, .2); const m = ball(1.15, 0xffb03a, 0, 0, 0, f); m.scale.set(1.1, 1, .45); for (const q of [-1, 0, 1]) { ball(.46, 0xffb03a, q * .85, 1.2 - Math.abs(q) * .2, 0, f).scale.set(.85, 1.2, .8); cone(.16, .4, 0xffffff, q * .95, 1.85 - Math.abs(q) * .25, 0, f).rotation.z = -q * .3; } face(f, 0, 0, .5, .95); anim.push(t => { f.rotation.z = Math.sin(t * 2) * .14; f.position.y = 5 + Math.abs(Math.sin(t * 2)) * .3; }); },
      fossil(g) { dome(2.2, 0xc98f55, 0, 2.5, -.2, g).scale.y = .55; const h = group(g, 0, 4.7, .2); ball(1.15, 0xfff6e0, 0, .2, 0, h).scale.set(1.25, .95, .95); rounded(1.7, .7, 1.1, .3, 0xfff6e0, 0, -.65, .35, h); for (const q of [-1, 1]) { ball(.36, 0x5a4332, q * .52, .3, .9, h, false).scale.z = .5; ball(.12, 0xffffff, q * .48, .4, 1.06, h, false); ball(.1, 0x5a4332, q * .14, -.3, 1.02, h, false); cone(.18, .6, 0xf0e0bc, q * .85, 1.2, 0, h).rotation.z = -q * .5; } const j = group(h, 0, -1.05, .3); rounded(1.5, .3, 1, .14, 0xf0e0bc, 0, 0, 0, j); for (let i = 0; i < 5; i++) cone(.1, .24, 0xffffff, -.5 + i * .25, .72, .56, j).rotation.x = Math.PI; anim.push(t => { j.position.y = -1.15 - Math.abs(Math.sin(t * 2.2)) * .16; h.rotation.z = Math.sin(t * 1.4) * .08; }); },
      lift(g) { for (const [y, c, r] of [[2.8, 0x8a6a4c, 2.3], [3.3, 0xb98a5c, 2.1], [3.8, 0xd9b483, 1.9], [4.25, 0x8fc65a, 1.7]]) cyl(r, r + .12, .52, c, 0, y, -.2, g, 28); for (const q of [-1, 1]) box(.16, 3, .16, 0x7f8fa8, q * .85, 5.4, .3, g); rounded(2.1, .3, .7, .12, 0x7f8fa8, 0, 6.95, .3, g); const c = group(g, 0, 5, .4); rounded(1.35, 1.4, .9, .2, 0xffc53a, 0, 0, 0, c); face(c, 0, .05, .47, .75); const w = box(.05, 1, .05, 0x5a5a68, 0, 1.2, 0, c, false); const L = [0xff5a6a, 0x6fd07a].map((col, i) => glow(ball(.16, col, -.3 + i * .6, 6.95, .72, g, false), col, .5)); anim.push(t => { const q = Math.sin(t * 1.1); c.position.y = 5.3 + q * .55; w.scale.y = .7 - q * .3; L[0].material.emissiveIntensity = q > 0 ? 1 : .1; L[1].material.emissiveIntensity = q > 0 ? .1 : 1; }); },
      ratio(g) { cyl(2.2, 2.3, .3, 0xe2744c, 0, 2.75, -.1, g, 30); const b = cyl(1.8, 1.1, .8, 0xffffff, 0, 3.3, 0, g, 32); b.castShadow = true; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = ball(.62, i % 2 ? 0x6fbf55 : 0x8fd86a, Math.cos(a) * 1.15, 3.9 + i % 2 * .15, Math.sin(a) * 1.05, g); l.scale.set(1.1, .3, .6); l.rotation.set(0, -a, .5); } const h = group(g, 0, 4.7, 0); ball(.85, 0xffb06a, 0, 0, 0, h); face(h, 0, .1, .8, .8); ball(.4, 0xffd0a0, 0, -.25, .6, h).scale.y = .7; for (let i = 0; i < 4; i++) cone(.16, .35, 0xe2574c, 0, .95 - i * .1, .1 - i * .28, h, 4); const f = ball(.35, 0x8fd86a, .5, -.35, .75, h); f.scale.set(1.3, .3, .6); anim.push(t => { h.position.y = 4.65 + Math.sin(t * 2) * .12; h.rotation.z = Math.sin(t * 3) * .1; }); },
    },
    scene(g) {
      newGround(k, 'dino', g, 0xb9d774, [0x94bd55, 0xd8c47a], [0xe3cd98, 0xcdb27a, 0xf0dfb4], 46);
      volcano(g, 6, -14.5, 1.5); volcano(g, 15.5, -13.5, .9);
      for (const [x, z, s] of [[-17.5, -6, 1.2], [17.8, -6, 1.15], [-8.3, -7.8, 1], [8.3, -7.6, .9], [-16.6, .4, .85], [16.6, .4, .85], [-9.6, .9, .75], [9.6, .9, .75], [-20, -1, 1.1], [20, -1, 1]]) palm(g, x, z, s);
      // 中間：恐龍蛋窩，小恐龍探頭
      const n = group(g, 0, 0, .5); cyl(2, 1.6, .55, 0xa9754a, 0, .28, 0, n, 28); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, s = box(1.05, .12, .12, i % 2 ? 0xc99257 : 0xe6bf82, Math.cos(a) * 1.85, .5 + i % 3 * .1, Math.sin(a) * 1.85, n); s.rotation.y = -a + 1.25; } egg(.62, 0xfff0cf, -.85, 1.1, .1, n, 0xffb03a); egg(.62, 0xffd0dc, .85, 1.1, .1, n, 0xff8fa8); const e = group(n, 0, 1.1, .5); egg(.7, 0xcfeaf6, 0, 0, 0, e, 0x5fb0f0).scale.y = .72; const b = group(e, 0, .75, 0); ball(.5, 0x8fd06a, 0, 0, 0, b); face(b, 0, .02, .47, .48); for (let i = 0; i < 3; i++) cone(.09, .22, 0xffb03a, 0, .55 - i * .07, .02 - i * .2, b, 4); anim.push(t => { b.position.y = .55 + Math.max(0, Math.sin(t * 1.3)) * .35; b.rotation.z = Math.sin(t * 2.6) * .15; });
      // 後面：長脖子恐龍慢慢走
      const d = longneck(g, 0x6fb8c8, 0xbfe4ea); d.v.scale.setScalar(1.45); anim.push(t => { const q = t * .1; d.v.position.set(-9 + Math.sin(q) * 7, Math.abs(Math.sin(t * 2)) * .1, -11.6); d.v.rotation.y = Math.cos(q) > 0 ? 0 : Math.PI; d.n.rotation.z = -.1 + Math.sin(t * .9) * .13; d.h.rotation.z = Math.sin(t * 1.7) * .12; });
      for (let i = 0; i < 3; i++) { const p = ptero(g, [0xc79bff, 0xff9a7a, 0x8fc4f0][i]); anim.push(t => { const a = t * .35 + i * 2.1; p.g.position.set(Math.cos(a) * 15, 9.4 + i * .8 + Math.sin(t + i) * .5, -10 + Math.sin(a) * 3); p.g.rotation.y = Math.sin(a) > 0 ? 0 : Math.PI; p.flap(t + i); }); }
      // 骨頭和大石頭
      for (const [x, z, r] of [[-5.2, -8.8, 1], [13.8, 6.9, .6], [-13.8, 6.9, .7], [19.5, 3.6, .9], [-19.5, 3.6, .9]]) { const s = mesh(new T.DodecahedronGeometry(r, 0), 0xb0a890, x, r * .55, z, g); s.rotation.y = x; } for (const [x, z, a] of [[4.6, -9, .4], [0, 8, -.2]]) { const q = group(g, x, .2, z); q.rotation.y = a; cyl(.13, .13, 1.4, 0xfff6e0, 0, 0, 0, q).rotation.z = Math.PI / 2; for (const u of [-1, 1]) for (const v of [-1, 1]) ball(.2, 0xfff6e0, u * .75, 0, v * .15, q); }
    },
    ride: o => makeRide(k, o, {
      mode: 'fly', body: 1.3, low: .5, riderSize: .62,
      scene(s, moves, D, st) {
        const B = [0x9fdcff, 0xbfe4ff, 0xe8f4ff, 0xffc98a, 0xffe0a8].map(c => new T.Color(c)); s.background = B[0].clone(); moves.push((t, x) => { const q = Math.min(3.999, Math.max(0, x / D * 4)), i = Math.floor(q); s.background.copy(B[i]).lerp(B[i + 1], q - i); });
        for (const [a, b, c] of [[-60, .22, 0xa5dd72], [.22, .55, 0xf4faff], [.55, 1.6, 0xb5cf6a]]) { const x0 = a < 0 ? a : a * D, x1 = b * D; box(x1 - x0, .3, 70, c, (x0 + x1) / 2, -.9, -20, s, false); }
        for (let i = 0; i < 5; i++) { const x = 6 + i * 4, h = 3 + i % 3 * 1.4; rounded(2.2, h, 2, .2, [0xffd0a8, 0xb8dcf8, 0xe0c8f8][i % 3], x, h / 2 - .8, -10, s); for (let q = 0; q < h * 2 - 1; q++) box(.4, .4, .05, 0xfff6c8, x + (q % 2 ? .5 : -.5), .2 + Math.floor(q / 2) * .9, -8.96, s, false); }
        for (let i = 0; i < 9; i++) { const x = D * .24 + i * 3.2; if (i % 3 !== 1) { cone(1.5 + i % 2 * .5, 4 + i % 3, i % 2 ? 0xcfeaff : 0xffffff, x, 1, -10 - i % 3 * 2, s, 6); } else { const m = group(s, x, -.7, -6); ball(1.2, 0xa9754a, 0, 1.6, 0, m).scale.x = 1.25; ball(.8, 0xa9754a, -1.4, 2.3, 0, m); ball(.5, 0x8a5a36, -1.3, 3, 0, m); const tr = group(m, -2.1, 2.1, 0); for (let q = 0; q < 5; q++) ball(.24 - q * .025, 0xa9754a, -q * .12, -q * .32, 0, tr); for (const q of [-1, 1]) { const w = mesh(new T.TorusGeometry(.5, .09, 8, 16, 2.2), 0xffffff, -1.9, 1.7, q * .4, m); w.rotation.z = 2.6; ball(.09, 0x33241f, -1.95, 2.5, q * .5, m, false); } for (const a of [-.7, .7]) for (const b of [-.5, .5]) cyl(.27, .3, 1, 0xa9754a, a, .4, b, m); moves.push(t => tr.rotation.z = Math.sin(t * 2) * .3); } }
        for (let i = 0; i < 46; i++) { const b = ball(.1, 0xffffff, 0, 0, 0, s, false); b.material = k.cloudMat; const x = D * .22 + i * 137 % 30; moves.push(t => { const q = (t * .2 + i * .37) % 1; b.position.set(x + Math.sin(t + i), 10 - q * 10.5, -5 + i % 6); }); }
        anim = moves; volcano(s, D * .66, -15, 1.4); volcano(s, D * .88, -17, 1); for (const x of [.6, .74, .8, .93]) palm(s, D * x, -6 - x * 3, 1.1); const l = longneck(s, 0x8fd06a, 0xd8f0b8); l.v.position.set(D * .78, -.7, -9); moves.push(t => l.n.rotation.z = Math.sin(t) * .15); anim = k.anim;
        // 時光漩渦
        for (let i = 0; i < 8; i++) { const r = mesh(new T.TorusGeometry(4.8, .13, 8, 44), [0xb08cf0, 0x5fd0f0, 0xffd23f][i % 3], 8 + i * (D - 16) / 7, 4.6, 0, s, false); r.rotation.y = Math.PI / 2 - .5; glow(r, [0xb08cf0, 0x5fd0f0, 0xffd23f][i % 3], .7); moves.push(t => r.scale.setScalar(1 + Math.sin(t * 3 + i) * .08)); }
      },
      vehicle(p) {
        const v = group(p); const b = mesh(new T.CapsuleGeometry(1.05, 1.7, 12, 32), 0x7a6ad8, 0, .75, 0, v); b.rotation.z = Math.PI / 2; rounded(2.7, .5, 1.6, .2, 0xffd23f, 0, 1.45, 0, v); cyl(.62, .62, .14, 0xffffff, -.2, .7, 1.02, v, 32).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(.64, .08, 8, 32), 0xffd23f, -.2, .7, 1.08, v); const h = [box(.07, .45, .05, 0x5a4332, 0, 0, 0, group(v, -.2, .7, 1.13)), box(.06, .32, .05, 0xe0453a, 0, 0, 0, group(v, -.2, .7, 1.14))]; h[0].position.y = .2; h[1].position.y = .14; face(v, 1.25, .75, .93, .7); const ring = mesh(new T.TorusGeometry(1.5, .1, 8, 40), 0x7fe8ff, -1.4, .8, 0, v); ring.rotation.y = Math.PI / 2; glow(ring, 0x7fe8ff, .7); const f = glow(cone(.5, 1.3, 0xffb03a, -2.5, .8, 0, v), 0xffb03a, .8); f.rotation.z = Math.PI / 2;
        v.userData = { seats: [[-.55, 1.35, 0], [.65, 1.35, 0]], spin: (t, on) => { h[0].parent.rotation.z = t * (on ? 6 : 1); h[1].parent.rotation.z = t * (on ? 1.5 : .2); ring.rotation.x = t * 3; f.visible = on; f.scale.y = .7 + Math.sin(t * 25) * .3; } }; return v;
      },
      foe(g, i) { const p = ptero(g, [0xc79bff, 0xff9a7a, 0x8fc4f0][i % 3]); p.g.scale.setScalar(1.15); return (t, hit, f) => { p.flap(t + i); g.position.y = f.y + Math.sin(t * 1.5 + i) * .7 + hit * 5; g.rotation.z = hit * 9; }; },
    }),
  };
};

/* ================= 🤖 機器人工廠 ================= */
NEWLANDS.factory = k => {
  const { T, mesh, box, cyl, ball, cone, dome, group, rounded, face, cloud, cloudMat, anim, RAINBOW, glow, open } = k;
  function cog(p, r, c, x, y, z, n = 10, d = .5) { const g = group(p, x, y, z); cyl(r, r, d, c, 0, 0, 0, g, 32).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = rounded(r * .32, r * .3, d, .06, c, Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0, g); b.rotation.z = a; } cyl(r * .36, r * .36, d + .1, 0xffffff, 0, 0, 0, g, 24).rotation.x = Math.PI / 2; return g; }
  function robot(p, c, c2) { const g = group(p); rounded(1.3, 1.2, .9, .25, c2, 0, 1.15, 0, g); rounded(1.7, 1.25, 1.2, .35, c, 0, 2.45, 0, g); rounded(1.35, .85, .2, .2, 0x2a3a5a, 0, 2.45, .58, g); for (const q of [-1, 1]) { glow(ball(.15, 0x7fe8ff, q * .32, 2.52, .7, g, false), 0x7fe8ff, .8); cyl(.2, .2, .3, 0xff8f5a, q * .95, 2.45, 0, g).rotation.z = Math.PI / 2; cyl(.2, .24, .6, 0x7f8fa8, q * .35, .3, 0, g); } const m = mesh(new T.TorusGeometry(.17, .04, 8, 16, Math.PI), 0x7fe8ff, 0, 2.34, .7, g, false); m.rotation.z = Math.PI; cyl(.04, .04, .4, 0x7f8fa8, 0, 3.25, 0, g); glow(ball(.14, 0xff5a6a, 0, 3.5, 0, g), 0xff5a6a, .7); const arms = [-1, 1].map(q => { const a = group(g, q * .75, 1.55, 0); cyl(.12, .12, .8, 0x7f8fa8, 0, -.4, 0, a); ball(.2, 0xff8f5a, 0, -.85, 0, a); return a; }); return { g, arms }; }
  function chimney(p, x, z, h, c) { cyl(.55, .75, h, c, x, h / 2, z, p); cyl(.62, .62, .3, 0xffffff, x, h - .5, z, p); for (let i = 0; i < 4; i++) { const b = ball(.5, 0xffffff, x, h, z, p, false); b.material = cloudMat; anim.push(t => { const q = (t * .22 + i / 4) % 1; b.position.set(x + Math.sin(q * 4) * .5 + q * .8, h + .2 + q * 3.4, z); b.scale.setScalar(.35 + q * 1.1); }); } }
  return {
    tops: {
      cmd(g) { rounded(3.8, .5, 2.3, .2, 0x4a86d8, 0, 2.95, -.1, g); const j = group(g, 0, 3.2, 0); cyl(.95, 1.15, .4, 0x2f4f8f, 0, .15, 0, j, 28); const s = group(j, 0, .3, 0); cyl(.17, .17, 1.9, 0xc8d4e4, 0, .95, 0, s); ball(.85, 0xff5a55, 0, 2.3, 0, s); face(s, 0, 2.35, .8, .75); [[-1.4, 0xffd23f], [1.4, 0x77cf72]].forEach(([x, c], i) => { const b = glow(cyl(.36, .4, .28, c, x, 3.3, .3, g, 24), c, .3); anim.push(t => { b.position.y = Math.sin(t * 3 + i * 3) > .6 ? 3.2 : 3.32; b.material.emissiveIntensity = Math.sin(t * 3 + i * 3) > .6 ? .9 : .2; }); }); anim.push(t => { s.rotation.z = Math.sin(t * 1.7) * .28; s.rotation.x = Math.cos(t * 1.3) * .12; }); },
      loop(g) { cyl(2.1, 2.3, .4, 0x9a7ad6, 0, 2.75, -.1, g, 32); const c = group(g, 0, 5, .1), R = []; [[1.75, 0xb08cf0], [1.3, 0xff9ec4], [.88, 0x7fd8f0]].forEach(([r, col], i) => { const m = mesh(new T.TorusGeometry(r, .17, 12, 44), col, 0, 0, 0, c); glow(m, col, .25); R.push(m); }); ball(.62, 0xfff3b0, 0, 0, 0, c); face(c, 0, .02, .6, .55); anim.push(t => { R[0].rotation.set(t * .7, t * .5, 0); R[1].rotation.set(t * -.9, .5, t * .6); R[2].rotation.set(.6, t * 1.2, 0); }); },
      sorter(g) { for (const [x, c] of [[-1.3, 0xff6b6b], [0, 0xffd23f], [1.3, 0x5fb0f0]]) { rounded(1.15, .95, 1.1, .15, c, x, 3.2, .3, g); box(.85, .12, .8, 0x5a4332, x, 3.7, .3, g); } const f = mesh(new T.CylinderGeometry(1.7, .55, 1.4, 28), 0xc8d4e4, 0, 5.3, -.2, g); face(g, 0, 5.35, 1.05, .9); f.castShadow = true; cyl(.4, .4, .6, 0x9aa8be, 0, 4.4, -.2, g); [[0xff6b6b, -1.3], [0xffd23f, 0], [0x5fb0f0, 1.3]].forEach(([c, x], i) => { const b = i === 1 ? rounded(.5, .5, .5, .1, c, 0, 0, 0, g) : ball(.3, c, 0, 0, 0, g); anim.push(t => { const q = (t * .45 + i / 3) % 1; b.position.set(q < .45 ? 0 : x * (q - .45) / .55, q < .3 ? 7.4 - q * 4.5 : 6 - (q - .3) * 3.4, q < .45 ? 0 : .3); b.visible = q < .3 || q > .5; }); }); },
      bug(g) { dome(2.1, 0x8fd06a, 0, 2.5, -.2, g).scale.y = .4; const b = group(g, 0, 4.2, .1); const s = ball(1.55, 0xff5a4a, 0, 0, -.2, b); s.scale.set(1.1, .8, 1); box(.08, 1.5, 2.2, 0x3a3030, 0, .45, -.3, b, false).scale.y = .55; for (const [x, y, z] of [[-.8, .75, .4], [.8, .75, .4], [-1, .5, -.5], [1, .5, -.5], [-.5, .2, 1.05], [.5, .2, 1.05]]) ball(.24, 0x3a3030, x, y, z, b, false).scale.y = .6; const h = group(b, 0, -.1, 1.2); ball(.75, 0x3a3030, 0, 0, 0, h); ball(.62, 0xffe3cc, 0, -.05, .2, h); face(h, 0, 0, .8, .6); for (const q of [-1, 1]) { cyl(.04, .04, .7, 0x3a3030, q * .35, .85, 0, h).rotation.z = -q * .4; ball(.13, 0xffd23f, q * .5, 1.2, 0, h); } const m = group(g, 1.5, 5.6, .8); mesh(new T.TorusGeometry(.62, .12, 10, 30), 0xffc53a, 0, 0, 0, m); const gl = cyl(.58, .58, .05, 0xc8f0ff, 0, 0, 0, m, 28, false); gl.rotation.x = Math.PI / 2; gl.material = new T.MeshLambertMaterial({ color: 0xc8f0ff, transparent: true, opacity: .45 }); const st = cyl(.11, .11, 1, 0xa9683f, .72, -.72, 0, m); st.rotation.z = Math.PI / 4; anim.push(t => { b.position.x = Math.sin(t * 1.2) * .25; b.rotation.z = Math.sin(t * 4) * .04; m.position.x = 1.2 + Math.sin(t * .9) * .5; m.position.y = 5.7 + Math.cos(t * 1.3) * .25; }); },
      gear(g) { const a = cog(g, 1.35, 0xffb03a, -.75, 4.4, 0), b = cog(g, .9, 0x5fb0f0, 1.35, 5.4, 0, 8), c = cog(g, .62, 0xff8fa8, 1.45, 3.45, 0, 7); const f = group(g, -.75, 4.4, .3); ball(.55, 0xffffff, 0, 0, 0, f, false).scale.z = .3; face(f, 0, .02, .16, .55); anim.push(t => { a.rotation.z = t * .8; b.rotation.z = -t * 1.2 + .3; c.rotation.z = -t * 1.74; }); rounded(3.9, .35, 1.8, .15, 0x8f9ab0, 0, 2.85, 0, g); },
    },
    scene(g) {
      newGround(k, 'factory', g, 0xd3dde9, [0xb4c6da, 0xc7bfe0], [0xffc53a, 0x8f9ab0, 0xffffff], 0);
      for (let i = 0; i < 90; i++) { const x = -20 + i % 15 * 2.86, z = -8 + Math.floor(i / 15) * 3; if (open('factory', x, z) && Math.hypot(x / 22, z / 15) < 1) cyl(.13, .13, .07, 0xaebccd, x, .04, z, g, 8, false); }
      // 後面：工廠、煙囪、大齒輪
      rounded(13, 5, 3, .4, 0x9fb6d4, 0, 2.2, -14.5, g); for (let i = 0; i < 4; i++) { const r = mesh(new T.CylinderGeometry(1.7, 1.7, 3, 3), 0x6f8fbe, -4.8 + i * 3.2, 5.2, -14.5, g); r.rotation.set(Math.PI / 2, Math.PI, 0); r.scale.x = .95; } for (let i = 0; i < 5; i++) glow(rounded(1.6, 1.2, .2, .15, 0xfff0a8, -5 + i * 2.5, 2.9, -12.95, g), 0xffe27a, .35);
      chimney(g, -9, -13.5, 6.4, 0xe2855a); chimney(g, 9, -13.5, 7.4, 0xf0a85a); for (const [r, c, x, y, s] of [[2.6, 0xffb03a, -14.6, 5, .5], [1.8, 0x7fc8a8, -18.6, 6.6, -.72], [2.3, 0xff9a8a, 14.8, 5.2, -.5], [1.6, 0xb08cf0, 18.4, 6.4, .72]]) { const w = cog(g, r, c, x, y, -12, 12, .7); anim.push(t => w.rotation.z = t * s); }
      // 輸送帶：箱子一直送出來
      for (const q of [-1, 1]) { rounded(8, .5, 1.3, .2, 0x5a6478, q * 14, .55, -7.6, g); box(7.6, .1, 1.1, 0x8a94a8, q * 14, .84, -7.6, g); for (let i = 0; i < 5; i++) cyl(.2, .2, 1.34, 0xffc53a, q * 14 - 3.2 + i * 1.6, .55, -7.6, g).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const b = group(g); rounded(.95, .85, .85, .1, RAINBOW[i], 0, .45, 0, b); face(b, 0, .48, .45, .42); anim.push(t => { const u = (t * .12 + i / 4) % 1; b.position.set(q * 14 + (u - .5) * 7.2 * q, .88, -7.6); b.scale.setScalar(Math.min(1, u * 12, (1 - u) * 12) || .01); }); } }
      // 中間：揮手的大機器人
      cyl(1.9, 2.1, .35, 0xffc53a, 0, .17, .5, g, 32); cyl(1.6, 1.6, .1, 0xffffff, 0, .38, .5, g, 32); const r = robot(g, 0xe4ecf8, 0x8fb4e4); r.g.position.set(0, .4, .5); anim.push(t => { r.arms[1].rotation.z = 2.5 + Math.sin(t * 5) * .4; r.arms[0].rotation.z = -.3 + Math.sin(t * 2) * .15; r.g.position.y = .4 + Math.abs(Math.sin(t * 2.4)) * .15; r.g.rotation.y = Math.sin(t * .8) * .35; });
      // 小機器人巡邏、燈柱、大螺絲
      [0xffb0c8, 0xb8e986].forEach((c, i) => { const m = robot(g, c, 0xffffff); m.g.scale.setScalar(.42); anim.push(t => { const a = t * .22 + i * Math.PI; m.g.position.set(Math.cos(a) * 18.8, Math.abs(Math.sin(t * 6)) * .08, Math.sin(a) * 10.4); m.g.rotation.y = -a; m.arms.forEach((x, q) => x.rotation.x = Math.sin(t * 6 + q * 3) * .6); }); });
      for (const [x, z] of [[-9.2, 1.2], [9.2, 1.2], [-3.3, 7.6], [3.3, 7.6], [-7.6, -8.4], [7.6, -8.4]]) { cyl(.1, .14, 2, 0x7f8fa8, x, 1, z, g); const l = glow(ball(.32, 0xfff0a8, x, 2.2, z, g), 0xffe27a, .6); anim.push(t => l.material.emissiveIntensity = .45 + Math.sin(t * 2 + x) * .3); } for (const [x, z, c] of [[-17.4, .6, 0xffb03a], [17.4, .6, 0x7fc8a8], [-5.6, -9.4, 0xb08cf0], [5.6, -9.4, 0xff9a8a]]) { mesh(new T.CylinderGeometry(.75, .75, .5, 6), c, x, .25, z, g); cyl(.35, .35, 1, 0xc8d0da, x, .9, z, g); for (let i = 0; i < 3; i++) mesh(new T.TorusGeometry(.36, .06, 6, 20), 0x9aa8be, x, .7 + i * .22, z, g).rotation.x = Math.PI / 2; }
    },
    ride: o => makeRide(k, o, {
      mode: 'jump', body: 1.4, low: .95, riderSize: .72, speed: 8,
      scene(s, moves, D) {
        const land = cyl(170, 170, .3, 0xc3d2df, D / 2, -.5, -40, s, 48, false); land.receiveShadow = false; box(D + 40, .7, 3, 0x5a6478, D / 2, .25, 0, s, false); box(D + 40, .12, 2.6, 0x8a94a8, D / 2, .64, 0, s, false);
        for (let i = 0; i < 60; i++) { const b = box(.12, .06, 2.6, 0x6a7488, 0, .72, 0, s, false); moves.push((t, x) => b.position.x = -18 + ((i * 2.2 - t * 2) % 132 + 132) % 132); if (i % 2) cyl(.28, .28, .12, 0xffc53a, -18 + i * 2.2, .25, 1.52, s).rotation.x = Math.PI / 2; }
        for (let i = 0; i < 12; i++) { const w = cog(s, 1.6 + i % 3 * .8, [0xffb03a, 0x7fc8a8, 0xff9a8a, 0xb08cf0][i % 4], i * 9, 4.5 + i % 2 * 2, -13, 12, .7), d = i % 2 ? 1 : -1; moves.push(t => w.rotation.z = t * d * .9); }
        for (let i = 0; i < 8; i++) { const x = 5 + i * 12; rounded(6, 4, 3, .4, i % 2 ? 0x9fb6d4 : 0xb8a8d8, x, 1.5, -17, s); cyl(.5, .65, 6, 0xe2855a, x + 2, 3, -18, s); } for (let i = 0; i < 5; i++) { const r = robot(s, [0xffb0c8, 0xb8e986, 0xffe08a, 0xaad8ff, 0xd8c0ff][i], 0xffffff); r.g.position.set(12 + i * 17, -.3, -5); moves.push(t => { r.arms[1].rotation.z = 2.5 + Math.sin(t * 6 + i) * .4; r.g.position.y = -.3 + Math.abs(Math.sin(t * 3 + i)) * .4; }); }
      },
      vehicle(p) { const v = group(p); rounded(2.6, .8, 1.7, .22, 0xffd23f, 0, .5, 0, v); rounded(2.8, .2, 1.9, .1, 0xff8f5a, 0, .95, 0, v); face(v, 0, .48, .87, .8); const w = [-.8, .8].map(x => { const c = group(v, x, .1, .9); cyl(.32, .32, .2, 0x5a4332, 0, 0, 0, c).rotation.x = Math.PI / 2; box(.5, .1, .24, 0xffffff, 0, 0, 0, c, false); return c; }); v.userData = { seats: [[-.6, .85, 0], [.65, .85, 0]], spin: (t, on, x) => w.forEach(c => c.rotation.z = -x * 3) }; return v; },
      foe(g, i) { const c = RAINBOW[i % 5], b = group(g, 0, .72, 0); rounded(1.25, 1.2, 1.2, .14, c, 0, .6, 0, b); box(.22, 1.22, 1.22, 0xffffff, 0, .6, 0, b); face(b, 0, .65, .64, .6); return (t, hit) => { b.position.y = .72 + Math.sin(hit * Math.PI) * 3; b.position.z = hit * 5; b.rotation.x = hit * 6; }; },
    }),
  };
};
