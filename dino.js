/* 恐龍谷（找規律、對稱、負數、比例、體積） */
'use strict';
(() => {
  const { between, svg, text, row, frac, near3, some, four, neg, levels } = New, common = New.common('dino');
  const D = ['🦕', '🦖', '🥚', '🌴', '🌋', '🦴', '🐾', '🌿'];

  /* ---------- 腳印規律 ---------- */
  function track(p) {
    const L = p.len, seq = a => `<span class="seq">${a.map(x => `<i>${x}</i>`).join('')}</span>`;
    if (L < 5) {
      const u = L === 1 ? 2 : L === 2 ? 3 : between(3, 4), ic = some(D, 4); let unit = ic.slice(0, u); if (L === 2 && rand(2)) unit = [ic[0], ic[0], ic[1]]; if (L === 4) unit = shuffle([ic[0], ic[1], ic[2], ic[0], ic[1]].slice(0, between(4, 5)));
      const n = unit.length, at = i => unit[(i - 1) % n];
      if (L < 3) { const show = n * 2 + rand(n), a = at(show + 1); return { html: `${seq([...Array.from({ length: show }, (_, i) => at(i + 1)), '❓'])}<span>下一個腳印是誰？</span>`, ...four(ic, a), answerText: `是 ${a}`, hint: () => `每 ${n} 個一組，一直重複：<br>${seq(unit)}`, why: `${seq(unit)}一直重複<br>所以下一個是 <b>${a}</b>` }; }
      const k = L === 3 ? between(9, 20) : between(21, 60), a = at(k), r = k % n;
      return { html: `${seq([...Array.from({ length: n * 2 }, (_, i) => at(i + 1)), '…'])}<span>一直重複下去，第 <b>${k}</b> 個是誰？</span>`, ...four(ic, a), answerText: `第 ${k} 個是 ${a}`, hint: () => `每 ${n} 個一組：${unit.join('')}<br>用除法：${k} ÷ ${n}，看<b>餘數</b>是多少`, why: `${k} ÷ ${n} ＝ ${Math.floor(k / n)} 組${r ? `，剩下 ${r} 個<br>就是一組裡的<b>第 ${r} 個</b>` : '，剛好分完<br>就是一組裡的<b>最後一個</b>'}：<b>${a}</b>` };
    }
    let v = [], ops = [], why = '', a;
    if (L === 5) { const s = between(1, 9), d = between(2, 9), down = rand(2); v = Array.from({ length: 4 }, (_, i) => down ? s + d * (5 - i) : s + d * i); ops = Array(4).fill((down ? '−' : '＋') + d); a = down ? s + d : s + d * 4; why = `每次都${down ? '少' : '多'} ${d}`; }
    else if (L === 6) { if (rand(2)) { const s = between(1, 4), m = between(2, 3); v = [0, 1, 2, 3].map(i => s * m ** i); a = s * m ** 4; ops = Array(4).fill('×' + m); why = `每次都乘以 ${m}`; } else { const s = between(1, 5), d = between(1, 3); v = [s]; for (let i = 0; i < 3; i++) v.push(v[i] + d + i); a = v[3] + d + 3; ops = [0, 1, 2, 3].map(i => '＋' + (d + i)); why = '每次加的數，都比上一次多 1'; } }
    else if (L === 7) { const s = between(1, 9), d = between(2, 9), n = between(8, 20); a = s + d * (n - 1); return { html: `${seq([s, s + d, s + d * 2, s + d * 3, '…'])}<span>第 <b>${n}</b> 個數是多少？</span>`, answer: a, wrong: near3(a, shuffle([s + d * n, d * n, a + d, a - 1]), 1), answerText: `${s} ＋ ${d} × ${n - 1} ＝ ${a}`, hint: () => `每次多 ${d}<br>從第 1 個走到第 ${n} 個，要加幾次？<br><small>（不是 ${n} 次喔！）</small>`, why: `要加 ${n} − 1 ＝ ${n - 1} 次<br>${s} ＋ ${d} × ${n - 1} ＝ <b>${a}</b>` }; }
    else if (L === 8) { const s = between(1, 4), t = between(s, s + 4); v = [s, t]; while (v.length < 5) v.push(v.at(-1) + v.at(-2)); a = v.at(-1) + v.at(-2); return { html: `${seq([...v, '❓'])}<span>下一個數是多少？</span>`, answer: a, wrong: near3(a, shuffle([v[4] + v[4] - v[3], v[4] * 2, a + 1, a - 2]), 1), answerText: `${v[3]} ＋ ${v[4]} ＝ ${a}`, hint: () => `試試看：前面<b>兩個數加起來</b><br>${v[0]} ＋ ${v[1]} ＝ ${v[2]}`, why: `每個數都是前兩個相加<br>${v[3]} ＋ ${v[4]} ＝ <b>${a}</b>` }; }
    else {
      const tri = rand(2), n = between(6, 20), W = tri ? 26 : 28; a = tri ? 2 * n + 1 : 3 * n + 1; const k = 3;
      const pic = svg(110, 44, tri ? Array.from({ length: k }, (_, i) => `<path d="M${10 + i * 15} ${i % 2 ? 8 : 36}h30l-15 ${i % 2 ? 28 : -28}Z" fill="none" stroke="#c98a3a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('') : Array.from({ length: k }, (_, i) => `<rect x="${10 + i * W}" y="8" width="${W}" height="${W}" fill="none" stroke="#c98a3a" stroke-width="3.5"/>`).join(''), 'fig wide');
      return { html: `${pic}<span>用骨頭連著排${tri ? '三角形' : '正方形'}<br>排 <b>${n}</b> 個要幾根？</span>`, answer: a, wrong: near3(a, shuffle(tri ? [3 * n, 2 * n, 3 * n + 1] : [4 * n, 3 * n, 4 * n - 1]), 1), answerText: `${a} 根`, hint: () => row(pic, `第 1 個用 ${tri ? 3 : 4} 根<br>後面每多一個，只要再加幾根？<br><small>有一根是共用的</small>`), why: row(pic, `先放 1 根，每個再加 ${tri ? 2 : 3} 根<br>1 ＋ ${tri ? 2 : 3} × ${n} ＝ <b>${a}</b>`) };
    }
    return { html: `${seq([...v, '❓'])}<span>下一個數是多少？</span>`, answer: a, wrong: near3(a, shuffle([a + 1, a - 1, v[3] + (v[1] - v[0]), a + 2]), 0), answerText: why, hint: () => `看看每次怎麼變：<br>${teachChain(v, ops, -1)}`, why: `${teachChain([...v, a], ops, 4)}<br>${why}` };
  }

  /* ---------- 化石對稱 ---------- */
  function fossil(p) {
    const L = p.len, kind = L < 5 ? 'v' : L < 7 ? 'h' : 'r', C = L < 3 ? 4 : L === 9 ? 8 : 6, R = L < 3 ? 3 : L < 5 ? 4 : L < 7 ? 4 : L === 7 ? 4 : 5, key = (r, c) => r * C + c;
    const half = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (kind === 'h' ? r < R / 2 : c < C / 2) half.push([r, c]);
    const give = some(half, Math.min(half.length - 1, [2, 3, 4, 5, 4, 5, 4, 5, 7][L - 1])), to = ([r, c]) => kind === 'v' ? [r, C - 1 - c] : kind === 'h' ? [R - 1 - r, c] : [R - 1 - r, C - 1 - c];
    const G = new Set(give.map(x => key(...x))), T = new Set(give.map(x => key(...to(x)))), done = new Set();
    p.units = T.size; const word = kind === 'v' ? '左右對稱' : kind === 'h' ? '上下對稱' : '轉半圈';
    const mini = full => svg(C * 12 + 4, R * 12 + 4, Array.from({ length: R * C }, (_, i) => { const r = Math.floor(i / C), c = i % C; return `<rect x="${c * 12 + 3}" y="${r * 12 + 3}" width="10" height="10" rx="2" fill="${G.has(i) ? '#c98a4b' : full && T.has(i) ? '#ffb03a' : '#f1e4cd'}"/>`; }).join('') + (kind === 'v' ? `<path d="M${C * 6 + 2} 0V${R * 12 + 4}" stroke="#e0453a" stroke-width="1.6" stroke-dasharray="4 3"/>` : kind === 'h' ? `<path d="M0 ${R * 6 + 2}H${C * 12 + 4}" stroke="#e0453a" stroke-width="1.6" stroke-dasharray="4 3"/>` : `<circle cx="${C * 6 + 2}" cy="${R * 6 + 2}" r="2.6" fill="#e0453a"/>`));
    p.answerText = '橘色是另一半'; p.lesson = row(mini(true), kind === 'r' ? '把化石<b>轉半圈</b>：<br>左邊跑到右邊，上面跑到下面' : `像照鏡子一樣<br>離紅線<b>一樣遠</b>`);
    p.stage.innerHTML = p.stageHTML = `<span>${kind === 'r' ? '把左邊的化石繞著中心 <b>↻ 轉半圈</b><br>會跑到哪幾格？' : `化石是<b>${word}</b>的<br>把另一半挖出來！`}</span>`;
    p.pad.style.setProperty('--cols', C); p.pad.classList.add('dig', 'ax-' + kind); p.pad.style.setProperty('--half', C / 2);
    p.pad.innerHTML = Array.from({ length: R * C }, (_, i) => { const r = Math.floor(i / C), c = i % C; return `<button class="fos ${G.has(i) ? 'bone' : ''} ${kind === 'v' && c === C / 2 - 1 ? 'axr' : ''} ${kind === 'h' && r === R / 2 - 1 ? 'axb' : ''}" ${G.has(i) ? 'disabled' : ''}>${G.has(i) ? '🦴' : ''}</button>`; }).join('');
    const bs = [...p.pad.children];
    bs.forEach((b, i) => press(b, () => {
      if (p.done || p.lock || done.has(i)) return;
      if (!T.has(i)) return miss(p, row(mini(false), kind === 'r' ? '先找一塊骨頭<br>它離中心往左幾格、往上幾格？<br>轉半圈後，就變成<b>往右、往下</b>' : `先看一塊骨頭離紅線幾格<br>另一邊也要離紅線<b>一樣多格</b>`));
      done.add(i); b.classList.add('bone'); b.textContent = '🦴'; b.disabled = true; hit(p); if (done.size === T.size) finish(p, true);
    }));
    p.next = () => bs[[...T].find(i => !done.has(i))];
  }

  /* ---------- 地層電梯：負數 ---------- */
  function shaft(marks, from, to) { // 直的數線
    const Y = v => 60 - v * 9; let s = '<rect x="0" y="60" width="150" height="62" fill="#d9b483"/><rect x="0" y="86" width="150" height="36" fill="#b98a5c"/><path d="M0 60H150" stroke="#6fae4a" stroke-width="4"/>';
    for (let v = 6; v >= -6; v--) s += `<path d="M62 ${Y(v)}h8" stroke="#5a4332" stroke-width="1"/>${text(56, Y(v), neg(v), 8, v < 0 ? '#fff' : '#5a4332', 'end')}`;
    s += '<path d="M66 4V118" stroke="#5a4332" stroke-width="1.6"/>';
    for (const [v, e] of marks) s += text(82, Y(v), e, 11);
    if (from !== undefined) s += `<path d="M102 ${Y(from)}V${Y(to)}" stroke="#e0453a" stroke-width="3"/><circle cx="102" cy="${Y(to)}" r="4" fill="#e0453a"/>${text(124, (Y(from) + Y(to)) / 2, (to < from ? '↓' : '↑') + Math.abs(to - from), 12, '#fff8d8')}`;
    return svg(150, 122, s);
  }
  function lift(p) {
    const L = p.len, N = v => neg(v), opts = a => near3(a, shuffle([-a, a + 1, a - 1, a + 2]), -99);
    if (L < 3) {
      const s = L === 1 ? between(1, 4) : between(-6, -1), m = L === 1 ? between(s + 1, s + 6 > 10 ? 10 : Math.min(s + 6, 9)) : between(2, 9), a = L === 1 ? Math.max(-6, s - m) : Math.min(6, s + m), k = Math.abs(a - s), w = opts(a);
      return { html: `${shaft([[s, '🦕']])}<span>地面是 0<br>電梯從 <b>${N(s)}</b> ${L === 1 ? '往下' : '往上'} <b>${k}</b> 層<br>到了哪一層？</span>`, answer: N(a), wrong: w.map(N), answerText: `到了 ${N(a)}`, hint: () => row(shaft([[s, '🦕']]), `手指放在 ${N(s)}<br>一層一層${L === 1 ? '往下' : '往上'}數 ${k} 下<br><small>地面下面，要加「−」</small>`), why: row(shaft([[s, '🦕']], s, a), `${N(s)} ${L === 1 ? '−' : '＋'} ${k} ＝ <b>${N(a)}</b>`) };
    }
    if (L < 5) {
      const v = L === 3 ? some([-6, -5, -4, -3, -2, -1], 3).concat(between(1, 5)) : some([-6, -5, -4, -3, -2, -1], 4), deep = rand(2), a = deep ? Math.min(...v) : Math.max(...v), pics = v.map((x, i) => [x, D[i]]);
      return { html: `<span>哪一層<b>${deep ? '最深（數字最小）' : '最高（數字最大）'}</b>？</span>`, answer: N(a), wrong: v.filter(x => x !== a).map(N), answerText: `是 ${N(a)}`, hint: () => row(shaft(pics), '在電梯上找一找<br>越下面的數字<b>越小</b>'), why: row(shaft(pics), `${N(a)} 在最${deep ? '下' : '上'}面<br><small>−5 比 −2 深，所以 −5 比較小</small>`) };
    }
    if (L < 7) {
      const hi = L === 5 ? between(1, 6) : between(-3, -1), lo = L === 5 ? between(-6, -1) : between(-6, hi - 1), a = hi - lo;
      return { html: `${shaft([[hi, '🦖'], [lo, '🥚']])}<span>🦖 在 <b>${N(hi)}</b>，🥚 在 <b>${N(lo)}</b><br>相差幾層？</span>`, answer: a, wrong: near3(a, shuffle([Math.abs(hi + lo), Math.abs(lo), a + 1, a - 1]), 0), answerText: `相差 ${a} 層`, hint: () => row(shaft([[hi, '🦖'], [lo, '🥚']]), hi > 0 ? '先走到地面 0<br>再從 0 走到另一個<br>兩段加起來' : '一層一層數數看<br>從 🦖 走到 🥚'), why: row(shaft([[hi, '🦖'], [lo, '🥚']], hi, lo), hi > 0 ? `到 0 走 ${hi} 層，再走 ${-lo} 層<br>${hi} ＋ ${-lo} ＝ <b>${a}</b>` : `${N(hi)} − (${N(lo)}) ＝ ${-lo} − ${-hi} ＝ <b>${a}</b>`) };
    }
    const x = between(-9, -2), y = between(2, 12), z = between(2, 9); let q, a, how;
    if (L === 7) { q = `${N(x)} ＋ ${y}`; a = x + y; how = `從 ${N(x)} 往上 ${y} 層`; }
    else if (L === 8) { if (rand(2)) { q = `${N(x)} − ${z}`; a = x - z; how = `從 ${N(x)} 再往下 ${z} 層`; } else { q = `${z} − (${N(x)})`; a = z - x; how = `減掉「−${-x}」，就是把往下的拿掉，<br>等於往上：${z} ＋ ${-x}`; } }
    else if (rand(2)) { q = `${N(x)} × ${z}`; a = x * z; how = `${z} 個 ${N(x)} 加起來<br>往下走了 ${z} 次，每次 ${-x} 層`; } else { q = `${N(x)} ＋ ${y} − ${z}`; a = x + y - z; how = `${N(x)} ＋ ${y} ＝ ${N(x + y)}<br>${N(x + y)} − ${z} ＝ ${N(a)}`; }
    return { html: `<span class="goalq">${q} ＝ ？</span>`, answer: N(a), wrong: near3(a, shuffle([-a, a + 1, a - 1, Math.abs(x) + y, x - y]).filter(v => v !== a), -999).map(N), answerText: `${q} ＝ ${N(a)}`, hint: () => `想成電梯：「＋」往上，「−」往下<br>${L < 9 ? how : '一步一步來'}`, why: `${how}<br>${q} ＝ <b>${N(a)}</b>` };
  }

  /* ---------- 恐龍排隊：比例 ---------- */
  function ratio(p) {
    const L = p.len, tab = (a, b, c, d) => `<span class="chain"><i>🦕 ${a}</i><em>→</em><i>🍃 ${b}</i></span><br><span class="chain"><i>🦕 ${c}</i><em>→</em><i class="it">🍃 ${d}</i></span>`;
    const u = between(2, L < 3 ? 6 : 9);
    if (L === 1) { const n = between(2, 6), a = u * n; return { html: `<span>1 隻 🦕 吃 <b>${u}</b> 把 🍃<br><b>${n}</b> 隻 🦕 要幾把？</span>`, answer: a, wrong: near3(a, shuffle([u + n, a + u, a - u, a + 1]), 1), answerText: `${u} × ${n} ＝ ${a}`, hint: () => `每一隻都吃 ${u} 把<br>${Array(n).fill('🦕' + u).join(' ')}`, why: `${tab(1, u, n, a)}<br>${u} × ${n} ＝ <b>${a}</b>` }; }
    if (L === 2) { const n = between(2, 6), t = u * n; return { html: `<span><b>${n}</b> 隻 🦕 一共吃 <b>${t}</b> 把 🍃<br>1 隻吃幾把？</span>`, answer: u, wrong: near3(u, shuffle([t - n, u + 1, u - 1, n]), 1), answerText: `${t} ÷ ${n} ＝ ${u}`, hint: () => `把 ${t} 把，平分給 ${n} 隻`, why: `${tab(n, t, 1, u)}<br>${t} ÷ ${n} ＝ <b>${u}</b>` }; }
    if (L < 5) { const n = between(2, 4), m = between(2, L === 3 ? 3 : 6), b = u * n, a = b * m; return { html: `<span><b>${n}</b> 隻 🦕 吃 <b>${b}</b> 把 🍃<br>照這樣，<b>${n * m}</b> 隻吃幾把？</span>`, answer: a, wrong: near3(a, shuffle([b + n * m - n, b + n * m, a + b, a - b]), 1), answerText: `${b} × ${m} ＝ ${a}`, hint: () => `${n * m} 隻是 ${n} 隻的幾倍？<br>🍃 也要變成<b>一樣多倍</b>`, why: `${tab(n, b, n * m, a)}<br>都是 ${m} 倍：${b} × ${m} ＝ <b>${a}</b>` }; }
    if (L < 7) { const n = between(2, 5); let c; do c = between(2, L === 5 ? 9 : 14); while (c % n === 0); const b = u * n, a = u * c; return { html: `<span><b>${n}</b> 隻 🦕 吃 <b>${b}</b> 把 🍃<br>照這樣，<b>${c}</b> 隻吃幾把？</span>`, answer: a, wrong: near3(a, shuffle([b + c - n, b + c, a + u, a - u]), 1), answerText: `${u} × ${c} ＝ ${a}`, hint: () => `先算出 <b>1 隻</b>吃幾把<br>${b} ÷ ${n} ＝ ？`, why: `1 隻：${b} ÷ ${n} ＝ ${u}<br>${c} 隻：${u} × ${c} ＝ <b>${a}</b>` }; }
    if (L === 7) { const k = pickOne([10, 20, 50, 100, 200]), c = between(3, 12), rev = rand(2), a = rev ? c : k * c; return { html: `<span>🗺️ 地圖上 <b>1</b> 公分，是真的 <b>${k}</b> 公尺<br>${rev ? `真的距離 <b>${k * c}</b> 公尺，地圖上幾公分？` : `地圖上 <b>${c}</b> 公分，真的是幾公尺？`}</span>`, answer: a, wrong: near3(a, shuffle(rev ? [c + 1, c * 10, c + 2] : [k + c, a + k, a * 10, a - k]), 1), answerText: `答案是 ${a}`, hint: () => rev ? `${k * c} 公尺裡，有幾個 ${k} 公尺？` : `每 1 公分都是 ${k} 公尺<br>有 ${c} 個 1 公分`, why: rev ? `${k * c} ÷ ${k} ＝ <b>${c}</b> 公分` : `${k} × ${c} ＝ <b>${a}</b> 公尺<br>這就叫「比例尺」` }; }
    const [x, y] = pickOne([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5], [1, 4]]);
    if (L === 8) { const g = between(3, 9), T = (x + y) * g, big = rand(2), a = (big ? y : x) * g; return { html: `<span><b>${T}</b> 顆 🥚，照 <b>${x} : ${y}</b> 分給 🦕 和 🦖<br>${big ? '🦖' : '🦕'} 拿幾顆？</span>`, answer: a, wrong: near3(a, shuffle([T - a, Math.floor(T / 2), Math.floor(T / y), g]), 1), answerText: `${a} 顆`, hint: () => `🦕 拿 ${x} 份，🦖 拿 ${y} 份<br>一共是 ${x + y} 份。一份有幾顆？`, why: `一份：${T} ÷ ${x + y} ＝ ${g} 顆<br>${big ? '🦖' : '🦕'} ${big ? y : x} 份：${g} × ${big ? y : x} ＝ <b>${a}</b>` }; }
    const m = between(3, 9), a = y * m; return { html: `<span class="goalq">${x} : ${y} ＝ ${x * m} : ？</span>`, answer: a, wrong: near3(a, shuffle([y + x * m - x, a + y, a - y, x * m + y]), 1), answerText: `？＝ ${a}`, hint: () => `${x} 變成 ${x * m}，是乘以多少？<br>另一邊也要乘一樣的數`, why: `${x} × ${m} ＝ ${x * m}<br>${y} × ${m} ＝ <b>${a}</b>　比就不會變` };
  }

  /* ---------- 蛋蛋裝箱：體積 ---------- */
  const S = 11;
  function cubes(H, lab) { // H[x][y] = 疊幾個
    const pt = (x, y, z) => [(x - y) * S * .87, (x + y) * S * .5 - z * S], W = H.length, Dp = H[0].length, top = Math.max(...H.flat()); let s = '';
    const face = (a, f) => `<polygon points="${a.map(q => pt(...q).map(v => v.toFixed(1)).join()).join(' ')}" fill="${f}" stroke="#a8702f" stroke-width=".7" stroke-linejoin="round"/>`;
    for (let x = 0; x < W; x++) for (let y = 0; y < Dp; y++) for (let z = 0; z < H[x][y]; z++) s += face([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#f0b35a') + face([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], '#d98f3f') + face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#ffdc94');
    if (lab) { const a = pt(W / 2, Dp, 0), b = pt(W, Dp / 2, 0), c = pt(0, Dp, top / 2); s += text(a[0] - 5, a[1] + 8, lab[0], 9, '#d9482b') + text(b[0] + 6, b[1] + 8, lab[1], 9, '#d9482b') + text(c[0] - 8, c[1], lab[2], 9, '#d9482b'); }
    const x0 = -Dp * S * .87 - 16, y0 = -top * S - 4, w = (W + Dp) * S * .87 + 32, h = (W + Dp) * S * .5 + top * S + 18;
    return `<svg class="fig" viewBox="${x0} ${y0} ${w} ${h}">${s}</svg>`;
  }
  const solid = (w, d, h) => Array.from({ length: w }, () => Array(d).fill(h));
  function eggs(p) {
    const L = p.len;
    if (L < 3) {
      const W = L === 1 ? 2 : 3, Dp = 2, H = Array.from({ length: W }, () => Array(Dp)); for (let x = 0; x < W; x++) for (let y = 0; y < Dp; y++) H[x][y] = Math.max(1, Math.min(x ? H[x - 1][y] : 3, y ? H[x][y - 1] : 3) - rand(2)); const a = H.flat().reduce((n, v) => n + v, 0), pic = cubes(H);
      const lay = [1, 2, 3].map(z => H.flat().filter(v => v >= z).length).filter(Boolean);
      return { html: `${pic}<span>一共有幾個<br>正方體蛋盒？</span>`, answer: a, wrong: near3(a, shuffle([a - 1, a + 1, a - 2, a + 2]), 1), answerText: `一共 ${a} 個`, hint: () => row(pic, `一層一層數<br>最下面那層有 ${lay[0]} 個<br><small>被壓住的也要算喔</small>`), why: row(pic, `${lay.map((n, i) => `第 ${i + 1} 層 ${n} 個`).join('<br>')}<br>一共 <b>${a}</b> 個`) };
    }
    const w = between(2, L < 5 ? 4 : 5), d = between(2, L < 5 ? 3 : 4), h = between(2, 4), V = w * d * h;
    if (L < 6) { const dim = L === 5, pic = cubes(solid(w, d, h), dim ? [w, d, h] : 0); return { html: `${pic}<span>${dim ? '長、寬、高是紅色數字（公分）<br>體積是幾立方公分？' : '箱子裝得滿滿的<br>一共有幾個？'}</span>`, answer: V, wrong: near3(V, shuffle([w * d + d * h + w * h, w * d, V + w * d, V - w * d, w + d + h]), 1), answerText: `${w} × ${d} × ${h} ＝ ${V}`, hint: () => row(pic, `先算一層：${w} × ${d} ＝ ？<br>再看有幾層`), why: row(pic, `一層 ${w} × ${d} ＝ ${w * d} 個<br>有 ${h} 層：${w * d} × ${h} ＝ <b>${V}</b>`) }; }
    if (L === 6) { const pic = cubes(solid(w, d, h), [w, d, '？']); return { html: `${pic}<span>體積是 <b>${V}</b> 立方公分<br>高是幾公分？</span>`, answer: h, wrong: near3(h, shuffle([h + 1, h - 1, w + d, V - w * d]), 1), answerText: `${V} ÷ ${w * d} ＝ ${h}`, hint: () => row(pic, `一層有 ${w} × ${d} ＝ ${w * d}<br>${V} 裡面有幾層？`), why: row(pic, `${V} ÷ (${w} × ${d}) ＝ ${V} ÷ ${w * d}<br>＝ <b>${h}</b> 公分`) }; }
    if (L === 7) { const W = between(4, 5), a = between(1, W - 2), H1 = between(3, 4), H2 = between(1, H1 - 1), D2 = between(2, 3), v1 = a * D2 * H1, v2 = (W - a) * D2 * H2, H = Array.from({ length: W }, (_, x) => Array(D2).fill(x < a ? H1 : H2)), pic = cubes(H); return { html: `${pic}<span>每個小方塊是 1 立方公分<br>這個樓梯的體積是多少？</span>`, answer: v1 + v2, wrong: near3(v1 + v2, shuffle([W * D2 * H1, v1, v1 + v2 + D2, v1 + v2 - D2]), 1), answerText: `${v1} ＋ ${v2} ＝ ${v1 + v2}`, hint: () => row(pic, '切一刀，變成兩個箱子<br>高的一個、矮的一個<br>各算體積再加起來'), why: row(pic, `高的 ${a} × ${D2} × ${H1} ＝ ${v1}<br>矮的 ${W - a} × ${D2} × ${H2} ＝ ${v2}<br>一共 <b>${v1 + v2}</b>`) }; }
    if (L === 8) { const e = between(2, 3), n = [between(2, 4), between(2, 4), between(1, 3)], a = n[0] * n[1] * n[2]; return { html: `<span>📦 大箱子：長 <b>${n[0] * e}</b>、寬 <b>${n[1] * e}</b>、高 <b>${n[2] * e}</b><br>🥚 蛋盒：每邊都是 <b>${e}</b><br>最多可以裝幾盒？</span>`, answer: a, wrong: near3(a, shuffle([n[0] * n[1] * n[2] * e, n[0] + n[1] + n[2], n[0] * n[1], a + n[0]]), 1), answerText: `${n.join(' × ')} ＝ ${a}`, hint: () => `長的那邊，一排放幾盒？<br>${n[0] * e} ÷ ${e} ＝ ？　寬和高也這樣想`, why: `長 ${n[0]} 盒、寬 ${n[1]} 盒、高 ${n[2]} 層<br>${n.join(' × ')} ＝ <b>${a}</b>` }; }
    const lw = between(4, 9), dd = between(3, 8), up = between(2, 5), a = lw * dd * up, wa = up + between(3, 6), pic = svg(120, 92, `<rect x="14" y="${76 - wa * 5}" width="66" height="${wa * 5}" fill="#8fdcff"/><path d="M14 10V76H80V10" fill="none" stroke="#5a6a80" stroke-width="3"/><circle cx="46" cy="62" r="11" fill="#fff6dc" stroke="#c98a3a" stroke-width="2"/><path d="M14 ${76 - (wa - up) * 5}H80" stroke="#2f7fb8" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M88 ${76 - wa * 5}V${76 - (wa - up) * 5}" stroke="#d9482b" stroke-width="2"/>${text(102, 76 - (wa - up / 2) * 5, up + '公分', 8, '#d9482b')}`);
    return { html: `${pic}<span>水箱底面 <b>${lw} × ${dd}</b> 公分<br>放進恐龍蛋，水升高 <b>${up}</b> 公分<br>蛋的體積是多少？</span>`, answer: a, wrong: near3(a, shuffle([lw * dd, lw * dd + up, a + lw, (lw + dd) * up]), 1), answerText: `${lw} × ${dd} × ${up} ＝ ${a}`, hint: () => row(pic, '蛋把水擠上去了<br><b>升高的那一層水</b><br>就和蛋一樣大'), why: row(pic, `升高的水：${lw} × ${dd} × ${up}<br>＝ <b>${a}</b> 立方公分<br>就是蛋的體積`) };
  }

  Object.assign(SHOPGAMES, {
    track: { ...common, name: '🐾 多多腳印小徑', short: '腳印', host: 'dodo', desc: '看腳印找規律，下一個是誰？', badge: '發現腳印！', intro: ['看看腳印，是幾個一組呢？', 'i_track'], go: ['開始追蹤！', 'go_track'], levels: levels('下一個', '第幾個', '數字規律', '找公式'), ask(p) { p.units = 2; quiz(p, () => track(p)); } },
    fossil: { ...common, name: '🦴 菲菲化石坑', short: '化石坑', host: 'feifei', desc: '化石兩邊一樣，把另一半挖出來！', badge: '挖到化石了！', intro: ['像照鏡子一樣，兩邊離線一樣遠。', 'i_fossil'], go: ['開始挖！', 'go_fossil'], levels: levels('小化石', '左右對稱', '上下對稱', '轉半圈'), mix: p => SHOPGAMES.maze.mix(p), ask: fossil },
    lift: { ...common, name: '🛗 迪迪地層電梯', short: '電梯', host: 'didi', desc: '搭電梯往地底走，比零還小的數，就是負數！', badge: '電梯來了！', intro: ['地面是零，往下就是負的喔。', 'i_lift'], go: ['電梯出發！', 'go_lift'], levels: levels('往下往上', '誰最深', '相差幾層', '負數計算'), ask(p) { p.units = 2; quiz(p, () => lift(p)); } },
    ratio: { ...common, name: '🍃 排排恐龍餐廳', short: '恐龍餐廳', host: 'paipai', desc: '恐龍越多，要準備的葉子就越多！', badge: '恐龍肚子餓了！', intro: ['先想一想，一隻要吃多少。', 'i_ratio'], go: ['開始準備！', 'go_ratio'], levels: levels('一隻吃多少', '變成幾倍', '先算一隻', '比和比例'), ask(p) { p.units = 2; quiz(p, () => ratio(p)); } },
    eggs: { ...common, name: '🥚 蛋蛋裝箱場', short: '裝箱場', host: 'dandan', desc: '箱子裡裝了幾個？算算看體積！', badge: '新箱子來了！', intro: ['一層一層數，藏在後面的也要算。', 'i_eggs'], go: ['開始裝箱！', 'go_eggs'], levels: levels('數方塊', '一層一層', '長乘寬乘高', '組合和水位'), ask(p) { p.units = 2; quiz(p, () => eggs(p)); } },
  });
})();
