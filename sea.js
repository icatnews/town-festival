/* 海邊小鎮的五間店。介面和 shops.js 一樣（prepare → present → ask） */
'use strict';
(() => {
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } };

  /* ---------- 時鐘 ---------- */
  const clockSVG = m => {
    const at = (deg, r) => [50 + Math.sin(deg / 180 * Math.PI) * r, 50 - Math.cos(deg / 180 * Math.PI) * r];
    const nums = Array.from({ length: 12 }, (_, i) => { const [x, y] = at((i + 1) * 30, 36); return `<text x="${x}" y="${y + 3.5}" font-size="10" font-weight="700" text-anchor="middle" fill="#5a4332">${i + 1}</text>`; }).join('');
    const hand = (deg, r, w, c) => { const [x, y] = at(deg, r); return `<line x1="50" y1="50" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
    return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fffdf6" stroke="#4aa8a0" stroke-width="6"/>${nums}${hand(m / 2, 22, 5, '#3d2f28')}${hand(m % 60 * 6, 32, 3, '#e0556b')}<circle cx="50" cy="50" r="3.5" fill="#3d2f28"/></svg>`;
  };
  // 把一段時間切成「走到整點、整小時、剩下的」，dir 是往後 1 或往前 -1
  const hops = (m, len, dir) => {
    const out = [], past = ((m % 60) + 60) % 60; let first = dir > 0 ? (60 - past) % 60 : past, left = len;
    if (first && first < left) { out.push(first); left -= first; }
    if ((out.length || !first) && left > 60) { const whole = Math.floor(left / 60) * 60; out.push(whole); left -= whole; }
    if (left) out.push(left);
    return out;
  };
  // 畫出 3:45 →15分→ 4:00 →15分→ 4:15
  const timeLine = (m, len, dir, end) => {
    const h = hops(m, len, dir), at = [m]; for (const x of h) at.push(at.at(-1) + x * dir);
    return teachChain(at.map((x, i) => i === h.length && end ? end : time(x)), h.map(x => `${dir > 0 ? '＋' : '−'}${x}分`), h.length);
  };
  // 看鐘的提示：哪一半對了就先說，再教另一半
  const readHint = (m, v) => {
    const [h1, m1] = time(m).split(':'), [h2, m2] = v.split(':');
    return `<span class="duo-row">${clockSVG(m)}<span>${m1 === m2 ? '分鐘看對了！' : h1 === h2 ? '幾點看對了！' : ''}${m1 === m2 ? '' : '紅色長針：五個五個數<br><small>指到 1 是 5 分，指到 2 是 10 分…</small>'}${h1 === h2 ? '' : `${m1 === m2 ? '' : '<br>'}黑色短針：剛走過哪個數字，就是幾點`}</span></span>`;
  };
  const readWhy = m => {
    const h = Math.floor(m / 60) % 12 || 12, n = h % 12 + 1, min = m % 60;
    return `<span class="duo-row">${clockSVG(m)}<span>${min ? `黑色短針走過 ${h}，還沒到 ${n}：${h} 點多<br>紅色長針指著 ${min / 5}：${min / 5} × 5 ＝ ${min} 分` : `黑色短針正對著 ${h}<br>紅色長針指著 12，是整點`}<br>就是 <b>${time(m)}</b></span></span>`;
  };
  const row = (pic, text) => `<span class="duo-row">${pic}<span>${text}</span></span>`;
  const time = m => { m = ((m % 720) + 720) % 720; return `${Math.floor(m / 60) || 12}:${String(m % 60).padStart(2, '0')}`; };
  const otherTimes = (m, steps) => { const set = new Set(); while (set.size < 3) { const v = time(m + pickOne(steps)); if (v !== time(m)) set.add(v); } return [...set]; };

  /* ---------- 積木 ---------- */
  const norm = cells => { const x0 = Math.min(...cells.map(c => c[0])), y0 = Math.min(...cells.map(c => c[1])); return cells.map(([x, y, m]) => m ? [x - x0, y - y0, 1] : [x - x0, y - y0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const turn = cells => norm(cells.map(([x, y, m]) => [-y, x, m]));
  const flip = cells => norm(cells.map(([x, y, m]) => [-x, y, m]));
  const key = c => JSON.stringify(c.map(([x, y]) => [x, y])); // 只比形狀，不管白點
  const turns = c => { const out = [norm(c)]; for (let i = 0; i < 3; i++) out.push(turn(out[i])); return out; };
  // 隨機長一塊「轉四個方向都不一樣、也和鏡子裡不一樣」的積木
  function blob(n) {
    const cells = [[0, 0]];
    while (cells.length < n) {
      const [x, y] = pickOne(cells), [dx, dy] = pickOne([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (!cells.some(c => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]);
    }
    return norm(cells);
  }
  function piece(n) {
    for (;;) {
      const cells = blob(n);
      const all = turns(cells).map(key);
      if (new Set(all).size === 4 && !all.includes(key(flip(cells)))) return norm(cells);
    }
  }
  const pieceSVG = (cells, color) => {
    const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, s = Math.max(w, h, 3);
    const ox = (s - w) / 2, oy = (s - h) / 2;
    return `<svg class="piece" viewBox="0 0 ${s * 10} ${s * 10}">${cells.map(([x, y, m]) => `<rect x="${(x + ox) * 10 + .5}" y="${(y + oy) * 10 + .5}" width="9" height="9" rx="2" fill="${color}" stroke="#5a4332" stroke-width=".8"/>${m ? `<circle cx="${(x + ox) * 10 + 5}" cy="${(y + oy) * 10 + 5}" r="2.6" fill="#fff" stroke="#5a4332" stroke-width=".8"/>` : ''}`).join('')}</svg>`;
  };

  /* ---------- 英文單字（[單字, 圖, 中文]） ---------- */
  const EASY = [['cat', '🐱', '貓'], ['dog', '🐶', '狗'], ['fish', '🐟', '魚'], ['bird', '🐦', '鳥'], ['apple', '🍎', '蘋果'], ['banana', '🍌', '香蕉'], ['milk', '🥛', '牛奶'], ['egg', '🥚', '蛋'], ['cake', '🍰', '蛋糕'], ['sun', '☀️', '太陽'], ['moon', '🌙', '月亮'], ['star', '⭐', '星星'], ['book', '📕', '書'], ['ball', '⚽', '球'], ['car', '🚗', '車'], ['bus', '🚌', '公車'], ['tree', '🌳', '樹'], ['pig', '🐷', '豬'], ['bee', '🐝', '蜜蜂'], ['hat', '🎩', '帽子']];
  const HARD = [['rabbit', '🐰', '兔子'], ['monkey', '🐵', '猴子'], ['elephant', '🐘', '大象'], ['orange', '🍊', '橘子'], ['bread', '🍞', '麵包'], ['flower', '🌷', '花'], ['rainbow', '🌈', '彩虹'], ['umbrella', '☂️', '雨傘'], ['school', '🏫', '學校'], ['window', '🪟', '窗戶'], ['pencil', '✏️', '鉛筆'], ['guitar', '🎸', '吉他'], ['train', '🚆', '火車'], ['airplane', '✈️', '飛機'], ['island', '🏝️', '小島'], ['turtle', '🐢', '烏龜'], ['dolphin', '🐬', '海豚'], ['octopus', '🐙', '章魚'], ['library', '📚', '圖書館'], ['butterfly', '🦋', '蝴蝶']];
  const wordClip = new Audio();
  const speak = w => { wordClip.src = `voice/w_${w}.mp3`; wordClip.play().catch(() => { }); };

  /* ---------- 音樂屋用的八個音 ---------- */
  const NOTES = [['🔴', 262, '#ff6b6b'], ['🟠', 294, '#ffa04a'], ['🟡', 330, '#ffd23f'], ['🟢', 392, '#5fc96f'], ['🔵', 440, '#4aa8e8'], ['🟣', 523, '#a77ee0'], ['🩷', 587, '#ff8fc0'], ['🟤', 659, '#b0805a']];

  Object.assign(SHOPGAMES, {
    /* ================= 音樂屋：聽覺記憶 ================= */
    music: {
      noSprint: true, // 兩邊各自出題時鈴聲會混在一起
      town: 'sea', name: '🔔 琴姐音樂屋', short: '音樂屋', host: 'qin', desc: '聽清楚鈴鐺的順序，照樣敲回來！',
      intro: ['豎起耳朵，聽好囉。', 'i_music'], go: ['換你敲！', 'go_music'],
      levels: [{ label: '簡單・4個鈴', start: 2, keys: 4 }, { label: '普通・5個鈴', start: 3, keys: 5 }, { label: '挑戰・6個鈴', start: 4, keys: 6 }, { label: '高手・8個鈴要倒著敲', start: 5, keys: 8, expert: true }],
      badge: '聽好喔…', min: 2, limit: 35,
      special: { badge: '💨 節奏變快了！', text: '注意，這次彈得很快！', clip: 's_music', times: 1 },
      best: n => `最多記住 <b>${n}</b> 個音`,
      level: p => `這次記 ${p.len} 個音`,
      prepare(players) {
        const picks = Array.from({ length: Math.max(...players.map(p => p.len)) }, Math.random), few = Math.min(...players.map(p => p.level.keys)), duo = players.length > 1;
        for (const p of players) {
          p.slots.innerHTML = '';
          p.order = picks.slice(0, p.len).map(r => Math.floor(r * few)); // 兩邊聽同一首，難度高的多記幾個音
          p.answer = p.level.expert ? p.order.slice().reverse() : p.order.slice();
          p.units = p.len;
          p.pad.style.setProperty('--cols', p.level.keys === 8 ? 4 : p.level.keys === 4 ? 2 : 3);
          p.pad.innerHTML = NOTES.slice(0, p.level.keys).map(([, , c], i) => `<button disabled class="bell" data-n="${i}" style="--bell:${c}">🔔</button>`).join('');
          p.pad.querySelectorAll('button').forEach(b => press(b, () => {
            if (p.done || p.lock) return;
            const n = +b.dataset.n;
            // 兩個人一起敲時只亮燈、輕輕「嗒」一聲，才不會吵到對方
            if (duo) { beep(1500, .03, 0, 'sine', .05); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 220); }
            else beep(NOTES[n][1], .35, 0, 'triangle', .25);
            if (n !== p.answer[p.got]) {
              const c = p.answer.map(x => NOTES[x][0]);
              p.lesson = `${p.level.expert ? '倒著敲' : '順序'}是：${chunks(c, 3)}<br>💡 像記電話號碼一樣，<b>分成一段一段</b>記`;
              return miss(p, `${p.got ? `前面 ${p.got} 個都對了！` : ''}第 ${p.got + 1} 個是哪個鈴？<br>💡 ${p.level.expert ? '先照順序在心裡唱一次，再<b>從最後一個</b>往回敲' : '在心裡把旋律<b>唱一遍</b>，再敲下一個'}`);
            }
            p.got++; this.slots(p);
            if (p.got === p.answer.length) finish(p, true);
          }));
          p.next = () => p.pad.querySelector(`[data-n="${p.answer[p.got]}"]`);
        }
      },
      slots(p) { p.slots.innerHTML = p.answer.map((n, i) => `<i>${p.got > i ? NOTES[n][0] : ''}</i>`).join(''); },
      async present(players, event) {
        const speed = event === 'special' ? 420 : 700;
        const longest = Math.max(...players.map(p => p.len));
        for (const p of players) p.stage.innerHTML = '<span>👂 聽…看哪個鈴亮</span>';
        for (let k = 0; k < longest; k++) {
          const on = [];
          for (const p of players) if (k === p.len) p.stage.innerHTML = '<span>✋ 你的記到這裡就好！<br><small>後面是對方的</small></span>';
          for (const p of players) if (k < p.len) on.push(p.pad.children[[...p.pad.children].findIndex(b => +b.dataset.n === p.order[k])]);
          const first = players.find(p => k < p.len);
          beep(NOTES[first.order[k]][1], speed / 1000, 0, 'triangle', .25);
          on.forEach(b => b && b.classList.add('lit'));
          await wait(speed);
          on.forEach(b => b && b.classList.remove('lit'));
          await wait(180);
        }
      },
      ask(p) {
        p.answerText = '答案 ' + p.answer.map(n => NOTES[n][0]).join('');
        p.stageHTML = `<span>${p.level.expert ? '🔄 倒著敲！' : '照順序敲！'}</span>`;
        p.stage.innerHTML = p.stageHTML;
        this.slots(p);
        p.pad.querySelectorAll('button').forEach(b => b.disabled = false);
      },
      mix(p) { shuffle([...p.pad.children]).forEach(b => p.pad.appendChild(b)); },
    },

    /* ================= 鐘錶行：時間 ================= */
    clock: {
      town: 'sea', name: '🕐 鐘爺爺鐘錶行', short: '鐘錶行', host: 'zhong', desc: '看時鐘，幫鐘爺爺算時間！',
      intro: ['看清楚長針和短針喔。', 'i_clock'], go: ['開始看鐘！', 'go_clock'],
      levels: [{ label: '簡單・整點和半點', start: 1 }, { label: '普通・看到幾分', start: 3 }, { label: '挑戰・幾分鐘以後', start: 5 }, { label: '高手・算經過時間', start: 7, expert: true }],
      badge: '現在幾點？', min: 1, limit: 40,
      special: { badge: '⏪ 往回算！', text: '這次要往回算時間喔！', clip: 's_clock', times: 1 },
      best: n => `最高算到第 <b>${n}</b> 級`,
      level: p => `第 ${p.len} 級`,
      prepare: clear,
      ask(p, event) {
        p.units = 2;
        const back = event === 'special' ? -1 : 1;
        quiz(p, () => {
          const h = rand(12) * 60;
          if (p.len < 3) {
            const m = h + (p.len === 2 ? pickOne([0, 30]) : 0);
            return { html: `${clockSVG(m)}<br>現在幾點？`, answer: time(m), wrong: otherTimes(m, [-60, 60, 120, -120, 30, 180]), hint: v => readHint(m, v), why: readWhy(m) };
          }
          if (p.len < 5) {
            const m = h + 5 * (1 + rand(11));
            return { html: `${clockSVG(m)}<br>現在幾點幾分？`, answer: time(m), wrong: otherTimes(m, [-60, 60, 5, -5, 25, -25]), hint: v => readHint(m, v), why: readWhy(m) };
          }
          const m = h + 5 * rand(12), add = p.len < 7 ? pickOne([10, 15, 20, 30]) : pickOne([35, 45, 50, 75, 90]);
          if (p.level.expert && back === 1) {
            const gap = 5 * (5 + rand(30));
            return { html: `<span class="clocks">${clockSVG(m)}➜${clockSVG(m + gap)}</span><br>經過了幾分鐘？`, answer: gap, wrong: near(gap / 5, 1).map(v => v * 5),
              hint: () => `從 ${time(m)} 走到 ${time(m + gap)}<br>先走到整點，再往下走：<br>${(h => { let t = m; return teachChain([time(m), ...h.map(x => time(t += x))], h.map(() => '？分'), -1); })(hops(m, gap, 1))}<br><small>每一段幾分鐘？最後加起來</small>`,
              why: `${timeLine(m, gap, 1)}<br>${hops(m, gap, 1).length > 1 ? `${hops(m, gap, 1).join(' ＋ ')} ＝ <b>${gap}</b> 分鐘` : `一共 <b>${gap}</b> 分鐘`}` };
          }
          const ans = m + add * back;
          return { html: `${clockSVG(m)}<br>${add} 分鐘${back > 0 ? '以後' : '以前'}是幾點？`, answer: time(ans), wrong: otherTimes(ans, [-60, 60, 5, -5, 10, -10]),
            hint: () => { const many = hops(m, add, back).length > 1; return `現在是 ${time(m)}。${many ? `先${back > 0 ? '走' : '退'}到整點，再${back > 0 ? '走' : '退'}剩下的：` : `一次${back > 0 ? '走' : '退'} ${add} 分鐘：`}<br>${timeLine(m, add, back, '❓')}`; },
            why: `${timeLine(m, add, back)}<br><small>1 小時是 60 分鐘，先到整點比較好算</small>` };
        });
      },
    },

    /* ================= 郵局：空間記憶 ================= */
    post: {
      town: 'sea', name: '📮 阿信郵局', short: '郵局', host: 'xin', desc: '照著箭頭走，信要送到哪一間？',
      intro: ['記住路線，從郵局出發。', 'i_post'], go: ['出發送信！', 'go_post'],
      levels: [{ label: '簡單・箭頭看得到', start: 1, size: 3, keep: true }, { label: '普通・背箭頭', start: 3, size: 4 }, { label: '挑戰・路更長', start: 5, size: 4 }, { label: '高手・大地圖走好幾格', start: 6, size: 5, expert: true }],
      badge: '準備送信！', min: 1, limit: 35,
      special: { badge: '🔄 回頭路！', text: '箭頭反過來走喔！往右要走左邊！', clip: 's_post', times: 1 },
      best: n => `最高送到第 <b>${n}</b> 級`,
      level: p => `第 ${p.len} 級`,
      prepare: clear,
      ask(p, event) {
        p.units = 2;
        const size = p.level.size, DIRS = [['⬆️', 0, -1], ['⬇️', 0, 1], ['⬅️', -1, 0], ['➡️', 1, 0]];
        const next = () => {
          let x = rand(size), y = rand(size);
          const start = y * size + x, path = [];
          for (let i = 0; i < p.len + 1; i++) {
            const max = p.level.expert ? 3 : 1;
            // 先算每個方向最多能走幾格，才不會四個方向都走不出去
            const moves = DIRS.map(([icon, dx, dy]) => ({ icon, dx, dy, room: dx > 0 ? size - 1 - x : dx < 0 ? x : dy > 0 ? size - 1 - y : y }))
              .filter(m => m.room > 0).map(m => ({ ...m, k: 1 + rand(Math.min(max, m.room)) }));
            const m = pickOne(moves);
            x += m.dx * m.k; y += m.dy * m.k; path.push(m);
          }
          const goal = y * size + x, back = { '⬆️': '⬇️', '⬇️': '⬆️', '⬅️': '➡️', '➡️': '⬅️' };
          const arrows = path.map(m => `<i>${event === 'special' ? back[m.icon] : m.icon}${m.k > 1 ? `<small>${m.k}</small>` : ''}</i>`).join('');
          p.answerText = '要送到亮亮的那一間';
          p.stageHTML = `<span class="path">${arrows}</span>`;
          p.stage.innerHTML = p.stageHTML;
          p.pad.style.setProperty('--cols', size);
          p.pad.innerHTML = Array.from({ length: size * size }, (_, i) => `<button class="home" data-ok="${i === goal ? 1 : 0}">${i === start ? '📮' : '🏠'}</button>`).join('');
          const buttons = [...p.pad.children];
          buttons.forEach(b => press(b, () => {
            if (p.done || p.lock) return;
            if (b.dataset.ok !== '1') { b.disabled = true; b.textContent = '✖️';
              const way = path.map(m => `<i>${m.icon}${m.k > 1 ? `<small>${m.k}</small>` : ''}</i>`).join('');
              p.lesson = `從 📮 出發：<span class="path">${way}</span>送到<b>亮亮的那一間</b><br>💡 用手指從 📮 開始，跟著箭頭一格一格走`;
              miss(p, `💡 用手指從 📮 出發，<b>一個箭頭走一次</b>${event === 'special' ? '<br>這次箭頭要反過來走喔！' : p.level.expert ? '<br>箭頭旁邊的數字，是要走幾格' : ''}<span class="path">${arrows}</span>`); if (p.done) buttons[goal].classList.add('lit'); return; }
            hit(p);
            if (p.got >= p.units) finish(p, true); else next();
          }));
          p.next = () => p.pad.querySelector('[data-ok="1"]');
          if (!p.level.keep) {
            const got = p.got, asked = p.q;
            later(900 + path.length * 700, () => {
              if (p.done || p.got !== got || p.q !== asked) return;
              p.stageHTML = '<span>🤫 信要送到哪一間？</span>';
              if (!p.lock) p.stage.innerHTML = p.stageHTML; else p.back = p.stageHTML;
            });
          }
        };
        next();
      },
    },

    /* ================= 積木屋：旋轉 ================= */
    block: {
      town: 'sea', name: '🧩 阿吉積木屋', short: '積木屋', host: 'ji', desc: '上面的積木轉一轉，會變成下面哪一塊？',
      intro: ['積木可以轉，不能翻面。找出轉過來的那一塊！', 'i_block'], go: ['開始找！', 'go_block'],
      levels: [{ label: '簡單・4格', start: 1 }, { label: '普通・5格', start: 3 }, { label: '挑戰・小心鏡子', start: 5 }, { label: '高手・全是陷阱', start: 7, expert: true }],
      badge: '轉一轉！', min: 1, limit: 40,
      special: { badge: '🪞 找鏡子裡的！', text: '這次要找鏡子裡的樣子喔！', clip: 's_block', times: 1 },
      best: n => `最高解到第 <b>${n}</b> 級`,
      level: p => `第 ${p.len} 級`,
      prepare: clear,
      ask(p, event) {
        p.units = 2;
        const mirror = event === 'special';
        quiz(p, () => {
          const n = p.level.expert ? 6 + (p.len >= 9 ? 1 : 0) : p.len < 3 ? 4 : p.len < 7 ? 5 : 6;
          const color = pickOne(['#ff7b72', '#ffb03a', '#5fc96f', '#4aa8e8', '#a77ee0']);
          const tricky = p.level.expert || p.len >= 5, dots = !tricky && p.len < 3; // 前兩級有白點可以跟著看，第 5 級起才有翻面的陷阱
          const mark = c => dots ? c.map((q, i) => i === spot ? [q[0], q[1], 1] : q) : c, raw = piece(n);
          const near = ([x, y], c) => c.filter(o => Math.abs(o[0] - x) + Math.abs(o[1] - y) === 1).length;
          const spot = raw.findIndex(q => near(q, raw) === 1); // 白點畫在尾端
          const base = mark(raw), goal = mirror ? flip(base) : base, fake = mirror ? base : flip(base);
          const quarter = 1 + Math.floor(Math.random() * 3), shapes = { A: turns(goal)[quarter] };
          const used = new Set([key(shapes.A)]), same = turns(goal).map(key), back = turns(fake).map(key);
          const fakes = p.level.expert ? turns(fake) : tricky ? [pickOne(turns(fake))] : [];
          for (const k of ['B', 'C', 'D']) {
            let s = fakes.pop();
            while (!s || used.has(key(s)) || same.includes(key(s)) || (!tricky && back.includes(key(s)))) { s = blob(n); if (dots) { const i = s.findIndex(q => near(q, s) === 1); s = s.map((q, j) => j === Math.max(i, 0) ? [q[0], q[1], 1] : q); } }
            shapes[k] = s; used.add(key(s));
          }
          const spin = (cells, cls) => pieceSVG(cells, color).replace('class="piece"', `class="piece ${cls}"`);
          return { html: `<span class="ask">${pieceSVG(base, color)}</span>${mirror ? '照鏡子以後是哪一個？' : '把它轉一轉，會變成哪一個？'}`, answer: 'A', wrong: ['B', 'C', 'D'], show: k => pieceSVG(shapes[k], color), answerText: mirror ? '要找左右相反的' : '只能轉，不能翻面',
            hint: k => row(spin(goal, 'round'), `${back.includes(key(shapes[k])) ? (mirror ? '你選的是直接轉過來的，沒有照鏡子' : '你選的是<b>翻面</b>的，不能翻面喔') : '你選的形狀不一樣喔'}<br>👀 看它轉一圈${dots ? '，跟著<b>白點</b>看' : ''}<br>哪一次停下來，和下面的一樣？`),
            why: row(spin(goal, 'to' + quarter), `${mirror ? '先左右相反，' : ''}往右轉 <b>${quarter}</b> 次<br>就變成答案了！`) };
        });
      },
    },

    /* ================= 英文碼頭 ================= */
    english: {
      town: 'sea', name: '⚓ 船長英文碼頭', short: '英文碼頭', host: 'hai', desc: '幫船長認英文單字，貨物才不會搬錯！',
      intro: ['看清楚，聽清楚。', 'i_english'], go: ['開始搬貨！', 'go_english'],
      levels: [{ label: '簡單・看圖選單字', start: 1 }, { label: '普通・聽聲音選圖', start: 3 }, { label: '挑戰・缺哪個字母', start: 5 }, { label: '高手・自己拼單字', start: 7, expert: true }],
      badge: 'Ready?', min: 1, limit: 45,
      special: { badge: '🔤 看中文選英文！', text: '這次看中文，選出英文！', clip: 's_english', times: 1 },
      best: n => `最高過到第 <b>${n}</b> 級`,
      level: p => `第 ${p.len} 級`,
      prepare: clear,
      ask(p, event) {
        p.units = 2;
        if (p.level.expert) return this.spell(p);
        quiz(p, () => {
          const pool = shuffle((p.len < 4 ? EASY : p.len < 7 ? EASY.concat(HARD) : HARD).slice());
          const [word, icon, zh] = pool[0], others = pool.slice(1, 4);
          const answerText = `${icon} ${zh} 是 ${word}`, all = EASY.concat(HARD), find = v => all.find(w => w[0] === v || w[1] === v);
          const why = `${icon} ${zh}　<b>${word}</b><br>${[...word].join(' - ')}<br><small>💡 一邊看圖、一邊唸三次，最容易記住</small>`;
          const hint = v => { const w = find(v); return w ? `<b>${w[0]}</b> 是 ${w[1]} ${w[2]}<br>再找找看，哪一個才是？` : '再想想看！'; };
          if (event === 'special') return { html: `<span class="big-word">${zh}</span>英文是哪一個？`, answer: word, wrong: others.map(w => w[0]), answerText, hint, why };
          if (p.len < 3) return { html: `<span class="big-word">${icon}</span>這是什麼？`, answer: word, wrong: others.map(w => w[0]), answerText, hint, why };
          if (p.len < 5) return {
            html: '<button class="listen">🔊 按我聽</button>', answer: icon, wrong: others.map(w => w[1]), answerText, hint, why,
            ready: () => press(p.stage.querySelector('.listen'), () => speak(word)),
          };
          const at = 1 + rand(word.length - 1), letter = word[at];
          const wrong = shuffle([...'abcdefghijklmnoprstuw'].filter(c => c !== letter)).slice(0, 3);
          return { html: `<span class="big-word">${icon} ${word.slice(0, at)}_${word.slice(at + 1)}</span>缺哪個字母？`, answer: letter, wrong, answerText, why, hint: v => `填進去變成 <b>${word.slice(0, at)}${v}${word.slice(at + 1)}</b>，不是這樣拼喔<br>💡 慢慢唸，聽聽看中間是什麼聲音` };
        });
      },
      spell(p) {
        const next = () => {
          const [word, icon, zh] = pickOne(p.len < 8 ? EASY.concat(HARD).filter(w => w[0].length >= 4 && w[0].length <= 6) : HARD);
          let at = 0;
          p.answerText = `${icon} ${zh} 是 ${word}`;
          p.stageHTML = `<span class="big-word">${icon} ${zh}</span><span class="letters"></span>`;
          p.stage.innerHTML = p.stageHTML;
          const draw = () => { p.slots.innerHTML = [...word].map((c, i) => `<i>${i < at ? c : ''}</i>`).join(''); };
          draw();
          p.pad.style.setProperty('--cols', 4);
          p.pad.innerHTML = shuffle([...word]).map(c => `<button class="abc" data-c="${c}">${c}</button>`).join('');
          p.pad.querySelectorAll('button').forEach(b => press(b, () => {
            if (p.done || p.lock) return;
            if (b.dataset.c !== word[at]) { speak(word); p.lesson = `${icon} ${zh}　<b>${word}</b><br>${[...word].join(' - ')}<br><small>💡 長的單字切成兩段記，比較容易</small>`; return miss(p, `${at ? `已經拼好 <b>${word.slice(0, at)}</b>，` : ''}仔細聽一次！<br>💡 一個音一個音慢慢唸，想想下一個字母`); }
            at++; b.disabled = true; b.style.visibility = 'hidden'; beep(520 + at * 60, .1); draw();
            if (at < word.length) return;
            speak(word); hit(p);
            if (p.got >= p.units) finish(p, true); else next();
          }));
          p.next = () => p.pad.querySelector(`[data-c="${word[at]}"]:not(:disabled)`);
        };
        next();
      },
    },
  });
})();
