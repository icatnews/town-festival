/* 我的本子：每日任務、貼紙簿、能力成績單、獎狀；還有把講解唸出來的「唸給我聽」 */
'use strict';

/* ================= 唸給我聽（用平板自己的中文語音；沒有就不顯示按鈕） ================= */
const Reader = (() => {
  const synth = window.speechSynthesis;
  let zh = null, now = null;
  const find = () => { const v = synth ? synth.getVoices().filter(x => /^(zh|cmn)/i.test(x.lang)) : []; zh = v.find(x => /TW|Hant/i.test(x.lang)) || v[0] || null; };
  if (synth) { find(); synth.addEventListener && synth.addEventListener('voiceschanged', find); }
  // 把畫面上的講解變成唸得順的句子
  function words(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll('svg,button').forEach(x => x.remove());
    c.querySelectorAll('.frac').forEach(f => { const [a, b] = f.querySelectorAll('b'); if (a && b) f.textContent = `${b.textContent}分之${a.textContent}`; });
    c.querySelectorAll('br').forEach(x => x.replaceWith('，'));
    return speakable(c.textContent);
  }
  // 單獨的「地」會被唸成「的」，換成「土地」
  const speakable = t => t.replace(/([塊的])地(?![板圖方點上下球面磚])/g, '$1土地').replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d+):(\d\d)/g, (_, h, m) => `${h}點${+m ? +m + '分' : ''}`)
    .replace(/×/g, '乘以').replace(/÷/g, '除以').replace(/[＝=]/g, '等於').replace(/[＋+]/g, '加').replace(/−/g, '減').replace(/→/g, '，')
    .replace(/✔/g, '，符合，').replace(/✖/g, '，不符合，').replace(/[\p{Extended_Pictographic}\uFE0F\u200D🟩🟨⬜]/gu, ' ').replace(/[（）()「」【】｜＿_]/g, ' ').replace(/\s+/g, ' ').replace(/(， ?)+/g, '，').trim();
  function stop() { if (now) { const e = now; now = null; synth.cancel(); e(); } }
  function speak(text, done) {
    stop(); voice.pause();
    const u = new SpeechSynthesisUtterance(text); u.lang = zh.lang.replace('_', '-'); u.voice = zh; u.rate = .9;
    let over = false; const end = () => { if (over) return; over = true; if (now === end) now = null; done && done(); };
    now = end; u.onend = u.onerror = end; synth.speak(u);
    setTimeout(end, 3000 + text.length * 420); // 有些平板不會通知「唸完了」
  }
  function button(getText, on, off) {
    const b = document.createElement('button'); b.className = 'read'; b.textContent = '🔊 唸給我聽';
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); on && on(); b.classList.add('on'); speak(getText(), () => { b.classList.remove('on'); off && off(); }); });
    return b;
  }
  // 比賽中的講解框
  function attach(p) {
    const t = p.stage.querySelector('.teach'); p.reading = false;
    if (!zh || !t) return;
    p.stage.appendChild(button(() => words(t), () => p.reading = true, () => p.reading = false));
  }
  return { attach, stop, words, speakable, ready: () => !!zh, add: (box, el) => { if (zh && box && el) box.appendChild(button(() => words(el))); } };
})();

