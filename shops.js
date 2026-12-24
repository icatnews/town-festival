/* 五間店的玩法。比賽的共用流程在 game.js。
   每間店：prepare(擺好版面) → present(出題演出，可省略) → ask(開放作答)。
   作答結果用 hit(答對一步) / miss(答錯) / finish(這題結束) 回報。
   p.next() 回傳「下一個正確的按鈕」，自動測試用。 */
'use strict';
const rand = n => Math.floor(Math.random() * n);
const pickOne = a => a[rand(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 按下就觸發（不用等手指放開，比賽才公平）
function press(el, fn) { el.addEventListener('pointerdown', e => { e.preventDefault(); if (!el.disabled) fn(el); }); }

// 四選一題目；連續答 p.units 題就過關
/* 講解用的小圖：swapBox 把東西圈成一包；teachChain 畫「數字 →變化→ 數字」，mark 是要找的那一格 */
const swapBox = x => `<span class="swap">${x}</span>`;
const teachChain = (values, ops, mark) => `<span class="chain">${values.map((v, i) => `${i ? `<em>${ops[i - 1]}</em>` : ''}<i class="${i === mark ? 'it' : ''}">${v}</i>`).join('')}</span>`;
// 記順序的訣竅：分成幾個一組
const chunks = (list, n = 2) => `<span class="chain">${list.map((x, i) => `${i && i % n === 0 ? '<em>｜</em>' : ''}<i>${x}</i>`).join('')}</span>`;
// 找錢：先湊到整十，再湊到付的錢
const countUp = (sum, paid) => {
  const ten = Math.ceil(sum / 10) * 10, a = ten - sum, b = paid - ten;
  return a && b ? `${teachChain([sum, ten, paid], [`＋${a}`, `＋${b}`], 2)}<br>${a} ＋ ${b} ＝ <b>${paid - sum}</b>` : `${paid} − ${sum} ＝ <b>${paid - sum}</b>`;
};
// 字太長（例如 butterfly）就整排一起縮小，不讓按鈕被撐出去
function fitText(pad) {
  const bs = [...pad.querySelectorAll('button')];
  for (let k = 0; k < 8 && bs.some(b => b.clientWidth && b.scrollWidth > b.clientWidth + 1); k++) { const f = parseFloat(getComputedStyle(bs[0]).fontSize) * .88; bs.forEach(b => b.style.fontSize = f + 'px'); }
}
function quiz(p, make) {
  const next = () => {
    const q = make();
    p.answerText = q.answerText || '答案是 ' + q.answer;
    p.lesson = q.why || ''; // 錯兩次時的完整講解；q.hint(選了什麼) 是第一次答錯的提示
    p.stageHTML = `<span class="q">${q.html}</span>`;
    p.stage.innerHTML = p.stageHTML;
    p.pad.style.setProperty('--cols', q.cols || 2);
    p.pad.innerHTML = (q.order || shuffle([q.answer, ...q.wrong])).map(v => `<button data-v="${v}">${q.show ? q.show(v) : v}</button>`).join('');
    q.ready?.(); fitText(p.pad);
    p.pad.querySelectorAll('button').forEach(b => press(b, () => {
      if (p.done || p.lock) return;
      if (b.dataset.v !== String(q.answer)) { b.disabled = true; return miss(p, q.hint && q.hint(b.dataset.v)); }
      hit(p);
      if (p.got >= p.units) finish(p, true); else next();
    }));
    p.next = () => p.pad.querySelector(`[data-v="${q.answer}"]`);
  };
  next();
}
// 在正確答案附近湊三個錯的
function near(answer, min = 0) {
  const set = new Set();
  while (set.size < 3) { const v = answer + pickOne([-3, -2, -1, 1, 2, 3, 4, -10, 10].filter(d => Math.abs(d) < 10 || answer > 20)); if (v >= min && v !== answer) set.add(v); }
  return [...set];
}

/* ---------- 魚和花的圖 ---------- */
const FISH = [['紅色', '#ff5a55'], ['黃色', '#ffd23f'], ['藍色', '#3d8fe0'], ['綠色', '#4cbc6c'], ['紫色', '#a06ad8'], ['橘色', '#ff922e']];
const fishSVG = (color, stripe) => `<svg viewBox="0 0 120 70"><path d="M88 35 L116 10 L108 35 L116 60Z" fill="${color}"/><ellipse cx="52" cy="35" rx="42" ry="28" fill="${color}" stroke="#fff" stroke-width="3"/>${stripe ? '<path d="M48 9 Q40 35 48 61 M68 12 Q60 35 68 58" stroke="#fff" stroke-width="8" fill="none"/>' : ''}<circle cx="28" cy="28" r="8" fill="#fff"/><circle cx="26" cy="29" r="4.5" fill="#33241f"/><path d="M14 43 Q21 49 29 45" stroke="#7a2f2a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

function flowerSVG({ petal, center, n, face, wink, small }) {
  let s = '';
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; s += `<circle cx="${50 + Math.cos(a) * 29}" cy="${50 + Math.sin(a) * 29}" r="${n > 6 ? 15 : 18}" fill="${petal}" stroke="#fff" stroke-width="2"/>`; }
  const eyes = face ? '<circle cx="42" cy="46" r="3.6" fill="#4a2f22"/><circle cx="58" cy="46" r="3.6" fill="#4a2f22"/>' : '<path d="M37 46 q5 4 10 0 M53 46 q5 4 10 0" stroke="#4a2f22" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const look = wink ? '<circle cx="42" cy="46" r="3.6" fill="#4a2f22"/><path d="M53 46 q5 4 10 0" stroke="#4a2f22" stroke-width="3" fill="none" stroke-linecap="round"/>' : eyes;
  return `<svg viewBox="0 0 100 100">${s}<circle cx="50" cy="50" r="${small ? 19 : 23}" fill="${center}"/>${look}<path d="M42 57 q8 8 16 0" stroke="#8a3f2a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}

const SHOPGAMES = {
  /* ================= 早餐店：記憶 ================= */
  bread: {
    name: '🥐 麥嬸早餐店', short: '早餐店', host: 'mai', desc: '記住客人點的早餐，照順序端給他！',
    intro: ['看清楚客人要吃什麼喔！', 'watch'], go: ['換你們端菜囉！快！', 'go'],
    levels: [{ label: '簡單・記2個', start: 2, choices: 4, cols: 2 }, { label: '普通・記3個', start: 3, choices: 6, cols: 3 }, { label: '挑戰・記4個', start: 4, choices: 8, cols: 4 }, { label: '高手・記5個＋按鈕會跑', start: 5, choices: 10, cols: 5, expert: true }],
    badge: '我要點餐！', min: 2, limit: 35,
    best: n => `最多記住 <b>${n}</b> 個`,
    events: players => ['change', players.some(p => p.level.start > 2) ? 'reverse' : 'normal'],
    level: p => `這次記 ${p.len} 個`,
    foods: ['🍞', '🥐', '🥛', '🍳', '🥞', '🍎', '🥪', '🍩', '🧀', '🌽'],
    prepare(players, event) {
      // 兩邊用同一張菜單和同一組亂數（長度依各自的記憶量）
      const menu = shuffle(this.foods.slice()), longest = Math.max(...players.map(p => p.len));
      const picks = Array.from({ length: longest }, Math.random);
      for (const p of players) {
        const mine = menu.slice(0, p.level.choices);
        p.order = [];
        for (let k = 0; k < p.len; k++) {
          let f = mine[Math.floor(picks[k] * mine.length)];
          if (k && f === p.order[k - 1]) f = mine[(mine.indexOf(f) + 1) % mine.length]; // 不連續重複
          p.order.push(f);
        }
        p.reversed = event === 'reverse' && p.level.start > 2;
        p.answer = p.reversed ? p.order.slice().reverse() : p.order.slice();
        p.units = p.len;
        p.slots.innerHTML = '';
        p.pad.style.setProperty('--cols', p.level.cols);
        p.pad.innerHTML = shuffle(mine.slice()).map(f => `<button disabled data-f="${f}">${f}</button>`).join('');
        p.pad.querySelectorAll('button').forEach(b => press(b, () => {
          if (p.done || p.lock) return;
          if (b.dataset.f !== p.answer[p.got]) { p.lesson = `順序是：${chunks(p.answer)}<br>💡 <b>兩個兩個一組</b>記，再編成小故事，就不容易忘`; return miss(p, `${p.got ? `前面 ${p.got} 個都對了！` : ''}第 ${p.got + 1} 個是什麼？<br>💡 閉上眼睛，把客人點的<b>在心裡唸一遍</b>`); }
          hit(p); this.slots(p);
          if (p.level.expert) shuffle([...p.pad.children]).forEach(x => p.pad.appendChild(x)); // 高手：按一下就換位置
          if (p.got === p.answer.length) finish(p, true);
        }));
        p.next = () => p.pad.querySelector(`[data-f="${p.answer[p.got]}"]`);
        p.guest = `<img class="guest" src="${Dolls.kid((p.i + round + (p.q || 0) + 2) % Dolls.count)}" alt="客人">`;
      }
    },
    slots(p) { p.slots.innerHTML = p.answer.map((f, i) => `<i>${p.got > i ? f : ''}</i>`).join(''); },
    async present(players, event) {
      const longest = Math.max(...players.map(p => p.len));
      for (let k = 0; k < longest; k++) {
        for (const p of players) p.stage.innerHTML = p.guest + (k < p.len ? `<span class="show">${p.order[k]}</span>` : '<span>🤫 等一下…</span>');
        beep(440 + k * 60, .12);
        await wait(850);
        for (const p of players) p.stage.innerHTML = p.guest;
        await wait(200);
      }
      if (event !== 'change') return;
      // 客人臨時把其中一樣換掉
      const at = rand(Math.min(...players.map(p => p.len))), r = Math.random();
      say(`啊！第 ${at + 1} 樣我要換一個！`, 'oh');
      for (const p of players) {
        const other = [...p.pad.children].map(b => b.dataset.f).filter(f => f !== p.order[at]);
        p.order[at] = p.answer[at] = other[Math.floor(r * other.length)];
        p.stage.innerHTML = p.guest + `<span>第 ${at + 1} 樣改成</span><span class="show">${p.order[at]}</span>`;
      }
      beep(300, .2); beep(600, .2, .2);
      await talked(2600);
    },
    ask(p) {
      p.answerText = '答案 ' + p.answer.join('');
      p.stageHTML = p.guest + `<span>${p.reversed ? '🔄 倒著拿！' : '照順序拿！'}</span>`;
      p.stage.innerHTML = p.stageHTML;
      this.slots(p);
      p.pad.querySelectorAll('button').forEach(b => b.disabled = false);
    },
  },

  /* ================= 魚池：反應 ================= */
  fish: {
    name: '🎣 周伯魚池', short: '魚池', host: 'zhou', desc: '魚游來游去，只能釣我指定的那一種！',
    intro: ['看好要釣哪一種魚喔。', 'i_fish'], go: ['開始釣！手要快！', 'go_fish'],
    levels: [{ label: '簡單・認顏色', start: 1, colors: 4 }, { label: '普通・照順序釣兩種', start: 4, colors: 6 }, { label: '挑戰・還要看條紋', start: 6, colors: 6, stripe: true }, { label: '高手・三種魚，要背起來', start: 7, colors: 6, stripe: true, expert: true }],
    badge: '準備釣魚！', min: 1, limit: 22,
    special: { badge: '💨 魚受驚了！游超快', text: '哎呀，魚受到驚嚇，游得好快！', clip: 's_fish', times: 1 },
    best: n => `最高釣到第 <b>${n}</b> 級`,
    level: p => `第 ${p.len} 級`,
    prepare(players) { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; p.pad.classList.add('pond'); } },
    ask(p, event) {
      const colors = FISH.slice(0, p.level.colors), striped = !!p.level.stripe;
      const same = (a, b) => a.color === b.color && a.stripe === b.stripe;
      const any = () => ({ color: pickOne(colors), stripe: striped ? Math.random() < .5 : false });
      // 第 4 級起要照順序釣兩種魚
      const targets = [any()];
      if (p.len >= 4) { let t; do t = any(); while (same(t, targets[0])); targets.push(t); }
      if (p.level.expert) { let t; do t = any(); while (targets.some(x => same(x, t))); targets.push(t); }
      const need = targets.map((_, i) => i ? Math.min(1 + Math.floor(p.len / 4), 3) : Math.min(2 + Math.floor(p.len / 4), 4));
      const total = Math.min(9 + p.len, 16);
      const list = [];
      targets.forEach((t, i) => { for (let k = 0; k < need[i]; k++) list.push(Object.assign({ kind: i }, t)); });
      // 其他魚：挑戰級刻意混進「顏色一樣、條紋不一樣」的
      let lookalike = striped ? 3 : 0;
      while (list.length < total) {
        const f = lookalike-- > 0 ? { color: targets[0].color, stripe: !targets[0].stripe } : any();
        if (!targets.some(t => same(t, f))) list.push(Object.assign({ kind: -1 }, f));
      }
      p.units = need.reduce((a, b) => a + b, 0);
      const word = t => `${striped ? (t.stripe ? '有條紋的' : '沒條紋的') : ''}${t.color[0]}魚`;
      const current = () => { let n = 0; return need.findIndex(k => p.got < (n += k)); };
      let hidden = false;
      const ask = () => {
        if (hidden) return void (p.stage.innerHTML = '<span class="q">🤫 照剛剛記的順序釣！</span>');
        const i = current(), t = targets[i], left = need.slice(0, i + 1).reduce((a, b) => a + b, 0) - p.got;
        const then = targets.slice(i + 1).map((x, k) => `<br><small>然後 ${need[i + 1 + k]} 條${word(x)}</small>`).join('');
        p.stage.innerHTML = `<span class="q">${i ? '接著' : targets[1] ? '先' : ''}釣 ${left} 條 <b style="color:${t.color[1]}">${word(t)}</b>${then}</span><span class="target">${fishSVG(t.color[1], t.stripe)}</span>`;
      };
      p.answerText = '要釣' + targets.map(word).join('、再釣');
      ask();
      const asked = p.q;
      if (p.level.expert) later(5000, () => { if (p.done || p.q !== asked) return; hidden = true; if (!p.lock) ask(); else p.back = '<span class="q">🤫 照剛剛記的順序釣！</span>'; });
      p.slots.innerHTML = `<span class="timer"><b style="animation-duration:${this.limit}s"></b></span>`;
      const speed = Math.max(1.6, 4.6 - p.len * .35) * (event === 'special' ? .6 : 1);
      const lanes = shuffle(list.map((_, i) => i));
      p.pad.innerHTML = list.map((f, i) => {
        const d = speed * (.7 + Math.random() * .7), top = lanes[i] / total * 85;
        return `<button class="fish" data-kind="${f.kind}" style="top:${top}%;--d:${d.toFixed(2)}s;animation-delay:${(-Math.random() * d * 2).toFixed(2)}s"><i style="animation-delay:inherit">${fishSVG(f.color[1], f.stripe)}</i></button>`;
      }).join('');
      p.pad.querySelectorAll('.fish').forEach(b => press(b, () => {
        if (p.done || p.lock) return;
        if (+b.dataset.kind !== current()) {
          const f = list[[...p.pad.children].indexOf(b)], t = targets[current()];
          p.lesson = `要釣的是 <b>${targets.map(word).join('，再釣 ')}</b><br>💡 先看清楚要找誰，手指<b>停在牠前面</b>等牠游過來`;
          return miss(p, hidden ? `💡 在心裡一直唸順序，像這樣：<br>「紅魚、藍魚、黃魚…紅魚、藍魚、黃魚…」` : `你釣到${word(f)}，要找的是<b>${word(t)}</b><br>💡 ${f.color === t.color ? '顏色對了，還要看<b>有沒有條紋</b>' : '先看顏色，再動手，不用急'}`);
        }
        hit(p); b.disabled = true; b.classList.add('caught');
        if (p.got >= p.units) finish(p, true); else ask();
      }));
      p.next = () => p.pad.querySelector(`.fish[data-kind="${current()}"]:not(:disabled)`);
    },
    // 大洗牌：魚全部換水道
    mix(p) { const fish = [...p.pad.querySelectorAll('.fish')], tops = shuffle(fish.map(b => b.style.top)); fish.forEach((b, i) => b.style.top = tops[i]); },
  },

  /* ================= 花店：觀察 ================= */
  flower: {
    name: '🌷 阿禾花店', short: '花店', host: 'he', desc: '每一盆裡有一朵花不一樣，快把它找出來！',
    intro: ['找出不一樣的那一朵喔。', 'i_flower'], go: ['開始找！', 'go_flower'],
    levels: [{ label: '簡單・找顏色', start: 1 }, { label: '普通・看表情', start: 3 }, { label: '挑戰・數花瓣', start: 5 }, { label: '高手・花會歪、差一點點', start: 7, expert: true }],
    badge: '眼睛睜大！', min: 1, limit: 30,
    special: { badge: '🌪️ 颳風了！花在轉', text: '颳大風了！花兒轉個不停！', clip: 's_flower', times: 1 },
    best: n => `最高找到第 <b>${n}</b> 級`,
    level: p => `第 ${p.len} 級`,
    prepare(players) { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } },
    ask(p, event) {
      p.units = 3;
      const next = () => {
        const count = [4, 6, 6, 9, 9, 12, 12, 16, 16][p.len - 1];
        const colors = shuffle(['#ff7fa8', '#ffb03a', '#a98be6', '#5fc0ee', '#ff6f61']);
        const base = { petal: colors[0], center: '#ffe07a', n: 6, face: true };
        const kinds = p.len < 3 ? ['petal'] : p.len < 5 ? ['face', 'center'] : p.len < 7 ? ['n', 'face', 'center'] : ['n', 'n', 'face'];
        const kind = pickOne(kinds), odd = Object.assign({}, base);
        if (kind === 'petal') odd.petal = colors[1];
        if (kind === 'center') odd.center = '#ffb3a0';
        if (kind === 'face') odd.face = false;
        if (kind === 'n') odd.n = 5;
        if (p.level.expert) { Object.assign(odd, base); const k = pickOne(['n', 'wink', 'small']); if (k === 'n') odd.n = 5; else odd[k] = true; }
        const at = rand(count);
        p.answerText = '找不一樣的花';
        p.stageHTML = `<span class="q">哪一朵不一樣？ (${p.got + 1}/${p.units})</span>`;
        p.stage.innerHTML = p.stageHTML;
        p.pad.style.setProperty('--cols', count <= 4 ? 2 : count <= 9 ? 3 : 4);
        p.pad.innerHTML = Array.from({ length: count }, (_, i) => `<button class="bloom${event === 'special' ? ' spin' : ''}" data-ok="${i === at ? 1 : 0}" style="--r:${p.level.expert ? rand(360) : 0}deg">${flowerSVG(i === at ? odd : base)}</button>`).join('');
        p.pad.querySelectorAll('button').forEach(b => press(b, () => {
          if (p.done || p.lock) return;
          if (b.dataset.ok !== '1') {
            const where = odd.petal !== base.petal ? '花瓣的顏色' : odd.center !== base.center ? '花心的顏色' : odd.n !== base.n ? `花瓣的數量（${base.n} 片和 ${odd.n} 片）` : odd.small ? '花心的大小' : '眼睛';
            p.lesson = `<span class="duo-row pair">${flowerSVG(base)}${flowerSVG(odd)}<span>不一樣的是<b>${where}</b><br>💡 一次只比一樣東西，一排一排看過去</span></span>`;
            return miss(p, '這朵和別人一樣喔！<br>💡 一次只看<b>一樣東西</b>：先看顏色，<br>再看表情，最後數花瓣');
          }
          hit(p);
          if (p.got >= p.units) finish(p, true); else next();
        }));
        p.next = () => p.pad.querySelector('[data-ok="1"]');
      };
      next();
    },
  },

  /* ================= 雜貨店：計算 ================= */
  grocery: {
    name: '🥫 米姨雜貨店', short: '雜貨店', host: 'mi', desc: '幫米姨數東西、算價錢！',
    intro: ['客人要結帳了，算仔細喔。', 'i_grocery'], go: ['開始算！', 'go_grocery'],
    levels: [{ label: '簡單・數一數', start: 1 }, { label: '普通・加起來', start: 3 }, { label: '挑戰・三樣和找錢', start: 5 }, { label: '高手・乘法和打折', start: 7, expert: true }],
    badge: '要結帳囉！', min: 1, limit: 40,
    special: { badge: '🏷️ 大特價！每樣少1元', text: '大特價！每一樣都便宜一塊錢！', clip: 's_grocery', times: 1 },
    best: n => `最高算到第 <b>${n}</b> 級`,
    level: p => `第 ${p.len} 級`,
    prepare(players) { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } },
    ask(p, event) {
      p.units = 2;
      const goods = ['🍎', '🥛', '🍞', '🍩', '🧀', '🌽', '🍬', '🍌'];
      quiz(p, () => {
        const list = shuffle(goods.slice());
        if (p.level.expert) { // 乘法、打折、找錢
          const rows = Array.from({ length: p.len >= 8 ? 3 : 2 }, (_, i) => ({ icon: list[i], price: 4 + rand(12), qty: 2 + rand(4) }));
          let sum = rows.reduce((a, r) => a + r.price * r.qty, 0);
          const cut = event === 'special' ? rows.reduce((a, r) => a + r.qty, 0) : 0;
          const coupon = p.len >= 9 ? 10 : 0;
          sum -= cut + coupon;
          const paid = Math.ceil((sum + 1) / 100) * 100;
          const tags = rows.map(r => `${r.icon}<small>${r.price}元</small>×${r.qty}`).join(' ＋ ');
          const tip = `${cut ? '（每個少1元）' : ''}${coupon ? `（再折${coupon}元）` : ''}`;
          return { html: `${tags}<br>付 ${paid} 元，找多少？${tip}`, answer: paid - sum, wrong: near(paid - sum, 0),
            hint: () => { const one = cut ? 1 : 0; return `先算每一種多少錢${one ? '（每個先少 1 元）' : ''}：<br>${rows.map(r => `${r.icon} ${r.price - one} × ${r.qty} ＝ ${(r.price - one) * r.qty}`).join('　')}<br><small>全部加起來${coupon ? `，再減 ${coupon} 元` : ''}，才算找多少</small>`; },
            why: (() => { const one = cut ? 1 : 0, parts = rows.map(r => (r.price - one) * r.qty); return `${rows.map(r => `${r.icon} ${r.price - one} × ${r.qty} ＝ ${(r.price - one) * r.qty}`).join('　')}<br>一共：${parts.join(' ＋ ')}${coupon ? ` − ${coupon}` : ''} ＝ ${sum}<br>${countUp(sum, paid)}`; })() };
        }
        if (p.len <= 2) { // 數數看
          const n = 3 + rand(p.len === 1 ? 4 : 6);
          const items = Array(n).fill(list[0]);
          if (p.len === 2) items.push(...Array(2 + rand(3)).fill(list[1]));
          return { html: `<span class="pile">${shuffle(items).join('')}</span>有幾個 ${list[0]}？`, answer: n, wrong: near(n, 1),
            hint: () => `${p.len === 2 ? `只看 ${list[0]}，別的先不管。` : ''}五個圈成一包，再數：<br>${n >= 5 ? swapBox(list[0].repeat(5)) : ''}${n % 5 ? swapBox(list[0].repeat(n % 5)) : ''}`,
            why: `${n >= 5 ? swapBox(list[0].repeat(5)) : ''}${n % 5 ? swapBox(list[0].repeat(n % 5)) : ''}<br>${n > 5 ? `5 ＋ ${n - 5} ＝ <b>${n}</b>` : `一共 <b>${n}</b> 個`}` };
        }
        const off = event === 'special' ? 1 : 0;
        const count = p.len < 5 ? 2 : p.len < 7 ? 3 : 2 + rand(2), max = p.len < 4 ? 6 : 12;
        const prices = Array.from({ length: count }, () => 2 + rand(max));
        const sum = prices.reduce((a, b) => a + b - off, 0);
        const tags = prices.map((v, i) => `${list[i]}<small>${v}元</small>`).join(' ＋ ');
        const tip = off ? '（每樣少1元）' : '';
        // 兩個數怎麼加：超過 10 就先湊十，不然從大的往上數
        const eff = prices.map(v => v - off), less = off ? `每樣先少 1 元：${eff.map((v, i) => `${list[i]} ${v}`).join('、')}<br>` : '';
        const hi = Math.max(eff[0], eff[1]), lo = Math.min(eff[0], eff[1]), two = eff[0] + eff[1], give = 10 - hi, makeTen = hi < 10 && two > 10;
        const plus = count === 2 ? `${hi} ＋ ${lo} ＝ ${two}` : `${eff[0]} ＋ ${eff[1]} ＝ ${two}，${two} ＋ ${eff[2]} ＝ ${sum}`;
        if (p.len >= 7) { const paid = sum < 50 ? 50 : 100; return { html: `${tags}<br>付 ${paid} 元，找多少？${tip}`, answer: paid - sum, wrong: near(paid - sum, 0),
          hint: () => `${less}先算一共多少：${plus}<br><small>付了 ${paid} 元。從 ${sum} 往上數到 ${paid}，要再加多少？</small>`,
          why: `${less}一共：${plus}<br>${countUp(sum, paid)}` }; }
        return { html: `${tags}<br>一共多少元？${tip}`, answer: sum, wrong: near(sum, 1),
          hint: () => less + (count === 3 ? `一次加兩樣就好：<br>${eff[0]} ＋ ${eff[1]} ＝ ${two}，再加 ${eff[2]} 呢？` : makeTen ? `先湊成 10：${hi} 再拿 ${give} 就是 10<br>${lo} 被拿走 ${give}，剩 ${lo - give}<br><small>10 加 ${lo - give} 是多少？</small>` : `從大的 ${hi} 開始，再往上數 ${lo} 個`),
          why: `${less}${count === 2 && makeTen ? `${hi} ＋ ${give} ＝ 10，10 ＋ ${lo - give} ＝ ${two}<br>` : ''}${plus.replace(new RegExp(`${sum}$`), `<b>${sum}</b>`)} 元` };
      });
    },
  },

  /* ================= 圖書館：推理 ================= */
  book: {
    name: '📚 靜靜圖書館', short: '圖書館', host: 'jing', desc: '看出排列的規律，下一個是什麼？',
    intro: ['安靜想一想，規律是什麼呢？', 'i_book'], go: ['請作答。', 'go_book'],
    levels: [{ label: '簡單・兩色規律', start: 1 }, { label: '普通・三色規律', start: 3 }, { label: '挑戰・數字規律', start: 5 }, { label: '高手・藏得很深的規律', start: 7, expert: true }],
    badge: '想一想…', min: 1, limit: 40,
    special: { badge: '🔍 缺的在中間！', text: '這次不見的書，藏在中間喔。', clip: 's_book', times: 1 },
    best: n => `最高解到第 <b>${n}</b> 級`,
    level: p => `第 ${p.len} 級`,
    prepare(players) { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } },
    ask(p, event) {
      p.units = 2;
      quiz(p, () => {
        let seq, rule = null; // rule：{say 規律, ops 每一步的變化, sum 怎麼算出答案, pic 特別的畫法}
        if (p.level.expert) {
          const kind = pickOne(['fib', 'square', 'two', 'mix']), a = 1 + rand(5), b = a + 1 + rand(4);
          if (kind === 'fib') { seq = [a, b]; while (seq.length < 6) seq.push(seq.at(-1) + seq.at(-2)); }
          if (kind === 'square') seq = Array.from({ length: 6 }, (_, i) => (i + a) ** 2);
          if (kind === 'two') seq = Array.from({ length: 7 }, (_, i) => i % 2 ? 40 + a - (i >> 1) * 3 : b + (i >> 1) * 4); // 兩組數字交錯
          if (kind === 'mix') { seq = [a]; for (let i = 0; i < 5; i++) seq.push(i % 2 ? seq[i] + b : seq[i] * 2); }
        } else if (p.len < 5) {
          const c = shuffle(['📕', '📗', '📘', '📙']);
          const shape = p.len < 3 ? [0, 1] : p.len === 3 ? pickOne([[0, 1, 2], [0, 0, 1]]) : pickOne([[0, 0, 1, 1], [0, 1, 1], [0, 1, 0, 2]]);
          seq = Array.from({ length: shape.length * 2 + 1 }, (_, i) => c[shape[i % shape.length]]);
        } else {
          let v = 1 + rand(9), step = pickOne(p.len < 7 ? [2, 3, 5, 10] : [1, 2, 3]);
          const grow = p.len >= 7, twice = p.len >= 8 && Math.random() < .5;
          if (twice) v = 1 + rand(4);
          seq = Array.from({ length: 5 }, (_, i) => { const now = v; if (twice) v *= 2; else { v += step; if (grow) step++; } return now; });
        }
        if (p.level.expert || p.len >= 5) rule = 1;
        const at = event === 'special' ? 2 + rand(seq.length - 3) : seq.length - 1;
        const answer = seq[at];
        const wrong = typeof answer === 'number' ? near(answer, 0) : ['📕', '📗', '📘', '📙'].filter(x => x !== answer);
        let hint, why;
        if (!rule) { // 顏色：把重複的一組圈起來
          const size = (seq.length - 1) / 2, groups = x => [0, 1, 2].map(g => swapBox(seq.slice(g * size, g * size + size).map((b, i) => g * size + i === at ? x : b).join(''))).join('');
          hint = () => `每 ${size} 本是一組，會一直重複：<br>${groups('❓')}<br><small>和別組的同一個位置比比看</small>`;
          why = `${groups(`<u class="it">${answer}</u>`)}<br>每一組都一樣，所以是 ${answer}`;
        } else {
          const d = seq.slice(1).map((v, i) => v - seq[i]), prev = seq[at - 1], shown = seq.map((v, i) => i === at ? '❓' : v), known = i => i !== at && i + 1 !== at;
          const sign = x => x < 0 ? `−${-x}` : `＋${x}`, ops = d.map(sign);
          let say, sum, list = ops, pic = null;
          const root = Math.round(Math.sqrt(seq[0])), squares = seq.every((v, i) => v === (root + i) ** 2);
          if (squares) { say = '都是一個數乘自己'; sum = `${root + at} × ${root + at} ＝ `; pic = x => `<span class="chain">${seq.map((v, i) => `<i class="${i === at ? 'it' : ''}">${i === at ? x : `${root + i}×${root + i}`}</i>`).join('')}</span>`; }
          else if (seq.length === 7) { // 兩組交錯
            const step = at % 2 ? -3 : 4; say = '有兩組數字，輪流出現'; sum = `${seq[at - 2]} ${step < 0 ? '−' : '＋'} ${Math.abs(step)} ＝ `;
            pic = x => [0, 1].map(o => { const own = seq.map((v, i) => i).filter(i => i % 2 === o); return teachChain(own.map(i => i === at ? x : seq[i]), own.slice(1).map(() => '→'), own.indexOf(at)); }).join('<br>');
          }
          else if (d.every(x => x === d[0])) { say = `每次都多 ${d[0]}`; sum = `${prev} ＋ ${d[0]} ＝ `; }
          else if (seq.every((v, i) => !i || v === seq[i - 1] * 2)) { say = '每次都變成兩倍'; list = d.map(() => '×2'); sum = `${prev} × 2 ＝ `; }
          else if (seq.every((v, i) => i < 2 || v === seq[i - 1] + seq[i - 2])) { say = '前面兩個加起來，就是下一個'; list = d.map(() => '→'); sum = `${seq[at - 2]} ＋ ${prev} ＝ `; }
          else if (d.every((x, i) => !i || x === d[i - 1] + 1)) { say = '每次多的數，都比上一次多 1'; sum = `${prev} ＋ ${d[at - 1]} ＝ `; }
          else { const b = seq[2] - seq[1]; say = `「×2」和「＋${b}」輪流`; list = d.map((x, i) => i % 2 ? `＋${b}` : '×2'); sum = at % 2 ? `${prev} × 2 ＝ ` : `${prev} ＋ ${b} ＝ `; }
          hint = () => `${pic ? pic('❓') : teachChain(shown, list.map((x, i) => known(i) ? x : '？'), at)}<br><small>${squares || seq.length === 7 ? say : list[0] === '→' ? '把前面兩個加起來看看' : '看每一步怎麼變，問號那一步也一樣'}</small>`;
          why = `${pic ? pic(answer) : teachChain(seq, list, at)}<br>${say}：${sum}<b>${answer}</b>`;
        }
        return { hint, why, html: `<span class="seq">${seq.map((x, i) => `<i>${i === at ? '❓' : x}</i>`).join('')}</span>`, answer, wrong };
      });
    },
  },
};
