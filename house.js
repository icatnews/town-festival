/* 我的小屋：玩越多次、挑戰越難，家具越多。每個名字有自己的小屋（存在這台平板的 who.home） */
'use strict';
const House = (() => {
  const T = THREE, F = Furniture, R = 5, H = 5.2, FULL = 28;
  // 圖示、名字、小鎮、是不是花園、牆（圍籬）、地板。存檔用順序記房間，新的只能加在後面
  const ROOMS = [['🛏️', '我的房間', 'home', 0, 'cream', 'wood'], ['🌳', '我的花園', 'home', 1, 'picketF', 'grass'], ['🐠', '海底屋', 'deep', 0, 'seaW', 'sand'], ['🚀', '太空屋', 'space', 0, 'spaceW', 'moon'],
    ['🏖️', '海邊屋', 'sea', 0, 'beachW', 'deck'], ['🐚', '沙灘花園', 'sea', 1, 'shellF', 'sand'], ['☁️', '雲朵屋', 'sky', 0, 'skyW', 'cloudFl'], ['🌈', '雲上花園', 'sky', 1, 'cloudFn', 'cloudFl'],
    ['🪸', '珊瑚花園', 'deep', 1, 'coralF', 'sand'], ['🐮', '農場屋', 'farm', 0, 'barnW', 'plaid'], ['🥕', '農場菜園', 'farm', 1, 'logF', 'soil'], ['🪐', '星星花園', 'space', 1, 'starF', 'moon']];
  for (const t in NEWTOWNS) { const d = NEWTOWNS[t]; ROOMS.push([d.house[0], d.house[1], t, 0, d.house[2], d.house[3]], [d.yard[0], d.yard[1], t, 1, d.yard[2], d.yard[3]]); }
  const SKY = { home: 'linear-gradient(#ffe9c9,#ffd3bd)', sea: 'linear-gradient(#bfeaff,#ffe9bd)', sky: 'linear-gradient(#d9ccff,#ffe1ee)', deep: 'linear-gradient(#2f9fd0,#155a94)', farm: 'linear-gradient(#fff0c4,#f5cf9a)', space: 'linear-gradient(#23265e,#6a4f9f)' };
  const SKY_OUT = { home: 'linear-gradient(#8fd3fb,#dff5ff 45%,#b9e59a)', sea: 'linear-gradient(#8fdcff,#d8f5ff 40%,#5fc6e8 42%,#8fdcf2)', sky: 'linear-gradient(#a9c8ff,#ffe6f5)', deep: 'linear-gradient(#4fb8e6,#1d5f9f)', farm: 'linear-gradient(#ffd9a0,#fff2cf 45%,#c6dc84)', space: 'linear-gradient(#14173f,#4d3f8f)' };
  for (const t in NEWTOWNS) { SKY[t] = NEWTOWNS[t].sky; SKY_OUT[t] = NEWTOWNS[t].skyOut; }
  const NEED = 1, NEED_YARD = 8; // 在那個小鎮玩幾次就蓋好小屋、開花園
  const sum = a => a.reduce((n, x) => n + x, 0);

  /* ---------- 次數和獎勵 ---------- */
  function data(who) {
    if (who.home) return grow(who.home);
    // 以前就玩過的，照答過的題數補算次數（六題算一次）
    const plays = {}; for (const id in who.tries || {}) if (SHOPGAMES[id]) { const n = Math.floor(who.tries[id] / 6); if (n) plays[id] = [n, 0, 0, 0]; }
    return grow(who.home = { plays, sp: {}, seen: [], labs: 0, v2: 1, rooms: ROOMS.map((r, i) => ({ wall: r[4], floor: r[5], items: i ? [] : [{ i: 'bed0', x: -3.6, z: -2.9, r: 0 }, { i: 'rug0', x: .6, z: .8, r: 0 }, { i: 'table0', x: 2.6, z: -2.6, r: 0 }, { i: 'window0', w: 1, u: -.4, y: 3 }] })) });
  }
  // 舊存檔補上新的房間和欄位
  function grow(h) {
    while (h.rooms.length < ROOMS.length) { const r = ROOMS[h.rooms.length]; h.rooms.push({ wall: r[4], floor: r[5], items: [] }); }
    if (!h.v2) { h.v2 = 1; h.rooms[1].wall = 'picketF'; h.rooms[1].items = h.rooms[1].items.filter(x => (F.by(x.i) || {}).cat !== 'w'); }
    h.book = h.book || []; h.heart = h.heart || 0; return h;
  }
  const shopTown = id => (SHOPGAMES[id] || {}).town || 'home';
  const townPlays = (who, t) => { const h = data(who); let n = t === 'sky' ? who.lab || 0 : t === 'farm' ? who.area || 0 : 0; for (const id in h.plays) if (SHOPGAMES[id] && shopTown(id) === t) n += sum(h.plays[id]); return n; };
  const tierOf = (who, t) => { if (who.pal) return who.pal.tiers[TOWN.indexOf(t)] || 1; const n = townPlays(who, t); return n >= 15 ? 3 : n >= NEED_YARD ? 2 : 1; };
  const TOWN = ROOMS.filter(r => !r[3]).map(r => r[2]);
  const total = who => { if (who.pal) return who.pal.total; const h = data(who); return sum(Object.values(h.plays).map(sum)) + sum(Object.values(h.sp)) + h.labs; };
  const count = (who, x) => { const h = data(who), p = h.plays[x.shop] || [0, 0, 0, 0]; return x.coin ? +(who.buy || []).includes(x.id) : x.town ? townPlays(who, x.town) : x.sp === 'heart' ? h.heart : x.shop ? sum(p.slice(x.lv === 3 ? 0 : x.lv)) : x.sp === 'gift' ? who.lab || 0 : x.sp === 'plot' ? who.area || 0 : h.sp[x.sp] || 0; };
  const need = x => x.shop ? [1, 2, 3, 8][x.lv] : x.n;
  const owns = (who, x) => !!x.free || count(who, x) >= need(x);
  const owned = who => F.ALL.filter(x => owns(who, x));
  const how = (who, x) => {
    if (x.town) return `在${F.TOWNS[x.town]}再玩 ${need(x) - count(who, x)} 次`; if (x.sp) return x.how;
    const left = need(x) - count(who, x), s = SHOPGAMES[x.shop].short;
    return x.lv === 0 ? `玩 1 次${s}` : x.lv === 3 ? `${s}再玩 ${left} 次` : `${s}「${x.lv === 1 ? '普通' : '挑戰'}」再 ${left} 次`;
  };
  // 開過的房間就一直開著
  const roomOpen = (who, i) => who.pal ? who.pal.open.includes(i) : !i || data(who).seen.includes('room' + i) || (ROOMS[i][2] === 'home' ? total(who) >= NEED_YARD : townPlays(who, ROOMS[i][2]) >= (ROOMS[i][3] ? NEED_YARD : NEED));
  const roomHow = (who, i) => ROOMS[i][2] === 'home' ? `再玩 ${NEED_YARD - total(who)} 次，就有「${ROOMS[i][1]}」！` : `在${F.TOWNS[ROOMS[i][2]]}再玩 ${(ROOMS[i][3] ? NEED_YARD : NEED) - townPlays(who, ROOMS[i][2])} 次，就有「${ROOMS[i][1]}」！`;
  const decoOpen = (who, d) => d.room === 0 || d.room ? roomOpen(who, d.room) : total(who) >= d.at;
  // 還沒通知過的新東西
  function fresh(who) {
    const h = data(who), all = [...owned(who).map(x => [x.id, x.name, x]), ...ROOMS.map((r, i) => ['room' + i, r[0] + ' ' + r[1], null, roomOpen(who, i)]).filter(r => r[3]), ...[...F.WALLS, ...F.FLOORS, ...F.FENCES].filter(d => decoOpen(who, d)).map(d => ['deco_' + d.id, d.name, null])];
    const out = all.filter(([id]) => !h.seen.includes(id)); h.seen = all.map(x => x[0]); return out;
  }
  // 玩完一場：答對 2 題以上才算一次。回傳小屋的新東西
  function played(key, doll, e) {
    const who = record(key), h = data(who); if (!h.seen.length) fresh(who);
    who.doll = doll;
    if (e.shop && e.right >= 2) (h.plays[e.shop] = h.plays[e.shop] || [0, 0, 0, 0])[e.li]++;
    if (e.sp) h.sp[e.sp] = (h.sp[e.sp] || 0) + 1;
    if (e.lab) h.labs++;
    return fresh(who);
  }
  const chip = list => { const f = list.filter(x => x[2]), r = list.filter(x => x[0].startsWith('room')), d = list.length - f.length - r.length;
    return (r.length ? `<span class="news">🏡 蓋好新的：<b>${r[0][1]}</b>${r.length > 1 ? `…共 ${r.length} 個` : ''}</span>` : '') + (f.length ? `<span class="news furn">${f.slice(0, 2).map(x => `<img alt="" src="${F.pic(x[0])}">`).join('')}<b>小屋家具：${f.slice(0, 2).map(x => x[1]).join('、')}${f.length > 2 ? `…共 ${f.length} 件` : ''}</b></span>` : '') + (d ? `<span class="news">🎨 新的布置樣式 +${d}</span>` : ''); };
  const toast = list => { const f = list.filter(x => x[2]), r = list.filter(x => x[0].startsWith('room')); if (f.length || r.length) Notebook.toast([...f.map(x => ({ icon: '🛋️', text: '小屋家具：' + x[1] })), ...r.map(x => ({ icon: '🏡', text: '蓋好新的：' + x[1] }))].slice(0, 2)); };
  // 店門口：這間可以拿到什麼
  const prizes = id => { const who = record(keyOf(store.setup[0], 0)); return F.ALL.filter(x => x.shop === id).map(x => { const ok = owns(who, x); return `<span class="${ok ? 'ok' : ''}"><img alt="" src="${F.pic(x.id)}"><b>${x.name}</b><small>${ok ? '✅ 拿到了' : ['玩就有', `普通 ${count(who, x)}/2`, `挑戰 ${count(who, x)}/3`, `玩 ${count(who, x)}/8 次`][x.lv]}</small></span>`; }).join(''); };

  /* ---------- 畫面 ---------- */
  const el = $('house'), CATS = [['f', '🛋️ 家具'], ['s', '🧸 小物'], ['w', '🖼️ 牆上'], ['r', '🟪 地毯'], ['g', '🌷 花園'], ['o', '👤 店主'], ['p', '🎨 布置']];
  const NOTES = [['💖', '好漂亮！'], ['🌟', '你好會布置！'], ['🛏️', '好想住這裡！'], ['🌷', '好香的花園！'], ['😆', '好好玩！'], ['🍰', '下次請你吃蛋糕！'], ['🎁', '謝謝你請我來！'], ['👋', '我還會再來！']];
  let person = '', pal = null, at = 0, cat = 'f', who, h, mine, renderer, scene, cam, on = false, floor, walls = [], models = [], sel = null, halo, folk = [], built = false, wallTrim, fence = null, behind = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const keys = () => store.setup.map(keyOf);
  const pals = () => store.pals || (store.pals = []);
  const people = () => [...new Set([...keys(), ...Object.keys(store.who).filter(k => store.who[k].stars > 0)])];
  const dollOf = k => { const i = keys().indexOf(k); return i >= 0 ? store.setup[i].doll : record(k).doll || 0; };
  const roomIn = (town, yard) => ROOMS.findIndex(r => r[2] === town && !!r[3] === !!yard);
  const yard = () => !!ROOMS[at][3];
  function open(k, room, friend) {
    run++; show('house'); $('round').textContent = ''; $('mai').src = Dolls.mai('cheer'); pal = friend || null; person = pal ? pal.name : k || keys()[0]; at = room || 0;
    if (!built) init(); enter(); hello();
    if (!on) { on = true; requestAnimationFrame(frame); }
  }
  const hello = () => mine ? yard() ? say(`這是 ${person} 的花園！種點花吧！`, 'yard_hi') : say(`歡迎來到 ${person} 的小屋！點一個家具放進來！`, 'house_hi') : say(`來 ${person} 的小屋作客！走之前留一張貼紙吧！`, 'visit_hi');
  function enter() {
    who = pal ? pal.who : record(person); h = data(who); mine = !pal && keys().includes(person);
    if (mine) { h.seen.length || fresh(who); save(); }
    if (!roomOpen(who, at)) at = Math.max(0, ROOMS.findIndex((r, i) => roomOpen(who, i))); sel = null; build(); draw();
  }
  function init() {
    built = true;
    el.innerHTML = `<div class="hs-view"><div class="hs-top"><div class="hs-rooms"></div><div class="hs-yard"></div><div class="hs-who"></div></div><div class="hs-tool" hidden><b></b><button data-a="turn">🔄 轉一轉</button><button data-a="away">📦 收起來</button></div><div class="hs-low"><div class="hs-info"></div><button data-a="book" class="hs-book"></button><button data-a="share" class="hs-share">💌 邀朋友來</button></div></div><aside><div class="hs-cats"></div><div class="hs-list"></div><div class="hs-acts"><button data-a="auto">✨ 幫我布置</button><button data-a="clear">🧹 全部收起來</button></div></aside><div class="hs-pop" hidden><div class="box"></div></div>`;
    const view = el.querySelector('.hs-view');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; view.prepend(renderer.domElement);
    scene = new T.Scene(); scene.add(new T.HemisphereLight(0xffffff, 0xf3d9c0, 2.1));
    const sun = new T.DirectionalLight(0xfff2dc, 1.7); sun.position.set(6, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -.002; scene.add(sun);
    cam = new T.PerspectiveCamera(28, 1, 1, 80);
    const plane = (w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ color: 0xffffff })); m.receiveShadow = true; scene.add(m); return m; };
    floor = plane(R * 2, R * 2); floor.rotation.x = -Math.PI / 2;
    walls = [plane(R * 2, H), plane(R * 2, H)]; walls[0].position.set(0, H / 2, -R); walls[1].position.set(-R, H / 2, 0); walls[1].rotation.y = Math.PI / 2;
    const K = Dolls.kit, trim = wallTrim = new T.Group(); scene.add(trim); // 白色踢腳板和外框
    K.box(R * 2 + .3, .3, R * 2 + .3, 0xd9b384, 0, -.17, 0, scene); K.box(R * 2 + .3, H + .2, .22, 0xfff6e6, 0, H / 2, -R - .13, trim); K.box(.22, H + .2, R * 2 + .3, 0xfff6e6, -R - .13, H / 2, 0, trim);
    K.box(R * 2, .24, .08, 0xfffaf2, 0, .12, -R + .04, trim); K.box(.08, .24, R * 2, 0xfffaf2, -R + .04, .12, 0, trim);
    halo = new T.Mesh(new T.RingGeometry(.92, 1, 40), new T.MeshBasicMaterial({ color: 0xff8f3a, transparent: true, opacity: .9, depthTest: false })); halo.renderOrder = 5; halo.visible = false; scene.add(halo);
    const c = renderer.domElement; c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, up);
    el.addEventListener('click', click); addEventListener('resize', size);
  }
  function size() {
    if (!built || el.hidden) return; const v = el.querySelector('.hs-view'), w = v.clientWidth, hh = v.clientHeight; if (!w || !hh) return;
    renderer.setSize(w, hh); cam.aspect = w / hh; const d = Math.max(24, 32 / cam.aspect); cam.position.set(d * .57, d * .47, d * .57); cam.lookAt(-.35, 1.55, -.35); cam.updateProjectionMatrix();
  }
  const tex = {}; const texture = d => tex[d.id] || (tex[d.id] = Object.assign(new T.CanvasTexture(F.canvas(d)), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }));
  function skin() {
    const r = h.rooms[at], g = yard(), f = F.FLOORS.find(x => x.id === r.floor) || F.FLOORS[0];
    for (const x of walls) x.visible = !g; wallTrim.visible = !g; if (fence) { drop(fence); fence = null; } if (behind) { drop(behind); behind = null; }
    if (g) { // 花園沒有牆：後面是圍籬和自己的小屋
      const id = (F.FENCES.find(x => x.id === r.wall) || F.FENCES[0]).id; scene.add(fence = F.bake(F.fenceModel(id)));
      scene.add(behind = F.bake(F.homeModel(ROOMS[at][2], tierOf(who, ROOMS[at][2])))); behind.scale.setScalar(1.75); behind.position.set(-8.2, -.4, -8.2); behind.rotation.y = Math.PI / 4;
    } else { const w = F.WALLS.find(x => x.id === r.wall) || F.WALLS[0]; for (const x of walls) { x.material.map = texture(w); x.material.needsUpdate = true; } }
    floor.material.map = texture(f); floor.material.needsUpdate = true;
    el.querySelector('.hs-view').style.background = (g ? SKY_OUT : SKY)[ROOMS[at][2]];
  }
  const drop = m => { scene.remove(m); m.traverse(o => o.geometry && o.geometry.dispose()); };
  // 誰在屋裡：主人，加上來作客的人
  function cast() {
    const list = [{ doll: pal ? pal.doll : dollOf(person), wear: who.wear || {}, key: person, host: true }];
    const guests = mine ? (h.inv || []).filter(k => k !== person && store.who[k]) : keys().filter(k => k !== person);
    for (const k of [...new Set(guests)].slice(0, 3)) list.push({ doll: dollOf(k), wear: record(k).wear || {}, key: k });
    return list;
  }
  function people3D() {
    folk.splice(0).forEach(f => drop(f.m));
    cast().forEach((c, i) => {
      const m = Dolls.model(c.doll, c.wear); m.traverse(o => o.isMesh && (o.castShadow = true)); m.position.set([1.8, 3.7, .2, 3.6][i], 0, [3, 1.4, 4, 3.9][i]); m.rotation.y = .6; scene.add(m);
      const f = { m, key: c.key, host: c.host, walk: null, rest: 1.5 + i * 1.3 }; folk.push(f);
      if (topAt(m.position.x, m.position.z) > .2) for (let k = 0; k < 60; k++) { const x = (Math.random() * 2 - 1) * 4.2, z = (Math.random() * 2 - 1) * 4.2; if (topAt(x, z) <= .2) { m.position.x = x; m.position.z = z; break; } }
    });
  }
  function build() {
    models.splice(0).forEach(m => drop(m));
    size(); skin(); h.rooms[at].items = h.rooms[at].items.filter(x => F.by(x.i)); // 名單裡沒有的就略過
    for (const it of h.rooms[at].items) add(it);
    people3D(); settle();
  }
  function add(it) {
    const x = F.by(it.i), m = F.make(it.i); m.userData.it = it; m.userData.x = x;
    m.traverse(o => { if (o.isMesh) { o.castShadow = x.cat !== 'r' && !o.material.transparent; o.receiveShadow = true; } });
    scene.add(m); models.push(m); measure(m); place(m); return m;
  }
  // 量大小（轉 90 度時長寬互換）
  function measure(m) { const b = new T.Box3().setFromObject(m), s = b.getSize(new T.Vector3()); m.userData.w = s.x / 2; m.userData.d = s.z / 2; m.userData.h = s.y; }
  const half = m => m.userData.it.r % 2 ? [m.userData.d, m.userData.w] : [m.userData.w, m.userData.d];
  const lim = (v, a) => Math.max(-a, Math.min(a, v));
  function place(m) {
    const it = m.userData.it, x = m.userData.x;
    if (x.cat === 'w') { const uw = m.userData.w; it.u = lim(it.u, Math.max(0, R - uw)); it.y = Math.max(m.userData.h / 2 + .3, Math.min(H - m.userData.h / 2 - .05, it.y)); if (it.w) { m.position.set(it.u, it.y, -R + .02); m.rotation.y = 0; } else { m.position.set(-R + .02, it.y, it.u); m.rotation.y = Math.PI / 2; } return; }
    const [a, b] = half(m); it.x = lim(it.x, Math.max(0, R - .1 - a)); it.z = lim(it.z, Math.max(0, R - .1 - b)); m.rotation.y = it.r * Math.PI / 2; m.position.x = it.x; m.position.z = it.z;
  }
  const inside = (m, x, z, k = 0) => { const [a, b] = half(m); return Math.abs(x - m.position.x) < a - k && Math.abs(z - m.position.z) < b - k; };
  // 小物放在桌面上；地毯一層一層疊好
  function settle() {
    let n = 0;
    for (const m of models) { const x = m.userData.x; if (x.cat === 'w') continue; if (x.cat === 'r') { m.position.y = n++ * .015; continue; }
      const table = (x.cat === 's' || x.cat === 'o') && models.find(t => t !== m && t.userData.x.t && inside(t, m.position.x, m.position.z, .1)); m.position.y = table ? table.userData.x.t : 0; m.userData.on = table || null; }
    mark();
  }
  function mark() {
    halo.visible = !!sel; const t = el.querySelector('.hs-tool'); t.hidden = !sel; if (!sel) return;
    const wall = sel.userData.x.cat === 'w', [a, b] = wall ? [sel.userData.w, sel.userData.h / 2] : half(sel);
    halo.scale.set(a * 1.18, b * 1.18, 1); halo.position.copy(sel.position);
    if (wall) { halo.rotation.set(0, sel.rotation.y, 0); } else { halo.rotation.set(-Math.PI / 2, 0, 0); halo.position.y += .06; }
    t.querySelector('b').textContent = sel.userData.x.name; t.querySelector('[data-a=turn]').hidden = wall;
  }

  /* ---------- 用手指搬家具 ---------- */
  const ray = new T.Raycaster(), P2 = new T.Vector2(), V = new T.Vector3(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0); let grab = null;
  const aim = e => { const r = renderer.domElement.getBoundingClientRect(); P2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(P2, cam); };
  const rootOf = o => { while (o && !o.userData.it && !folk.some(f => f.m === o)) o = o.parent; return o; };
  const onGround = () => ray.ray.intersectPlane(ground, V) && V;
  function down(e) {
    if (grab) return; e.preventDefault(); unlock(); aim(e); try { renderer.domElement.setPointerCapture(e.pointerId); } catch (x) { }
    const hits = ray.intersectObjects([...models, ...folk.map(f => f.m)], true), solid = hits.find(q => rootOf(q.object)?.userData.x?.cat !== 'r') || hits[0], m = solid && rootOf(solid.object), f = folk.find(q => q.m === m);
    if (f) { m.userData.jump = performance.now(); ding(); bubble(f); return; }
    if (!m) { if (sel) { sel = null; mark(); } const g = onGround(); if (g && Math.abs(g.x) < R && Math.abs(g.z) < R) stroll(folk.find(q => !mine && !q.host) || folk[0], g.x, g.z); return; }
    if (!mine) { m.userData.boing = performance.now(); beep(600 + rand(300), .12); return; }
    sel = m; m.userData.boing = performance.now(); beep(620, .08); mark();
    ground.constant = -m.position.y; const g = m.userData.x.cat === 'w' ? null : onGround();
    grab = { id: e.pointerId, m, sx: e.clientX, sy: e.clientY, moved: false, dx: g ? m.position.x - g.x : 0, dz: g ? m.position.z - g.z : 0, riders: models.filter(q => q.userData.on === m) };
  }
  // 點玩偶：說一句話
  function bubble(f) {
    el.querySelectorAll('.hs-talk').forEach(x => x.remove()); const b = document.createElement('div'), v = f.m.position.clone(); v.y += 2.7; v.project(cam); b.className = 'hs-talk';
    b.textContent = `${f.key}：${pickOne(f.host ? mine ? ['這是我布置的！', '還要放什麼呢？', '我最喜歡這裡！'] : ['歡迎你來！', '隨便坐喔！', '看我的寶貝！'] : ['哇！好漂亮！', '好舒服喔！', '我也想要這個！'])}`;
    b.style.left = (v.x + 1) * 50 + '%'; b.style.top = Math.max(12, (1 - v.y) * 50) + '%'; el.querySelector('.hs-view').appendChild(b); setTimeout(() => b.remove(), 2200);
  }
  function move(e) {
    if (!grab || e.pointerId !== grab.id) return; if (!grab.moved && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 7) return;
    grab.moved = true; aim(e); const m = grab.m, it = m.userData.it;
    if (m.userData.x.cat === 'w') {
      const hit = ray.intersectObjects(walls)[0]; if (!hit) return; it.w = hit.object === walls[0] ? 1 : 0; it.u = it.w ? hit.point.x : hit.point.z; it.y = hit.point.y; place(m);
    } else {
      const g = onGround(); if (!g) return; const ox = m.position.x, oz = m.position.z; it.x = g.x + grab.dx; it.z = g.z + grab.dz; place(m);
      for (const q of grab.riders) { q.userData.it.x += m.position.x - ox; q.userData.it.z += m.position.z - oz; place(q); }
      ground.constant = 0; settle(); ground.constant = -m.position.y;
    }
    mark();
  }
  function up(e) { if (!grab || e.pointerId !== grab.id) return; if (grab.moved) { beep(420, .1); settle(); save(); } ground.constant = 0; grab = null; }

  // 找空位：試很多次，挑最不擠的
  function spotFor(x, m) {
    let bestS = 1e9, best = null; const [a, b] = [m.userData.w, m.userData.d], big = x.cat === 'f' || x.cat === 'g';
    const tables = x.cat === 's' || x.cat === 'o' ? models.filter(t => t.userData.x.t) : [];
    for (let k = 0; k < 90; k++) {
      let c, s = 0;
      if (x.cat === 'w') {
        c = { w: k % 2, u: (Math.random() * 2 - 1) * (R - a), y: 2.6 + Math.random() * 1.4 };
        for (const q of models) { const i = q.userData.it; if (q.userData.x.cat === 'w' && i.w === c.w) s += Math.max(0, a + q.userData.w + .15 - Math.abs(i.u - c.u)) * Math.max(0, (m.userData.h + q.userData.h) / 2 + .15 - Math.abs(i.y - c.y)); }
      } else {
        const t = k < 24 && tables.length ? pickOne(tables) : null, r = x.cat === 'r' || t ? 0 : rand(2);
        const [ha, hb] = r ? [b, a] : [a, b];
        // 大家具靠牆，中間留給玩偶走路
        const back = big && Math.random() < .75; c = { x: (Math.random() * 2 - 1) * (R - ha - .1), z: (Math.random() * 2 - 1) * (R - hb - .1), r };
        if (back) { if (r) c.x = -(R - ha - .15); else c.z = -(R - hb - .15); }
        if (t) { const [ta, tb] = half(t); c.x = t.position.x + (Math.random() * 2 - 1) * ta * .5; c.z = t.position.z + (Math.random() * 2 - 1) * tb * .5; s -= .1; }
        for (const q of models) { if (q.userData.x.cat === 'w' || q === t || (q.userData.x.cat === 'r') !== (x.cat === 'r')) continue; const [qa, qb] = half(q); s += Math.max(0, ha + qa + .1 - Math.abs(q.position.x - c.x)) * Math.max(0, hb + qb + .1 - Math.abs(q.position.z - c.z)); }
        if (big && m.userData.h > 1.6) s += Math.max(0, c.x + c.z) * .05; // 高的不要擋在最前面
      }
      if (s < bestS) { bestS = s; best = c; if (s <= 0 && k > 24) break; }
    }
    return best;
  }
  const whereIs = id => h.rooms.findIndex(r => r.items.some(x => x.i === id));
  function bring(id, quiet) {
    const x = F.by(id), from = whereIs(id), r = h.rooms[at];
    if (x.cat === 'w' && yard()) { if (!quiet) { buzz(); say('花園沒有牆，這個要掛在屋裡喔！'); } return false; }
    if (from === at) { sel = models.find(m => m.userData.it.i === id); sel.userData.boing = performance.now(); mark(); return; }
    if (r.items.length >= FULL) { if (!quiet) { buzz(); say('這裡滿了，先收起幾件吧！'); } return false; }
    if (from >= 0) h.rooms[from].items = h.rooms[from].items.filter(q => q.i !== id);
    const it = { i: id, x: 0, z: 0, r: 0, w: 1, u: 0, y: 3 }, m = add(it); models.pop(); Object.assign(it, spotFor(x, m)); models.push(m); r.items.push(it); place(m); m.userData.boing = performance.now(); if (!quiet) sel = m; settle(); return true;
  }
  function away(m) { h.rooms[at].items = h.rooms[at].items.filter(q => q !== m.userData.it); models.splice(models.indexOf(m), 1); drop(m); if (sel === m) sel = null; settle(); }

  const shake = b => { buzz(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); };
  const deco = () => [...(yard() ? F.FENCES : F.WALLS), ...F.FLOORS];
  function goRoom(i) {
    if (!roomOpen(who, i)) { buzz(); say(mine ? roomHow(who, i) : '這裡還沒蓋好喔！'); return; }
    beep(660, .08); at = i; sel = null; if (yard() && (cat === 'w' || cat === 'f')) cat = 'g'; else if (!yard() && cat === 'g') cat = 'f'; build(); draw(); if (mine && yard() && !store.yardHi) { store.yardHi = true; save(); hello(); }
  }
  function click(e) {
    const b = e.target.closest('button'); if (!b) return; unlock(); const d = b.dataset;
    if (d.town) return goRoom(roomIn(d.town, yard() && roomOpen(who, roomIn(d.town, true))));
    if (d.yard) return goRoom(roomIn(ROOMS[at][2], d.yard === '1'));
    if (d.who) { beep(660, .08); const n = +d.who, ps = people(); return n < ps.length ? open(ps[n]) : open('', 0, fromPal(pals()[n - ps.length])); }
    if (d.cat) { beep(660, .08); cat = d.cat; el.querySelector('.hs-list').scrollTop = 0; return draw(); }
    if (d.f) { if (!owns(who, F.by(d.f))) return shake(b); if (bring(d.f) !== false) ding(); save(); return draw(); }
    if (d.deco) { const x = deco().find(q => q.id === d.deco); if (!decoOpen(who, x)) return shake(b); h.rooms[at][F.FLOORS.includes(x) ? 'floor' : 'wall'] = x.id; ding(); skin(); save(); return draw(); }
    if (d.a === 'turn' && sel) { const it = sel.userData.it; it.r = (it.r + 1) % 4; place(sel); settle(); beep(560, .1); return save(); }
    if (d.a === 'away' && sel) { away(sel); beep(300, .12); save(); return draw(); }
    if (d.a === 'auto') { const list = shuffle(owned(who).filter(x => whereIs(x.id) < 0)), take = (yard() ? ['g', 'g', 'g', 'g', 'g', 'r', 'f', 's', 'o'] : ['r', 'w', 'f', 'f', 's', 's', 'f', 'o', 'w']).map(c => { const i = list.findIndex(x => x.cat === c); return i < 0 ? null : list.splice(i, 1)[0]; }).filter(Boolean); if (!take.length) { buzz(); return say('都擺出來了！再去玩，就會有新的！'); } const big = x => x.cat === 'f' || x.cat === 'g'; take.sort((a, c) => big(c) - big(a)).forEach(x => bring(x.id, true)); sel = null; mark(); fanfare(); save(); return draw(); }
    if (d.a === 'clear') { [...models].forEach(away); beep(300, .2); save(); return draw(); }
    if (d.a === 'share') { beep(660, .08); return popShare(); }
    if (d.a === 'book') { beep(660, .08); return popBook(); }
    if (d.a === 'shut') { beep(500, .08); el.querySelector('.hs-pop').hidden = true; return; }
    if (d.inv) { const k = people()[+d.inv]; h.inv = h.inv || []; h.inv = h.inv.includes(k) ? h.inv.filter(x => x !== k) : [...h.inv, k].slice(-3); ding(); save(); people3D(); return popShare(); }
    if (d.a === 'send') { beep(660, .08); return Share.send('home', packHome(), `${person} 的小屋`, `來 ${person} 的小屋作客！`); }
    if (d.a === 'paste') { beep(660, .08); el.querySelector('.hs-pop').hidden = true; return Share.ask(); }
    if (d.from) { noteFrom = d.from; beep(660, .08); return popBook(); }
    if (d.note) return leaveNote(+d.note);
    if (d.a === 'back') { const n = lastNote; if (n) Share.send('note', n, '貼紙', `${n.f} 送給 ${n.to} 一張貼紙！`); return; }
    if (d.a === 'bye') { store.pals = pals().filter(p => p.id !== pal.id); save(); el.querySelector('.hs-pop').hidden = true; beep(300, .15); return open(); }
  }

  /* ---------- 作客：邀請、貼紙留言 ---------- */
  const pop = html => { const p = el.querySelector('.hs-pop'); p.hidden = false; p.querySelector('.box').innerHTML = html + '<button data-a="shut">關起來</button>'; };
  function popShare() {
    const ps = people();
    pop(`<h2>💌 請朋友來作客</h2>${ps.length > 1 ? `<h3>一起玩這台平板的人：點一下，就請他進來</h3><div class="hs-inv">${ps.map((k, i) => k === person ? '' : `<button data-inv="${i}" class="${(h.inv || []).includes(k) ? 'on' : ''}"><img alt="" src="${Dolls.kid(dollOf(k), record(k).wear || {})}">${esc(k)}</button>`).join('')}</div>` : ''}
      <h3>朋友在別的平板：把小屋的邀請碼傳給他</h3><div class="hs-inv"><button data-a="send" class="go">📤 做邀請碼</button><button data-a="paste">📥 我收到邀請碼</button></div><small>邀請碼裡有「${esc(person)}」這個名字、玩偶和小屋的樣子，只傳給認識的人。</small>`);
  }
  let noteFrom = '', lastNote = null;
  function popBook() {
    const guests = keys().filter(k => k !== person); if (!guests.includes(noteFrom)) noteFrom = guests[0] || '';
    const list = h.book.map(n => `<p><i>${NOTES[n.i][0]}</i><b>${esc(n.f)}</b>：${NOTES[n.i][1]}<small>${esc(n.d)}</small></p>`).join('') || '<p>還沒有貼紙。請朋友來作客吧！</p>';
    pop(`<h2>📮 ${esc(person)} 的留言本　💗 ${h.heart}</h2>${mine || !noteFrom ? '' : `<div class="hs-inv">${guests.length > 1 ? guests.map(k => `<button data-from="${esc(k)}" class="${k === noteFrom ? 'on' : ''}">${esc(k)}</button>`).join('') : ''}</div><h3>${esc(noteFrom)}，選一張貼紙送給主人</h3><div class="hs-notes">${NOTES.map((n, i) => `<button data-note="${i}"><i>${n[0]}</i>${n[1]}</button>`).join('')}</div>`}<div class="hs-old">${list}</div>${pal && lastNote && lastNote.to === pal.name ? '<button data-a="back" class="go">📤 把貼紙傳回去給他</button>' : ''}${pal ? '<button data-a="bye">🗑️ 刪掉這位朋友的小屋</button>' : ''}`);
  }
  const today = () => { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()}`; };
  // 每位客人一天可以在同一間小屋貼一張
  function leaveNote(i) {
    if (!NOTES[i] || !noteFrom) return; const d = today();
    if (h.book.some(n => n.f === noteFrom && n.d === d)) { buzz(); return say(`${noteFrom} 今天貼過了，明天再來！`); }
    const n = { f: noteFrom, i, d, k: Math.random().toString(36).slice(2, 10) }; addNote(who, n); if (pal) lastNote = Object.assign({ to: pal.name }, n);
    record(noteFrom).stars += 2; if (pal) keepPal(); save(); fanfare(); say(`貼好了！${noteFrom} 也得到 2 顆星！`, 'note_ok'); popBook(); draw();
  }
  function addNote(w, n) { const x = data(w); x.book.unshift(n); x.book.length = Math.min(x.book.length, 30); x.heart++; }

  /* ---------- 邀請碼：把小屋變成一串字（別人傳來的一律重新檢查過） ---------- */
  const SLOTS = ['head', 'face', 'back', 'body', 'pet'];
  function packHome() {
    const r1 = v => Math.round(v * 10), wear = {}; for (const s of SLOTS) if (who.wear && typeof who.wear[s] === 'string') wear[s] = who.wear[s];
    const d = dollOf(person), l = who.wear && who.wear.look && who.wear.look[d]; if (l) wear.look = l;
    const rooms = h.rooms.map((r, i) => roomOpen(who, i) ? [i, r.wall, r.floor, r.items.map(x => { const n = F.ALL.findIndex(q => q.id === x.i); return F.ALL[n].cat === 'w' ? [n, x.w ? 1 : 0, r1(x.u), r1(x.y)] : [n, r1(x.x), r1(x.z), x.r]; })] : null).filter(Boolean);
    h.id = h.id || Math.random().toString(36).slice(2, 10); save(); return { v: 1, id: h.id, n: person, d, w: wear, t: total(who), c: owned(who).length, p: ROOMS.map((r, i) => i).filter(i => !r3(i)).map(i => tierOf(who, ROOMS[i][2])), r: rooms };
  }
  const r3 = i => ROOMS[i][3];
  const num = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0; };
  const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
  function cleanWear(w, d) {
    const out = {}; if (!w || typeof w !== 'object') return out;
    for (const s of SLOTS) if (typeof w[s] === 'string' && (w[s] === '' || Wardrobe.ALL.some(x => x.slot === s && x.id === w[s]))) out[s] = w[s];
    if (w.look && typeof w.look === 'object') { const l = {}; for (const o of Dolls.looks(d)) { const v = w.look[o.key]; if (v !== undefined && (o.colors ? o.colors.includes(v) : o.list.some(q => q[0] === v))) l[o.key] = v; } out.look = { [d]: l }; }
    return out;
  }
  function readHome(o) {
    if (!o || o.v !== 1 || !Array.isArray(o.r)) return null;
    const d = Math.floor(num(o.d, 0, Dolls.count - 1)), p = { id: text(o.id, 12) || 'x', name: text(o.n, 6) || '朋友', doll: d, wear: cleanWear(o.w, d), total: Math.floor(num(o.t, 0, 99999)), count: Math.floor(num(o.c, 0, F.ALL.length)), tiers: ROOMS.filter(r => !r[3]).map((r, i) => Math.floor(num(Array.isArray(o.p) && o.p[i], 0, 3))), open: [], rooms: ROOMS.map(r => ({ wall: r[4], floor: r[5], items: [] })), book: [], heart: 0 };
    for (const q of o.r.slice(0, ROOMS.length)) {
      if (!Array.isArray(q)) continue; const i = Math.floor(num(q[0], 0, ROOMS.length - 1)), room = p.rooms[i]; if (!p.open.includes(i)) p.open.push(i);
      if ([...F.WALLS, ...F.FENCES].some(x => x.id === q[1])) room.wall = q[1]; if (F.FLOORS.some(x => x.id === q[2])) room.floor = q[2];
      for (const y of (Array.isArray(q[3]) ? q[3] : []).slice(0, FULL)) { const x = Array.isArray(y) && F.ALL[y[0]]; if (!x || room.items.some(k => k.i === x.id) || (x.cat === 'w' && r3(i))) continue; room.items.push(x.cat === 'w' ? { i: x.id, w: y[1] ? 1 : 0, u: num(y[2], -50, 50) / 10, y: num(y[3], 0, 60) / 10 } : { i: x.id, x: num(y[1], -50, 50) / 10, z: num(y[2], -50, 50) / 10, r: Math.floor(num(y[3], 0, 3)) }); }
    }
    if (!p.open.includes(0)) p.open.push(0); return p;
  }
  // 存起來的朋友 → 可以進去逛的樣子
  const fromPal = p => ({ id: p.id, name: p.name, doll: p.doll, who: { pal: p, wear: p.wear, home: { plays: {}, sp: {}, seen: [], labs: 0, v2: 1, rooms: p.rooms, book: p.book, heart: p.heart } } });
  function keepPal() { const p = pals().find(x => x.id === pal.id); if (p) { p.book = h.book; p.heart = h.heart; } }
  function receive(kind, o) {
    if (kind === 'home') { const p = readHome(o); if (!p) return false; const old = pals().find(x => x.id === p.id); if (old) { p.book = old.book; p.heart = old.heart; } store.pals = [p, ...pals().filter(x => x.id !== p.id)].slice(0, 12); save(); open('', 0, fromPal(p)); fanfare(); return true; }
    if (kind === 'note') { // 朋友把貼紙傳回來了
      const to = text(o && o.to, 6), n = { f: text(o && o.f, 6) || '朋友', i: Math.floor(num(o && o.i, 0, NOTES.length - 1)), d: text(o && o.d, 5), k: text(o && o.k, 12) }; if (!to || !n.k) return false;
      const key = people().includes(to) ? to : null; if (!key) return `這張貼紙是給「${to}」的，這台平板沒有這個名字。`;
      const w = record(key); if (data(w).book.some(x => x.k === n.k)) return '這張貼紙已經貼過囉！'; addNote(w, n); fresh(w); save(); open(key); popBook(); fanfare(); return true;
    }
    return false;
  }

  let job = 0;
  function draw() {
    el.classList.toggle('guest', !mine); const town = ROOMS[at][2], g = yard(), n = total(who);
    el.querySelector('.hs-rooms').innerHTML = ROOMS.filter(r => !r[3]).map(r => { const ok = roomOpen(who, roomIn(r[2])); return `<button data-town="${r[2]}" class="${r[2] === town ? 'on' : ''} ${ok ? '' : 'shut'}">${ok ? r[0] : '🔒'} ${r[1]}</button>`; }).join('');
    const yo = roomOpen(who, roomIn(town, true)); el.querySelector('.hs-yard').innerHTML = `<button data-yard="0" class="${g ? '' : 'on'}">🚪 屋裡</button><button data-yard="1" class="${g ? 'on' : ''} ${yo ? '' : 'shut'}">${yo ? '🌷' : '🔒'} 花園</button>`;
    const ps = people(), all = [...ps, ...pals().map(p => '💌 ' + p.name)]; el.querySelector('.hs-who').innerHTML = all.length > 1 ? all.map((k, i) => `<button data-who="${i}" class="${(pal ? i >= ps.length && pals()[i - ps.length].id === pal.id : i < ps.length && k === person) ? 'on' : ''}">${esc(k)}</button>`).join('') : '';
    const got = pal ? who.pal.count : owned(who).length, nx = mine && ROOMS.findIndex((r, i) => !roomOpen(who, i) && r[2] === town);
    el.querySelector('.hs-info').innerHTML = `🎮 ${n} 次　🛋️ ${got}/${F.ALL.length}　💗 ${h.heart}${mine && nx >= 0 ? `　${roomHow(who, nx)}` : ''}`;
    el.querySelector('.hs-book').textContent = mine ? `📮 留言本${h.book.length ? ' ' + h.book.length : ''}` : '📮 留一張貼紙'; el.querySelector('.hs-share').hidden = !mine;
    el.querySelector('.hs-cats').innerHTML = CATS.map(([c, t]) => `<button data-cat="${c}" class="${c === cat ? 'on' : ''}">${t}</button>`).join('');
    const box = el.querySelector('.hs-list'), my = ++job; box.classList.toggle('deco', cat === 'p'); if (!mine) return;
    if (cat === 'p') {
      const r = h.rooms[at]; box.innerHTML = [[g ? '圍籬' : '牆壁', g ? F.FENCES : F.WALLS, r.wall], ['地板', F.FLOORS, r.floor]].map(([t, l, now]) => `<h3>${t}</h3>${l.map(d => { const ok = decoOpen(who, d); return `<button data-deco="${d.id}" class="${ok ? '' : 'locked'} ${now === d.id ? 'on' : ''}"><i></i><span>${d.name}</span>${ok ? '' : `<small>🔒 ${d.room ? `開「${ROOMS[d.room][1]}」就有` : `再玩 ${d.at - n} 次`}</small>`}</button>`; }).join('')}`).join('');
      box.querySelectorAll('[data-deco]').forEach(b => { const d = deco().find(q => q.id === b.dataset.deco); b.querySelector('i').style.backgroundImage = `url(${d.fence ? F.fencePic(d.id) : mini(d)})`; }); return;
    }
    const left = x => 1 - count(who, x) / need(x), list = F.ALL.filter(x => x.cat === cat).map(x => ({ x, ok: owns(who, x) })).sort((a, b) => b.ok - a.ok || (a.ok ? 0 : left(a.x) - left(b.x)));
    box.innerHTML = list.map(({ x, ok }) => { const w = whereIs(x.id); return `<button data-f="${x.id}" class="${ok ? '' : 'locked'} ${w === at ? 'on' : ''} l${x.lv ?? 9}">${ok && w >= 0 ? `<em>${ROOMS[w][0]}</em>` : ok ? '' : '<em>🔒</em>'}<img alt=""><span>${x.name}</span>${ok ? '' : `<u><b style="width:${Math.min(1, count(who, x) / need(x)) * 100}%"></b></u><small>${how(who, x)}</small>`}</button>`; }).join('');
    const todo = [...box.querySelectorAll('img')].map((im, i) => [im, list[i].x.id]);
    const step = () => { if (my !== job || el.hidden) return; const t = performance.now(); while (todo.length && performance.now() - t < 20) { const [im, id] = todo.shift(); im.src = F.pic(id); } if (todo.length) setTimeout(step, 0); }; step();
  }
  const minis = {}; const mini = d => { if (minis[d.id]) return minis[d.id]; const c = document.createElement('canvas'); c.width = 160; c.height = 100; const s = F.canvas(d); c.getContext('2d').drawImage(s, 0, 0, Math.min(s.width, 640), Math.min(s.height, 400), 0, 0, 160, 100); return minis[d.id] = c.toDataURL(); };

  /* ---------- 地圖上的小屋：外觀＋花園裡擺的東西 ---------- */
  const GHOST = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .42, depthWrite: true });
  function onMap(town) {
    return [...new Set(keys())].slice(0, 2).map(k => {
      const w = record(k), x = data(w), i = roomIn(town), y = roomIn(town, true), ok = roomOpen(w, i);
      return {
        name: `🏡 ${k}`, soon: ok ? '' : `玩 ${NEED - townPlays(w, town)} 次就蓋好`, town,
        make() {
          const g = new T.Group(); if (!ok) { const s = F.siteModel(); s.scale.setScalar(.95); s.position.z = 1.5; g.add(s);
            // 半透明的房子：蓋好以後就長這樣
            const out = new T.Group(), hg = new T.Group(), hm = F.homeModel(town, 1); hm.position.z = -.95; hm.scale.setScalar(1.05); hg.add(hm); const ghost = F.bake(hg); ghost.material = GHOST; ghost.castShadow = ghost.receiveShadow = false; out.add(F.bake(g), ghost); return out; }
          const hm = F.homeModel(town, tierOf(w, town)); g.add(hm); hm.position.z = -.95; hm.scale.setScalar(1.05);
          if (roomOpen(w, y)) { // 花園裡的東西照孩子擺的位置縮小放在屋前
            const yd = new T.Group(); g.add(yd); yd.rotation.y = -Math.PI / 4; yd.position.z = 1.45; yd.scale.setScalar(.21); const K = Dolls.kit, big = F.ALL;
            K.cyl(6.6, 6.6, .3, { home: 0x9bd77f, farm: 0xb98a58, sea: 0xf4e0ac, deep: 0xf0dba8, sky: 0xe8f2ff, space: 0xc9c9d9 }[town] || NEWTOWNS[town].yardBase, 0, .5, 0, yd, 24);
            for (const it of x.rooms[y].items.filter(q => { const c = F.by(q.i); return c && c.cat !== 'o' && c.cat !== 'w'; }).sort((a, b) => (F.by(b.i).cat === 'g') - (F.by(a.i).cat === 'g')).slice(0, 8)) { const m = F.make(it.i); m.scale.setScalar(1.6); m.position.set(it.x * 1.05, .65, it.z * 1.05); m.rotation.y = it.r * Math.PI / 2; yd.add(m); }
          }
          return F.bake(g);
        },
        open() { if ($('menu').hidden) return; if (!ok) { home(); buzz(); voice.pause(); const t = `${k} 的「${ROOMS[i][1]}」還在蓋！${F.TOWNS[town]}隨便選一間店玩 ${NEED - townPlays(w, town)} 次就蓋好了！`; say(t); Notebook.toast([{ icon: '🚧', text: t }]); return; } open(k, i); },
      };
    });
  }

  /* ---------- 玩偶在家裡走來走去 ---------- */
  // 某個位置有沒有家具：走路要繞開
  const topAt = (x, z) => { let y = 0; for (const m of models) { const c = m.userData.x.cat; if (c === 'w' || c === 'r') continue; if (inside(m, x, z, -.25)) y = Math.max(y, m.position.y + m.userData.h); } return y; };
  function stroll(f, x, z) {
    x = lim(x, R - .7); z = lim(z, R - .7); const a = f.m.position, n = 14, stuck = topAt(a.x, a.z) > .2; // 家具剛好放在玩偶身上時，直接走出來
    if (stuck ? topAt(x, z) > .2 : false) return false; if (folk.some(q => q !== f && Math.hypot((q.walk ? q.walk.x : q.m.position.x) - x, (q.walk ? q.walk.z : q.m.position.z) - z) < 1.2)) return false;
    if (!stuck) for (let i = 1; i <= n; i++) if (topAt(a.x + (x - a.x) * i / n, a.z + (z - a.z) * i / n) > .2) return false;
    f.walk = { x0: a.x, z0: a.z, x, z, t: 0, len: Math.max(.3, Math.hypot(x - a.x, z - a.z)) }; return true;
  }
  let last = 0;
  function act(f, now, dt) {
    const me = f.m, arms = me.userData.arms, jump = (now - (me.userData.jump || -1e9)) / 800, w = f.walk; let y = 0;
    const turn = (to, k) => { let df = to - me.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); me.rotation.y += df * Math.min(1, dt * k); };
    if (w) { w.t += dt * 2.1 / w.len; const t = Math.min(1, w.t); me.position.x = w.x0 + (w.x - w.x0) * t; me.position.z = w.z0 + (w.z - w.z0) * t; y = Math.abs(Math.sin(t * w.len * 3.2)) * .22; turn(Math.atan2(w.x - w.x0, w.z - w.z0), 9); if (t >= 1) { f.walk = null; f.rest = 1.5 + Math.random() * 3; } }
    else { f.rest -= dt; turn(.75, 4); if (f.rest < 0) { for (let i = 0; i < 12 && !stroll(f, (Math.random() * 2 - 1) * 4.2, (Math.random() * 2 - 1) * 4.2); i++); f.rest = 2; } }
    if (jump < 1) y += Math.sin(jump * Math.PI) * 1.1; arms.forEach((a, q) => a.rotation.z = (q ? 1 : -1) * (jump < 1 ? 2.5 : .42 + (w ? Math.sin(now / 110) * .25 : 0))); me.position.y = y;
  }
  function frame(now) {
    if (el.hidden) { on = false; return; }
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    for (const m of models) {
      const k = (now - (m.userData.boing || -1e9)) / 420; const s = k < 1 ? 1 + Math.sin(k * Math.PI * 2) * .13 * (1 - k) : 1; m.scale.set(2 - s, s, 2 - s);
      const a = m.getObjectByName('spin'); if (a) a.rotation.z = now / 900; const b = m.getObjectByName('spin2'); if (b) b.rotation.y = now / 700;
    }
    if (halo.visible) halo.material.opacity = .55 + Math.sin(now / 180) * .3;
    folk.forEach(f => act(f, now, dt));
    renderer.render(scene, cam); requestAnimationFrame(frame);
  }
  $('bHouse').addEventListener('click', () => { unlock(); beep(660, .1); open(); });
  // 換到的家具：記成已經知道的，下一場不會再說一次
  const got = (who, id) => { const h = data(who); if (h.seen.length) h.seen.push(id); };
  return { got, open, played, chip, toast, prizes, owned, total, data, ROOMS, onMap, receive, packHome, readHome, roomOpen, goRoom, debug: () => ({ models, folk, cam, sel, at, half, h, who, mine }) };
})();
