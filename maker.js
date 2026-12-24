/* 自己出題：小老師寫題目，全家來挑戰。題本存在這台平板（store.packs） */
'use strict';
const Maker = (() => {
  const el = $('maker'), MAXQ = 20, MAXP = 30, MIN = 3, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const TYPES = [['c', '🔘 選擇題'], ['n', '🔢 數字題'], ['o', '⭕ 對或錯']], EMO = [...'🍎🍌🍓🍕🍰🐶🐱🐰🐸🐟🌳🌸⭐🚗🎈⚽'].filter(x => x.trim());
  const id = () => Math.random().toString(36).slice(2, 10);
  const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const packs = () => store.packs || (store.packs = [sample()]);
  const sample = () => ({ id: 'sample', title: '範例：動物小博士', by: '麥嬸', qs: [
    { t: 'c', q: '🐙 章魚有幾隻手？', a: '8 隻', w: ['6 隻', '10 隻', '4 隻'], e: '章魚有 8 隻，烏賊有 10 隻。' }, { t: 'o', q: '🐳 鯨魚是魚。', a: '✕', w: [], e: '鯨魚用肺呼吸、會餵奶，是哺乳類。' },
    { t: 'n', q: '3 隻 🐶 和 2 隻 🐔，一共有幾隻腳？', a: '16', w: [], e: '3 × 4 ＝ 12，2 × 2 ＝ 4，12 ＋ 4 ＝ 16。' }, { t: 'c', q: '🦋 蝴蝶小時候是什麼？', a: '毛毛蟲', w: ['蝌蚪', '小鳥', '蝸牛'], e: '' }] });
  const isNum = s => /^-?\d{1,9}(\.\d{1,3})?$/.test(s);
  // 這一題還缺什麼
  const lack = q => !q.q ? '還沒寫題目' : q.t === 'o' ? '' : !q.a ? '還沒寫答案' : q.t === 'n' ? isNum(q.a) ? '' : '答案要寫數字' : wrongs(q).length ? '' : '還要一個不對的答案';
  const wrongs = q => [...new Set(q.w)].filter(x => x && x !== q.a);
  const good = p => p.qs.filter(q => !lack(q));
  // 數字題：自動想三個很像的答案
  function near(a) {
    const n = Number(a), d = (a.split('.')[1] || '').length, u = d ? 10 ** -d : 1, out = new Set(), tries = [n + u, n - u, n + 2 * u, n + 10 * u, n - 10 * u, n * 2, n - 2 * u, n + 5 * u, n + 3 * u];
    for (const x of shuffle(tries)) { const s = String(+x.toFixed(d)); if (s !== String(+n.toFixed(d)) && (n < 0 || x >= 0)) out.add(s); if (out.size === 3) break; } return [...out];
  }

  /* ---------- 題本清單 ---------- */
  let cur = null, at = 0, sure = '';
  function open() {
    run++; boss = sprint = kraken = false; show('maker'); $('round').textContent = ''; $('mai').src = Dolls.mai('cheer'); cur = null; sure = ''; say('你來當小老師！出題目考考大家！', 'own_hi'); list();
  }
  function list() {
    el.innerHTML = `<div class="mk-list"><div class="mk-packs">${packs().map((p, i) => { const n = good(p).length; return `<section data-i="${i}"><h3>${esc(p.title)}</h3><small>✏️ ${esc(p.by || '小老師')}　${n} 題${n < MIN ? `（再 ${MIN - n} 題就能玩）` : ''}</small><div><button data-a="p2" class="go" ${n < MIN ? 'disabled' : ''}>👫 兩個人</button><button data-a="p1" class="go" ${n < MIN ? 'disabled' : ''}>🙂 一個人</button></div><div><button data-a="edit">✏️ 改</button><button data-a="send" ${n < 1 ? 'disabled' : ''}>📤 傳給朋友</button><button data-a="del">${sure === p.id ? '再按一次刪掉' : '🗑️'}</button></div></section>`; }).join('')}</div>
      <div class="mk-row"><button data-a="new" class="go">＋ 出新的題目</button><button data-a="paste">📥 我收到邀請碼</button></div></div>`;
  }

  /* ---------- 寫題目 ---------- */
  function edit() {
    const p = cur, q = p.qs[at];
    el.innerHTML = `<div class="mk-edit"><aside><input data-k="title" maxlength="12" value="${esc(p.title)}" placeholder="題本的名字"><input data-k="by" maxlength="6" value="${esc(p.by)}" placeholder="小老師是誰？"><div class="mk-qs">${p.qs.map((x, i) => `<button data-q="${i}" class="${i === at ? 'on' : ''}">${lack(x) ? '✏️' : '✅'} ${i + 1}. ${esc(x.q.slice(0, 12)) || '（新題目）'}</button>`).join('')}</div>
      <div class="mk-row"><button data-a="add" ${p.qs.length >= MAXQ ? 'disabled' : ''}>＋ 加一題</button><button data-a="idea">🎲 幫我想</button></div><button data-a="done" class="go">✅ 寫好了</button></aside>
      <div class="mk-form"><div class="mk-row">${TYPES.map(([t, n]) => `<button data-t="${t}" class="${t === q.t ? 'on' : ''}">${n}</button>`).join('')}<button data-a="drop" ${p.qs.length < 2 ? 'disabled' : ''}>🗑️ 刪這題</button></div>
      <textarea data-k="q" maxlength="60" placeholder="在這裡寫題目">${esc(q.q)}</textarea><div class="mk-emo">${EMO.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>
      ${q.t === 'o' ? `<div class="mk-row"><b>答案是：</b><button data-o="○" class="${q.a === '○' ? 'on' : ''}">⭕ 對</button><button data-o="✕" class="${q.a !== '○' ? 'on' : ''}">❌ 不對</button></div>` : `<label>✅ 答案<input data-k="a" maxlength="12" value="${esc(q.a)}" ${q.t === 'n' ? 'inputmode="decimal" placeholder="寫一個數字，錯的答案我幫你想"' : 'placeholder="對的答案"'}></label>`}
      ${q.t === 'c' ? `<div class="mk-w">${[0, 1, 2].map(i => `<label>❌<input data-w="${i}" maxlength="12" value="${esc(q.w[i] || '')}" placeholder="${i ? '不對的答案（可不填）' : '不對的答案'}"></label>`).join('')}</div>` : ''}
      <label>💡 為什麼<input data-k="e" maxlength="40" value="${esc(q.e)}" placeholder="答錯時會說給他聽（可不填）"></label><p class="mk-lack"></p></div></div>`;
    status();
  }
  const status = () => { const q = cur.qs[at], l = lack(q); el.querySelector('.mk-lack').textContent = l ? '✏️ ' + l : '✅ 這題好了！'; const b = el.querySelector(`[data-q="${at}"]`); b.textContent = `${l ? '✏️' : '✅'} ${at + 1}. ${q.q.slice(0, 12) || '（新題目）'}`; };
  const blank = () => ({ t: 'c', q: '', a: '', w: ['', '', ''], e: '' });
  // 幫我想：給一題可以再改的
  function idea() {
    const r = (a, b) => a + rand(b - a + 1), n = pickOne(['小熊', '小兔', '貓咪', '小青蛙']), f = pickOne(['🍎', '🍪', '🍓', '🍬']);
    return pickOne([
      () => { const a = r(3, 9), b = r(3, 9); return { t: 'n', q: `一盒有 ${a} 個${f}，${b} 盒有幾個？`, a: String(a * b), e: `${a} × ${b} ＝ ${a * b}` }; }, () => { const b = r(2, 6), k = r(3, 9); return { t: 'n', q: `${n}把 ${b * k} 個${f}平分給 ${b} 個朋友，每人幾個？`, a: String(k), e: `${b * k} ÷ ${b} ＝ ${k}` }; },
      () => { const a = r(3, 12), b = r(3, 12); return { t: 'n', q: `長 ${a} 公分、寬 ${b} 公分的長方形，面積是幾平方公分？`, a: String(a * b), e: `長 × 寬：${a} × ${b} ＝ ${a * b}` }; }, () => { const a = r(21, 79), b = r(5, 19); return { t: 'n', q: `${n}有 ${a} 元，買了 ${b} 元的${f}，剩幾元？`, a: String(a - b), e: `${a} − ${b} ＝ ${a - b}` }; },
      () => { const s = r(2, 9), d = r(2, 7); return { t: 'n', q: `${s}、${s + d}、${s + 2 * d}、${s + 3 * d}，下一個是多少？`, a: String(s + 4 * d), e: `每次多 ${d}` }; }, () => { const a = r(11, 60), b = r(11, 60), c = Math.random() < .5 ? a + b : a + b + pickOne([-10, 10, 1]); return { t: 'o', q: `${a} ＋ ${b} ＝ ${c}`, a: c === a + b ? '○' : '✕', e: `${a} ＋ ${b} ＝ ${a + b}` }; },
      () => ({ t: 'c', q: '哪一個是偶數？', a: String(r(5, 40) * 2), w: [0, 1, 2].map(i => String((r(5, 12) + i * 12) * 2 + 1)), e: '偶數可以剛好分成兩半' }), () => ({ t: 'c', q: '🌧️ 下雨以後，太陽出來，天上會有什麼？', a: '彩虹', w: ['星星', '雪', '流星'], e: '陽光穿過小水滴，就變成七種顏色。' }),
      () => ({ t: 'c', q: '🐱 貓的英文是哪一個？', a: 'cat', w: ['cap', 'dog', 'car'], e: '' }), () => ({ t: 'o', q: '🌞 太陽從東邊出來。', a: '○', e: '東邊升起，西邊落下。' }),
    ])();
  }
  const fill = q => Object.assign(blank(), q, { w: [...(q.w || []), '', '', ''].slice(0, 3) });

  el.addEventListener('input', e => {
    const k = e.target.dataset.k, w = e.target.dataset.w, v = e.target.value, q = cur && cur.qs[at]; if (!q) return;
    if (k === 'title' || k === 'by') cur[k] = text(v, k === 'by' ? 6 : 12); else if (k) q[k] = text(k === 'a' && q.t === 'n' ? v.replace(/[０-９．－]/g, c => '0123456789.-'['０１２３４５６７８９．－'.indexOf(c)]) : v, { q: 60, a: 12, e: 40 }[k]); else if (w) q.w[+w] = text(v, 12);
    status(); save();
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; unlock(); beep(660, .07); const d = b.dataset, a = d.a, i = b.closest('section')?.dataset.i, p = i === undefined ? null : packs()[+i];
    if (a !== 'del') sure = '';
    if (a === 'p1' || a === 'p2') return play(p, a === 'p2' ? 2 : 1);
    if (a === 'edit') { cur = p; at = 0; return edit(); }
    if (a === 'send') return Share.send('quiz', { v: 1, id: p.id, title: p.title, by: p.by, qs: good(p) }, p.title, `${p.by || '小老師'}出了「${p.title}」考考你！`);
    if (a === 'del') { if (sure !== p.id) sure = p.id; else { store.packs = packs().filter(x => x !== p); sure = ''; save(); } return list(); }
    if (a === 'paste') return Share.ask();
    if (a === 'new') { if (packs().length >= MAXP) { buzz(); return say('題本滿了，先刪掉幾本吧！'); } const s = store.setup[0]; cur = { id: id(), title: '我的題目', by: s.name || '', qs: [blank()] }; packs().unshift(cur); at = 0; save(); return edit(); }
    if (!cur) return; const q = cur.qs[at];
    if (d.q) { at = +d.q; return edit(); }
    if (d.t) { q.t = d.t; if (d.t === 'o') q.a = q.a === '○' ? '○' : '✕'; else if (q.a === '○' || q.a === '✕') q.a = ''; save(); return edit(); }
    if (d.o) { q.a = d.o; save(); return edit(); }
    if (d.e) { const t = el.querySelector('textarea'), c = t.selectionStart ?? t.value.length; if ((t.value + d.e).length <= 60) { t.value = t.value.slice(0, c) + d.e + t.value.slice(t.selectionEnd ?? c); t.selectionStart = t.selectionEnd = c + d.e.length; q.q = text(t.value, 60); status(); save(); } return; }
    if (a === 'add') { cur.qs.push(blank()); at = cur.qs.length - 1; save(); return edit(); }
    if (a === 'idea') { const x = fill(idea()); if (q.q || q.a) { if (cur.qs.length >= MAXQ) return buzz(); cur.qs.push(x); at = cur.qs.length - 1; } else cur.qs[at] = x; save(); return edit(); }
    if (a === 'drop') { cur.qs.splice(at, 1); at = Math.max(0, at - 1); save(); return edit(); }
    if (a === 'done') { if (!cur.title) cur.title = '我的題目'; if (!cur.qs.some(x => x.q || x.a)) store.packs = packs().filter(x => x !== cur); cur = null; save(); ding(); return list(); }
  });

  /* ---------- 拿題本來比賽（借用比賽流程） ---------- */
  function game(p) {
    const qs = shuffle(good(p)).slice(0, 10); let q = null;
    return {
      own: p.id, count: qs.length, name: '✏️ ' + p.title, short: p.title, host: 'mai', desc: '', badge: '✏️ 小老師的題目', levels: [{ label: '大家題目一樣', start: 1 }], min: 1, limit: 60, calm: true, noSprint: true,
      intro: ['小老師的題目來囉！', 'own_start'], go: ['看清楚題目，選一個答案！', 'own_go'], events: () => ['normal'], level: () => `✏️ ${p.by || '小老師'}出的題目`, best: n => `答對 <b>${n}</b> 題`,
      prepare(P) { q = qs[(round - 1) % qs.length]; for (const x of P) x.units = 1; },
      ask(x) {
        const opts = q.t === 'o' ? { a: q.a, b: q.a === '○' ? '✕' : '○' } : { a: q.a }; if (q.t !== 'o') (q.t === 'n' ? near(q.a) : wrongs(q)).slice(0, 3).forEach((w, i) => opts['bcd'[i]] = w);
        const right = q.t === 'o' ? (q.a === '○' ? '⭕ 對' : '❌ 不對') : q.a;
        quiz(x, () => ({ html: `<span class="own-q ${q.q.length > 26 ? 'long' : ''}">${esc(q.q)}</span>`, answer: 'a', wrong: Object.keys(opts).filter(k => k !== 'a'), show: k => q.t === 'o' ? opts[k] === '○' ? '⭕ 對' : '❌ 不對' : esc(opts[k]), answerText: '答案是 ' + esc(right), why: q.e ? `答案是 <b>${esc(right)}</b><br>💡 ${esc(q.e)}` : '' }));
      },
    };
  }
  function play(p, n) { boss = sprint = kraken = false; shop = game(p); setup(n); }

  // 別人傳來的題本：每一格都重新檢查
  function receive(o) {
    if (!o || o.v !== 1 || !Array.isArray(o.qs)) return false;
    const qs = o.qs.slice(0, MAXQ).filter(q => q && typeof q === 'object').map(q => ({ t: ['c', 'n', 'o'].includes(q.t) ? q.t : 'c', q: text(q.q, 60), a: q.t === 'o' ? q.a === '○' ? '○' : '✕' : text(q.a, 12), w: (Array.isArray(q.w) ? q.w : []).slice(0, 3).map(x => text(x, 12)), e: text(q.e, 40) })).map(fill).filter(q => !lack(q)); if (!qs.length) return false;
    const p = { id: text(o.id, 12) || id(), title: text(o.title, 12) || '朋友的題目', by: text(o.by, 6), qs, got: 1 }, old = packs().find(x => x.id === p.id);
    if (old && !old.got && old.id !== 'sample') p.id = id(); // 自己寫的不會被蓋掉
    store.packs = [p, ...packs().filter(x => x.id !== p.id)].slice(0, MAXP); save(); open(); fanfare(); say(`收到「${p.title}」！來挑戰吧！`, 'own_got'); return true;
  }
  $('bMake').addEventListener('click', () => { unlock(); beep(660, .1); open(); });
  return { open, receive, game, play, idea, lack, near, wrongs, fill, good, packs };
})();
