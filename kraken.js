/* 大海怪：兩個人一起打，不分輸贏。
   答對就打中海怪；5 秒內兩個人都答對是「合體攻擊」。
   答錯會被觸手纏住，隊友要連點「救」才能鬆開，來不及就少一顆心。 */
'use strict';
const KRAKEN_HEARTS = 5, KRAKEN_COMBO = 5000;
let kraken = false, foe = null;
const krakenSVG = `<svg viewBox="0 0 300 130"><g class="arms" fill="none" stroke="#7a4fc0" stroke-width="17" stroke-linecap="round"><path d="M95 95Q40 130 14 84"/><path d="M118 104Q86 140 52 116"/><path d="M205 95Q260 130 286 84"/><path d="M182 104Q214 140 248 116"/></g><path d="M78 92Q70 14 150 12Q230 14 222 92Q222 122 150 122Q78 122 78 92Z" fill="#9a6ae0"/><g fill="#b48af0"><circle cx="108" cy="42" r="9"/><circle cx="196" cy="48" r="7"/><circle cx="176" cy="28" r="6"/></g><circle cx="122" cy="68" r="17" fill="#fff"/><circle cx="178" cy="68" r="17" fill="#fff"/><circle cx="125" cy="71" r="9" fill="#2c1c44"/><circle cx="175" cy="71" r="9" fill="#2c1c44"/><path d="M102 48L138 58M198 48L162 58" stroke="#4b2a86" stroke-width="7" stroke-linecap="round"/><path class="mouth" d="M130 100Q150 90 170 100" stroke="#4b2a86" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;

function krakenStart() {
  const max = P.length === 2 ? 12 : 6;
  foe = { hp: max, max, hearts: KRAKEN_HEARTS, lastHit: [-1e9, -1e9], combos: 0, over: false };
  round = 1; event = 'normal'; $('round').textContent = '';
  $('game').classList.add('kraken'); $('game').style.setProperty('--n', P.length);
  const el = foe.el = document.createElement('div'); el.className = 'foe';
  el.innerHTML = `<div class="life"></div><div class="beast">${krakenSVG}</div><div class="hp"><b></b><span></span></div>`;
  $('game').prepend(el);
  krakenDraw();
  P.forEach((p, i) => { p.bag = []; p.stuck = 0; p.stage.innerHTML = '<span>🦑 大海怪來了！</span>'; });
  say('大海怪把慶典的燈吃掉了！一起打敗牠！', 'kr_go');
  const r = run;
  talked(3000).then(() => { if (r === run) P.forEach(krakenAsk); });
}
function krakenDraw() {
  foe.el.querySelector('.life').innerHTML = '❤️'.repeat(foe.hearts) + '🤍'.repeat(KRAKEN_HEARTS - foe.hearts);
  foe.el.querySelector('.hp b').style.width = foe.hp / foe.max * 100 + '%';
  foe.el.querySelector('.hp span').textContent = `海怪體力 ${foe.hp} / ${foe.max}`;
}
function krakenAsk(p) {
  if (foe.over) return;
  if (!p.bag.length) p.bag = shuffle(raceShops());
  const id = p.sid = p.bag.pop(), g = SHOPGAMES[id];
  p.q = (p.q || 0) + 1;
  p.got = 0; p.miss = 0; p.done = false; p.ok = false; p.lock = false; p.tip = ''; p.lesson = '';
  p.level = g.levels[p.li]; p.len = p.lens[id] ?? p.level.start;
  p.el.className = 'half ' + g.host; p.pad.className = 'pad'; p.pad.removeAttribute('style'); p.slots.innerHTML = '';
  p.el.querySelector('small').textContent = `${g.name}　${g.level(p)}`;
  calm(p);
  g.prepare([p], 'normal');
  p.t0 = performance.now(); p.asking = true;
  g.ask(p, 'normal');
}
function foeShake(cls) { const b = foe.el.querySelector('.beast'); b.classList.remove('hit', 'mad'); void b.offsetWidth; b.classList.add(cls); }
async function krakenStep(p) { // finish() 之後
  const now = performance.now(), mate = P[1 - p.i], r = run;
  p.lens[p.sid] = Math.max(1, Math.min(9, p.len + (p.ok ? 1 : -1)));
  if (p.ok) {
    p.right++; p.winsBy[p.sid] = (p.winsBy[p.sid] || 0) + 1;
    const combo = mate && now - foe.lastHit[mate.i] < KRAKEN_COMBO, power = combo ? 2 : 1;
    foe.lastHit[p.i] = combo ? -1e9 : now; if (combo) { foe.lastHit[mate.i] = -1e9; foe.combos++; }
    p.score += 2; p.el.querySelector('.pts').textContent = p.score;
    foe.hp = Math.max(0, foe.hp - power); krakenDraw(); foeShake('hit');
    const pow = document.createElement('i'); pow.className = 'pow'; pow.textContent = combo ? '💥💥 合體攻擊！' : '💥'; foe.el.appendChild(pow); setTimeout(() => pow.remove(), 1100);
    beep(130, .3, .1, 'square', .1);
    if (combo) say('合體攻擊！', 'kr_combo');
    if (!foe.hp) return krakenEnd(true);
    await wait(900);
  } else {
    await wait(1700); // 先讓孩子看到正確答案
    if (p.lesson && !foe.over) await lessonWait([p], 6000);
    if (foe.over) return;
    foeShake('mad'); await krakenGrab(p, mate);
  }
  if (r === run && !foe.over) krakenAsk(p);
}
/* 觸手纏住：隊友連點 5 下救人；一個人玩就自己掙脫 */
function krakenGrab(p, mate) {
  return new Promise(ok => {
    const r = run, helper = mate || p; let left = 5;
    say(mate ? '被纏住了！隊友快來救！' : '被纏住了！快點掙脫！', mate ? 'kr_grab' : 'kr_grab1');
    const fx = document.createElement('div'); fx.className = 'grab'; fx.innerHTML = `<b>🦑</b><span>${mate ? '被纏住了！等隊友來救' : '被纏住了！'}</span>`; p.el.appendChild(fx);
    const b = document.createElement('button'); b.className = 'rescue' + (mate ? '' : ' self'); helper.el.appendChild(b);
    const draw = () => b.textContent = `💪 ${mate ? '救隊友' : '快點掙脫'}！再 ${left} 下`; draw();
    const close = saved => {
      if (!b.isConnected) return ok(); b.remove(); fx.remove(); clearTimeout(timer);
      if (r !== run || foe.over) return ok();
      if (saved) { ding(); } else { buzz(); foe.hearts--; krakenDraw(); if (!foe.hearts) krakenEnd(false); }
      ok();
    };
    press(b, () => { beep(400 + (5 - left) * 80, .08); if (--left <= 0) close(true); else draw(); });
    const timer = setTimeout(() => close(false), 8000);
  });
}
function krakenEnd(won) {
  if (foe.over) return;
  foe.over = true; for (const p of P) { p.asking = false; p.done = true; p.pad.querySelectorAll('button').forEach(b => b.disabled = true); }
  if (won) { foe.el.querySelector('.beast').classList.add('beaten'); fanfare(); }
  const r = run;
  setTimeout(() => {
    if (r !== run) return;
    run++; show('end'); $('round').textContent = '';
    $('winner').textContent = won ? '🎉 打敗大海怪了！' : '🦑 大海怪逃走了！';
    won ? say('打敗大海怪了！燈都亮回來了！你們是最棒的隊友！', 'kr_win') : say('差一點點！再合作一次，一定可以！', 'kr_lose');
    if (won) fanfare();
    $('result').innerHTML = '';
    const hadBy = P.map(p => new Set(Wardrobe.owned(record(p.key))));
    const news = Notebook.track({ shops: Object.keys(Object.assign({}, ...P.map(p => p.triesBy))), right: P.reduce((n, p) => n + p.right, 0), stars: P.reduce((n, p) => n + p.score, 0), boss: 1, keys: [...new Set(P.map(p => p.key))] });
    for (const p of P) {
      const who = record(p.key), had = hadBy[p.i], bonus = won ? 8 : 2, furn = House.played(p.key, p.doll, won ? { sp: 'kraken' } : {});
      who.stars += p.score + bonus; if (won) who.kraken = (who.kraken || 0) + 1;
      who.wins = who.wins || {}; for (const k in p.winsBy) who.wins[k] = (who.wins[k] || 0) + p.winsBy[k]; addTries(who, p);
      const got = Wardrobe.owned(who).filter(x => !had.has(x)); who.wear = who.wear || {};
      for (const x of got) if (!who.wear[x.slot] || x.kraken) who.wear[x.slot] = x.id;
      const el = document.createElement('div'); el.className = 'side'; el.style.setProperty('--c', COLORS[p.i]);
      el.innerHTML = `<img alt=""><b class="who"></b><strong>⭐ +${p.score + bonus}</strong><p>打中海怪 <b>${p.right}</b> 次${P.length === 2 ? `　合體攻擊 <b>${foe.combos}</b> 次` : ''}</p>
        <div class="got">${got.map(x => `<span><img alt="" src="${Dolls.kid(p.doll, { [x.slot]: x.id, look: p.wear.look })}"><small>${x.name}</small></span>`).join('')}</div><p>${got.length ? '🎁 拿到新寶物！' : '合作成功 1 次、3 次都有寶物'}</p>${Notebook.newsHTML(news, p.key)}${House.chip(furn)}<button>👗 打開衣櫃</button>`;
      el.querySelector('.who').textContent = p.name;
      const pic = () => el.querySelector('img').src = Dolls.kid(p.doll, who.wear, won ? 'cheer' : ''); pic();
      el.querySelector('button').addEventListener('click', () => Wardrobe.open(p.key, who, p.doll, pic));
      $('result').appendChild(el);
    }
    Notebook.allNews(news);
    save();
  }, won ? 1800 : 900);
}
