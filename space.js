/* 星星太空站：經典益智題（數獨、猜密碼、湊數字、搬家塔、一筆畫）。介面和 shops.js 一樣。
   這五間想得比較久，所以不放進限時衝刺（湊數字除外）。 */
'use strict';
(() => {
  const between = (a, b) => a + rand(b - a + 1);
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; p.pad.classList.remove('flip'); } };
  const common = { town: 'space', min: 1, calm: true, noSprint: true, best: n => `最高解到第 <b>${n}</b> 級`, level: p => `第 ${p.len} 級`, prepare: clear, events: () => ['normal', 'normal'] };

  /* ---------- 數獨 ---------- */
  const DIGITS = ['🍎', '🍋', '🍇', '🥝'];
  function sudoku(size, blanks) {
    const bw = size === 4 ? 2 : 3, bh = 2, N = size * size;
    const peers = Array.from({ length: N }, (_, i) => {
      const r = Math.floor(i / size), c = i % size, out = new Set();
      for (let j = 0; j < N; j++) { const R = Math.floor(j / size), C = j % size; if (j !== i && (R === r || C === c || (Math.floor(R / bh) === Math.floor(r / bh) && Math.floor(C / bw) === Math.floor(c / bw)))) out.add(j); }
      return [...out];
    });
    const free = (g, i) => { const bad = new Set(peers[i].map(j => g[j])); return Array.from({ length: size }, (_, k) => k + 1).filter(v => !bad.has(v)); };
    const fill = g => { const i = g.indexOf(0); if (i < 0) return true; for (const v of shuffle(free(g, i))) { g[i] = v; if (fill(g)) return true; } g[i] = 0; return false; };
    const full = Array(N).fill(0); fill(full);
    // 只挖「看得出來」的格子：每一步都至少有一格只剩一個數字可以填，不用猜
    const steps = g => { g = g.slice(); for (;;) { const i = g.findIndex((v, k) => !v && free(g, k).length === 1); if (i < 0) return g.every(Boolean); g[i] = free(g, i)[0]; } };
    const g = full.slice(); let left = blanks;
    for (const i of shuffle(Array.from({ length: N }, (_, k) => k))) { if (!left) break; const v = g[i]; g[i] = 0; if (steps(g)) left--; else g[i] = v; }
    return { g, full, peers, free, bw, bh };
  }

  /* ---------- 湊數字 ---------- */
  const OPS = { '＋': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
  // 找一個解法：回傳每一步 [甲, 符號, 乙, 結果]
  function reach(nums, target, ops) {
    if (nums.length === 1) return nums[0] === target ? [] : null;
    for (let i = 0; i < nums.length; i++) for (let j = 0; j < nums.length; j++) if (i !== j) for (const o of ops) {
      const r = OPS[o](nums[i], nums[j]);
      if (!Number.isFinite(r) || r < 0 || r > 200) continue;
      const rest = reach([...nums.filter((_, k) => k !== i && k !== j), r], target, ops);
      if (rest) return [[nums[i], o, nums[j], r], ...rest];
    }
    return null;
  }

  /* ---------- 搬家塔 ---------- */
  // 狀態：每一塊在哪一根柱子（從小到大）。往外走一遍，算出每個狀態離目標幾步
  const towers = {};
  function tower(n) {
    if (towers[n]) return towers[n];
    const code = s => s.reduce((a, b) => a * 3 + b, 0), goal = Array(n).fill(2), dist = new Map([[code(goal), 0]]), list = [goal];
    for (let q = 0; q < list.length; q++) for (const s of hops(list[q])) if (!dist.has(code(s))) { dist.set(code(s), dist.get(code(list[q])) + 1); list.push(s); }
    return (towers[n] = { dist, list, code });
  }
  const topOf = (s, peg) => s.indexOf(peg);
  function hops(s) {
    const out = [];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const d = topOf(s, a), e = topOf(s, b); if (a !== b && d >= 0 && (e < 0 || d < e)) { const n = s.slice(); n[d] = b; out.push(n); } }
    return out;
  }

  /* ---------- 一筆畫 ---------- */
  const edgeKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function trail(edges, at) { // 從 at 出發，把剩下的線一筆畫完的走法（沒有就回傳 null）
    if (!edges.length) return [];
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i], to = a === at ? b : b === at ? a : -1;
      if (to < 0) continue;
      const rest = trail(edges.filter((_, k) => k !== i), to);
      if (rest) return [to, ...rest];
    }
    return null;
  }
  function constellation(n, lines) {
    for (;;) {
      const turn = Math.random() * 6, pts = Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2, r = (i % 2 && n > 5 ? .62 : 1) * (.9 + Math.random() * .1); return [50 + Math.cos(a) * 41 * r, 50 + Math.sin(a) * 39 * r]; });
      if (n > 6) pts[n - 1] = [50 + rand(8) - 4, 50 + rand(8) - 4];
      // 隨便走一條不重複的路，走過的就是要畫的線 → 一定畫得完
      const edges = []; let at = rand(n);
      for (let k = 0; k < lines * 3 && edges.length < lines; k++) {
        const to = rand(n);
        if (to === at || edges.some(e => edgeKey(...e) === edgeKey(at, to)) || crossesNode(pts, at, to)) continue;
        edges.push([at, to]); at = to;
      }
      if (edges.length === lines && pts.every((_, i) => edges.some(e => e.includes(i)))) return { pts, edges: shuffle(edges) };
    }
  }
  // 線不能穿過別顆星星，不然會看錯
  function crossesNode(pts, a, b) {
    const [x1, y1] = pts[a], [x2, y2] = pts[b], L = Math.hypot(x2 - x1, y2 - y1);
    return pts.some(([x, y], i) => { if (i === a || i === b) return false; const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / L / L; return t > 0 && t < 1 && Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / L < 9; });
  }

  Object.assign(SHOPGAMES, {
    /* ================= 數獨 ================= */
    sudoku: Object.assign({}, common, {
      name: '🔢 豆豆數獨艙', short: '數獨艙', host: 'dou', desc: '每一排、每一行、每一個框，都不能有一樣的！', limit: 120, badge: '數獨來了！',
      intro: ['橫的、直的、框框裡，都不能重複喔。', 'i_sudoku'], go: ['開始填！', 'go_sudoku'],
      levels: [{ label: '簡單・水果數獨', start: 1 }, { label: '普通・4×4 數字', start: 3 }, { label: '挑戰・空更多格', start: 5 }, { label: '高手・6×6 數獨', start: 7, expert: true }],
      ask(p) {
        const size = p.len < 7 ? 4 : 6, fruit = p.len < 3, blanks = [4, 5, 5, 6, 8, 9, 10, 13, 16][p.len - 1];
        const { g, full, peers, free, bw, bh } = sudoku(size, blanks), asked = p.q, sym = v => fruit ? DIGITS[v - 1] : v;
        let at = g.findIndex((v, i) => !v && free(g, i).length === 1);
        p.units = g.filter(v => !v).length;
        p.answerText = '每排、每行、每框都不重複';
        p.pad.style.setProperty('--cols', size);
        p.pad.innerHTML = g.map((_, i) => `<button class="sud ${Math.floor(i / size) % bh === bh - 1 && i < size * (size - 1) ? 'bb' : ''} ${i % size % bw === bw - 1 && i % size < size - 1 ? 'br' : ''}"></button>`).join('');
        const all = [...p.pad.children];
        const same = i => { const r = Math.floor(i / size), c = i % size; return j => Math.floor(j / size) === r ? '同一排' : j % size === c ? '同一行' : '同一框'; };
        const draw = () => all.forEach((b, i) => { b.innerHTML = g[i] ? sym(g[i]) : i === at ? '？' : ''; b.classList.toggle('sel', i === at); b.classList.toggle('see', at >= 0 && peers[at].includes(i)); b.classList.toggle('mine', !given[i] && !!g[i]); });
        const given = g.map(Boolean);
        const tell = () => { p.stageHTML = `<span class="q">黃色格要填什麼？<br><small>也可以點別的空格先填</small></span>`; p.stage.innerHTML = p.stageHTML; };
        p.slots.innerHTML = Array.from({ length: size }, (_, k) => `<button class="key" data-v="${k + 1}">${sym(k + 1)}</button>`).join('');
        p.lesson = `💡 先找「只差一個」的排、行或框<br>一格一格問：它的<b>橫排、直行、框框</b>裡已經有誰？<br>剩下沒出現的，就是答案`;
        all.forEach((b, i) => press(b, () => { if (p.done || p.lock || g[i]) return; at = i; beep(520, .06); draw(); }));
        p.slots.querySelectorAll('.key').forEach(k => press(k, () => {
          if (p.done || p.lock || at < 0) return;
          const v = +k.dataset.v;
          if (v !== full[at]) {
            const j = peers[at].find(x => g[x] === v), can = free(g, at);
            return miss(p, j !== undefined ? `<b>${sym(v)}</b> 在${same(at)(j)}已經有了！<br>看看橘色的格子，誰還沒出現？` : `這格現在還可能是 ${can.map(sym).join(' 或 ')}<br>先去填<b>只剩一種可能</b>的格子，會比較清楚`);
          }
          g[at] = v; hit(p);
          if (p.got >= p.units) { at = -1; draw(); p.tip = '💡 從空格最少的地方開始，最快！'; return finish(p, true); }
          at = g.findIndex((x, i) => !x && free(g, i).length === 1); draw();
        }));
        tell(); draw();
        p.next = () => p.q === asked ? p.slots.querySelector(`.key[data-v="${full[at]}"]`) : null;
      },
      mix(p) { const k = [...p.slots.querySelectorAll('.key')]; shuffle(k).forEach(b => p.slots.appendChild(b)); },
    }),

    /* ================= 猜密碼（幾A幾B） ================= */
    code: Object.assign({}, common, {
      name: '🤖 嗶嗶密碼艙', short: '密碼艙', host: 'bot', desc: '猜猜機器人的密碼，每猜一次都會給線索！', limit: 150, badge: '嗶嗶！密碼鎖！',
      intro: ['綠燈是位置也對，黃燈是有這個、但位置不對。', 'i_code'], go: ['開始猜！', 'go_code'],
      levels: [{ label: '簡單・2個顏色', start: 1 }, { label: '普通・3個顏色', start: 3 }, { label: '挑戰・選項變多', start: 5 }, { label: '高手・4位密碼', start: 7, expert: true }],
      ask(p) {
        const KEYS = ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠', '⚪', '🟤'], asked = p.q;
        const n = p.len < 3 ? 2 : p.len < 7 ? 3 : 4, keys = KEYS.slice(0, [4, 5, 5, 6, 6, 7, 6, 7, 8][p.len - 1]), most = [4, 5, 6, 6, 7, 7, 8, 8, 8][p.len - 1];
        const secret = shuffle(keys.slice()).slice(0, n), log = []; let now = [];
        const judge = (a, b) => { const g = a.filter((x, i) => x === b[i]).length; return [g, a.filter(x => b.includes(x)).length - g]; };
        // 還符合所有線索的密碼（給提示用）
        const all = []; (function go(pre) { if (pre.length === n) return void all.push(pre); for (const k of keys) if (!pre.includes(k)) go([...pre, k]); })([]);
        const possible = () => all.filter(x => log.every(([g, a, b]) => { const [c, d] = judge(g, x); return c === a && d === b; }));
        p.units = 1; p.answerText = '密碼是 ' + secret.join('');
        const lamp = (a, b) => '🟩'.repeat(a) + '🟨'.repeat(b) + '⬜'.repeat(n - a - b);
        const draw = () => {
          p.stage.innerHTML = p.stageHTML = `<span class="log">${log.map(([g, a, b]) => `<span>${g.join('')}<i>${lamp(a, b)}</i></span>`).join('') || `<span class="q">${n} 個不一樣的顏色，順序也要對<br><small>🟩 位置也對　🟨 有，但位置不對　⬜ 沒有</small></span>`}</span>`;
          p.slots.innerHTML = Array.from({ length: n }, (_, i) => `<i>${now[i] || ''}</i>`).join('') + `<b class="left">剩 ${most - log.length} 次</b>`;
        };
        p.pad.style.setProperty('--cols', keys.length <= 4 ? 3 : keys.length <= 7 ? 4 : 5);
        p.pad.innerHTML = keys.map(k => `<button data-k="${k}">${k}</button>`).join('') + '<button class="back">⌫</button>';
        p.pad.querySelector('.back').addEventListener('pointerdown', () => { if (!p.done && now.length) { now.pop(); beep(300, .08); draw(); } });
        p.pad.querySelectorAll('[data-k]').forEach(b => press(b, () => {
          if (p.done || p.lock || now.includes(b.dataset.k)) return;
          now.push(b.dataset.k); beep(480 + now.length * 80, .08); draw();
          if (now.length < n) return;
          const g = now, before = possible(), [a, c] = judge(g, secret); now = [];
          const wasted = log.length && !before.some(x => x.join() === g.join());
          log.push([g, a, c]);
          if (a === n) { draw(); p.got = 1; p.tip = `猜了 ${log.length} 次！${log.length <= 3 ? '太神了！' : ''}<br>💡 每次都用上前面全部的線索`; return finish(p, true); }
          beep(a ? 660 : c ? 520 : 200, .25);
          if (log.length >= most) {
            p.lesson = `密碼是 <b>${secret.join('')}</b><br>${wasted ? '💡 猜之前先檢查：這個答案，<b>跟前面每一條線索都合嗎？</b>' : '💡 ⬜ 全部沒亮也是好消息：<br>那些顏色<b>都可以刪掉</b>！'}`;
            draw(); return finish(p, false);
          }
          draw();
          if (wasted && !p.told) { p.told = true; p.stage.insertAdjacentHTML('beforeend', '<small class="nudge">💡 這個猜法跟前面的線索不合喔</small>'); }
        }));
        p.told = false; draw();
        p.next = () => { if (p.q !== asked) return null; const g = log.length >= 2 ? secret : (possible().find(x => now.every((k, i) => x[i] === k)) || secret); return now.every((k, i) => g[i] === k) ? p.pad.querySelector(`[data-k="${g[now.length]}"]`) : p.pad.querySelector('.back'); };
      },
      mix(p) { shuffle([...p.pad.children]).forEach(b => p.pad.appendChild(b)); },
    }),

    /* ================= 湊數字（10、24） ================= */
    fuel: Object.assign({}, common, {
      name: '🚀 小火加油艙', short: '加油艙', host: 'huo', desc: '用每一張數字牌，湊出火箭要的燃料！', limit: 100, badge: '火箭要加油！', noSprint: false,
      intro: ['點數字、點符號、再點數字，每張牌都要用到。', 'i_fuel'], go: ['開始加油！', 'go_fuel'],
      levels: [{ label: '簡單・三張牌加減', start: 1 }, { label: '普通・會用到乘法', start: 3 }, { label: '挑戰・四張牌湊24', start: 5 }, { label: '高手・加減乘除湊24', start: 7, expert: true }],
      ask(p) {
        const ops = p.len < 3 ? ['＋', '−'] : p.len < 7 ? ['＋', '−', '×'] : ['＋', '−', '×', '÷'], count = p.len < 5 ? 3 : 4, asked = p.q;
        let start, target, way;
        for (;;) {
          start = Array.from({ length: count }, () => between(1, p.len < 3 ? 9 : p.len < 5 ? 6 : p.len < 7 ? 6 : 9));
          target = count === 4 ? 24 : p.len < 3 ? 10 : between(10, 24);
          way = reach(start, target, ops); if (!way) continue;
          const plus = reach(start, target, ['＋', '−']);
          if (p.len >= 3 && plus) continue; // 普通以上：只靠加減湊不出來
          if (p.len >= 8 && reach(start, target, ['＋', '−', '×'])) continue; // 最高級：一定要用除法
          break;
        }
        let cards, first, op, past;
        p.units = 1; const steps = way.map(([a, o, b, r]) => `${a} ${o} ${b} ＝ ${r}`);
        p.answerText = steps.join('，');
        p.lesson = `其中一種方法：<br>${steps.map((x, i) => i === steps.length - 1 ? `<b>${x}</b>` : x).join('<br>')}`;
        const tell = () => { p.stage.innerHTML = p.stageHTML = `<span class="q">每張牌都用一次，湊出 <b class="goal">${target}</b></span>`; };
        const reset = () => { cards = start.map((v, i) => ({ v, i })); first = op = null; past = []; };
        const draw = () => {
          p.slots.innerHTML = ops.map(o => `<button class="key ${o === op ? 'on' : ''}" data-o="${o}">${o}</button>`).join('') + '<button class="key back">↩️</button>';
          p.pad.style.setProperty('--cols', 2);
          p.pad.innerHTML = cards.map(c => `<button class="num ${c === first ? 'sel' : ''}" data-i="${c.i}">${c.v}</button>`).join('');
          p.slots.querySelectorAll('[data-o]').forEach(b => press(b, () => { if (p.done || p.lock || !first) return; op = b.dataset.o; beep(560, .06); draw(); }));
          press(p.slots.querySelector('.back'), () => { if (p.done || p.lock) return; if (op) op = null; else if (first) first = null; else if (past.length) cards = past.pop(); beep(300, .08); draw(); });
          p.pad.querySelectorAll('.num').forEach(b => press(b, () => {
            if (p.done || p.lock) return;
            const c = cards.find(x => x.i === +b.dataset.i);
            if (!first || !op || c === first) { first = c === first ? null : c; op = null; beep(480, .06); return draw(); }
            const r = OPS[op](first.v, c.v);
            if (!Number.isFinite(r)) { op = null; draw(); buzz(); p.stage.innerHTML = `<span class="q">${first.v} ÷ ${c.v} 除不盡，換一個！</span>`; later(1300, () => { if (!p.done && p.q === asked && !p.lock) p.stage.innerHTML = p.stageHTML; }); return; }
            if (r < 0) { op = null; draw(); buzz(); p.stage.innerHTML = `<span class="q">${first.v} 不夠減 ${c.v}，反過來試試！</span>`; later(1300, () => { if (!p.done && p.q === asked && !p.lock) p.stage.innerHTML = p.stageHTML; }); return; }
            past.push(cards); cards = cards.filter(x => x !== first && x !== c).concat({ v: r, i: 100 + past.length + rand(9e6) }); first = op = null; beep(700, .1); draw();
            if (cards.length > 1) return;
            if (r === target) { p.got = 1; p.tip = count === 4 ? '💡 想想 3×8、4×6、2×12 都是 24' : ''; return finish(p, true); }
            const more = target - r; reset(); draw();
            miss(p, `這次湊到 ${r}，${more > 0 ? `少了 ${more}` : `多了 ${-more}`}<br>${count === 4 ? '💡 想想 3 × 8、4 × 6、2 × 12<br>先湊出其中一個數，剩下的湊另一個' : '💡 先挑兩張，再看「還差多少」<br>剩下那張剛好補得上嗎？'}`);
          }));
        };
        reset(); tell(); draw();
        // 自動測試：照解法一步一步點
        p.next = () => {
          if (p.q !== asked) return null;
          const s = reach(cards.map(c => c.v), target, ops);
          if (!s) return p.slots.querySelector('.back');
          const [a, o, b] = s[0], A = cards.find(c => c.v === a), B = cards.find(c => c.v === b && c !== A);
          if (!first) return p.pad.querySelector(`[data-i="${A.i}"]`);
          if (first !== A && !(first.v === a)) return p.pad.querySelector(`[data-i="${first.i}"]`);
          if (op !== o) return p.slots.querySelector(`[data-o="${o}"]`);
          return p.pad.querySelector(`[data-i="${(first === A ? B : cards.find(c => c.v === b && c !== first)).i}"]`);
        };
      },
    }),

    /* ================= 搬家塔（河內塔） ================= */
    hanoi: Object.assign({}, common, {
      name: '👽 外星人搬家', short: '搬家艙', host: 'ali', desc: '把行李搬到最右邊，大的不能壓在小的上面！', limit: 120, badge: '搬家囉！',
      intro: ['一次搬一個，大的不能壓小的。', 'i_hanoi'], go: ['開始搬！', 'go_hanoi'],
      levels: [{ label: '簡單・3件行李', start: 1 }, { label: '普通・步數變少', start: 3 }, { label: '挑戰・4件行李', start: 5 }, { label: '高手・5件行李', start: 7, expert: true }],
      ask(p) {
        const n = p.len < 4 ? 3 : p.len < 7 ? 4 : 5, far = [3, 5, 7, 9, 12, 15, 17, 23, 31][p.len - 1], slack = p.len < 3 ? 4 : p.len < 7 ? 5 : 6, asked = p.q;
        const { dist, list, code } = tower(n), begin = pickOne(list.filter(s => dist.get(code(s)) === far)), need = far;
        const COLOR = ['#ff6b8b', '#ffb03a', '#ffe14d', '#6fd07a', '#5fc0ee'];
        let s = begin.slice(), power = need + slack, from = null;
        p.units = need; p.answerText = `最少只要 ${need} 步`;
        const tell = () => p.stage.innerHTML = p.stageHTML = `<span class="q">全部搬到右邊的 🏁<br><small>點一堆拿起來，再點要放的地方</small></span>`;
        p.pad.style.setProperty('--cols', 3);
        p.pad.innerHTML = [0, 1, 2].map(i => `<button class="peg" data-peg="${i}"></button>`).join('');
        const pegs = [...p.pad.children];
        const draw = () => {
          pegs.forEach((b, i) => {
            const mine = s.map((q, d) => q === i ? d : -1).filter(d => d >= 0);
            b.innerHTML = `<em>${i === 2 ? '🏁' : ''}</em>` + mine.map(d => `<i class="${from === i && d === mine[0] ? 'up' : ''}" style="width:${34 + d * (58 / n)}%;background:${COLOR[d]}"></i>`).join('');
            b.classList.toggle('sel', from === i);
          });
          p.slots.innerHTML = `<span class="lives">⚡ ${power} 步</span>`;
        };
        const big = () => { for (let d = n - 1; d >= 0; d--) if (s[d] !== 2) return d; };
        const how = '💡 先看<b>最大的那一件</b>：<br>① 上面的先搬到旁邊　② 大的搬到 🏁<br>③ 再把其他的搬回來';
        p.lesson = `${how}<br><small>這題最少 ${need} 步</small>`;
        pegs.forEach((b, i) => press(b, () => {
          if (p.done || p.lock) return;
          if (from === null) { if (topOf(s, i) < 0) return; from = i; beep(480, .07); return draw(); }
          if (from === i) { from = null; beep(300, .07); return draw(); }
          const d = topOf(s, from), e = topOf(s, i);
          if (e >= 0 && e < d) { from = null; buzz(); draw(); p.stage.innerHTML = '<span class="q">大的不能壓小的喔！</span>'; later(1200, () => { if (!p.done && p.q === asked && !p.lock) p.stage.innerHTML = p.stageHTML; }); return; }
          s[d] = i; from = null; power--; beep(420 + i * 120, .1); draw();
          if (s.every(q => q === 2)) { const used = need + slack - power; p.got = p.units; p.tip = used === need ? '這就是最少的步數！' : `你搬 ${used} 步，最少 ${need} 步<br>💡 先想最大的那一件怎麼過去`; return finish(p, true); }
          if (power > 0) return;
          const d2 = big(); s = begin.slice(); power = need + slack;
          miss(p, `步數用完了！${d2 !== undefined ? '' : ''}再試一次<br>${how}`); draw();
        }));
        tell(); draw();
        p.next = () => {
          if (p.q !== asked) return null;
          const now = dist.get(code(s)); let best = null;
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const d = topOf(s, a), e = topOf(s, b); if (a !== b && d >= 0 && (e < 0 || d < e)) { const t = s.slice(); t[d] = b; if (dist.get(code(t)) < now) best = [a, b]; } }
          if (!best) return null;
          return from === null ? pegs[best[0]] : from === best[0] ? pegs[best[1]] : pegs[from];
        };
      },
      mix(p) { p.pad.classList.toggle('flip'); },
    }),

    /* ================= 一筆畫 ================= */
    line: Object.assign({}, common, {
      name: '✨ 星星連線艙', short: '連線艙', host: 'lian', desc: '一筆畫完星座，每條線只能走一次！', limit: 90, badge: '新的星座！',
      intro: ['先想好從哪一顆星星開始喔。', 'i_line'], go: ['開始連！', 'go_line'],
      levels: [{ label: '簡單・小星座', start: 1 }, { label: '普通・多幾條線', start: 3 }, { label: '挑戰・大星座', start: 5 }, { label: '高手・超級星座', start: 7, expert: true }],
      ask(p) {
        const n = [4, 4, 5, 5, 6, 6, 7, 7, 8][p.len - 1], lines = [4, 5, 6, 7, 8, 9, 10, 11, 13][p.len - 1], asked = p.q;
        const { pts, edges } = constellation(n, lines), degree = i => edges.filter(e => e.includes(i)).length, odd = pts.map((_, i) => i).filter(i => degree(i) % 2);
        const firsts = odd.length ? odd : pts.map((_, i) => i);
        let at = -1, left = edges.slice(), path = [];
        p.units = lines; p.answerText = '從線的數目是單數的星星開始';
        const tell = () => p.stage.innerHTML = p.stageHTML = '<span class="q">一筆畫完全部的線！<br><small>點一顆星星開始，走過的線不能再走</small></span>';
        p.pad.classList.add('sky-map');
        const draw = show => {
          p.pad.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${edges.map(e => { const done = !left.some(x => x === e); return `<line x1="${pts[e[0]][0]}" y1="${pts[e[0]][1]}" x2="${pts[e[1]][0]}" y2="${pts[e[1]][1]}" class="${done ? 'done' : ''}"/>`; }).join('')}</svg>` +
            pts.map(([x, y], i) => `<button class="star ${i === at ? 'sel' : at >= 0 && left.some(e => e.includes(i) && e.includes(at)) ? 'can' : ''}" data-s="${i}" style="left:${x}%;top:${y}%">${show ? degree(i) : i === at ? '🧑‍🚀' : '⭐'}</button>`).join('');
          p.slots.innerHTML = `<span class="lives">✏️ 還有 ${left.length} 條</span>`;
          p.pad.querySelectorAll('.star').forEach(b => press(b, () => go(+b.dataset.s)));
        };
        const rule = odd.length ? '數一數每顆星星有<b>幾條線</b><br>從<b>單數</b>（1、3、5）的星星開始，就畫得完！' : '這個星座每顆星星都是<b>雙數</b>條線<br>從哪裡開始都可以，最後會<b>回到起點</b>';
        const go = i => {
          if (p.done || p.lock) return;
          if (at < 0) { at = i; path = [i]; beep(520, .1); return draw(); }
          const e = left.find(x => x.includes(i) && x.includes(at));
          if (!e) return;
          left = left.filter(x => x !== e); at = i; path.push(i); hit(p); draw();
          if (!left.length) { p.tip = `💡 ${odd.length ? '從單數條線的星星開始，就畫得完' : '全部是雙數，從哪開始都行'}`; return finish(p, true); }
          if (left.some(x => x.includes(at))) return;
          // 沒路走了
          const stuck = left.length, wrongStart = !firsts.includes(path[0]);
          p.lesson = `正確的走法：<b>${solve().map(x => x + 1).join('→')}</b><br>${rule}`;
          left = edges.slice(); at = -1; path = []; p.got = 0; draw(true);
          miss(p, `沒路走了，還剩 ${stuck} 條！<br>${wrongStart ? `💡 ${rule}` : '💡 起點對了！小心別太早走進<b>回不來</b>的地方'}`);
          if (!p.done) later(9000, () => { if (!p.done && p.q === asked && at < 0) draw(); }); else pts.forEach((_, k) => { const b = p.pad.querySelector(`[data-s="${k}"]`); if (b) b.textContent = k + 1; });
        };
        const solve = () => { const s = firsts[0]; return [s, ...trail(edges, s)]; };
        p.lesson = `💡 ${rule}`;
        tell(); draw();
        p.next = () => {
          if (p.q !== asked) return null;
          if (at < 0) return p.pad.querySelector(`[data-s="${firsts[0]}"]`);
          const t = trail(left, at); return t && t.length ? p.pad.querySelector(`[data-s="${t[0]}"]`) : null;
        };
      },
      mix(p) { p.pad.classList.toggle('flip'); },
    }),
  });
  window.spaceDebug = { sudoku, reach, tower, hops, constellation, trail, OPS };
})();
