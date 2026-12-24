/* 機器人工廠（程式思考：順序、迴圈、條件、除錯、因果） */
'use strict';
(() => {
  const { between, svg, text, row, near3, some, four, levels } = New, common = New.common('factory');

  /* ---------- 指令排排看：先想好步驟，再按開始 ---------- */
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], ARROW = ['⬆️', '➡️', '⬇️', '⬅️'], TURN = { F: '⬆️', L: '↩️', R: '↪️' }, SAY = { F: '前進', L: '左轉', R: '右轉' };
  function board(n, walls, a, dir, goal) { // 最短的走法：dir<0 用上下左右，不然用前進和轉彎
    const start = [a[0], a[1], dir, ''], q = [start], seen = new Set([[a[0], a[1], dir].join()]), ok = (x, y) => x >= 0 && y >= 0 && x < n && y < n && !walls.has(x + ',' + y);
    while (q.length) {
      const [x, y, d, s] = q.shift(); if (x === goal[0] && y === goal[1]) return s;
      const moves = dir < 0 ? DIR.map(([i, j], k) => [x + i, y + j, -1, String(k)]) : [[x + DIR[d][0], y + DIR[d][1], d, 'F'], [x, y, (d + 3) % 4, 'L'], [x, y, (d + 1) % 4, 'R']];
      for (const [i, j, e, c] of moves) { const k = [i, j, e].join(); if (ok(i, j) && !seen.has(k)) { seen.add(k); q.push([i, j, e, s + c]); } }
    }
    return null;
  }
  function cmd(p) {
    const L = p.len, turn = L > 4, n = L < 3 ? 3 : L < 7 ? 4 : 5, want = [2, 3, 4, 5, 4, 5, 6, 7, 8][L - 1], cap = want + 2; let walls, a, goal, dir, sol;
    for (let t = 0; ; t++) { walls = new Set(); a = [rand(n), rand(n)]; goal = [rand(n), rand(n)]; dir = turn ? rand(4) : -1; const k = L < 2 ? 0 : between(1, n + (L > 6 ? 2 : 0)); while (walls.size < k) { const w = rand(n) + ',' + rand(n); if (w !== a.join() && w !== goal.join()) walls.add(w); else if (rand(9) === 0) break; } sol = board(n, walls, a, dir, goal); if (sol && (sol.length === want || t > 300 && sol.length > 1 && sol.length <= cap)) break; }
    const icon = c => turn ? TURN[c] : ARROW[+c], name = c => turn ? SAY[c] : ['往上', '往右', '往下', '往左'][+c]; let prog = '', busy = false;
    const draw = (x, y, d, path = []) => svg(n * 20 + 4, n * 20 + 4, Array.from({ length: n * n }, (_, i) => { const X = i % n, Y = Math.floor(i / n), w = walls.has(X + ',' + Y); return `<rect x="${X * 20 + 3}" y="${Y * 20 + 3}" width="18" height="18" rx="4" fill="${w ? '#8f9ab0' : '#e4ecf8'}"/>${w ? text(X * 20 + 12, Y * 20 + 12, '🧱', 11) : ''}`; }).join('') + path.map(([X, Y]) => `<circle cx="${X * 20 + 12}" cy="${Y * 20 + 12}" r="3" fill="#ffb03a"/>`).join('') + text(goal[0] * 20 + 12, goal[1] * 20 + 12, '🔋', 13) + `<g transform="translate(${x * 20 + 12} ${y * 20 + 12})">${d >= 0 ? `<path transform="rotate(${d * 90})" d="M-6 -7L0 -14L6 -7Z" fill="#e0453a"/>` : ''}${text(0, 0, '🤖', 13)}</g>`);
    const steps = s => { let [x, y] = a, d = dir; const out = [[x, y, d]]; for (const c of s) { if (turn && c !== 'F') d = (d + (c === 'L' ? 3 : 1)) % 4; else { const m = DIR[turn ? d : +c]; x += m[0]; y += m[1]; if (x < 0 || y < 0 || x >= n || y >= n || walls.has(x + ',' + y)) return { out, crash: true }; } out.push([x, y, d]); } return { out, crash: false }; };
    const list = s => `<span class="chain">${[...s].map(c => `<i>${icon(c)}</i>`).join('')}</span>`, path = steps(sol).out;
    p.units = want; p.answerText = `可以這樣走：${[...sol].map(icon).join('')}`; p.lesson = row(draw(...path.at(-1), path), `可以這樣走：<br>${list(sol)}<br><small>一步一步，照順序做</small>`);
    const tell = turn ? '🤖 紅色尖尖是它的前面' : '排好指令，再按「開始」';
    const stage = (x, y, d) => p.stage.innerHTML = p.stageHTML = row(draw(x, y, d), `帶 🤖 去拿 🔋<br><small>${tell}<br>最多 ${cap} 步</small>`);
    stage(...a, dir); p.pad.style.setProperty('--cols', turn ? 3 : 4); p.pad.classList.add('cmds');
    p.pad.innerHTML = (turn ? 'LFR' : '3021').split('').map(c => `<button data-c="${c}">${icon(c)}${turn ? `<small>${SAY[c]}</small>` : ''}</button>`).join('') + `<button data-c="x" class="wide2">⌫ 刪掉</button><button data-c="go" class="wide2 run">▶ 開始</button>`;
    const btn = c => p.pad.querySelector(`[data-c="${c}"]`), slots = () => p.slots.innerHTML = Array.from({ length: cap }, (_, i) => `<i>${prog[i] ? icon(prog[i]) : ''}</i>`).join(''); slots();
    const run = () => {
      const { out, crash } = steps(prog), end = out.at(-1), win = !crash && end[0] === goal[0] && end[1] === goal[1], asked = p.q; busy = true; let i = 0;
      const go = () => {
        if (p.done || p.q !== asked) return; if (i < out.length) { stage(...out[i++]); beep(440 + i * 40, .07); return later(260, go); }
        busy = false; if (win) { p.got = want; return finish(p, true); }
        stage(...a, dir); miss(p, crash ? row(draw(...end, out), `第 <b>${out.length}</b> 個指令「${name(prog[out.length - 1])}」<br>會撞到！從那裡改改看`) : row(draw(...end, out), `停在這裡，還沒到 🔋<br>照著黃點走一遍，看哪一步要改`));
      }; go();
    };
    p.pad.querySelectorAll('button').forEach(b => press(b, () => {
      if (p.done || p.lock || busy) return; const c = b.dataset.c;
      if (c === 'x') { prog = prog.slice(0, -1); beep(300, .08); return slots(); }
      if (c === 'go') return prog ? run() : buzz();
      if (prog.length >= cap) return buzz(); prog += c; beep(560, .07); slots();
    }));
    p.next = () => busy ? null : prog === sol ? btn('go') : sol.startsWith(prog) ? btn(sol[prog.length]) : btn('x');
  }

  /* ---------- 重複魔法：迴圈 ---------- */
  const E = ['⭐', '🌙', '🍎', '🐥', '🎈', '🍩'], code = (...rows) => `<span class="code">${rows.map(([n, t]) => `<i style="margin-left:${n * 1.2}em">${t}</i>`).join('')}</span>`;
  function loop(p) {
    const L = p.len, [A, B, C] = some(E, 3), rep = (s, n) => Array(n).fill(s).join('');
    if (L < 3) {
      const n = L === 1 ? 2 : 3, body = L === 1 ? A + B : pickOne([A + A + B, A + B + B, A + B + C]), rev = [...body].reverse().join(''), a = rep(body, n);
      const seg = [...body], wrong = [rep(body, n - 1), rep(rev, n), seg.map(x => rep(x, n)).join(''), rep(body, n + 1)].filter((x, i, l) => x !== a && l.indexOf(x) === i).slice(0, 3);
      return { html: `${code([0, `🔁 重複 <b>${n}</b> 次`], [1, seg.join(' ')])}<span>會排出哪一個？</span>`, answer: a, wrong, show: v => `<span class="line2">${v}</span>`, cols: 1, answerText: a, hint: () => `把「${body}」整組唸 ${n} 遍<br><small>不是每一個各唸 ${n} 遍喔</small>`, why: `${Array.from({ length: n }, () => swapBox(body)).join(' ')}<br>整組重複 <b>${n}</b> 次` };
    }
    if (L < 5) { const n = between(3, L === 3 ? 5 : 9), x = between(1, 3), y = between(1, 3), all = L === 4 && rand(2), a = all ? n * (x + y) : n * x; return { html: `${code([0, `🔁 重複 <b>${n}</b> 次`], [1, rep(A, x) + rep(B, y)])}<span>一共會有幾個${all ? '圖案' : ' ' + A}？</span>`, answer: a, wrong: near3(a, shuffle([n + x, n * (x + y), n * y, x, a + 1]), 1), answerText: `${all ? x + y : x} × ${n} ＝ ${a}`, hint: () => `一次有 ${all ? x + y : x} 個<br>重複 ${n} 次，就是 ${n} 個 ${all ? x + y : x}`, why: `${all ? x + y : x} × ${n} ＝ <b>${a}</b><br>「重複」就是乘法！` }; }
    if (L === 5) { const x = between(2, 5), n = between(3, 9), t = x * n; return { html: `${code([0, '🔁 重複 <b>？</b> 次'], [1, `前進 ${x} 步`])}<span>🤖 一共走了 <b>${t}</b> 步<br>重複了幾次？</span>`, answer: n, wrong: near3(n, shuffle([t - x, n + 1, n - 1, x]), 1), answerText: `${t} ÷ ${x} ＝ ${n}`, hint: () => `每次走 ${x} 步<br>${t} 步裡，有幾個 ${x} 步？`, why: `${t} ÷ ${x} ＝ <b>${n}</b> 次` }; }
    if (L === 6) { const n = between(3, 8), x = between(2, 6), y = between(1, 9), z = between(1, 9), a = z + n * x + y; return { html: `${code([0, `前進 ${z} 步`], [0, `🔁 重複 <b>${n}</b> 次`], [1, `前進 ${x} 步`], [0, `前進 ${y} 步`])}<span>一共走幾步？</span>`, answer: a, wrong: near3(a, shuffle([z + x + y, n * (x + y) + z, n * (x + y + z), n * x]), 1), answerText: `${z} ＋ ${n * x} ＋ ${y} ＝ ${a}`, hint: () => `<b>往右縮進去</b>的才會重複<br>其他的只做一次`, why: `${z} ＋ ${x} × ${n} ＋ ${y}<br>＝ ${z} ＋ ${n * x} ＋ ${y} ＝ <b>${a}</b>` }; }
    if (L === 7) { const n = between(2, 5), m = between(2, 5), x = between(1, 3), y = rand(2), a = n * (m * x + y); return { html: `${code([0, `🔁 重複 <b>${n}</b> 次`], [1, `🔁 重複 <b>${m}</b> 次`], [2, `放 ${x} 個 ${A}`], ...(y ? [[1, `放 1 個 ${A}`]] : []))}<span>一共放幾個 ${A}？</span>`, answer: a, wrong: near3(a, shuffle([n + m + x, n * m, m * x + y, n * m * x + y, a + n]), 1), answerText: `一共 ${a} 個`, hint: () => `先算<b>外面做一次</b>會放幾個：<br>裡面重複 ${m} 次，每次 ${x} 個${y ? '，再加 1 個' : ''}`, why: `外面一次：${m} × ${x}${y ? ' ＋ 1' : ''} ＝ ${m * x + y}<br>做 ${n} 次：${m * x + y} × ${n} ＝ <b>${a}</b>` }; }
    if (L === 8) { const n = between(4, 8), x = between(1, 3), a = x * n * (n + 1) / 2; return { html: `${code([0, `🔁 數字從 1 數到 <b>${n}</b>`], [1, x === 1 ? '放「數字」個 🍎' : `放「數字 × ${x}」個 🍎`])}<span>一共放幾個 🍎？</span>`, answer: a, wrong: near3(a, shuffle([n * x, n * n * x, a - n, a + n]), 1), answerText: `一共 ${a} 個`, hint: () => `每次放的<b>不一樣多</b>：<br>第 1 次 ${x} 個，第 2 次 ${2 * x} 個…`, why: `${Array.from({ length: n }, (_, i) => (i + 1) * x).join(' ＋ ')}<br>＝ <b>${a}</b>` }; }
    const s = between(1, 5), n = between(3, 4), add = between(1, 4), v = [s]; for (let i = 0; i < n; i++) v.push(v[i] * 2 + add); const a = v.at(-1);
    return { html: `${code([0, `🎒 ＝ ${s}`], [0, `🔁 重複 <b>${n}</b> 次`], [1, `🎒 ＝ 🎒 × 2 ＋ ${add}`])}<span>最後 🎒 是多少？</span>`, answer: a, wrong: near3(a, shuffle([(s * 2 + add) * n, v[n - 1], s * 2 ** n + add, a + 2]), 1), answerText: `最後是 ${a}`, hint: () => `🎒 會一直變，每次用<b>新的數</b>去算<br>第 1 次：${s} × 2 ＋ ${add} ＝ ${v[1]}<br>第 2 次用 ${v[1]} 去算`, why: `${teachChain(v, v.slice(1).map((_, i) => `第${i + 1}次`), v.length - 1)}<br>最後是 <b>${a}</b>` };
  }

  /* ---------- 分類機：如果…就…，否則… ---------- */
  const HUE = [['紅色', '#ff6b6b'], ['藍色', '#5fb0f0'], ['黃色', '#ffd23f']], SH = ['圓形', '正方形', '三角形'];
  const item = ([c, s, big]) => { const f = `fill="${HUE[c][1]}" stroke="#5a4332" stroke-width="3" stroke-linejoin="round"`, k = big ? 1 : .6; return svg(100, 100, `<g transform="translate(50 50) scale(${k})">${s === 0 ? `<circle r="40" ${f}/>` : s === 1 ? `<rect x="-36" y="-36" width="72" height="72" rx="6" ${f}/>` : `<path d="M0 -42L42 34H-42Z" ${f}/>`}<circle cx="-11" cy="0" r="4.5" fill="#33241f"/><circle cx="11" cy="0" r="4.5" fill="#33241f"/><path d="M-9 13q9 8 18 0" fill="none" stroke="#33241f" stroke-width="3.5" stroke-linecap="round"/></g>`, 'thing'); };
  const say1 = ([c, s, b]) => `${b ? '大' : '小'}的${HUE[c][0]}${SH[s]}`;
  function sorter(p) {
    const L = p.len, c = rand(3), c2 = (c + 1 + rand(2)) % 3, s = rand(3), big = rand(2), size = big ? '大' : '小', isC = x => x[0] === c, isS = x => x[1] === s, isB = x => !!x[2] === !!big, CN = HUE[c][0], SN = SH[s];
    const R = L === 1 ? [[CN, isC]] : L === 2 ? [pickOne([[SN, isS], [`${size}的`, isB]])] : L === 3 ? [[`${CN} <u>而且</u> 是${SN}`, x => isC(x) && isS(x)]] : L === 4 ? [[`${CN} <u>或</u> 是${SN}`, x => isC(x) || isS(x)]] : L === 5 ? [[`<u>不是</u>${CN}`, x => !isC(x)]] : L === 6 ? [[`${SN} <u>而且</u> <u>不是</u>${CN}`, x => isS(x) && !isC(x)]] : L === 7 ? [[CN, isC], [SN, isS]] : L === 8 ? [[`${size}的 <u>而且</u> 是${CN}`, x => isB(x) && isC(x)], [`${SN}`, isS]] : [[`<u>不是</u>${CN} <u>而且</u> 是${SN}`, x => !isC(x) && isS(x)], [`${HUE[c2][0]} <u>或</u> 是${size}的`, x => x[0] === c2 || isB(x)]];
    const BOX = ['A', 'B', 'C'].slice(0, R.length + 1).map(x => `<b class="abc">${x}</b>`), N = BOX.length, where = x => { const k = R.findIndex(r => r[1](x)); return k < 0 ? N - 1 : k; };
    const rule = R.map(([t], i) => [0, `${i ? '否則，如果' : '如果'}是 <b>${t}</b> → ${BOX[i]}`]).concat([[0, `否則 → ${BOX[N - 1]}`]]); p.units = 5; let now, last = '';
    const all = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) all.push([i, j, k]);
    p.pad.style.setProperty('--cols', N); p.pad.innerHTML = BOX.map((b, i) => `<button data-i="${i}"><span class="bin">${b}<small>${i < R.length ? '符合就丟這裡' : '其他的'}</small></span></button>`).join('');
    const think = x => { const out = []; for (let i = 0; i < R.length; i++) { const ok = R[i][1](x); out.push(`是${R[i][0]}嗎？${ok ? `⭕ → ${BOX[i]}` : '❌'}`); if (ok) return out.join('<br>'); } out.push(`都不是，走「否則」→ ${BOX[N - 1]}`); return out.join('<br>'); };
    const next = () => { const k = rand(N), l = all.filter(x => where(x) === k && x.join() !== last); now = pickOne(l.length ? l : all.filter(x => x.join() !== last)); last = now.join(); p.stage.innerHTML = p.stageHTML = `<span class="q">${code(...rule)}${item(now)}</span>`; p.answerText = `${say1(now)} → ${BOX[where(now)]}`; p.lesson = row(item(now), `${say1(now)}<br>${think(now)}`); };
    p.pad.querySelectorAll('button').forEach((b, i) => press(b, () => { if (p.done || p.lock) return; if (+b.dataset.i !== where(now)) return miss(p, row(item(now), `${say1(now)}<br>${think(now)}`)); hit(p); p.got >= p.units ? finish(p, true) : next(); }));
    next(); p.next = () => p.pad.querySelector(`[data-i="${where(now)}"]`);
  }

  /* ---------- 抓錯蟲：除錯 ---------- */
  function bug(p) {
    const L = p.len, NO = ['①', '②', '③', '④'], ask = (html, lines, bad, hint, why, extra) => { const val = lines.map((t, i) => NO[i] + ' ' + t); return { html, answer: val[bad], wrong: val.filter((_, i) => i !== bad), order: val, cols: 1, show: v => `<span class="line2">${v}</span>`, answerText: `${NO[bad]} 錯了`, hint: () => hint, why }; };
    if (L < 5) {
      const make = () => { const t = rand(L < 3 ? 2 : 4); if (t === 0) { const a = between(L < 3 ? 3 : 15, L < 3 ? 15 : 60), b = between(3, L < 3 ? 9 : 39); return [`${a} ＋ ${b}`, a + b]; } if (t === 1) { const b = between(2, L < 3 ? 9 : 38), a = b + between(2, L < 3 ? 9 : 50); return [`${a} − ${b}`, a - b]; } const a = between(3, 9), b = between(3, 9); return t === 2 ? [`${a} × ${b}`, a * b] : [`${a * b} ÷ ${a}`, b]; };
      const l = []; while (l.length < 4) { const x = make(); if (!l.some(y => y[0] === x[0])) l.push(x); } const bad = rand(4), off = l[bad][1] + pickOne(L < 3 ? [1, -1, 2] : l[bad][1] > 12 ? [10, -10, 1, -1] : [1, -1]);
      return ask('<span>🐛 有一行算錯了<br>把錯的抓出來！</span>', l.map((x, i) => `${x[0]} ＝ ${i === bad ? off : x[1]}`), bad, '一行一行自己算一遍<br>算對的先跳過去', `${NO[bad]} ${l[bad][0]} 應該是 <b>${l[bad][1]}</b><br>不是 ${off}`);
    }
    if (L < 7) { // 一步接一步，找出最早錯的那一步
      let v = between(6, 20), ok = [v], lines = [], bad = rand(4), cur = v, right = 0, said = 0; const start = v;
      for (let i = 0; i < 4; i++) { const div = [2, 3, 4, 5].filter(d => cur % d === 0 && cur / d > 1), t = pickOne(['+', '-', 'x', ...(div.length ? ['/'] : [])]); let n, r, s; if (t === '+') { n = between(4, 19); r = cur + n; s = '＋'; } else if (t === '-' && cur > 8) { n = between(2, Math.min(19, cur - 3)); r = cur - n; s = '−'; } else if (t === '/') { n = pickOne(div); r = cur / n; s = '÷'; } else if (cur < 15) { n = between(2, 4); r = cur * n; s = '×'; } else { n = between(3, 12); r = cur + n; s = '＋'; } const out = i === bad ? r + pickOne(r > 14 ? [10, -10, 2, -1] : [1, 2]) : r; if (i === bad) { right = r; said = out; } lines.push(`${cur} ${s} ${n} ＝ ${out}`); cur = out; }
      return ask(`<span>🐛 從 ${start} 開始，一步接一步<br>哪一步<b>算錯</b>了？</span>`, lines, bad, '每一步都用上一步的答案接著算<br>一步一步檢查', `${NO[bad]} 應該是 <b>${right}</b>，不是 ${said}<br>前面錯了，後面就全部跟著錯`);
    }
    if (L < 9) { // 程式和結果不合
      const s = between(1, 9), d = between(2, 6), n = between(4, 6), list = Array.from({ length: n }, (_, i) => s + d * i), bad = rand(4), w = [s + pickOne([1, 2]), d + pickOne([1, -1, 2]), n + pickOne([1, -1])];
      const lines = [`從 ${bad === 0 ? w[0] : s} 開始`, `🔁 一共寫 ${bad === 2 ? w[2] : n} 個數`, `每次加 ${bad === 1 ? w[1] : d}`, '全部都對，沒有錯'], at = [0, 2, 1, 3][bad];
      return ask(`<span>機器人要寫出 <b>${list.join('、')}</b><br>🐛 哪一行指令寫錯了？</span>`, lines, at, `第一個數是幾？一共有幾個數？<br>每次多多少？一行一行對對看`, at === 3 ? `從 ${s} 開始、寫 ${n} 個、每次加 ${d}<br>三行都對，<b>沒有錯</b>` : `要寫的是：從 ${s} 開始、${n} 個、每次加 ${d}<br>所以 <b>${NO[at]}</b> 寫錯了`);
    }
    const a = between(2, 6), x = between(3, 9), b = between(2, 12), c = a * x + b, bad = rand(3), l1 = bad === 0 ? c + b : c - b, r2 = bad === 1 ? l1 + pickOne([1, -1]) * a : l1, x3 = r2 / a, x4 = bad === 2 ? x3 + pickOne([1, 2]) : x3; if (!Number.isInteger(x3) || x3 < 1) return bug(p);
    return ask(`<span>🐛 解 <b>${a}x ＋ ${b} ＝ ${c}</b><br>哪一步<b>最先</b>錯？</span>`, [`${a}x ＝ ${c} ${bad === 0 ? '＋' : '−'} ${b}`, `${a}x ＝ ${r2}`, `x ＝ ${x4}`, '全部都對，沒有錯'], bad, '＋ 搬到另一邊，要變成什麼？<br>再把每一步的答案算一遍', bad === 0 ? `＋${b} 搬過去要變成 <b>−${b}</b>` : bad === 1 ? `${c} − ${b} ＝ <b>${l1}</b>，不是 ${r2}` : `${r2} ÷ ${a} ＝ <b>${x3}</b>，不是 ${x4}`);
  }

  /* ---------- 齒輪轉轉：因果 ---------- */
  const CW = '順時針 ↻', CCW = '逆時針 ↺', STOP = '轉不動 🚫';
  function gearPath(r, n) { let s = ''; for (let i = 0; i < n * 2; i++) { const R = i % 2 ? r + 3 : r - 1, a = i / (n * 2) * Math.PI * 2, b = (i + .55) / (n * 2) * Math.PI * 2; s += `${i ? 'L' : 'M'}${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}L${(Math.cos(b) * R).toFixed(1)} ${(Math.sin(b) * R).toFixed(1)}`; } return s + 'Z'; }
  const G = (x, y, r, f, t, dir = 0, sp = 4) => `<g transform="translate(${x} ${y})"><g><path d="${gearPath(r, Math.round(r * .75))}" fill="${f}" stroke="#5a4332" stroke-width="1.2"/><circle cx="0" cy="${-r * .55}" r="${r * .14}" fill="#fff"/>${dir ? `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${sp}s" repeatCount="indefinite"/>` : ''}</g><circle r="${r * .34}" fill="#fff"/>${text(0, 0, t, r * .5)}</g>`;
  const GC = ['#ffb03a', '#5fb0f0', '#ff8fa8', '#8fd06a', '#b08cf0', '#ffd84a'];
  function gear(p) {
    const L = p.len;
    if (L < 5) {
      const n = L === 1 ? 2 : L === 2 ? between(3, 4) : between(4, 6), dir = pickOne([1, -1]), gap = L > 2 && rand(3) === 0 ? between(1, n - 2) : -1, ring = L === 4 && gap < 0 && rand(3) === 0;
      if (ring) { const pic = svg(110, 96, G(34, 62, 22, GC[0], '1') + G(80, 62, 22, GC[1], '2') + G(57, 23, 22, GC[2], '3') + text(34, 92, dir > 0 ? '↻' : '↺', 13, '#d9482b')); return { html: `${pic}<span>三個齒輪都咬在一起<br>轉 1 號，3 號會怎麼轉？</span>`, answer: STOP, wrong: [CW, CCW], cols: 1, show: v => `<span class="line2">${v}</span>`, answerText: '轉不動', hint: () => row(pic, '咬在一起的兩個，方向<b>相反</b><br>1 和 2 相反，2 和 3 相反<br>那 3 和 1 呢？'), why: row(pic, '1 要 3 往一邊，2 要 3 往另一邊<br>互相卡住，所以<b>轉不動</b>') }; }
      const X = i => 14 + i * 25 + (gap >= 0 && i > gap ? 9 : 0), W = X(n - 1) + 16, pic = m => svg(W, 46, Array.from({ length: n }, (_, i) => G(X(i), 20, 11.5, GC[i], i + 1, m && (gap < 0 || i <= gap) ? dir * (i % 2 ? -1 : 1) : 0)).join('') + text(14, 41, dir > 0 ? '↻' : '↺', 11, '#d9482b'), 'fig wide');
      const a = gap >= 0 ? STOP : (n - 1) % 2 ? (dir > 0 ? CCW : CW) : dir > 0 ? CW : CCW;
      return { html: `${pic()}<span>1 號 <b>${dir > 0 ? CW : CCW}</b> 轉<br><b>${n} 號</b>會怎麼轉？</span>`, answer: a, order: [CW, CCW, STOP], wrong: [], cols: 1, show: v => `<span class="line2">${v}</span>`, answerText: a, hint: () => row(pic(), gap >= 0 ? '先看看，每個齒輪<b>都有碰到</b>嗎？' : '咬在一起的兩個，方向<b>相反</b><br>一個一個換過去數'), why: row(pic(1), gap >= 0 ? `${gap + 1} 號和 ${gap + 2} 號沒碰到<br>力量傳不過去，<b>轉不動</b>` : `一個接一個，方向相反<br>單數號一樣，雙數號相反<br>${n} 號是<b>${a}</b>`) };
    }
    const u = pickOne([6, 8, 10, 12]), k = between(2, 5), big = u * k;
    const two = (m, a, b) => svg(116, 84, G(38, 42, 28, GC[0], a, m ? 1 : 0, 8) + G(82, 42, 12, GC[1], b, m ? -1 : 0, 8 / k));
    if (L === 5) { const n = between(1, 4), a = n * k; return { html: `${two(0, big, u)}<span>大齒輪 <b>${big}</b> 齒<br>小齒輪 <b>${u}</b> 齒<br>大的轉 <b>${n}</b> 圈<br>小的轉幾圈？</span>`, answer: a, wrong: near3(a, shuffle([n, big - u, k + n, a + 1]), 1), answerText: `${a} 圈`, hint: () => row(two(1, big, u), `大的轉 1 圈，走過 ${big} 齒<br>小的要轉幾圈，才會走 ${big} 齒？`), why: row(two(1, big, u), `${big} ÷ ${u} ＝ ${k}<br>大的 1 圈＝小的 ${k} 圈<br>${n} × ${k} ＝ <b>${a}</b>`) }; }
    if (L === 6) { const n = between(1, 5), a = n * k; return { html: `${two(0, big, u)}<span>大齒輪 <b>${big}</b> 齒<br>小齒輪 <b>${u}</b> 齒<br>小的轉 <b>${a}</b> 圈<br>大的轉幾圈？</span>`, answer: n, wrong: near3(n, shuffle([a, a * k, n + 1, n - 1, k]), 1), answerText: `${n} 圈`, hint: () => row(two(1, big, u), `小的轉 ${k} 圈，<br>大的才轉完 1 圈`), why: row(two(1, big, u), `${big} ÷ ${u} ＝ ${k}<br>${a} ÷ ${k} ＝ <b>${n}</b> 圈`) }; }
    if (L < 9) { const A = pickOne([12, 16, 18, 20, 24]), B = pickOne([8, 10, 12, 15, 16, 24, 30].filter(b => b !== A)), g = (function f(a, b) { return b ? f(b, a % b) : a; })(A, B), l = A * B / g, rev = L === 8, a = rev ? l / B : l / A, pic = svg(116, 84, G(36, 42, 24, GC[2], A) + G(82, 42, 19, GC[3], B)); return { html: `${pic}<span>粉紅 <b>${A}</b> 齒、綠色 <b>${B}</b> 齒<br>要<b>同時回到原位</b><br><b>${rev ? '綠色' : '粉紅'}</b>至少要轉幾圈？</span>`, answer: a, wrong: near3(a, shuffle([rev ? l / A : l / B, l, g, a + 1, a * 2]), 1), answerText: `${a} 圈`, hint: () => `轉過的齒數，要同時是 ${A} 和 ${B} 的倍數<br>最小的是多少？（最小公倍數）`, why: `${A} 和 ${B} 的最小公倍數是 ${l}<br>${l} ÷ ${rev ? B : A} ＝ <b>${a}</b> 圈` }; }
    const k1 = between(2, 4), k2 = between(2, 4), u1 = pickOne([6, 8, 10]), u2 = pickOne([6, 8, 10]), a = k1 * k2, pic = svg(150, 84, G(32, 44, 26, GC[0], u1 * k1) + G(73, 44, 23, GC[1], u2 * k2) + G(73, 44, 11, GC[2], u1) + G(110, 44, 11, GC[3], u2), 'fig wide');
    return { html: `${pic}<span>黃 <b>${u1 * k1}</b> → 粉紅 <b>${u1}</b>，藍 <b>${u2 * k2}</b> → 綠 <b>${u2}</b><br>粉紅和藍<b>黏在一起轉</b><br>黃轉 1 圈，綠轉幾圈？</span>`, answer: a, wrong: near3(a, shuffle([k1 + k2, k1, k2, a + 1, a * 2]), 1), answerText: `${k1} × ${k2} ＝ ${a}`, hint: () => row(pic, `先算粉紅轉幾圈（${u1 * k1} ÷ ${u1}）<br>藍色和粉紅一起轉，圈數一樣<br>再算綠色`), why: row(pic, `粉紅、藍：${k1} 圈<br>藍轉 1 圈，綠轉 ${k2} 圈<br>${k1} × ${k2} ＝ <b>${a}</b>`) };
  }

  Object.assign(SHOPGAMES, {
    cmd: { ...common, name: '🕹️ 智智指令台', short: '指令台', host: 'zhizhi', desc: '排好指令，帶機器人去拿電池！', badge: '機器人準備好了！', intro: ['先想好每一步，再按開始。', 'i_cmd'], go: ['開始排指令！', 'go_cmd'], limit: 75, levels: levels('兩三步', '有牆壁', '會轉彎', '大迷宮'), ask: cmd },
    loop: { ...common, name: '🔁 圈圈重複魔法', short: '重複魔法', host: 'quanquan', desc: '一樣的事做很多次，叫機器人重複就好！', badge: '魔法開始轉了！', intro: ['看清楚，是哪幾個要重複。', 'i_loop'], go: ['開始施魔法！', 'go_loop'], levels: levels('排出圖案', '數一數', '重複幾次', '圈中圈'), ask(p) { p.units = 2; quiz(p, () => loop(p)); } },
    sorter: { ...common, name: '📦 芬芬分類機', short: '分類機', host: 'fenfen', desc: '照著規則，把東西丟進對的箱子！', badge: '東西送來了！', intro: ['先看清楚規則，再開始分。', 'i_sorter'], go: ['開始分類！', 'go_sorter'], levels: levels('看一個條件', '而且、或', '不是', '否則如果'), ask: sorter },
    bug: { ...common, name: '🐛 蟲蟲除錯室', short: '除錯室', host: 'chongchong', desc: '有一行寫錯了，快把錯誤抓出來！', badge: '有蟲蟲跑進來了！', intro: ['一行一行檢查，不要急。', 'i_bug'], go: ['開始抓蟲！', 'go_bug'], levels: levels('找算錯的', '大一點的數', '一步接一步', '程式和方程式'), ask(p) { p.units = 2; quiz(p, () => bug(p)); } },
    gear: { ...common, name: '⚙️ 輪輪齒輪房', short: '齒輪房', host: 'lunlun', desc: '一個齒輪轉了，最後一個會怎麼轉？', badge: '齒輪要轉囉！', intro: ['碰在一起的齒輪，會往相反方向轉。', 'i_gear'], go: ['開始轉！', 'go_gear'], levels: levels('往哪轉', '長長一排', '轉幾圈', '同時回到原位'), ask(p) { p.units = 2; quiz(p, () => gear(p)); } },
  });
})();
