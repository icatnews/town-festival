/* 泡泡海底城的五間店。介面和 shops.js 一樣（prepare → ask） */
'use strict';
(() => {
  const between = (a, b) => a + rand(b - a + 1);
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } };
  const common = { town: 'deep', min: 1, best: n => `最高解到第 <b>${n}</b> 級`, level: p => `第 ${p.len} 級`, prepare: clear, events: () => ['normal', 'normal'] };

  /* ---------- 嫌疑魚（顏色、條紋、帽子、眼鏡） ---------- */
  const suspectSVG = f => `<svg viewBox="0 0 120 92"><g transform="translate(0 20)"><path d="M88 35 L116 10 L108 35 L116 60Z" fill="${FISH[f.color][1]}"/><ellipse cx="52" cy="35" rx="42" ry="28" fill="${FISH[f.color][1]}" stroke="#fff" stroke-width="3"/>${f.stripe ? '<path d="M56 8 Q48 35 56 62 M74 13 Q66 35 74 57" stroke="#fff" stroke-width="8" fill="none"/>' : ''}<circle cx="28" cy="28" r="8" fill="#fff"/><circle cx="26" cy="29" r="4.5" fill="#33241f"/><path d="M14 43 Q21 49 29 45" stroke="#7a2f2a" stroke-width="3" fill="none" stroke-linecap="round"/>${f.glasses ? '<g fill="none" stroke="#222" stroke-width="4"><circle cx="28" cy="28" r="12"/><path d="M40 27 H58"/></g>' : ''}</g>${f.hat ? '<path d="M22 32 L30 4 H62 L68 26Z" fill="#6a4a2f"/><path d="M10 36 Q44 18 82 28" stroke="#6a4a2f" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M25 25 L66 20" stroke="#ffd23f" stroke-width="6"/>' : ''}</svg>`;

  Object.assign(SHOPGAMES, {
    /* ================= 章魚廚房：一心多用 ================= */
    octo: Object.assign({}, common, {
      name: '🐙 章魚廚房', short: '章魚廚房', host: 'zhang', desc: '好多鍋一起煮！冒綠光的那一刻，快點端走！', limit: 50, badge: '開火囉！',
      intro: ['每一鍋都要看好喔。', 'i_octo'], go: ['開始煮！', 'go_octo'],
      levels: [{ label: '簡單・3鍋', start: 1 }, { label: '普通・4鍋', start: 3 }, { label: '挑戰・5鍋', start: 5 }, { label: '高手・7鍋還有臭靴子', start: 8, expert: true }],
      best: n => `最高煮到第 <b>${n}</b> 級`,
      ask(p) {
        const foods = ['🍤', '🍜', '🍙', '🥟', '🍲', '🍛', '🍣', '🥘'], asked = p.q;
        const pots = [3, 3, 4, 4, 5, 6, 6, 7, 8][p.len - 1], stay = Math.max(1200, 2700 - p.len * 160);
        p.units = Math.min(4 + Math.floor(p.len / 2), 8);
        p.answerText = '變綠色才能端！';
        p.stage.innerHTML = `<span class="q">端走 <b>${p.units}</b> 道菜！<br><small>${p.level.expert ? '綠光才端，🥾 不要碰' : '還沒綠不能端，太久會燒焦'}</small></span>`;
        const draw = () => p.slots.innerHTML = Array.from({ length: p.units }, (_, i) => `<i>${p.got > i ? '🍽️' : ''}</i>`).join('');
        draw();
        p.pad.style.setProperty('--cols', pots === 4 ? 2 : pots <= 6 ? 3 : 4);
        p.pad.innerHTML = '<button class="pot"></button>'.repeat(pots);
        const step = (b, ms, fn) => { const tok = b.tok = (b.tok || 0) + 1; later(ms, () => { if (!p.done && p.q === asked && b.tok === tok) fn(); }); };
        const cook = b => {
          const ms = between(1800, 4600), trap = p.level.expert && Math.random() < .25;
          b.dataset.s = 'raw'; b.style.setProperty('--t', ms + 'ms'); b.innerHTML = `<i>🫕</i><u></u>`;
          step(b, ms, () => {
            b.dataset.s = trap ? 'trap' : 'ready'; b.innerHTML = `<i>${trap ? '🥾' : pickOne(foods)}</i>`;
            step(b, stay, () => { if (trap) return cook(b); b.dataset.s = 'burnt'; b.innerHTML = '<i>💨</i>'; step(b, 900, () => cook(b)); });
          });
        };
        const all = [...p.pad.children];
        all.forEach((b, i) => {
          b.dataset.s = 'raw'; b.innerHTML = '<i>🫕</i>'; step(b, i * 350, () => cook(b));
          press(b, () => {
            if (p.done || p.lock || b.dataset.s === 'burnt') return;
            if (b.dataset.s !== 'ready') { p.lesson = '💡 眼睛<b>輪流看</b>每一鍋，不要只盯著一鍋<br>橘色的線快跑滿了，就是快煮好了'; return miss(p, b.dataset.s === 'trap' ? '那是臭靴子！🥾 不能端<br>💡 先看清楚，再伸手' : '還沒煮好！要等它<b>變綠色</b><br>💡 看橘色的線，快跑滿的那一鍋先準備'); }
            hit(p); draw(); cook(b);
            if (p.got >= p.units) finish(p, true);
          });
        });
        p.next = () => all.find(b => b.dataset.s === 'ready');
      },
    }),

    /* ================= 貝殼劇場：翻牌記憶 ================= */
    shell: Object.assign({}, common, {
      name: '🐚 貝殼劇場', short: '貝殼劇場', host: 'bei', desc: '記住貝殼裡藏了誰，把一樣的找出來！', limit: 60, badge: '好戲開場！',
      intro: ['先看一眼，記住位置喔。', 'i_shell'], go: ['貝殼要關起來囉！', 'go_shell'],
      levels: [{ label: '簡單・3對', start: 1 }, { label: '普通・5對', start: 3 }, { label: '挑戰・6對', start: 4 }, { label: '高手・8對', start: 6, expert: true }],
      best: n => `最多記住 <b>${Math.min(2 + n, 8)}</b> 對`, level: p => `${Math.min(2 + p.len, 8)} 對貝殼`,
      ask(p) {
        const pairs = Math.min(2 + p.len, 8), asked = p.q, icons = shuffle(['🐠', '🦀', '🐙', '🦐', '🐢', '🐳', '⭐', '💎', '🦑', '🐡']).slice(0, pairs);
        let lives = p.level.expert ? 5 : pairs + 1, open = null, busy = true;
        p.units = pairs; p.answerText = '差一點點！'; p.lesson = '差一點點！💡 分成<b>上面、下面</b>，一排一排記<br>邊看邊唸：「左上是誰、右下是誰」<br>還有，先翻<b>記得最清楚</b>的那一對';
        p.pad.style.setProperty('--cols', pairs === 3 ? 3 : pairs === 5 || pairs === 7 ? 5 : 4);
        p.pad.innerHTML = shuffle([...icons, ...icons]).map(x => `<button class="card open" data-c="${x}">${x}</button>`).join('');
        const all = [...p.pad.children], shut = b => { b.classList.remove('open'); b.textContent = '🐚'; }, show = b => { b.classList.add('open'); b.textContent = b.dataset.c; };
        const draw = () => p.slots.innerHTML = `<span class="lives">${'❤️'.repeat(Math.max(0, lives))}</span>`;
        p.stage.innerHTML = '<span class="q">👀 快記住！</span>'; draw();
        later(1000 + pairs * 420, () => { if (p.done || p.q !== asked) return; all.forEach(shut); busy = false; p.stage.innerHTML = '<span class="q">找出一樣的一對！</span>'; });
        all.forEach(b => press(b, () => {
          if (p.done || p.lock || busy || b.classList.contains('open')) return;
          show(b); beep(620, .08);
          if (!open) { open = b; return; }
          const a = open; open = null;
          if (a.dataset.c === b.dataset.c) { a.classList.add('ok'); b.classList.add('ok'); hit(p); if (p.got >= pairs) finish(p, true); return; }
          busy = true; lives--; draw(); beep(200, .2);
          later(850, () => { if (p.done || p.q !== asked) return; shut(a); shut(b); busy = false; if (lives <= 0) finish(p, false); });
        }));
        p.next = () => busy ? null : open ? all.find(b => b !== open && b.dataset.c === open.dataset.c) : all.find(b => !b.classList.contains('open'));
      },
    }),

    /* ================= 沉船寶藏：線索推密碼 ================= */
    wreck: Object.assign({}, common, {
      name: '🗝️ 沉船寶藏', short: '沉船寶藏', host: 'chuan', desc: '看線索，猜出寶箱的密碼！', limit: 60, badge: '發現寶箱！',
      intro: ['每一條線索都要符合喔。', 'i_wreck'], go: ['開始解密！', 'go_wreck'],
      levels: [{ label: '簡單・兩條線索', start: 1 }, { label: '普通・三條線索', start: 3 }, { label: '挑戰・看數字拆開', start: 5 }, { label: '高手・三位數密碼', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        quiz(p, () => {
          const [lo, hi] = p.len < 3 ? [1, 20] : p.len < 5 ? [10, 60] : p.len < 7 ? [10, 99] : [100, 999];
          for (;;) {
            const a = between(lo, hi), dig = v => String(v).split('').map(Number), D = dig(a), wide = hi > 100 ? 90 : hi > 60 ? 15 : 6;
            const big = a - between(1, wide), small = a + between(1, wide), pool = [
              [a % 2 ? '是單數' : '是雙數', v => v % 2 === a % 2, v => `個位是 ${v % 10}`], [`比 ${big} 大`, v => v > big], [`比 ${small} 小`, v => v < small],
            ];
            for (const m of p.len < 3 ? [5] : [3, 4, 5]) pool.push([...(a % m ? [`不是 ${m} 的倍數`, v => v % m > 0] : [`是 ${m} 的倍數`, v => v % m === 0]), v => v % m ? `${v} ÷ ${m} 還剩 ${v % m}` : `${v} ÷ ${m} ＝ ${v / m}`]);
            if (p.len >= 5) {
              const sum = D.reduce((x, y) => x + y), first = D[0], last = D.at(-1), diff = first - last, names = hi > 100 ? ['百位', '個位'] : ['十位', '個位'];
              pool.splice(1, 2); // 高級不給範圍，要靠拆數字
              pool.push([`每個數字加起來是 ${sum}`, v => dig(v).reduce((x, y) => x + y) === sum, v => `${dig(v).join(' ＋ ')} ＝ ${dig(v).reduce((x, y) => x + y)}`]);
              pool.push([diff ? `${names[0]}比${names[1]}${diff > 0 ? '大' : '小'} ${Math.abs(diff)}` : `${names[0]}和${names[1]}一樣`, v => dig(v)[0] - dig(v).at(-1) === diff, v => `${names[0]} ${dig(v)[0]}、${names[1]} ${dig(v).at(-1)}`]);
              if (hi > 100) pool.push([`十位是${D[1] % 2 ? '單數' : '雙數'}`, v => dig(v)[1] % 2 === D[1] % 2, v => `十位是 ${dig(v)[1]}`]);
            }
            const n = p.len < 3 ? 2 : p.len < 8 ? 3 : 4, clues = shuffle(pool).slice(0, n);
            // 錯的選項只違反其中一條，而且盡量違反不同條 → 每條線索都用得到
            const wrong = [];
            for (const at of shuffle(clues.map((_, i) => i)).concat(clues.map((_, i) => i), clues.map((_, i) => i))) {
              const list = [];
              for (let v = lo; v <= hi; v++) if (v !== a && !wrong.includes(v) && clues.every(([, ok], i) => ok(v) === (i !== at))) list.push(v);
              if (list.length && wrong.length < 3) wrong.push(pickOne(list));
            }
            if (wrong.length < 3) continue;
            // 把一個號碼拿去對每一條線索
            const check = v => `<span class="checks">${clues.map(([t, ok, how]) => `<span class="${ok(v) ? '' : 'no'}">${ok(v) ? '✔' : '✖'} ${t}${how ? `<small>（${how(v)}）</small>` : ''}</span>`).join('')}</span>`;
            return { hint: v => `拿 <b>${v}</b> 一條一條檢查：${check(+v)}<small>有一條不符合，就不是密碼</small>`, why: `密碼是 <b>${a}</b>，每一條都符合：${check(a)}`,
              html: `<span class="clues">${clues.map(([t]) => `<i>🔎 ${t}</i>`).join('')}</span>`, answer: a, wrong, show: v => `<span class="chest">${v}</span>`, answerText: `密碼是 ${a}` };
          }
        });
      },
    }),

    /* ================= 海龜迷宮：先想好路線 ================= */
    maze: Object.assign({}, common, {
      name: '🐢 海龜迷宮', short: '海龜迷宮', host: 'gui', desc: '力氣有限，先想好路線，再帶海龜回家！', limit: 70, badge: '回家囉！',
      intro: ['力氣有限，走錯就不夠用喔。', 'i_maze2'], go: ['先別動！用眼睛走一遍！', 'look_maze'],
      levels: [{ label: '簡單・走回家', start: 1 }, { label: '普通・撿一顆珍珠', start: 3 }, { label: '挑戰・撿兩顆', start: 5 }, { label: '高手・一步都不能浪費', start: 7, expert: true }],
      ask(p) {
        const size = p.len < 3 ? 4 : p.len < 7 ? 5 : 6, want = p.len < 3 ? 0 : p.len < 5 ? 1 : p.len < 7 ? 2 : 3, slack = p.len < 3 ? 2 : p.len < 6 ? 1 : 0;
        let rocks, pearls, goal, start, best;
        const around = c => [c - size, c + size, c % size ? c - 1 : -1, c % size < size - 1 ? c + 1 : -1].filter(n => n >= 0 && n < size * size && !rocks.has(n));
        const grab = (c, mask) => { const i = pearls.indexOf(c); return i < 0 ? mask : mask | 1 << i; };
        // 撿完所有珍珠再到家的最短路
        function solve(c, mask) {
          const full = (1 << pearls.length) - 1, from = new Map([[c * 8 + mask, null]]), queue = [[c, mask]];
          while (queue.length) {
            const [x, m] = queue.shift();
            if (x === goal && m === full) { const path = []; let k = x * 8 + m; while (from.get(k) !== null) { path.unshift(k >> 3); k = from.get(k); } return path; }
            for (const n of around(x)) { const nm = grab(n, m), k = n * 8 + nm; if (!from.has(k)) { from.set(k, x * 8 + m); queue.push([n, nm]); } }
          }
        }
        do {
          const cells = shuffle(Array.from({ length: size * size }, (_, i) => i));
          start = cells.pop(); goal = cells.pop(); pearls = cells.splice(0, want); rocks = new Set(cells.splice(0, Math.floor(size * size * .26)));
          best = solve(start, 0);
        } while (!best || best.length < size + want);
        // 先看、再走、走錯了比較給他看：練的是「想好再動手」
        const asked = p.q, full = (1 << pearls.length) - 1, live = () => !p.done && p.q === asked;
        let at = start, mask = 0, power = best.length + slack, looking = true, trail = [];
        p.units = best.length; p.answerText = `🟦 藍色是最短的路：${best.length} 步`;
        const goalText = `${want ? `撿完 ${want} 顆 ⚪ 再` : '帶 🐢 '}回到 🏠`;
        const tell = (big, small) => p.stage.innerHTML = `<span class="q">${big}<br><small>${small}</small></span>`;
        p.pad.style.setProperty('--cols', size);
        p.pad.innerHTML = Array.from({ length: size * size }, () => '<button class="cell"></button>').join('');
        const all = [...p.pad.children];
        const icon = i => i === at ? '🐢' : rocks.has(i) ? '🪨' : i === goal ? '🏠' : pearls.includes(i) && !(mask & 1 << pearls.indexOf(i)) ? '⚪' : '';
        const draw = () => {
          all.forEach((b, i) => { b.className = 'cell' + (rocks.has(i) ? ' rock' : !looking && around(at).includes(i) ? ' can' : ''); b.textContent = icon(i); });
          p.slots.innerHTML = `<span class="lives">⚡ ${power} 步</span>`;
        };
        // 把最短的路（藍色、有步數）和自己走的路（橘框）畫在一起
        const compare = () => {
          at = start; mask = 0;
          all.forEach((b, i) => { b.className = 'cell' + (rocks.has(i) ? ' rock' : '') + (best.includes(i) ? ' best' : '') + (trail.includes(i) ? ' mine' : ''); b.innerHTML = icon(i) + (best.includes(i) ? `<small>${best.indexOf(i) + 1}</small>` : ''); });
        };
        const look = secs => {
          if (!live()) return;
          if (secs > 0) { tell(`👀 用眼睛走一遍… ${secs}`, `${goalText}，力氣只有 ${power} 步`); later(1000, () => look(secs - 1)); return; }
          looking = false; p.t0 = performance.now(); beep(880, .2); tell(goalText, '點黃色的格子，一次走一步'); draw();
        };
        draw(); look(sprint ? 2 : size);
        all.forEach((b, i) => press(b, () => {
          if (p.done || p.lock || looking || !around(at).includes(i)) return;
          at = i; mask = grab(i, mask); trail.push(i); power--; beep(400 + i * 10, .07); draw();
          if (at === goal && mask === full) {
            const more = trail.length - best.length;
            p.tip = `${more ? `你走 ${trail.length} 步，最短 ${best.length} 步` : '這就是最短的路！'}<br>💡 ${pickOne(want ? ['先排好撿珍珠的順序，少走回頭路', '先撿離 🏠 遠的，再一路撿回家'] : ['從 🏠 倒著想回來，比較不會迷路', '兩條路都數一數，再選短的'])}`;
            p.got = p.units; return finish(p, true);
          }
          if (power > 0) return;
          p.miss++; p.lock = true; buzz(); compare();
          if (p.miss >= 2) return finish(p, false);
          tell(`力氣用完了！最短是 ${best.length} 步`, '🟦 最短的路　🟧 你走的路　比比看差在哪裡');
          later(4500, () => { if (!live()) return; p.lock = false; trail = []; power = best.length + slack; tell(goalText, '再試一次！記得剛剛的路嗎？'); draw(); });
        }));
        p.next = () => looking ? null : all[(solve(at, mask) || [])[0]];
      },
      mix(p) { p.pad.classList.toggle('flip'); },
    }),

    /* ================= 鯊魚偵探社：排除法 ================= */
    shark: Object.assign({}, common, {
      name: '🦈 鯊魚偵探社', short: '偵探社', host: 'sha', desc: '珍珠被偷了！用線索找出小偷！', limit: 60, badge: '有案件！',
      intro: ['不符合線索的，就不是小偷。', 'i_shark'], go: ['開始調查！', 'go_shark'],
      levels: [{ label: '簡單・4個嫌犯', start: 1 }, { label: '普通・6個嫌犯', start: 3 }, { label: '挑戰・9個嫌犯', start: 5 }, { label: '高手・12個，線索拐彎', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        const next = () => {
          const count = [4, 4, 6, 6, 9, 9, 12, 12, 16][p.len - 1], list = [];
          while (list.length < count) { const f = { color: rand(p.len < 5 ? 3 : 4), stripe: rand(2), hat: rand(2), glasses: rand(2) }; if (!list.some(o => JSON.stringify(o) === JSON.stringify(f))) list.push(f); }
          const at = rand(count), t = list[at], words = { stripe: ['沒有條紋', '有條紋'], hat: ['沒戴帽子', '戴著帽子'], glasses: ['沒戴眼鏡', '戴著眼鏡'] };
          const plain = ['stripe', 'hat', 'glasses'].map(k => [words[k][t[k]], f => f[k] === t[k]]);
          const colorIs = [`是${FISH[t.color][0]}的`, f => f.color === t.color], colorNot = [0, 1, 2, 3].filter(c => c !== t.color && list.some(f => f.color === c)).map(c => [`不是${FISH[c][0]}的`, f => f.color !== c]);
          let tricky = [];
          if (p.level.expert) for (const [a, b] of [['stripe', 'hat'], ['hat', 'glasses'], ['glasses', 'stripe']]) {
            tricky.push(t[a] === t[b] ? [`${words[a][1].replace(/^(有|戴著)/, '')}和${words[b][1].replace(/^(有|戴著)/, '')}，要嘛都有、要嘛都沒有`, f => f[a] === f[b]] : [`${words[a][1].replace(/^(有|戴著)/, '')}和${words[b][1].replace(/^(有|戴著)/, '')}，只有其中一樣`, f => f[a] !== f[b]]);
          }
          const order = p.level.expert ? [...shuffle([...tricky, ...colorNot]), ...shuffle(plain)] : p.len < 3 ? shuffle([...plain, colorIs]) : [...shuffle([...plain, ...colorNot]), colorIs];
          let left = list.slice(); const clues = [];
          for (const c of order) { const now = left.filter(c[1]); if (now.length < left.length) { clues.push(c); left = now; } if (left.length === 1) break; }
          p.answerText = '看綠框的那一隻';
          const NO = '①②③④⑤⑥⑦⑧';
          p.lesson = `<b>一條一條劃掉，剩下的就是小偷！</b><br><small>${clues.map(([w], n) => `${NO[n]} ${w}`).join('　')}</small>`;
          const outBy = f => clues.findIndex(k => !k[1](f)); // 第幾條線索先把牠排除
          const cross = only => [...p.pad.children].forEach(x => { const n = outBy(list[+x.dataset.i]); if (n >= 0 && (only === undefined || n === only)) { x.classList.add('out'); x.dataset.no = NO[n]; x.disabled = true; } });
          p.stage.innerHTML = `<span class="clues">${clues.map(([w], n) => `<i>${NO[n]} ${w}</i>`).join('')}</span>`;
          p.pad.style.setProperty('--cols', count <= 4 ? 2 : count <= 9 ? 3 : 4);
          p.pad.innerHTML = list.map((f, i) => `<button class="suspect" data-i="${i}" data-ok="${i === at ? 1 : 0}">${suspectSVG(f)}</button>`).join('');
          p.pad.querySelectorAll('button').forEach(b => press(b, () => {
            if (p.done || p.lock) return;
            if (b.dataset.ok !== '1') {
              const n = outBy(list[+b.dataset.i]);
              b.disabled = true; b.classList.add('out'); b.dataset.no = NO[n];
              miss(p, `牠不是小偷，因為線索 ${NO[n]} 說：<br><b>「${clues[n][0]}」</b><br><small>先幫你用線索 ① 劃掉不可能的，剩下的換你來！</small>`);
              if (p.done) { cross(); p.pad.querySelector('[data-ok="1"]').classList.add('lit'); } else if (!sprint) cross(0);
              return;
            }
            hit(p); if (p.got >= p.units) finish(p, true); else next();
          }));
          p.next = () => p.pad.querySelector('[data-ok="1"]');
          p.debug = { list, clues, at };
        };
        next();
      },
    }),
  });
  SHOPGAMES.post.mix = SHOPGAMES.maze.mix; // 郵局的格子也不能打亂，改成整張地圖倒過來
})();