/* ================= 我的本子 ================= */
const Notebook = (() => {
  const GROUPS = [
    { name: '記憶', icon: '🧠', color: '#ff8fa8', ids: ['bread', 'music', 'shell', 'post'] },
    { name: '計算', icon: '🔢', color: '#ffb03a', ids: ['grocery', 'clock', 'scale', 'fuel', 'lift', 'skate', 'thermo', 'guess'] },
    { name: '因數、分數、比例', icon: '🍕', color: '#ffd23f', ids: ['gift', 'tile', 'frog', 'pizza', 'ratio', 'coaster', 'cocoa'] },
    { name: '面積、體積、圖形', icon: '📐', color: '#8fd06a', ids: ['plot', 'patch', 'fence', 'kite', 'barn', 'eggs', 'fossil', 'flag'] },
    { name: '機率和統計', icon: '📊', color: '#f08a6a', ids: ['lucky', 'dress', 'chart', 'popcorn'] },
    { name: '推理', icon: '🔎', color: '#4fc0b0', ids: ['book', 'wreck', 'shark', 'sudoku', 'code', 'track'] },
    { name: '觀察和空間', icon: '👀', color: '#5fb8f0', ids: ['flower', 'block'] },
    { name: '專心和反應', icon: '⚡', color: '#6c8cff', ids: ['fish', 'octo'] },
    { name: '規劃', icon: '🗺️', color: '#a77ee0', ids: ['maze', 'hanoi', 'line'] },
    { name: '程式思考', icon: '🤖', color: '#7f9ad8', ids: ['cmd', 'loop', 'sorter', 'bug', 'gear'] },
    { name: '國語', icon: '🏮', color: '#e8705c', ids: ['idiom', 'radical', 'typo', 'unit', 'order'] },
    { name: '自然科學', icon: '🔬', color: '#5fc8a0', ids: ['float', 'circuit', 'shadow', 'magnet', 'food'] },
    { name: '英文', icon: '🔤', color: '#e88ad0', ids: ['english'] },
  ];
  const PAGES = {
    home: ['🏡 微光小鎮', '🍞🥐🎣🌷🥫📚⛲🦆🎈🏮'], sea: ['🏖️ 海邊小鎮', '⛵🐚🔔🕐📮🧩⚓🌴🐬🦀'], sky: ['☁️ 天空島', '🎁🎂🐸🍕🍭🌈✈️🎠🪂☁️'],
    deep: ['🫧 海底城', '🐙🦑🐢🦈🐳🪼🐡🗝️⚪🐠'], farm: ['🌾 彩虹農場', '🥕🌻🐑🐮🪁🧵🚂🍅🎃🐔'], space: ['🚀 太空站', '🪐🤖👽🛸🌟🌙☄️🛰️👾🔭'],
  };
  for (const t in NEWTOWNS) PAGES[t] = [NEWTOWNS[t].sign, NEWTOWNS[t].page];
  const chars = s => [...new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
  const icons = town => (PAGES[town].list = PAGES[town].list || split(PAGES[town][1]));
  function split(s) { try { return chars(s); } catch (e) { return s.match(/\p{Extended_Pictographic}\uFE0F?/gu); } }
  const album = who => who.stk || (who.stk = {});
  const pageDone = (who, town) => !!who.stk && icons(town).every((_, i) => who.stk[town + i]);
  const stickerCount = who => Object.keys(who.stk || {}).length;

  // 給一張貼紙：比較容易拿到還沒有的；重複的變成 2 顆星
  function sticker(who, town) {
    const a = album(who), list = icons(town), fresh = list.map((_, i) => i).filter(i => !a[town + i]);
    const i = fresh.length && Math.random() < .7 ? pickOne(fresh) : rand(list.length), k = town + i, isNew = !a[k];
    a[k] = (a[k] || 0) + 1; if (!isNew) who.stars += 2;
    return { icon: list[i], isNew, page: isNew && pageDone(who, town) ? PAGES[town][0] : '' };
  }

  /* ---------- 每日任務 ---------- */
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const openTowns = () => ['home', ...Object.keys(TICKETS).filter(to => allOpen() || ticketFull(to) || (store.been || {})[to])];
  function missions() {
    if (store.day && store.day.date === today()) return store.day.list;
    let seed = today() * 7919 % 2147483647; const next = n => (seed = seed * 48271 % 2147483647) % n;
    const ids = openTowns().flatMap(t => townShops(t)), one = ids[next(ids.length)];
    let two; do two = ids[next(ids.length)]; while (two === one);
    const B = [{ kind: 'right', need: 10, text: '今天一共答對 10 題' }, { kind: 'games', need: 3, text: '今天玩 3 場' }, { kind: 'stars', need: 30, text: '今天拿到 30 顆星' }, { kind: 'boss', need: 1, text: '挑戰一次大魔王（左下角）' }, { kind: 'sprint', need: 1, text: '玩一次 60 秒限時衝刺' }];
    store.day = { date: today(), list: [{ kind: 'shop', id: one, need: 1, text: `去「${SHOPGAMES[one].name}」玩一次` }, Object.assign({}, B[next(B.length)]), { kind: 'shop', id: two, need: 1, text: `去「${SHOPGAMES[two].name}」玩一次` }].map(m => Object.assign(m, { got: 0 })) };
    save(); return store.day.list;
  }
  const doneCount = () => missions().filter(m => m.got >= m.need).length;

  /* 玩完一場就記一筆：e = { shops:[去過的店], right, stars, boss, sprint, keys:[誰] }，回傳要顯示的好消息 */
  function track(e) {
    const news = [], list = missions(), town = townNow(), before = doneCount(), people = e.keys.map(k => [k, record(k)]);
    for (const [key, who] of people) { const s = sticker(who, town); news.push({ key, icon: s.icon, text: s.isNew ? '新貼紙！' : '重複的貼紙，換成 2 顆星', big: s.page && `集滿「${s.page}」貼紙！` }); }
    for (const m of list) {
      if (m.got >= m.need) continue;
      m.got = Math.min(m.need, m.got + (m.kind === 'shop' ? (e.shops.includes(m.id) ? 1 : 0) : m.kind === 'games' ? 1 : +e[m.kind] || 0));
      if (m.got >= m.need) { news.push({ icon: '📋', text: `完成任務：${m.text}　⭐ +5` }); people.forEach(([, w]) => w.stars += 5); }
    }
    if (before < 3 && doneCount() === 3) { news.push({ icon: '🎁', text: '今天的任務全部完成！每人 ⭐ +10，再送 2 張貼紙', chest: true }); people.forEach(([, w]) => { w.stars += 10; sticker(w, town); sticker(w, town); }); }
    save(); badge(); return news;
  }
  const newsHTML = (news, key) => { const l = news.filter(n => (n.key || '') === (key || '')).sort((a, b) => !!b.big - !!a.big), more = l.length > 3 ? l.length - 2 : 0; return l.slice(0, more ? 2 : 3).map(n => `<span class="news">${n.icon} ${n.text}${n.big ? `<br><b>🎉 ${n.big}</b>` : ''}</span>`).join('') + (more ? `<span class="news">🌟 還有 ${more} 個好消息，在貼紙簿裡</span>` : ''); };
  // 兩個人共同的好消息（任務完成）放在最下面一排
  const allNews = news => { const h = newsHTML(news); if (h) $('result').insertAdjacentHTML('beforeend', `<div class="allnews">${h}</div>`); };
  // 闖關店沒有結算畫面，用飄過去的小卡片
  function toast(news) {
    news.forEach((n, i) => setTimeout(() => { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = `<i>${n.icon}</i>${n.text}${n.big ? `<b>🎉 ${n.big}</b>` : ''}`; document.body.appendChild(d); beep(780, .12); beep(1040, .2, .1); setTimeout(() => d.remove(), 3400); }, 700 + i * 1900));
  }

  /* ---------- 成績單 ---------- */
  const LAST = { gift: ['lab', 5], plot: ['area', 6] };
  const shopScore = (who, id) => LAST[id] ? Math.min(1, (who[LAST[id][0]] || 0) / LAST[id][1]) : Math.min(1, bestOf(who, id) / 9);
  const played = (who, id) => shopScore(who, id) > 0 || ((who.tries || {})[id] || 0) > 0;
  const groupScore = (who, g) => Math.round(g.ids.reduce((n, id) => n + shopScore(who, id), 0) / g.ids.length * 100);
  const power = who => Math.round(GROUPS.reduce((n, g) => n + g.ids.reduce((m, id) => m + shopScore(who, id), 0), 0) * 10);
  const TITLES = [[0, '🌱 小種子'], [30, '🌿 小樹苗'], [100, '🌳 大樹'], [210, '⭐ 閃亮星'], [350, '🌟 超級星'], [500, '👑 腦力王']];
  const title = n => TITLES.filter(t => n >= t[0]).at(-1)[1];
  const finished = () => nowKeys().some(k => Object.keys(SHOPGAMES).every(id => stamped(id, k)));

  /* ---------- 畫面 ---------- */
  let box, tab = 'day', person;
  const people = () => { const now = store.setup.map(keyOf); return [...new Set([...now, ...Object.keys(store.who).filter(k => store.who[k].stars > 0 || stickerCount(store.who[k]))])]; };
  function open(where) {
    tab = where || 'day'; person = people().includes(person) ? person : keyOf(store.setup[0], 0);
    if (!box) {
      box = document.createElement('div'); box.id = 'book'; box.className = 'over';
      box.innerHTML = '<div class="box"><div class="tabs"><button data-tab="day">📋 今日任務</button><button data-tab="stk">🌟 貼紙簿</button><button data-tab="card">📊 成績單</button><button class="x">✖</button></div><div class="who"></div><div class="body"></div></div>';
      document.body.appendChild(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; unlock(); beep(660, .08);
        if (b.classList.contains('x')) return close();
        if (b.dataset.tab) tab = b.dataset.tab;
        if (b.dataset.who) person = people()[+b.dataset.who];
        if (b.dataset.shop) { close(); const id = b.dataset.shop, town = SHOPGAMES[id].town || 'home'; if (town !== townNow()) return openTrip(); return TownMap.visit(id); }
        if (b.dataset.award) return award();
        draw();
      });
    }
    box.hidden = false; draw();
  }
  const close = () => { if (box) box.hidden = true; };
  const esc = s => { const d = document.createElement('i'); d.textContent = s; return d.innerHTML; };
  function draw() {
    const who = store.who[person] || { stars: 0, best: 0 }, body = box.querySelector('.body');
    box.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    box.querySelector('.who').innerHTML = tab === 'day' ? '' : people().map((k, i) => `<button data-who="${i}" class="${k === person ? 'on' : ''}">${esc(k)}</button>`).join('');
    if (tab === 'day') {
      const here = id => (SHOPGAMES[id].town || 'home') === townNow();
      body.innerHTML = `<div class="days">${missions().map(m => { const ok = m.got >= m.need; return `<div class="task ${ok ? 'ok' : ''}"><i>${ok ? '✅' : '⬜'}</i><span>${m.text}${m.need > 1 ? `<small>${m.got} / ${m.need}</small>` : ''}</span>${!ok && m.kind === 'shop' ? `<button data-shop="${m.id}">${here(m.id) ? '去玩 ➜' : '🎫 要搭車去'}</button>` : `<b>⭐ +5</b>`}</div>`; }).join('')}</div>
        <p>${doneCount() === 3 ? '🎁 今天的任務都完成了！明天有新的任務' : `三個都完成，每個人再拿 <b>⭐ 10 顆</b>和 <b>2 張貼紙</b>！`}</p>`;
    } else if (tab === 'stk') {
      const a = who.stk || {};
      body.innerHTML = `<p>每玩一場就拿到一張那個小鎮的貼紙。已經有 <b>${stickerCount(who)}${' / ' + Object.keys(PAGES).reduce((n, t) => n + icons(t).length, 0)}</b> 張，集滿一頁有寶物！</p><div class="pages">${Object.keys(PAGES).map(t => `<div class="page ${pageDone(who, t) ? 'full' : ''}"><h3>${PAGES[t][0]}${pageDone(who, t) ? ' 🎉' : ''}</h3><div>${icons(t).map((x, i) => `<i class="${a[t + i] ? '' : 'no'}">${a[t + i] ? x : '？'}</i>`).join('')}</div></div>`).join('')}</div>`;
    } else {
      const n = power(who), low = GROUPS.map(g => ({ g, s: groupScore(who, g) })).filter(x => x.g.ids.some(id => openTowns().includes(SHOPGAMES[id].town || 'home'))).sort((x, y) => x.s - y.s)[0];
      const next = low && low.s < 100 && low.g.ids.filter(id => openTowns().includes(SHOPGAMES[id].town || 'home')).sort((x, y) => shopScore(who, x) - shopScore(who, y))[0];
      const wins = Object.values(who.wins || {}).reduce((x, y) => x + y, 0), tries = Object.values(who.tries || {}).reduce((x, y) => x + y, 0);
      body.innerHTML = `<div class="report"><div class="sum"><small>腦力值</small><strong>${n}</strong><b>${title(n)}</b><small>⭐ ${who.stars} 顆　🌟 貼紙 ${stickerCount(who)} 張${tries ? `<br>答對 ${Math.min(wins, tries)} / ${tries} 題` : ''}</small>${finished() ? '<button data-award="1" class="go">🏆 看獎狀</button>' : ''}</div>
        <div class="bars">${GROUPS.map(g => { const s = groupScore(who, g); return `<div><span>${g.icon} ${g.name}</span><u><b style="width:${s}%;background:${g.color}"></b></u><small>${s || (g.ids.some(id => played(who, id)) ? 0 : '還沒玩')}</small></div>`; }).join('')}</div></div>
        <p>${next ? `💡 下一個可以練：<button data-shop="${next}">${SHOPGAMES[next].name}（${SKILLS[next][0]}）➜</button>` : '🎉 每一項都練滿了！'}</p>`;
    }
  }
  function award() {
    const d = new Date(), names = people().filter(k => store.who[k] && store.who[k].stars > 0);
    const el = document.createElement('div'); el.className = 'over award';
    el.innerHTML = `<div class="box"><h1>🏆 慶典大功臣</h1><div class="dolls">${store.setup.map((s, i) => `<img alt="" src="${Dolls.kid(s.doll, wearOf(s, i), 'cheer')}">`).join('')}</div><h2></h2><p>走過 ${Object.keys(PAGES).length} 個小鎮，幫忙 ${Object.keys(SHOPGAMES).length} 間店，<br>讓整個慶典都亮起來了！</p><p><b>${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日</b></p><button class="go">謝謝大家！</button></div>`;
    el.querySelector('h2').textContent = names.join('、'); el.querySelector('button').addEventListener('click', () => el.remove());
    document.body.appendChild(el); fanfare(); say('你們是慶典的大功臣！整個小鎮謝謝你們！', 'award');
  }
  function badge() { const b = $('bBook'); if (b) { const n = doneCount(); b.textContent = n === 3 ? '📖 我的本子 ✅' : `📖 我的本子 ${n}/3`; } }
  return { give: sticker, open, close, track, newsHTML, allNews, toast, badge, award, finished, pageDone, missions, GROUPS, PAGES, icons, power };
})();
