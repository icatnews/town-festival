/* 撿流星的規則：同一種交通工具撿得好（六成以上）就升一級，最高 5 級。等級越高，流星越會跑、也越值錢。
   每個人記自己的等級（who.ride[交通工具]）；兩個人一起玩，用比較低的那個人的等級，小的才跟得上 */
'use strict';
const Meteor = (() => {
  const T = THREE, MAX = 5, PASS = .6, ALLGET = 3, DIVE = 10;
  // 每一級有哪幾顆是彩虹流星（3 顆）、彗星（5 顆）；數字是第幾顆，從 0 開始
  const RAIN = [[], [], [4], [2, 6], [2, 6], [1, 5]], COMET = [[], [], [], [], [4], [3, 7]], TRAPS = [0, 0, 0, 2, 2, 3];
  const NEWS = ['', '', '出現彩虹流星，1 顆抵 3 顆！', '流星會跑了，小心刺刺球！', '出現彗星，1 顆抵 5 顆！', '最高級！彗星變成兩顆！'];
  let run = { lv: 1, total: 0, got: 0 };
  const level = (who, kind) => Math.max(1, Math.min(MAX, ((who || {}).ride || {})[kind] || 1));
  function start(kind, keys, down) { run = { kind, keys, lv: Math.min(...keys.map(k => level(store.who[k], kind))), total: 0, got: 0, dive: kind === 'sub', on: kind !== 'sub' || down }; if (!run.on) run.lv = 1; return run.lv; }
  const skin = (color, glow) => new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow });
  // 把一顆普通星星變成這一級該有的樣子；回傳每一刻的上下位移
  function dress(g, cap = 9) {
    const i = run.total++, lv = run.lv, m = g.children[0], comet = COMET[lv].includes(i), rain = RAIN[lv].includes(i), u = g.userData;
    u.worth = comet ? 5 : rain ? 3 : 1; u.meteor = true;
    if (rain) m.material = skin(0xff7ac8, .45);
    if (comet) {
      m.material = skin(0x6fe6ff, .55);
      [[0xffffff, 0, 2.3], [0x9fe8ff, .3, 1.7], [0xffb0e0, -.3, 1.7]].forEach(([c, y, l]) => { const q = new T.Mesh(new T.ConeGeometry(.2, l, 10), skin(c, .5)); q.rotation.z = -Math.PI / 2 - y * .5; q.position.set(-.35 - l / 2, y, -.05); g.add(q); });
    }
    const amp = Math.min(cap, [0, .3, .5, 1, 1.3, 1.6][lv] * (comet ? 1.5 : 1)), sp = [0, 2, 2, 2.1, 2.4, 2.7][lv] * (comet ? 1.25 : 1);
    return t => { if (rain && !u.got) { m.material.color.setHSL(t * .4 % 1, .9, .66); m.material.emissive.copy(m.material.color); } return Math.sin(t * sp + i * 1.7) * amp; };
  }
  // 撿到了：回傳值幾顆
  function pick(g) { const u = g.userData; if (u.meteor) run.got++; return u.worth || 1; }
  // 刺刺球：看清楚再點，點到會少 1 顆
  function trap() {
    const g = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c }), add = (geo, c, x, y, z) => { const m = new T.Mesh(geo, M(c)); m.position.set(x, y, z); g.add(m); return m; }, up = new T.Vector3(0, 1, 0);
    add(new T.SphereGeometry(.62, 22, 18), 0x7a5aa8, 0, 0, 0);
    for (let i = 0; i < 18; i++) { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4, d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); if (d.z > .72) continue; const c = add(new T.ConeGeometry(.15, .42, 8), 0x55407e, d.x * .76, d.y * .76, d.z * .76); c.quaternion.setFromUnitVectors(up, d); }
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.15, 12, 10), 0xffffff, s * .21, .1, .53); add(new T.SphereGeometry(.07, 10, 8), 0x2a2030, s * .19, .08, .67); const b = add(new T.BoxGeometry(.26, .06, .06), 0x2a2030, s * .22, .3, .6); b.rotation.z = s * .45; }
    const q = add(new T.TorusGeometry(.13, .035, 8, 16, Math.PI), 0x2a2030, 0, -.26, .57); q.scale.y = .7;
    return g;
  }
  function done(n) {
    const kind = run.kind, on = run.on; if (!on || !kind) return { n, up: 0, all: false };
    run.on = false;
    const all = run.total > 0 && run.got >= run.total, good = run.dive ? n >= DIVE : run.total > 0 && run.got / run.total >= PASS, lv = run.lv; let up = 0;
    if (good && lv < MAX) for (const k of run.keys) { const w = record(k); w.ride = w.ride || {}; if (level(w, kind) <= lv) { w.ride[kind] = lv + 1; up = lv + 1; } }
    return { n: n + (all ? ALLGET : 0), up, all, bonus: ALLGET };
  }
  const RIDES = [...new Map(Object.values(TICKETS).map(t => [t.kind, t.icon]))];
  return { MAX, NEWS, RIDES, level, start, dress, pick, trap, done, lv: () => run.lv, traps: () => TRAPS[run.lv], run: () => run };
})();
