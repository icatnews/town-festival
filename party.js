/* 派對大亂鬥：2–4 人輪流丟骰子走棋盤。踩到什麼就玩什麼，每一回合最後全家一起搶答。
   單人挑戰和對決借用各間店的題目（game.js 的 finish 會呼叫 Party.step） */
'use strict';
const Party = (() => {
  const COL = ['#2f86d6', '#e0556b', '#3fa35a', '#e08a1e'], N = 24, PRICE = 10, SMALL = 60;
  const el = $('party'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const TILE = {
    home: ['🏁', '起點'], coin: ['🪙', '金幣 +3'], quiz: ['❓', '挑戰'], duel: ['⚔️', '對決'], chest: ['🎁', '寶箱'], warp: ['🌀', '傳送'], trap: ['🌧️', '下雨 −3'],
  };
  let S = null, done = null;
  const api = { on: false };
  const cfg = () => store.pp || (store.pp = Array.from({ length: 4 }, (_, i) => i < 2 ? { doll: store.setup[i].doll, level: store.setup[i].level, name: store.setup[i].name } : { doll: i + 1, level: i - 1, name: '' }));
  const keyAt = (s, i) => s.name || `第${i + 1}位`;
  const wearAt = p => record(p.key).wear || {};
  const pic = (p, mood) => Dolls.kid(p.doll, wearAt(p), mood);
  const best = (list, f) => { const m = Math.max(...list.map(f)); return list.filter(x => f(x) === m); };
  const last2 = () => S.round > S.rounds - 2;

  /* ---------- 選人 ---------- */
  let count = 2, rounds = 5;
  function open() {
    run++; api.on = api.ended = false; $('end').classList.remove('pt'); boss = sprint = kraken = false; markSprint(); show('party'); $('round').textContent = ''; $('mai').src = Dolls.mai('cheer');
    say('派對大亂鬥！今天有幾個人要玩？', 'pt_hi'); drawSetup();
  }
  function drawSetup() {
    const list = cfg().slice(0, count);
    el.innerHTML = `<div class="pt-set"><div class="pt-row"><b>幾個人玩？</b>${[2, 3, 4].map(n => `<button data-n="${n}" class="${n === count ? 'on' : ''}">${n} 人</button>`).join('')}<b class="gap">玩多久？</b>${[[3, '短'], [5, '中'], [8, '長']].map(([r, t]) => `<button data-r="${r}" class="${r === rounds ? 'on' : ''}">${t}（${r} 回合）</button>`).join('')}</div>
      <div class="pt-who">${list.map((s, i) => `<section style="--c:${COL[i]}" data-i="${i}"><div class="pt-doll"><button data-a="prev" aria-label="上一個">◀</button><img alt="玩偶"><button data-a="next" aria-label="下一個">▶</button></div><input maxlength="6" placeholder="第 ${i + 1} 位的名字" value="${esc(s.name)}"><button data-a="level">${TIERS[s.level]}</button><button data-a="closet" class="closet">👗 衣櫃</button></section>`).join('')}</div>
      <p class="note">每個人都選自己的難度，大人小孩一起玩才公平。</p>
      <div class="pt-row">${store.party ? `<button data-a="resume" class="pt-resume">⏯️ 接著玩上次的（第 ${store.party.round} 回合）</button>` : ''}<button data-a="go" class="go">🎲 派對開始！</button></div></div>`;
    list.forEach((s, i) => { const d = { doll: s.doll, key: keyAt(s, i) }; el.querySelector(`[data-i="${i}"] img`).src = pic(d); });
  }
  el.addEventListener('input', e => { const x = e.target.closest('[data-i]'); if (!x) return; const i = +x.dataset.i, s = cfg()[i]; s.name = e.target.value.trim(); save(); x.querySelector('img').src = pic({ doll: s.doll, key: keyAt(s, i) }); });
  el.addEventListener('click', e => {
    const b = e.target.closest('.pt-set button'); if (!b) return;
    unlock(); beep(660, .08);
    const card = b.closest('[data-i]'), a = b.dataset.a;
    if (b.dataset.n) { count = +b.dataset.n; return drawSetup(); }
    if (b.dataset.r) { rounds = +b.dataset.r; return drawSetup(); }
    if (a === 'go') return begin();
    if (a === 'resume') { S = store.party; return play(); }
    const i = +card.dataset.i, s = cfg()[i];
    if (a === 'prev' || a === 'next') s.doll = (s.doll + (a === 'next' ? 1 : Dolls.count - 1)) % Dolls.count;
    if (a === 'level') s.level = (s.level + 1) % 4;
    if (a === 'closet') return Wardrobe.open(keyAt(s, i), record(keyAt(s, i)), s.doll, drawSetup);
    save(); drawSetup();
  });

  /* ---------- 開始、接著玩 ---------- */
  function begin() {
    const bag = shuffle([...'qqqqqqq'].map(() => 'quiz').concat(Array(4).fill('duel'), Array(5).fill('coin'), Array(4).fill('chest'), Array(2).fill('trap'), ['warp']));
    const used = {};
    S = { round: 1, rounds, turn: 0, tiles: ['home', ...bag], crown: 8 + rand(9), shops: [], used: [], games: [], players: cfg().slice(0, count).map((s, i) => {
      let name = keyAt(s, i); const key = name; used[name] = (used[name] || 0) + 1; if (used[name] > 1) name += used[name]; // 同名的話加上號碼
      return { i, name, key, doll: s.doll, level: s.level, pos: 0, coins: 10, crowns: 0, right: 0, quick: 0, steps: 0, gold: 0, lens: {}, winsBy: {}, triesBy: {} };
    }) };
    play();
  }
  async function play() {
    run++; api.on = true; board();
    if (S.round === 1 && !S.turn) { say('走到皇冠，用十個金幣換！皇冠最多的人贏！', 'pt_rule'); await talked(2600); }
    for (;;) {
      while (S.turn < S.players.length) { await turn(S.players[S.turn]); S.turn++; keep(); }
      await everyone();
      if (S.round >= S.rounds) return finale();
      S.round++; S.turn = 0; keep(); board();
      if (S.round === S.rounds - 1 || (S.rounds < 3 && S.round === 1)) { say('最後兩回合！金幣變兩倍！', 'pt_last'); fanfare(); await talked(2600); }
    }
  }
  const keep = () => { store.party = S; save(); };

  /* ---------- 棋盤 ---------- */
  // 24 格繞一圈：上 8、右 4、下 8、左 4
  const spot = i => { const x = k => 6.5 + k * 12.43, y = k => 14 + k * 15.1; return i < 8 ? [x(i), y(0)] : i < 12 ? [x(7), y(i - 7)] : i < 20 ? [x(19 - i), y(5)] : [x(0), y(24 - i)]; };
  function board() {
    show('party'); $('mai').src = Dolls.mai();
    $('round').textContent = `第 ${S.round} / ${S.rounds} 回合`;
    el.innerHTML = `<div class="pt-board"><i class="pt-road"></i>${S.tiles.map((t, i) => { const [x, y] = spot(i); return `<div class="pt-tile t-${t}" data-t="${i}" style="left:${x}%;top:${y}%"><b>${TILE[t][0]}</b><small>${TILE[t][1]}</small></div>`; }).join('')}<div class="pt-crown">👑</div>
      ${S.players.map(p => `<img class="pt-token" data-p="${p.i}" alt="" src="${pic(p)}" style="--c:${COL[p.i]}">`).join('')}
      <div class="pt-mid"><div class="pt-now"></div><div class="pt-scores"></div></div></div>`;
    for (const p of S.players) seat(p);
    const [x, y] = spot(S.crown), c = el.querySelector('.pt-crown'); c.style.left = x + '%'; c.style.top = y + '%';
    scores();
  }
  function seat(p) {
    const t = el.querySelector(`[data-p="${p.i}"]`), [x, y] = spot(p.pos), k = p.i - (S.players.length - 1) / 2;
    t.style.left = `calc(${x}% + ${k * 2.3}vw)`; t.style.top = y + '%'; t.style.zIndex = 10 + p.i;
  }
  function scores() {
    const top = best(S.players, p => p.crowns * 1000 + p.coins);
    el.querySelector('.pt-scores').innerHTML = S.players.map(p => `<div style="--c:${COL[p.i]}" class="${S.players[S.turn] === p ? 'on' : ''}"><img alt="" src="${pic(p)}"><span><b>${esc(p.name)}${top.length === 1 && top[0] === p ? ' 🥇' : ''}${p.gold ? ' 🎲' : ''}</b><em>👑 ${p.crowns}　🪙 ${p.coins}</em></span></div>`).join('');
  }
  const now = html => { el.querySelector('.pt-now').innerHTML = html; };
  function pay(p, n) {
    const real = Math.max(-p.coins, n); p.coins += real; scores();
    const t = el.querySelector(`[data-p="${p.i}"]`); if (!t || !real) return real;
    const f = document.createElement('b'); f.className = 'pt-fly'; f.textContent = `${real > 0 ? '+' : '−'}${Math.abs(real)} 🪙`; f.style.left = t.style.left; f.style.top = t.style.top; el.querySelector('.pt-board').appendChild(f); setTimeout(() => f.remove(), 1500);
    real > 0 ? ding() : buzz(); return real;
  }
  // 等有人按其中一顆按鈕
  const choose = () => new Promise(ok => { const box = el.querySelector('.pt-now'); box.querySelectorAll('[data-k]').forEach(b => press(b, () => { if (box.dataset.shut) return; box.dataset.shut = 1; delete box.dataset.shut; ok(b.dataset.k); })); });
  const message = (p, big, small = '', mood = '') => now(`<img alt="" src="${pic(p, mood)}"><div class="pt-msg"><h2>${big}</h2><p>${small}</p></div>`);

  const FACE = [[0, 0], [0, 180], [0, -90], [0, 90], [-90, 0], [90, 0]]; // 每一面轉到正前方要的角度
  const DOTS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const DIE = `<div class="pt-die"><div>${DOTS.map((d, i) => `<i class="f${i + 1}">${Array.from({ length: 9 }, (_, k) => `<u class="${d.includes(k) ? 'dot' : ''}"></u>`).join('')}</i>`).join('')}</div></div>`;

  async function turn(p) {
    board();
    now(`<img alt="" src="${pic(p, 'cheer')}"><div class="pt-msg"><h2 style="color:${COL[p.i]}">輪到 ${esc(p.name)}！</h2>${p.gold ? `<p>你有黃金骰子，想走幾步自己選！</p><div class="pt-pick">${[1, 2, 3, 4, 5, 6].map(n => `<button data-k="${n}">${n}</button>`).join('')}</div>` : `<button data-k="0" class="go pt-roll">🎲 丟骰子</button>`}</div>${DIE}`);
    say(`輪到 ${p.name} 了！丟骰子！`, 'pt_turn');
    const pick = +await choose(); unlock();
    if (pick) p.gold--;
    const n = pick || 1 + rand(6);
    el.querySelectorAll('.pt-now button').forEach(b => b.disabled = true);
    const cube = el.querySelector('.pt-die>div'), [rx, ry] = FACE[n - 1];
    cube.style.transform = `rotateX(${rx + 720}deg) rotateY(${ry + 1080}deg)`;
    for (let i = 0; i < 6; i++) beep(300 + rand(300), .06, i * .13, 'square', .05);
    await wait(1150); beep(900, .2);
    message(p, `走 ${n} 步！`, '');
    for (let i = 0; i < n; i++) {
      p.pos = (p.pos + 1) % N; p.steps++; seat(p); hop(p); beep(440 + i * 60, .1);
      await wait(360);
      if (!p.pos) { pay(p, 5); say('經過起點，金幣加五！', 'pt_home'); await wait(700); }
      if (p.pos === S.crown) await buy(p);
    }
    await wait(350); await land(p);
  }
  function hop(p) { const t = el.querySelector(`[data-p="${p.i}"]`); t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); }
  async function buy(p) {
    if (p.coins < PRICE) { message(p, '👑 皇冠在這裡！', `要 ${PRICE} 個金幣，還差 ${PRICE - p.coins} 個`, 'sad'); say('金幣還不夠，下次再來拿皇冠！', 'pt_poor'); return talked(2200); }
    pay(p, -PRICE); p.crowns++; fanfare(); scores();
    message(p, '👑 拿到皇冠！', `用 ${PRICE} 個金幣換的`, 'cheer'); say('太棒了！換到一頂皇冠！', 'pt_crown');
    const c = el.querySelector('.pt-crown'); c.classList.add('won'); await talked(2400);
    let to; do to = 1 + rand(N - 1); while ([to, to + N].every(x => (x - p.pos + N) % N < 6) || to === p.pos); // 新的皇冠不會太近
    S.crown = to; const [x, y] = spot(to); c.classList.remove('won'); c.style.left = x + '%'; c.style.top = y + '%'; await wait(900);
  }

  /* ---------- 踩到格子 ---------- */
  async function land(p) {
    const kind = S.tiles[p.pos], x2 = last2() ? 2 : 1, others = S.players.filter(q => q !== p);
    if (kind === 'home') { message(p, '🏁 回到起點', '休息一下！', 'cheer'); return wait(1200); }
    if (kind === 'coin') { message(p, `🪙 金幣 +${3 * x2}`, '', 'cheer'); pay(p, 3 * x2); return wait(1300); }
    if (kind === 'trap') { message(p, '🌧️ 下雨了！', '掉了幾個金幣', 'sad'); pay(p, -3); say('哎呀下雨了，掉了幾個金幣！', 'pt_trap'); return talked(1700); }
    if (kind === 'warp') {
      message(p, '🌀 咻——傳送！', '會飛到哪裡呢？'); say('咻！傳送到別的格子！', 'pt_warp'); beep(300, .5, 0, 'sawtooth', .06); await talked(1300);
      let to; do to = 1 + rand(N - 1); while (to === p.pos || to === S.crown); p.pos = to; seat(p); hop(p); return wait(1100);
    }
    if (kind === 'chest') return chest(p, others, x2);
    if (kind === 'quiz') {
      message(p, '❓ 挑戰時間！', `答對拿 ${6 * x2} 個金幣`); say('挑戰時間！答對就有金幣！', 'pt_quiz'); await talked(1700);
      const [r] = await ask([p]); board();
      message(p, r.ok ? '✅ 答對了！' : '💪 下次一定可以', r.ok ? '' : '勇敢挑戰，也有 1 個金幣', r.ok ? 'cheer' : ''); pay(p, r.ok ? 6 * x2 : 1); return wait(1600);
    }
    // 對決：自己選對手
    let q = others[0];
    say('對決時間！選一個對手！', 'pt_duel');
    if (others.length > 1) {
      now(`<div class="pt-msg"><h2>⚔️ ${esc(p.name)} 想跟誰對決？</h2><div class="pt-pick">${others.map(o => `<button data-k="${o.i}" style="--c:${COL[o.i]}"><img alt="" src="${pic(o)}">${esc(o.name)}</button>`).join('')}</div></div>`);
      q = S.players[+await choose()];
    }
    message(p, `⚔️ ${esc(p.name)} 對 ${esc(q.name)}`, `一樣的題目，自己的難度。贏的人 ${8 * x2} 個金幣！`); await talked(2000);
    const [a, b] = await ask([p, q]); board();
    const win = a.ok && b.ok ? (a.perItem <= b.perItem ? p : q) : a.ok ? p : b.ok ? q : null, lose = win === p ? q : p;
    if (!win) { message(p, '🤝 平手！', '兩個人都有 1 個金幣'); pay(p, 1); pay(q, 1); }
    else { message(win, `🏆 ${esc(win.name)} 贏了！`, a.ok && b.ok ? '兩個都答對，比較快的人贏！' : '', 'cheer'); pay(win, 8 * x2); pay(lose, a.ok && b.ok ? 3 : 1); }
    return wait(2000);
  }
  async function chest(p, others, x2) {
    say('打開寶箱！會是什麼呢？', 'pt_chest'); message(p, '🎁 打開寶箱…', '會是什麼呢？'); await talked(1700);
    const rich = best(others, o => o.coins)[0], far = pickOne(others);
    const list = ['coins', 'dice', 'swap', 'rain']; if (rich.coins >= 4) list.push('magnet');
    const k = pickOne(list);
    if (k === 'coins') { message(p, '🪙 一大袋金幣！', `+${7 * x2}`, 'cheer'); pay(p, 7 * x2); }
    if (k === 'dice') { p.gold++; scores(); message(p, '🎲 黃金骰子！', '下一次可以自己選走幾步，去拿皇冠吧！', 'cheer'); ding(); }
    if (k === 'swap') { message(p, '🔄 交換位置！', `和 ${esc(far.name)} 換位置`); [p.pos, far.pos] = [far.pos, p.pos]; seat(p); seat(far); hop(p); hop(far); ding(); }
    if (k === 'rain') { message(p, '🎉 大家都有！', '每個人 +3 金幣', 'cheer'); for (const o of S.players) pay(o, 3); }
    if (k === 'magnet') { message(p, '🧲 金幣磁鐵！', `從 ${esc(rich.name)} 那裡吸來 4 個`, 'cheer'); pay(rich, -4); pay(p, 4); }
    return wait(2400);
  }

  /* ---------- 借用各店的題目 ---------- */
  const shopList = () => Object.keys(SHOPGAMES).filter(k => !SHOPGAMES[k].lab && SHOPGAMES[k].limit <= SMALL);
  async function ask(list) {
    if (!S.shops.length) S.shops = shuffle(shopList());
    const id = S.shops.pop(); if (!S.used.includes(id)) S.used.push(id);
    shop = SHOPGAMES[id]; event = 'normal'; round++; players = list.length;
    P = list.map((q, i) => {
      const li = Math.min(q.level, shop.levels.length - 1), level = shop.levels[li];
      return { i, name: q.name, key: q.key, li, lens: {}, winsBy: {}, triesBy: {}, right: 0, doll: q.doll, level, len: q.lens[id] ?? level.start, score: 0, top: 0, wear: wearAt(q), streak: 0, item: null, col: COL[q.i], miss: 0, got: 0, done: false, ok: false, lock: false, asking: false, tip: '', lesson: '' };
    });
    $('mai').src = Dolls.owner(shop.host); $('game').classList.remove('kraken'); show('game'); halves();
    for (const p of P) { p.el.querySelector('small').textContent = `${shop.name}　${shop.level(p)}`; p.el.querySelector('.pts').textContent = ''; }
    shop.prepare(P, event);
    for (const p of P) p.stage.innerHTML = `<span>${shop.name}<br><small>${shop.desc}</small></span>`;
    say(...shop.intro); await talked(2600);
    if (shop.present) await shop.present(P, event);
    say(...shop.go);
    const t = performance.now(), end = new Promise(ok => done = ok);
    for (const p of P) { p.t0 = t; p.asking = true; shop.ask(p, event); }
    later(shop.limit * 1000, () => { for (const p of P) if (!p.done) finish(p, false); });
    await end;
    list.forEach((q, i) => {
      const p = P[i]; q.lens[id] = Math.max(shop.min, Math.min(9, p.len + (p.ok ? 1 : -1)));
      q.triesBy[id] = (q.triesBy[id] || 0) + 1;
      if (p.ok) { q.right++; q.winsBy[id] = (q.winsBy[id] || 0) + 1; if (p.tip) p.stage.innerHTML = `<span>✅ 成功！<br><small>${p.tip}</small></span>`; }
    });
    const res = P.map(p => ({ ok: p.ok, perItem: p.perItem }));
    await wait(1600); const learn = P.filter(p => !p.ok && p.lesson); if (learn.length) await lessonWait(learn, 8000);
    return res;
  }
  const step = () => { if (P.every(p => p.done) && done) { const f = done; done = null; f(); } };

  /* ---------- 全家一起玩 ---------- */
  const FRUIT = ['🍓', '🍌', '🍇', '🍊', '🍉', '🥝', '🍒', '🍍'], ZOO = ['🐶', '🐱', '🐰', '🐼', '🦊', '🐸', '🐷', '🐥', '🐨', '🦁'];
  const some = (a, n) => shuffle([...a]).slice(0, n);
  const near = (v, gaps) => some([...new Set(gaps.flatMap(g => [v + g, v - g]))].filter(x => x >= 0 && x !== v), 3);
  const spread = list => { const cells = some(Array.from({ length: 28 }, (_, i) => i), list.length); return `<div class="pt-field">${list.map((x, i) => `<i style="left:${(cells[i] % 7) * 14 + 1 + rand(4)}%;top:${Math.floor(cells[i] / 7) * 24 + 2 + rand(5)}%">${x}</i>`).join('')}</div>`; };
  // 每一種搶答題：q 題目、clip 語音、html 畫面、a 正確答案、w 三個錯的；look 毫秒 = 先看，之後換成 then
  const QUIZ = {
    sum() { const a = 3 + rand(9), b = 2 + rand(8), c = 1 + rand(Math.min(9, a + b - 1)), v = a + b - c; return { q: '等於多少？', clip: 'pq_sum', html: `<strong>${a} + ${b} − ${c}</strong>`, a: v, w: near(v, [1, 2, 3, 10]) }; },
    count() { const [x, y] = some(FRUIT, 2), n = 5 + rand(6), m = 4 + rand(6); return { q: `有幾個 ${x}？`, clip: 'pq_count', html: spread([...Array(n).fill(x), ...Array(m).fill(y)]), a: n, w: near(n, [1, 2]) }; },
    color() { const C = [['紅', '#e0393e'], ['藍', '#2f6fe0'], ['綠', '#2f9e4f'], ['黃', '#e0a800'], ['紫', '#8a4fd0']], [word, ink, ...r] = shuffle(C); return { q: '這個字是「什麼顏色」寫的？', clip: 'pq_color', html: `<strong style="color:${ink[1]}">${word[0]}</strong>`, a: ink[0], w: [word[0], r[0][0], r[1][0]] }; },
    gone() { const z = some(ZOO, 6), [g, ...rest] = z; return { q: '記住牠們！', clip: 'pq_look', html: `<div class="pt-line">${shuffle([...z]).map(x => `<i>${x}</i>`).join('')}</div>`, look: 4000, q2: '誰不見了？', clip2: 'pq_gone', then: `<div class="pt-line">${shuffle([...rest]).map(x => `<i>${x}</i>`).join('')}</div>`, a: g, w: some(rest, 3) }; },
    most() { const f = some(FRUIT, 4), n = 6 + rand(2); return { q: '哪一種最多？', clip: 'pq_most', html: spread([...Array(n).fill(f[0]), ...Array(n - 1).fill(f[1]), ...Array(n - 2).fill(f[2]), ...Array(3).fill(f[3])]), a: f[0], w: f.slice(1) }; },
    next() { const [a, b, c, d] = some(ZOO, 4), unit = pickOne([[a, b, b], [a, b, c], [a, a, b], [a, b, a, c]]), k = unit.length + 2 + rand(unit.length), row = Array.from({ length: k + 1 }, (_, i) => unit[i % unit.length]), v = row.pop(); return { q: '下一個是誰？', clip: 'pq_next', html: `<div class="pt-line">${row.map(x => `<i>${x}</i>`).join('')}<i>❔</i></div>`, a: v, w: [a, b, c, d].filter(x => x !== v) }; },
    money() { const a = 1 + rand(4), b = 1 + rand(3), c = 1 + rand(4), v = a * 10 + b * 5 + c; return { q: '一共多少元？', clip: 'pq_money', html: `<div class="pt-coins">${[[a, 10], [b, 5], [c, 1]].map(([n, x]) => `<i class="m${x}">${x}</i>`.repeat(n)).join('')}</div>`, a: v, w: near(v, [1, 5, 10]) }; },
    heavy() { const z = some(ZOO, 4), max = rand(2), lines = shuffle([0, 1, 2].map(i => `<p>${z[i]} 比 ${z[i + 1]} 重</p>`)); return { q: max ? '誰最重？' : '誰最輕？', clip: max ? 'pq_heavy' : 'pq_light', html: `<div class="pt-say">${lines.join('')}</div>`, a: max ? z[0] : z[3], w: max ? z.slice(1) : z.slice(0, 3) }; },
  };
  const OPTS = [2, 3, 4, 4], CASH = [8, 5, 3, 2];
  async function everyone() {
    if (!S.games.length) S.games = shuffle(['quick', 'clock', 'balloon']); // 三種輪流
    const g = S.games.pop(), pts = S.players.map(() => 0);
    const INTRO = { quick: ['⚡ 全家搶答', '五題，越快答對分數越高。每題只能按一次！', '全家搶答！越快答對，分數越高！', 'pt_quick'], clock: ['⏱️ 心裡數秒', '時鐘會不見，在心裡數，時間到就按！最接近的人贏。', '時鐘會不見，在心裡數，時間到就按！', 'pt_clock'], balloon: ['🎈 氣球收金幣', '氣球越大金幣越多，可是隨時會破！在破掉以前收手。', '氣球隨時會破，在破掉以前按下去！', 'pt_balloon'] }[g];
    round++; show('party'); $('mai').src = Dolls.mai('cheer');
    el.innerHTML = `<div class="pt-all n${S.players.length}"><div class="pt-ask"><h2>${INTRO[0]}</h2><p>${INTRO[1]}</p></div>${S.players.map(p => `<section data-s="${p.i}" style="--c:${COL[p.i]}"><div class="pt-tag"><img alt="" src="${pic(p)}"><b>${esc(p.name)}</b><span>0</span></div><div class="pt-btns"></div></section>`).join('')}</div>`;
    say(INTRO[2], INTRO[3]); await talked(3400);
    const box = el.querySelector('.pt-ask'), pads = S.players.map(p => el.querySelector(`[data-s="${p.i}"]`));
    const mark = () => pads.forEach((d, i) => d.querySelector('.pt-tag span').textContent = pts[i]);
    if (g === 'quick') await quick(box, pads, pts, mark); else if (g === 'clock') await clock(box, pads, pts, mark); else await balloon(box, pads, pts, mark);
    // 名次換金幣，同分的人拿一樣多
    const x2 = last2() ? 2 : 1, rank = S.players.map((p, i) => pts.filter(v => v > pts[i]).length);
    box.innerHTML = `<h2>🏁 結果</h2>${S.players.map((p, i) => [p, i]).sort((a, b) => rank[a[1]] - rank[b[1]]).map(([p, i]) => `<p class="pt-res"><b>第 ${rank[i] + 1} 名</b> ${esc(p.name)}　+${CASH[rank[i]] * x2} 🪙</p>`).join('')}`;
    pads.forEach((d, i) => { d.className = ''; d.querySelector('img').src = pic(S.players[i], rank[i] ? '' : 'cheer'); d.querySelector('.pt-btns').innerHTML = `<div class="pt-got">${rank[i] ? '👏' : '🏆'}</div>`; });
    S.players.forEach((p, i) => { p.coins += CASH[rank[i]] * x2; if (!rank[i]) p.wonAll = (p.wonAll || 0) + 1; });
    fanfare(); say('大家都好棒！金幣發下去囉！', 'pt_all'); await talked(3600);
  }
  async function quick(box, pads, pts, mark) {
    for (const [no, kind] of some(Object.keys(QUIZ), 5).entries()) {
      const q = QUIZ[kind](), n = ++round; api.answer = q.a; let order = 0, left = S.players.length, end; const over = new Promise(ok => end = ok);
      pads.forEach(d => { d.className = ''; d.querySelector('.pt-btns').innerHTML = ''; });
      box.innerHTML = `<h3>第 ${no + 1} / 5 題</h3><h2>${q.q}</h2><div class="pt-show">${q.html}</div>`; say(q.q, q.clip);
      await wait(q.look || 900);
      if (q.then) { box.querySelector('.pt-show').innerHTML = ''; await wait(500); box.querySelector('h2').textContent = q.q2; box.querySelector('.pt-show').innerHTML = q.then; say(q.q2, q.clip2); }
      pads.forEach((d, i) => {
        const p = S.players[i], opts = shuffle([q.a, ...q.w.slice(0, OPTS[p.level] - 1)]), b = d.querySelector('.pt-btns');
        b.style.setProperty('--k', opts.length); b.innerHTML = opts.map(o => `<button data-v="${o}">${o}</button>`).join('');
        b.querySelectorAll('button').forEach(x => press(x, () => {
          if (d.className || round !== n) return;
          const ok = x.dataset.v === String(q.a); d.className = ok ? 'yes' : 'no'; x.classList.add('mine'); b.querySelectorAll('button').forEach(y => y.disabled = true);
          if (ok) { pts[i] += [4, 3, 2, 1][order++]; p.quick++; ding(); } else buzz();
          mark(); if (!--left) end();
        }));
      });
      later(12000, () => end()); await over; await wait(350);
      round++; pads.forEach(d => d.querySelectorAll('.pt-btns button').forEach(x => { x.disabled = true; if (x.dataset.v === String(q.a)) x.classList.add('right'); }));
      box.querySelector('h2').innerHTML = `答案：${q.a}`; await wait(1500);
    }
  }
  // 一人一顆大按鈕，每人只能按一次
  function bigButtons(pads, label, fn) {
    pads.forEach((d, i) => { d.className = ''; const b = d.querySelector('.pt-btns'); b.style.setProperty('--k', 1); b.innerHTML = `<button class="pt-big">${label}</button>`; press(b.firstChild, () => { if (b.firstChild.disabled) return; b.firstChild.disabled = true; fn(i, d, b.firstChild); }); });
  }
  async function clock(box, pads, pts, mark) {
    for (let no = 1; no <= 2; no++) {
      const goal = 5 + rand(4), at = S.players.map(() => null), n = ++round; let left = S.players.length, end; const over = new Promise(ok => end = ok);
      box.innerHTML = `<h3>第 ${no} / 2 次</h3><h2>數到 <strong>${goal}</strong> 秒就按！</h2><div class="pt-clock">準備…</div>`; pads.forEach(d => { d.className = ''; d.querySelector('.pt-btns').innerHTML = ''; });
      await wait(1800); const t0 = Date.now(), c = box.querySelector('.pt-clock');
      bigButtons(pads, '⏱️ 到了！', (i, d, b) => { at[i] = (Date.now() - t0) / 1000; b.textContent = '👌'; d.className = 'wait'; beep(700, .1); if (!--left) end(); });
      for (let s = 0; s <= 2; s++) later(s * 1000, () => { c.textContent = s; beep(520, .06); }); later(2900, () => c.textContent = '🙈');
      later((goal + 6) * 1000, () => end()); await over; round = n + 1;
      const off = at.map(t => t === null ? 99 : Math.abs(t - goal)), sorted = [...off].sort((a, b) => a - b);
      pads.forEach((d, i) => { const r = sorted.indexOf(off[i]), got = off[i] > 50 ? 0 : Math.max(1, 5 - r * 2) + (off[i] <= .3 ? 2 : 0); pts[i] += got; d.className = r ? '' : 'yes'; d.querySelector('.pt-btns').innerHTML = `<div class="pt-got">${at[i] === null ? '沒有按' : at[i].toFixed(1) + ' 秒'}${off[i] <= .3 ? '<br>🎯 超準！' : ''}</div>`; });
      mark(); c.textContent = goal + ' 秒'; ding(); await wait(3000);
    }
  }
  async function balloon(box, pads, pts, mark) {
    for (let no = 1; no <= 3; no++) {
      const n = ++round, live = S.players.map(() => true), burst = 3 + rand(10); let size = 0;
      box.innerHTML = `<h3>第 ${no} / 3 顆</h3><h2>現在收手有 <strong>0</strong> 分</h2><div class="pt-bal"><i>🎈</i></div>`; await wait(900);
      const b = box.querySelector('.pt-bal i'), h = box.querySelector('strong');
      bigButtons(pads, '✋ 收手！', (i, d, x) => { if (!live[i] || round !== n) return; live[i] = false; pts[i] += size; x.textContent = `+${size}`; d.className = 'yes'; mark(); ding(); });
      while (live.some(Boolean)) {
        await wait(850); size++;
        if (size >= burst) break;
        h.textContent = size; b.style.transform = `scale(${1 + size * .16})`; beep(260 + size * 45, .12);
      }
      round++;
      if (live.some(Boolean)) { b.textContent = '💥'; buzz(); pads.forEach((d, i) => { if (live[i]) { d.className = 'no'; d.querySelector('.pt-btns').innerHTML = '<div class="pt-got">💥 破了</div>'; } }); }
      box.querySelector('h2').innerHTML = `這顆會在 <strong>${burst}</strong> 的時候破`; await wait(1900);
    }
  }

  /* ---------- 頒獎 ---------- */
  async function finale() {
    run++; const list = S.players; round++;
    show('party'); $('round').textContent = '';
    const AW = [['🧠 腦力獎', '答對最多題', p => p.right * 10 + p.quick, p => `答對 ${p.right + p.quick} 題`], ['⚡ 全家搶答王', '贏最多次全家遊戲', p => p.wonAll || 0, p => `贏 ${p.wonAll} 次`], ['👣 健行獎', '走最多步', p => p.steps, p => `走了 ${p.steps} 步`]];
    el.innerHTML = '<div class="pt-award"></div>'; const box = el.firstChild;
    say('派對結束！來頒獎囉！', 'pt_end'); box.innerHTML = '<h1>🎊 頒獎時間 🎊</h1>'; await talked(2400);
    for (const [name, why, f, txt] of AW) {
      const w = best(list, f); if (!f(w[0])) continue;
      for (const p of w) p.crowns++;
      box.innerHTML = `<h1>${name}</h1><p>${why}，多一頂 👑</p><div class="pt-win">${w.map(p => `<figure><img alt="" src="${pic(p, 'cheer')}"><figcaption style="color:${COL[p.i]}">${esc(p.name)}<br><small>${txt(p)}</small></figcaption></figure>`).join('')}</div>`; fanfare(); await wait(2800);
    }
    finishUp();
  }
  function finishUp() {
    const list = S.players, val = p => p.crowns * 1000 + p.coins, rank = p => list.filter(q => val(q) > val(p)).length, STAR = [12, 9, 7, 6];
    show('end'); api.on = false; fanfare(); $('end').classList.add('pt');
    const top = list.filter(p => !rank(p)); $('winner').textContent = top.length > 1 ? `🤝 ${top.map(p => p.name).join('、')} 並列第一！` : `🏆 ${top[0].name} 是派對冠軍！`; say('恭喜冠軍！大家都玩得好棒！', 'pt_win');
    const keys = [...new Set(list.map(p => p.key))], had = {}; for (const k of keys) had[k] = new Set(Wardrobe.owned(record(k)));
    const news = Notebook.track({ shops: S.used, right: list.reduce((n, p) => n + p.right + p.quick, 0), stars: list.reduce((n, p) => n + STAR[rank(p)], 0), boss: 0, sprint: 0, keys });
    const furn = {}; for (const k of keys) furn[k] = House.played(k, list.find(p => p.key === k).doll, { sp: 'party' });
    for (const p of list) {
      const who = record(p.key); who.stars += STAR[rank(p)]; who.wins = who.wins || {}; who.wear = who.wear || {};
      for (const k in p.winsBy) who.wins[k] = (who.wins[k] || 0) + p.winsBy[k];
      if (p.quick) who.wins.party = (who.wins.party || 0) + p.quick;
      if (p.quick) p.triesBy.party = p.quick;
      addTries(who, p);
    }
    const seen = new Set(); $('result').innerHTML = '';
    for (const p of [...list].sort((a, b) => rank(a) - rank(b))) {
      const who = record(p.key), got = seen.has(p.key) ? [] : Wardrobe.owned(who).filter(x => !had[p.key].has(x)); 
      for (const x of got) if (!who.wear[x.slot]) who.wear[x.slot] = x.id;
      const d = document.createElement('div'); d.className = 'side pt-end'; d.style.setProperty('--c', COL[p.i]);
      d.innerHTML = `<img alt=""><b class="who"></b><strong>👑 ${p.crowns}</strong><p>🪙 ${p.coins}　⭐ +${STAR[rank(p)]}</p><div class="got">${got.slice(0, 2).map(x => `<span><img alt="" src="${Dolls.kid(p.doll, { [x.slot]: x.id, look: who.wear.look })}"><small>${x.name}</small></span>`).join('')}</div>${seen.has(p.key) ? '' : Notebook.newsHTML(news, p.key) + House.chip(furn[p.key])}<button>👗 打開衣櫃</button>`;
      seen.add(p.key); d.querySelector('.who').textContent = `第 ${rank(p) + 1} 名　${p.name}`;
      const draw = () => d.querySelector('img').src = pic(p, rank(p) ? '' : 'cheer'); draw();
      d.querySelector('button').addEventListener('click', () => Wardrobe.open(p.key, who, p.doll, draw)); $('result').appendChild(d);
    }
    Notebook.allNews(news); store.party = null; S = null; save(); api.ended = true;
  }
  return Object.assign(api, { open, step, state: () => S, QUIZ });
})();
$('bParty').addEventListener('click', () => { unlock(); Party.open(); });
