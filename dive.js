/* 潛水艇下潛：兩個人合作的小遊戲（一個開船，一個放泡泡／照燈）。
   淺海躲水母撿珍珠 → 中層聽鯨魚唱歌 → 深海用燈找魚 → 城門打開。不會失敗，只是撿多撿少。
   k 是 map.js 給的積木工具；down=false 是浮上去回家（只有短短的過場）。 */
'use strict';
function makeDive(k, down, on) {
  const { T, mesh, box, cyl, ball, cone, dome, group, face, label, host } = k;
  const s = new T.Scene(), c = new T.PerspectiveCamera(32, k.aspect, .1, 200);
  const col = h => new T.Color(h), AIR = col(0x9fdcff), SHALLOW = col(0x49bfe6), MID = col(0x2473b8), DEEP = col(0x050d26), CITY = col(0x2a86c8);
  s.background = AIR.clone();
  const sky = new T.HemisphereLight(0xffffff, 0xbfe0ff, 2.2), sun = new T.DirectionalLight(0xfff4dc, 1.3); sun.position.set(-5, 12, 10); s.add(sky, sun);
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));

  /* ---------- 潛水艇 ---------- */
  const sub = group(s, 0, 3, 0), body = mesh(new T.CapsuleGeometry(1.15, 2, 16, 40), 0xffc93f, 0, 0, 0, sub);
  body.rotation.z = Math.PI / 2;
  const belt = cyl(1.18, 1.18, .3, 0xff7a59, -.95, 0, 0, sub, 36); belt.rotation.z = Math.PI / 2;
  face(sub, .75, -.1, 1.1, .8);
  for (const x of [-.45, -1.45]) { cyl(.3, .3, .1, 0xffffff, x, -.05, 1.1, sub).rotation.x = Math.PI / 2; cyl(.22, .22, .12, 0x8fdcff, x, -.05, 1.12, sub).rotation.x = Math.PI / 2; }
  const prop = group(sub, -2.35, 0, 0); ball(.2, 0xff7a59, 0, 0, 0, prop); box(.1, 1.7, .3, 0x8a5a36, -.1, 0, 0, prop); box(.1, .3, 1.7, 0x8a5a36, -.1, 0, 0, prop);
  const riders = k.dolls.map((d, i) => { const m = Dolls.model(d.doll, d.wear); m.scale.setScalar(.72); m.rotation.y = .2; sub.add(m); return m; });
  const glass = ball(1.5, 0xffffff, 0, 1.25, 0, sub, false); glass.scale.set(1.15, 1, .85);
  glass.material = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .13, depthWrite: false }); glass.receiveShadow = false;
  const beam = group(sub, 0, -.6, .3), LONG = 9.5;
  const cg = new T.ConeGeometry(1.9, LONG, 30, 1, true); cg.translate(0, -LONG / 2, 0);
  beam.add(new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide })));
  const spot = new T.SpotLight(0xfff0b8, 0, 18, .26, .4, 1.2); s.add(spot, spot.target);
  const lamp = new T.PointLight(0xffe0a0, 0, 7, 1.4); s.add(lamp);
  beam.visible = false;

  /* ---------- 海面、氣泡、兩旁的珊瑚 ---------- */
  const surface = group(s, 0, 2.1, 0);
  const water = new T.Mesh(new T.BoxGeometry(80, 40, .1), new T.MeshBasicMaterial({ color: 0x49bfe6 })); water.position.set(0, -20.2, -9); surface.add(water);
  for (let i = 0; i < 16; i++) { const w = ball(1.5, 0xe4faff, -20 + i * 2.7, -.2, -8.4, surface, false); w.scale.set(1.2, .18, .3); }
  const bubbles = Array.from({ length: 34 }, () => { const b = ball(rnd(.08, .26), 0xd8f6ff, rnd(-11, 11), rnd(-9, 9), rnd(-6, 2), s, false); b.material = new T.MeshLambertMaterial({ color: 0xe8fbff, transparent: true, opacity: .55 }); b.userData.v = rnd(1.2, 2.6); return b; });
  const reef = Array.from({ length: 14 }, (_, i) => {
    const side = i % 2 ? 1 : -1, g = group(s, side * rnd(10.4, 12), -9 + Math.floor(i / 2) * 3, -3), hue = [0xff8fa8, 0xffb060, 0xc79bff, 0x6fd0b0][i % 4];
    ball(1.7, 0x5a6f98, side * .9, 0, -.4, g); for (let j = 0; j < 3; j++) ball(.5 - j * .1, hue, -side * (.2 + j * .35), .3 + j * .5, .6, g);
    return g;
  });

  /* ---------- 畫面上的按鈕 ---------- */
  const ui = document.createElement('div'); ui.className = 'dive-ui'; host.appendChild(ui);
  ui.innerHTML = '<div class="dl"></div><div class="dr"></div>';
  const L = ui.firstChild, R = ui.lastChild, hold = { drive: 0, aim: 0 };
  function pad(el, title, list) {
    el.innerHTML = `<small>${title}</small><div></div>`;
    for (const [text, fn, cls] of list) {
      const b = document.createElement('button'); b.textContent = text; if (cls) { b.className = 'note'; b.style.background = cls; }
      b.addEventListener('pointerdown', e => { e.preventDefault(); fn(1, b); });
      for (const x of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(x, () => fn(0, b));
      el.lastChild.appendChild(b);
    }
  }
  const steer = (what, v) => on => { if (on) hold[what] = v; else if (hold[what] === v) hold[what] = 0; };
  const who = ['左邊的人', '右邊的人'];
  const KEYS = { a: ['drive', -1], d: ['drive', 1], ArrowLeft: ['aim', -1], ArrowRight: ['aim', 1] };
  const key = e => {
    const m = KEYS[e.key]; if (m) { if (e.type === 'keydown') hold[m[0]] = m[1]; else if (hold[m[0]] === m[1]) hold[m[0]] = 0; }
    if (e.type === 'keydown' && e.key === ' ') { e.preventDefault(); puff(); }
    if (e.type === 'keydown' && +e.key >= 1 && +e.key <= 4) sing(+e.key - 1);
  };
  addEventListener('keydown', key); addEventListener('keyup', key);

  /* ---------- 狀態 ---------- */
  let t = 0, phase = 'board', since = 0, count = 0, over = false, x = 0, aim = 0, hurt = 0, fall = 0, tint = AIR, bright = 2.2, lightOn = false;
  const things = [], rings = [];
  const go = p => { phase = p; since = t; hold.drive = hold.aim = 0; };
  const gain = n => { count = Math.max(0, count + n); on.star(count, n); };
  const drop = o => { s.remove(o.g); o.g.traverse(m => m.geometry && m.geometry.dispose()); things.splice(things.indexOf(o), 1); };

  function jelly() {
    const g = group(s, rnd(-6.5, 6.5), -9, 0), hue = [0xff9ad0, 0xc79bff, 0xffb48a][Math.floor(rnd(0, 3))];
    dome(.85, hue, 0, 0, 0, g); face(g, 0, .3, .82, .5);
    const legs = [-.5, -.17, .17, .5].map(q => { const l = mesh(new T.CapsuleGeometry(.08, .7, 4, 8), hue, q, -.5, 0, g); return l; });
    things.push({ kind: 'jelly', g, r: 1.75, x: g.position.x, sway: rnd(.4, 1.3), at: rnd(0, 6), legs });
  }
  let pearls = 0;
  function pearl() {
    const lv = Meteor.lv(), rare = lv > 1 && ++pearls % (lv > 3 ? 2 : 3) === 0, g = group(s, rnd(-6.5, 6.5), -9, 0); ball(.42, rare ? 0xff9ade : 0xfff6ff, 0, 0, 0, g); ball(.12, 0xffffff, .15, .18, .36, g);
    const halo = mesh(new T.TorusGeometry(.62, .06, 8, 28), 0xffe14d, 0, 0, 0, g); halo.material = new T.MeshBasicMaterial({ color: rare ? 0x7fe6ff : 0xffe14d });
    things.push({ kind: 'pearl', worth: rare ? 3 : 1, g, r: 1.9, x: g.position.x, sway: .2, at: 0 });
  }
  /* 泡泡砲：把附近的水母輕輕推開 */
  let ready = 0, lastBeat = -1;
  function puff() {
    if (phase !== 'shallow' || t < ready) return;
    ready = t + 1.6; beep(300, .15); beep(500, .2, .08);
    const m = mesh(new T.TorusGeometry(1, .12, 10, 40), 0xffffff, x, sub.position.y - .4, .4, s, false); m.material = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 });
    rings.push({ m, at: t });
  }

  /* ---------- 鯨魚的歌 ---------- */
  const NOTES = [[523, 0xff6b8b, '🔴'], [659, 0xffc21f, '🟡'], [784, 0x4aa8e8, '🔵'], [1047, 0x5fc46a, '🟢']];
  let whale, song = [], sung = 0, listening = false, tries = 0;
  function makeWhale() {
    const g = group(s, 15, -3.4, -1);
    const orb = (r, h, a, b, z) => mesh(new T.SphereGeometry(r, 72, 56), h, a, b, z, g);
    orb(2.7, 0x4f86c8, 0, 0, 0).scale.set(1.55, .95, .9); orb(2.4, 0xdff0ff, -.3, -.75, .35).scale.set(1.45, .7, .85);
    face(g, -2.1, .15, 2.35, 1.2);
    const tail = group(g, 3.9, .3, 0); for (const q of [-1, 1]) { const f = ball(1, 0x4f86c8, .8, .75 * q, 0, tail); f.scale.set(1.2, .45, .4); f.rotation.z = q * .75; }
    const horn = ball(.75, 0xffffff, -.6, 3.1, .6, g, false); horn.material = new T.MeshBasicMaterial({ color: 0xffffff }); horn.visible = false;
    return { g, tail, horn };
  }
  const padsLit = n => ui.querySelectorAll('.note').forEach((b, i) => b.classList.toggle('lit', i === n));
  function playSong() {
    listening = false; sung = 0;
    const mine = song;
    song.forEach((n, i) => setTimeout(() => {
      if (over || mine !== song) return;
      beep(NOTES[n][0] / 2, .5, 0, 'sine', .3); beep(NOTES[n][0], .5, 0, 'triangle', .12);
      whale.horn.visible = true; whale.horn.material.color.set(NOTES[n][1]); whale.horn.userData.at = t; padsLit(n);
      setTimeout(() => { whale.horn.visible = false; padsLit(-1); }, 480);
    }, 900 + i * 760));
    setTimeout(() => { if (!over && mine === song) { listening = true; if (tries >= 2) padsLit(song[0]); } }, 900 + song.length * 760);
  }
  function sing(n) {
    if (phase !== 'whale' || !listening) return;
    beep(NOTES[n][0], .35, 0, 'triangle', .2); padsLit(-1);
    if (n !== song[sung]) {
      listening = false; tries++; buzz(); say('差一點點，再聽一次喔！', 'dv_again');
      setTimeout(() => { if (!over && phase === 'whale') { song = song.slice(); playSong(); } }, 1500);
      return;
    }
    if (++sung < song.length) { if (tries >= 2) padsLit(song[sung]); return; } // 錯兩次以後會提示
    listening = false; ding(); gain(3); say('鯨魚好開心，讓路給我們囉！', 'dv_whale_ok');
    ui.classList.add('off'); go('bye');
  }

  /* ---------- 深海的發光魚 ---------- */
  const FIND = 5; let found = 0;
  function glowFish() {
    const g = group(s, x > 0 ? rnd(-5.2, -1) : rnd(1, 5.2), rnd(-5, -1.6), 0), hue = [0xff8a3d, 0x5ff0c0, 0xff7fd0, 0xffe14d, 0x7fb8ff][found % 5];
    const m = new T.MeshLambertMaterial({ color: hue, emissive: hue, emissiveIntensity: .1 }), b = ball(.62, hue, 0, 0, 0, g); b.scale.set(1.35, .9, .7); b.material = m;
    const tl = cone(.42, .6, hue, 1, 0, 0, g, 4); tl.rotation.z = Math.PI / 2; tl.scale.z = .4; tl.material = m; face(g, -.3, .08, .42, .5);
    things.push({ kind: 'glow', g, m, x: g.position.x, y: g.position.y, at: rnd(0, 6), seen: 0 });
  }

  /* ---------- 城門：一個大貝殼 ---------- */
  function gate() {
    const g = group(s, 0, -13, -4), lid = group(g, 0, 0, -1);
    for (let i = -4; i <= 4; i++) { const a = i * .2, r = mesh(new T.CapsuleGeometry(.62, 3.6, 6, 14), i % 2 ? 0xffb0c8 : 0xffd0de, Math.sin(a) * 3.1, Math.cos(a) * 3.1, 0, lid); r.rotation.z = -a; }
    ball(4, 0xff9ab8, 0, -.4, 1.2, g).scale.set(1.05, .3, .8); face(g, 0, -.25, 4.4, 1.2);
    const lights = [0xff6b8b, 0xffd23f, 0x6bc5ff, 0x8fdc6a, 0xc79bff, 0xffa64d].map((h, i) => { const b = ball(.45, h, -7.5 + i * 3, 1.2 + (i % 2) * 1.3, 2, g, false); b.material = new T.MeshBasicMaterial({ color: 0x26324f }); b.userData.hue = h; return b; });
    const sign = label('🫧 泡泡海底城', false, 0xff7fa8); sign.material.map.repeat.y = .64; sign.material.map.offset.y = .36; sign.scale.set(6.4, 1.32, 1); sign.position.set(0, 9.9, 1); sign.visible = false; g.add(sign);
    return { g, lid, lights, sign };
  }
  let door;

  function begin(p) {
    if (p === 'shallow') {
      say('一個人開船，一個人放泡泡！躲開水母，撿珍珠！', 'dive1');
      pad(L, who[0] + '：開船', [['◀', steer('drive', -1)], ['▶', steer('drive', 1)]]);
      pad(R, who[1] + '：推開水母', [['🫧 泡泡', on => on && puff()]]);
      ui.classList.add('on'); go(p);
    }
    if (p === 'whale') {
      things.slice().forEach(drop); whale = makeWhale(); go(p);
      say('大鯨魚在唱歌！記住順序，一起唱回去！', 'dive2');
      const note = n => [NOTES[n][2], on => on && sing(n), '#' + NOTES[n][1].toString(16).padStart(6, '0')];
      pad(L, who[0], [note(0), note(1)]); pad(R, who[1], [note(2), note(3)]);
      // 兩個人的顏色都一定會用到
      song = shuffle([rand(2), 2 + rand(2), rand(4), rand(4), ...[rand(4), rand(4)].slice(0, Math.floor(Meteor.lv() / 2))]); // 第 2、4 級各多記一個音
      setTimeout(() => { if (!over) playSong(); }, 3600);
    }
    if (p === 'dark') {
      s.remove(whale.g); go(p); ui.classList.remove('off'); lightOn = true;
      say('好黑喔！一個人開船，一個人照燈，找出五條發光的魚！', 'dive3');
      pad(L, who[0] + '：開船', [['◀', steer('drive', -1)], ['▶', steer('drive', 1)]]);
      pad(R, who[1] + '：轉燈', [['🔦◀', steer('aim', -1)], ['▶🔦', steer('aim', 1)]]);
      glowFish(); glowFish();
    }
    if (p === 'gate') { things.slice().forEach(drop); ui.classList.remove('on'); lightOn = false; door = gate(); go(p); }
  }

  const trip = {
    scene: s, cam: c, dive: true,
    // 直接點畫面也可以：深海是把燈照過去
    tap(px, py) {
      if (phase === 'dark') { const v = new T.Vector3(px, py, .5).unproject(c).sub(c.position), p = c.position.clone().addScaledVector(v, -c.position.z / v.z); aim = Math.max(-1.45, Math.min(1.45, Math.atan2(p.x - x, Math.max(.05, sub.position.y - .6 - p.y)))); }
      else on.tap();
    },
    cleanup() { over = true; ui.remove(); removeEventListener('keydown', key); removeEventListener('keyup', key); },
    finish() { if (over) return; over = true; on.done(count); },
    debug: { state: () => ({ phase, x, aim, count, found, listening, next: song[sung], subY: sub.position.y, things }), hold, sing, puff },
    step(now, dt) {
      if (over) return;
      t += dt; const p = t - since, fade = host.querySelector('#fade');
      if (t > .1 && fade.lit !== prop) { fade.lit = prop; fade.classList.remove('on'); }
      prop.rotation.x = t * 14;

      /* 流程 */
      if (phase === 'board') { tint = down ? AIR : CITY; if (p > 3.2) { on.engine(); go(down ? 'sink' : 'rise'); } }
      if (phase === 'sink') { fall = 1; tint = SHALLOW; if (p > 2) begin('shallow'); }
      if (phase === 'shallow') {
        fall = 1; tint = p > 14 ? MID : SHALLOW;
        if (p > 2.5 && p < 21) { // 每隔一下出現一個，越下面越密
          const beat = Math.floor((p - 2.5) / Math.max(.75, 1.05 - p * .012) * (1 + .07 * (Meteor.lv() - 1)));
          if (beat !== lastBeat) { lastBeat = beat; beat % 2 ? jelly() : pearl(); }
        }
        if (p > 25) begin('whale');
      }
      if (phase === 'whale') { fall = .25; tint = MID; whale.g.position.x += (0 - whale.g.position.x) * Math.min(1, dt * 1.6); }
      if (phase === 'bye') { fall = .5; whale.g.position.x -= dt * (3 + p * 6); whale.g.rotation.z = Math.sin(p * 5) * .12; if (p > 3) begin('dark'); }
      if (phase === 'dark') {
        fall = .35; tint = DEEP; bright = .16;
        aim = Math.max(-1.45, Math.min(1.45, aim + hold.aim * dt * 1.5));
        if (found >= FIND || p > 75) { say('到了！泡泡海底城！', 'dive4'); begin('gate'); }
      }
      if (phase === 'gate') {
        fall = .4; door.g.position.y += (-4.2 - door.g.position.y) * Math.min(1, dt * 1.3); x += (0 - x) * dt * 2;
        if (p > 2.2) { tint = CITY; bright = 2; door.lid.rotation.x += (-.95 - door.lid.rotation.x) * dt * 2; door.sign.visible = true; }
        door.lights.forEach((b, i) => { if (p > 2.2 + i * .28 && !b.userData.lit) { b.userData.lit = true; b.material.color.set(b.userData.hue); beep(523 + i * 90, .25, 0, 'triangle', .15); } });
        if (p > 5.6) fade.classList.add('on'); if (p > 6.2) return this.finish();
      }
      if (phase === 'rise') { fall = -1.6; tint = p < 3 ? MID : p < 6 ? SHALLOW : AIR; if (p > 7.4) fade.classList.add('on'); if (p > 8) return this.finish(); }

      /* 開船 */
      if (['shallow', 'whale', 'dark'].includes(phase)) x = Math.max(-7, Math.min(7, x + hold.drive * dt * 7.5));
      const y0 = phase === 'board' ? 2.6 : phase === 'whale' || phase === 'bye' ? 3.4 : phase === 'dark' ? 2.2 : 2;
      sub.position.x = x; sub.position.y += (y0 + Math.sin(t * 2) * .12 - sub.position.y) * Math.min(1, dt * 3);
      hurt = Math.max(0, hurt - dt); sub.rotation.z = -hold.drive * .12 + Math.sin(t * 26) * hurt * .25;
      riders.forEach((m, i) => {
        const b = clamp((t - .5 - i * .8) / .9); // 從上面跳進玻璃罩
        m.position.set((i ? .62 : -.62) * (riders.length > 1 ? 1 : 0), .25 + (1 - b) * (1 - b) * 9, .1);
        m.userData.arms.forEach((a, q) => a.rotation.z = (q ? 1 : -1) * (hurt ? 2.7 : 2.1 + Math.sin(t * 6 + i + q) * .35));
      });
      glass.visible = t > 2.3 || !down;

      /* 會動的背景 */
      surface.position.y = down ? 2.1 + (phase === 'board' ? 0 : phase === 'sink' ? p * p * 4 : 60) : phase === 'rise' && p > 5.4 ? Math.max(2.1, 12 - (p - 5.4) * 5) : 60;
      for (const b of bubbles) { b.position.y += dt * (b.userData.v + fall * 1.5); if (b.position.y > 9) b.position.y = -9; if (b.position.y < -9.5) b.position.y = 9; b.visible = phase !== 'board' || !down; }
      for (const g of reef) { g.position.y += dt * fall * 2.2; if (g.position.y > 11) g.position.y -= 21; if (g.position.y < -11) g.position.y += 21; g.visible = phase !== 'board' || !down; }
      s.background.lerp(tint, Math.min(1, dt * 1.3));
      if (phase !== 'dark' && phase !== 'gate') bright = 2.2;
      sky.intensity += (bright - sky.intensity) * Math.min(1, dt * 1.6); sun.intensity = sky.intensity * .55;

      /* 水母、珍珠 */
      for (const o of things.slice()) {
        if (o.kind === 'glow') continue;
        o.g.position.y += dt * 3.1; o.g.position.x = o.x + Math.sin(t * 1.4 + o.at) * o.sway;
        if (o.push) { o.x += o.push * dt * 9; }
        if (o.legs) o.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 5 + i) * .35); else o.g.rotation.y = t * 2;
        const dx = o.g.position.x - x, dy = o.g.position.y - sub.position.y;
        if (!o.hit && !o.push && Math.abs(dx) < (o.legs ? 2.2 : 2.6) && Math.abs(dy) < (o.legs ? 1.1 : 1.8)) {
          o.hit = true;
          if (o.legs) { hurt = .9; o.push = Math.sign(dx) || 1; beep(180, .3, 0, 'sawtooth', .1); if (count) gain(-1); }
          else { gain(o.worth); drop(o); continue; }
        }
        if (o.g.position.y > 9.5) drop(o);
      }
      for (const r of rings.slice()) {
        const q = (t - r.at) / .6; r.m.scale.setScalar(1 + q * 4.2); r.m.material.opacity = .8 * (1 - q);
        for (const o of things) if (o.legs && !o.push && Math.hypot(o.g.position.x - r.m.position.x, o.g.position.y - r.m.position.y) < 1.2 + q * 4.2) o.push = Math.sign(o.g.position.x - r.m.position.x) || 1;
        if (q >= 1) { s.remove(r.m); rings.splice(rings.indexOf(r), 1); }
      }
      const pb = R.querySelector('button'); if (phase === 'shallow' && pb) pb.style.opacity = t < ready ? .4 : 1;
      if (whale) { whale.tail.rotation.y = Math.sin(t * 2.5) * .4; whale.g.position.y = -3.4 + Math.sin(t * 1.2) * .2; if (whale.horn.visible) whale.horn.scale.setScalar(1 + Math.sin((t - whale.horn.userData.at) * 6) * .35); }

      /* 探照燈 */
      beam.visible = lightOn; beam.rotation.z = aim - sub.rotation.z;
      spot.intensity = lightOn ? 40 : 0; lamp.intensity = lightOn ? 14 : 0;
      const bx = x, by = sub.position.y - .6; spot.position.set(bx, by, .8); spot.target.position.set(bx + Math.sin(aim) * 6, by - Math.cos(aim) * 6, 0); lamp.position.set(bx, by + 2.4, 3.2);
      if (phase === 'dark') for (const o of things.slice()) {
        o.g.position.set(o.x + Math.sin(t * .7 + o.at) * (.8 + .2 * (Meteor.lv() - 1)), o.y + Math.sin(t * 1.3 + o.at) * .25, 0);
        const dx = o.g.position.x - bx, dy = by - o.g.position.y, lit = Math.hypot(dx, dy) < LONG && Math.abs(Math.atan2(dx, dy) - aim) < .24;
        o.seen = lit ? o.seen + dt : Math.max(0, o.seen - dt * 2);
        o.m.emissiveIntensity = o.got ? 1 : .13 + Math.sin(t * 2 + o.at) * .06 + o.seen * 1.4;
        o.g.scale.setScalar(1 + o.seen * .5);
        if (o.seen > .45) { found++; gain(Meteor.lv() > 3 ? 2 : 1); drop(o); if (found + things.length < FIND) glowFish(); }
      }

      const far = Math.max(1, 1.45 / c.aspect); c.position.set(0, .3, 26 * far); c.lookAt(0, .3, 0);
    },
  };
  window.diveDebug = trip.debug;
  return trip;
}
