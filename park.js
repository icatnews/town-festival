/* 夢幻遊樂園（機率、排列組合、圖表、平均、速度）。New 是新小鎮共用的小工具 */
'use strict';
const New = (() => {
  const between = (a, b) => a + rand(b - a + 1);
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } };
  const common = town => ({ town, min: 1, limit: 55, calm: true, best: n => `最高解到第 <b>${n}</b> 級`, level: p => `第 ${p.len} 級`, prepare: clear, events: () => ['normal', 'normal'] });
  const svg = (w, h, inner, cls = 'fig') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
  const text = (x, y, t, size = 12, color = '#5a4332', anchor = 'middle') => `<text x="${x}" y="${y + size * .35}" font-size="${size}" font-weight="800" text-anchor="${anchor}" fill="${color}">${t}</text>`;
  const row = (pic, t) => `<span class="duo-row">${pic}<span>${t}</span></span>`;
  const frac = (a, b) => `<span class="frac"><b>${a}</b><b>${b}</b></span>`;
  // 三個錯的答案：先放「常見的錯法」，不夠再補附近的數
  function near3(answer, list, min = 0) {
    const out = []; for (const v of list) if (v !== answer && v >= min && Number.isInteger(v) && !out.includes(v) && out.length < 3) out.push(v);
    for (let k = 0; out.length < 3; k++) { const v = answer + pickOne([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10]); if (v >= min && v !== answer && !out.includes(v)) out.push(v); }
    return out;
  }
  const some = (list, n) => shuffle([...list]).slice(0, n);
  const four = (list, answer) => ({ answer, wrong: some(list.filter(x => x !== answer), 3) });
  const neg = v => v < 0 ? '−' + -v : String(v);
  const levels = (...t) => t.map((label, i) => ({ label: ['簡單', '普通', '挑戰', '高手'][i] + '・' + label, start: 1 + i * 2, ...(i === 3 ? { expert: true } : {}) }));
  return { between, common, svg, text, row, frac, near3, some, four, neg, levels, clear };
})();

(() => {
  const { between, svg, text, row, frac, near3, some, four, levels } = New, common = New.common('park');
  const COL = { 紅色: '#ff6b6b', 藍色: '#5fb0f0', 黃色: '#ffd84a', 綠色: '#77cf72', 紫色: '#b08cf0' };

  /* ---------- 幸運轉盤：機率 ---------- */
  function wheel(list, cls = 'fig') { // list = 每一格的顏色
    const n = list.length, pt = a => `${(60 + Math.sin(a) * 50).toFixed(1)} ${(64 - Math.cos(a) * 50).toFixed(1)}`;
    return svg(120, 122, list.map((c, i) => `<path d="M60 64L${pt(i / n * 6.2832)}A50 50 0 0 1 ${pt((i + 1) / n * 6.2832)}Z" fill="${COL[c]}" stroke="#fff" stroke-width="2.5"/>`).join('') + '<circle cx="60" cy="64" r="51" fill="none" stroke="#c98a3a" stroke-width="4"/><circle cx="60" cy="64" r="8" fill="#fff" stroke="#c98a3a" stroke-width="3"/><path d="M50 2h20L60 20Z" fill="#e0457a" stroke="#fff" stroke-width="2"/>', cls);
  }
  const cells = counts => shuffle(Object.entries(counts).flatMap(([c, n]) => Array(n).fill(c)));
  function lucky(p) {
    const L = p.len, names = some(Object.keys(COL), 4), [A] = names;
    if (L < 3) {
      const most = L === 1 || rand(2), n = most ? [between(3, 4), ...shuffle([1, 1, 2])] : [1, ...shuffle([2, 2, 3])], c = Object.fromEntries(names.map((x, i) => [x, n[i]])), pic = wheel(cells(c));
      const list = names.map(x => `${x} ${c[x]} 格`).join('<br>');
      return { html: `${pic}<span>轉一次，<br>${most ? '<b>最可能</b>' : '<b>最不可能</b>'}停在哪個顏色？</span>`, ...four(names, A), show: v => `<span class="dot" style="background:${COL[v]}"></span>${v.slice(0, 1)}`, answerText: `${A} ${c[A]} 格`, hint: () => row(pic, `數一數，每個顏色有幾格？<br><small>格子${most ? '越多，越容易' : '越少，越不容易'}轉到</small>`), why: row(pic, `${list}<br><b>${A}</b>${most ? '最多' : '最少'}，所以${most ? '最容易' : '最不容易'}`) };
    }
    if (L < 5) {
      const N = 8, spec = L === 3 ? some([1, 2, 3, 4, 5], 4).map(r => [r, N]) : some([[1, 2], [1, 3], [1, 4], [1, 6], [3, 4], [2, 3], [3, 8], [5, 6]], 4).map(([a, b]) => b < 4 ? [a * 2, b * 2] : [a, b]);
      const w = spec.map(([r, n]) => ({ r, n, list: cells({ 紅色: r, [pickOne(['藍色', '黃色', '綠色'])]: n - r }) })), best = w.reduce((a, b) => b.r / b.n > a.r / a.n ? b : a), key = x => 'w' + w.indexOf(x);
      return { html: '<span>哪一個轉盤，<br>最容易轉到 <b style="color:#e0453a">紅色</b>？</span>', answer: key(best), wrong: w.filter(x => x !== best).map(key), show: v => wheel(w[+v[1]].list, 'mini'), answerText: `${best.n} 格裡有 ${best.r} 格紅色`, hint: () => L === 3 ? '每個轉盤都是 8 格<br>數一數，哪個<b>紅色最多格</b>？' : '格數不一樣，不能只比紅色有幾格喔！<br>看紅色<b>占了整個轉盤多大一塊</b>', why: row(wheel(best.list), `${best.n} 格裡，紅色有 ${best.r} 格<br>占了 ${frac(best.r, best.n)}，是最大的`) };
    }
    if (L < 7) {
      const N = pickOne([5, 6, 8, 10]), k = between(1, N - 1), other = pickOne(['藍色', '黃色', '綠色']), pic = wheel(cells({ 紅色: k, [other]: N - k })), not = L === 6, a = not ? N - k : k, seen = [a / N], wrong = [];
      for (const [x, y] of [[N - a, N], [a, N - a], [N - a, a], [a + 1, N], [a - 1, N], [1, 2], [a, N + 1], [a + 2, N], [1, N + 2]]) if (x > 0 && y > x && wrong.length < 3 && !seen.includes(x / y)) { seen.push(x / y); wrong.push(`${x}/${y}`); }
      return { html: `${pic}<span>轉到${not ? '<b>不是紅色</b>' : ' <b>紅色</b> '}的機率<br>是幾分之幾？</span>`, answer: `${a}/${N}`, wrong, show: v => frac(...v.split('/')), answerText: `${N} 格裡有 ${a} 格`, hint: () => row(pic, `下面寫：全部有幾格<br>上面寫：${not ? '不是紅色' : '紅色'}的有幾格`), why: row(pic, `全部 ${N} 格，${not ? '不是紅色的' : '紅色'}有 ${a} 格<br>機率就是 ${frac(a, N)}`) };
    }
    if (L === 7) {
      const g = between(2, 4), a = between(1, 3), b = pickOne([2, 3, 5].filter(x => x > a && (x % a || a === 1))), r = a * g, t = b * g, wrong = [], seen = [a / b];
      for (const [x, y] of [[b - a, b], [a, a + b], [1, r], [a + 1, b + 1], [1, b + 1], [a, b + 2], [2, 7]]) if (y > x && !seen.includes(x / y) && wrong.length < 3) { seen.push(x / y); wrong.push(`${x}/${y}`); }
      return { html: `<span>袋子裡有 🔴 <b>${r}</b> 顆、🔵 <b>${t - r}</b> 顆<br>閉著眼睛抽 1 顆，抽到 🔴 的機率？<br><small>（約成最簡分數）</small></span>`, answer: `${a}/${b}`, wrong, show: v => frac(...v.split('/')), hint: () => `先算全部有幾顆：${r} ＋ ${t - r} ＝ ${t}<br>再看紅球占幾分之幾，最後約分`, why: `全部 ${t} 顆，紅球 ${r} 顆<br>${frac(r, t)}，上下同除以 ${g}，就是 ${frac(a, b)}`, answerText: `${r}/${t} ＝ ${a}/${b}` };
    }
    if (L === 8) {
      const N = pickOne([4, 5, 6, 8]), k = between(1, N - 1), m = between(3, 12), a = k * m, pic = wheel(cells({ 紅色: k, 黃色: N - k }));
      return { html: `${pic}<span>轉 <b>${N * m}</b> 次，<br>大約會轉到幾次 <b>紅色</b>？</span>`, answer: a, wrong: near3(a, shuffle([m, (N - k) * m, a + k, N * k]), 1), hint: () => row(pic, `每 ${N} 次裡，大約有 ${k} 次紅色<br>${N * m} 次裡，有幾個 ${N} 次？`), why: row(pic, `${N * m} ÷ ${N} ＝ ${m}（有 ${m} 組）<br>每組 ${k} 次：${m} × ${k} ＝ <b>${a}</b>`), answerText: `大約 ${a} 次` };
    }
    const N = between(2, 5), pic = wheel(cells({ 紅色: 1, 藍色: N - 1 }).map(x => x)), wrong = [], seen = [1 / N / N];
    for (const [x, y] of [[1, N], [2, N], [1, 2 * N], [2, N * N], [1, N * N + 1], [1, N + 1], [1, 3 * N]]) if (y > x && !seen.includes(x / y) && wrong.length < 3) { seen.push(x / y); wrong.push(`${x}/${y}`); }
    return { html: `${pic}<span>紅色占 ${frac(1, N)}<br>連轉兩次，<b>兩次都是紅色</b>的機率？</span>`, answer: `1/${N * N}`, wrong, show: v => frac(...v.split('/')), hint: () => `第一次有 ${N} 種可能，每一種後面<br>第二次又有 ${N} 種可能<br>一共有幾種？其中幾種是「紅、紅」？`, why: `一共 ${N} × ${N} ＝ ${N * N} 種<br>「紅、紅」只有 1 種，所以是 ${frac(1, N * N)}`, answerText: `1/${N} × 1/${N}` };
  }

  /* ---------- 換裝搭配：排列組合 ---------- */
  const TOPS = ['👕', '👚', '🧥', '🥋'], PANTS = ['👖', '🩳', '👗', '🩱'], SHOES = ['👟', '👢', '👠'], HATS = ['🧢', '👒', '🎩'], PALS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🐸', '🐵'];
  function dress(p) {
    const L = p.len;
    if (L < 5) {
      const kinds = L < 3 ? [['上衣', some(TOPS, L === 1 ? 2 : between(2, 4))], ['下身', some(PANTS, between(2, 3))]] : [['上衣', some(TOPS, between(2, 3))], ['下身', some(PANTS, 2)], pickOne([['鞋子', some(SHOES, L === 3 ? 2 : between(2, 3))], ['帽子', some(HATS, L === 3 ? 2 : between(2, 3))]])];
      const n = kinds.map(k => k[1].length), a = n.reduce((x, y) => x * y, 1), [A, B, C] = kinds.map(k => k[1]);
      return { html: `<span>${kinds.map(k => `<b>${k[1].join(' ')}</b>`).join('　')}<br>每一種各選一件，有幾種穿法？</span>`, answer: a, wrong: near3(a, shuffle([n.reduce((x, y) => x + y, 0), n[0] * n[1], a + n[0], a - n[1], a + 1]), 2), answerText: `${n.join(' × ')} ＝ ${a}`,
        hint: () => `先拿 ${A[0]}，可以配：<br>${C ? B.map(b => C.map(c => A[0] + b + c).join('、')).join('、') : B.map(b => A[0] + b).join('、')}<br>有 ${a / n[0]} 種。換下一件上衣呢？`, why: `${A.map(t => `${t} 有 ${a / n[0]} 種`).join('，')}<br>${n.join(' × ')} ＝ <b>${a}</b> 種` };
    }
    if (L < 7) {
      const n = L === 5 ? 3 : 4, who = some(PALS, n), a = n === 3 ? 6 : 24;
      return { html: `<span><b>${who.join(' ')}</b><br>${n} 個人排隊坐雲霄飛車，有幾種排法？</span>`, answer: a, wrong: near3(a, n === 3 ? [3, 9, 5] : [4, 16, 12]), answerText: n === 3 ? '3 × 2 × 1 ＝ 6' : '4 × 3 × 2 × 1 ＝ 24',
        hint: () => `第一個位子有 ${n} 個人可以坐<br>坐好一個，第二個位子剩 ${n - 1} 個人可以選<br>再來呢？`, why: n === 3 ? `${who[0]} 排第一：${who.join('')}、${who[0]}${who[2]}${who[1]}，2 種<br>三個人都可以排第一：3 × 2 ＝ <b>6</b>` : `第一個位子 4 種，再來 3 種、2 種、1 種<br>4 × 3 × 2 × 1 ＝ <b>24</b>` };
    }
    if (L < 9) {
      const n = L === 7 ? between(3, 5) : between(5, 7), who = some(PALS, n), a = n * (n - 1) / 2;
      return { html: `<span><b>${who.join(' ')}</b><br>選 2 個人一起坐咖啡杯，有幾種選法？</span>`, answer: a, wrong: near3(a, shuffle([n * (n - 1), n * 2, n, a + 2]), 1), answerText: `${n} × ${n - 1} ÷ 2 ＝ ${a}`,
        hint: () => `${who[0]} 可以和其他 ${n - 1} 個人坐<br>但是「${who[0]}${who[1]}」和「${who[1]}${who[0]}」是同一種喔！`, why: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' ＋ ')} ＝ <b>${a}</b><br>也就是 ${n} × ${n - 1} ÷ 2，因為每一對算了兩次` };
    }
    const n = between(4, 6), zero = rand(2), d = zero ? [0, ...some([1, 2, 3, 4, 5, 6, 7, 8, 9], n - 1).sort()] : some([1, 2, 3, 4, 5, 6, 7, 8, 9], n).sort(), a = zero ? (n - 1) * (n - 1) : n * (n - 1);
    return { html: `<span>數字牌 <b>${d.join('、')}</b><br>選 2 張排成兩位數，可以排出幾個？</span>`, answer: a, wrong: near3(a, shuffle([n * (n - 1), n * n, n * (n - 1) / 2, (n - 1) * (n - 1)]), 1), answerText: zero ? `${n - 1} × ${n - 1} ＝ ${a}` : `${n} × ${n - 1} ＝ ${a}`,
      hint: () => `十位數可以放哪幾張？${zero ? '<br>0 可以放在十位數嗎？' : ''}<br>放好一張後，個位數還剩幾張可以選？`, why: `十位數有 ${zero ? n - 1 : n} 種${zero ? '（0 不能放前面）' : ''}<br>個位數剩 ${n - 1} 種，相乘 ＝ <b>${a}</b>` };
  }

  /* ---------- 票數長條圖 ---------- */
  const RIDES = [['🎠', '木馬'], ['🎡', '摩天輪'], ['🎢', '雲霄飛車'], ['☕', '咖啡杯'], ['🚗', '碰碰車']], BAR = ['#ff8fa8', '#5fb8f0', '#ffc53a', '#8fd06a'];
  function bars(list, step, mark = -1) {
    const max = Math.max(...list.map(x => x[1])), top = Math.ceil(max / step) * step, H = 74, y = v => 82 - v / top * H; let s = '';
    for (let v = 0; v <= top; v += step) s += `<path d="M22 ${y(v)}H158" stroke="#d9cdb8" stroke-width=".8"/>${text(18, y(v), v, 7.5, '#8a7356', 'end')}`;
    list.forEach(([e, v], i) => { const x = 30 + i * 33; s += `<rect x="${x}" y="${y(v)}" width="21" height="${82 - y(v)}" rx="3" fill="${BAR[i]}"/>${text(x + 10.5, 92, e, 13)}${mark === i || mark === 9 ? text(x + 10.5, y(v) - 5, v, 9, '#d9482b') : ''}`; });
    return svg(162, 101, s);
  }
  function chart(p) {
    const L = p.len, step = L < 3 ? 1 : L < 5 ? pickOne([2, 5]) : pickOne([5, 10, 20]), k = [], hi = L < 3 ? 8 : 7;
    while (k.length < 4) { const v = between(1, hi); if (!k.includes(v)) k.push(v); }
    const list = some(RIDES, 4).map(([e], i) => [e, k[i] * step]), name = e => RIDES.find(r => r[0] === e)[1], es = list.map(x => x[0]);
    if (L === 1) { const most = rand(2), s = [...list].sort((a, b) => b[1] - a[1]), a = s[most ? 0 : 3][0]; return { html: `${bars(list, step)}<span>哪個設施<br><b>${most ? '最多' : '最少'}人</b>玩？</span>`, ...four(es, a), answerText: `${a} ${name(a)}`, hint: () => row(bars(list, step), `長條越高，人越多<br>找${most ? '最高' : '最矮'}的那一條`), why: row(bars(list, step, 9), `${a} 有 ${s[most ? 0 : 3][1]} 人，${most ? '最多' : '最少'}`) }; }
    if (L < 4) { const i = rand(4), a = list[i][1]; return { html: `${bars(list, step)}<span><b>${es[i]}</b> 有幾個人玩？</span>`, answer: a, wrong: near3(a, shuffle([a + step, a - step, k[i], ...list.map(x => x[1])]), 1), answerText: `${a} 人`, hint: () => row(bars(list, step), `從長條的頂端，往左看數字<br><small>注意：一格是 ${step} 人喔</small>`), why: row(bars(list, step, i), `一格 ${step} 人，到第 ${k[i]} 格<br>${k[i]} × ${step} ＝ <b>${a}</b>`) }; }
    if (L < 6) {
      const sum = L === 5, [i, j] = some([0, 1, 2, 3], 2).sort((a, b) => list[b][1] - list[a][1]), a = sum ? list.reduce((n, x) => n + x[1], 0) : list[i][1] - list[j][1];
      return { html: `${bars(list, step)}<span>${sum ? '四個設施，<br>一共有幾個人玩？' : `${es[i]} 比 ${es[j]}<br><b>多幾個人</b>？`}</span>`, answer: a, wrong: near3(a, shuffle(sum ? [a - step, a + step, a - list[0][1]] : [k[i] - k[j], list[i][1] + list[j][1], a + step, a - step]), 1), answerText: `答案是 ${a} 人`, hint: () => row(bars(list, step), sum ? '先讀出每一條是幾人<br>再全部加起來' : `先讀 ${es[i]} 和 ${es[j]} 各有幾人<br><small>一格是 ${step} 人，不是 1 人</small>`), why: row(bars(list, step, 9), sum ? `${list.map(x => x[1]).join(' ＋ ')}<br>＝ <b>${a}</b>` : `${list[i][1]} − ${list[j][1]} ＝ <b>${a}</b>`) };
    }
    if (L < 8) { // 折線圖
      const v = [between(2, 4)], d = shuffle(L === 6 ? [3, 1, 2, -1] : [4, 1, -2, 2]); let bad = false; for (const x of d) { v.push(v.at(-1) + x); if (v.at(-1) < 1 || v.at(-1) > 10) bad = true; } if (bad) return chart(p);
      const down = L === 7 && rand(2), H = ['9點', '10點', '11點', '12點', '1點'], X = i => 30 + i * 30, Y = q => 84 - q * 7.2, lab = i => `${H[i]}到${H[i + 1]}`, best = down ? d.indexOf(Math.min(...d)) : d.indexOf(Math.max(...d));
      const pic = m => svg(166, 103, Array.from({ length: 6 }, (_, q) => `<path d="M24 ${Y(q * 2)}H156" stroke="#d9cdb8" stroke-width=".8"/>${text(20, Y(q * 2), q * 20, 7.5, '#8a7356', 'end')}`).join('') + `<path d="M${v.map((q, i) => `${X(i)} ${Y(q)}`).join('L')}" fill="none" stroke="#5fb0f0" stroke-width="3"/>` + (m ? `<path d="M${X(best)} ${Y(v[best])}L${X(best + 1)} ${Y(v[best + 1])}" stroke="#e0457a" stroke-width="5"/>` : '') + v.map((q, i) => `<circle cx="${X(i)}" cy="${Y(q)}" r="3.6" fill="#e0457a"/>${text(X(i), 96, H[i], 7.5)}`).join(''));
      return { html: `${pic()}<span>哪一段時間，<br>人數<b>${down ? '減少' : '增加'}最多</b>？</span>`, answer: lab(best), wrong: [0, 1, 2, 3].filter(i => i !== best).map(lab), show: q => `<span class="word">${q}</span>`, answerText: lab(best), hint: () => row(pic(), `線往${down ? '下' : '上'}走，就是人${down ? '變少' : '變多'}<br>找<b>最陡</b>的那一段`), why: row(pic(1), `${lab(best)}<br>從 ${v[best] * 10} 人變成 ${v[best + 1] * 10} 人<br>差 ${Math.abs(d[best]) * 10} 人，最多`) };
    }
    const part = pickOne([[1, 2, 180], [1, 4, 90], [1, 8, 45], [3, 8, 135]]), T = pickOne([80, 120, 160, 200, 240, 400]), a = T * part[0] / part[1], rest = 360 - part[2], ang = [part[2], rest * .5, rest * .5], pct = L === 9; let at = 0;
    const pie = svg(110, 110, ang.map((g, i) => { const f = q => `${(55 + Math.sin(q * Math.PI / 180) * 48).toFixed(1)} ${(55 - Math.cos(q * Math.PI / 180) * 48).toFixed(1)}`, s = `<path d="M55 55L${f(at)}A48 48 0 ${g > 180 ? 1 : 0} 1 ${f(at + g)}Z" fill="${BAR[i]}" stroke="#fff" stroke-width="2"/>`, m = at + g / 2; at += g; return s + text(55 + Math.sin(m * Math.PI / 180) * 29, 55 - Math.cos(m * Math.PI / 180) * 29, es[i], 14); }).join('')), label = pct ? `${part[0] * 100 / part[1]}%` : frac(part[0], part[1]);
    return { html: `${pie}<span>一共 <b>${T}</b> 人投票<br>${es[0]} 占 ${label}，是幾人？</span>`, answer: a, wrong: near3(a, shuffle([T - a, T / part[1], a + 10, a * 2, T / 10]), 1), answerText: `${a} 人`, hint: () => row(pie, pct ? `${part[0] * 100 / part[1]}% 就是 ${frac(part[0], part[1])}<br>把 ${T} 人分成 ${part[1]} 份` : `把 ${T} 人平分成 ${part[1]} 份<br>${es[0]} 拿了 ${part[0]} 份`), why: row(pie, `${T} ÷ ${part[1]} ＝ ${T / part[1]}${part[0] > 1 ? `<br>${T / part[1]} × ${part[0]} ＝ <b>${a}</b>` : `，就是 <b>${a}</b> 人`}`) };
  }

  /* ---------- 平分爆米花：平均 ---------- */
  function average(p) {
    const L = p.len, n = L === 5 ? 3 : between(3, 5), avg = between(6, L < 7 ? 15 : 30), v = []; let s = 0;
    for (let i = 0; i < n - 1; i++) { const x = avg + between(-5, 5); v.push(x); s += x; } v.push(avg * n - s); if (v.at(-1) < 1 || new Set(v).size < 2) return average(p);
    const sum = avg * n;
    if (L < 7) return { html: `<span>🍿 每桶：<b>${v.join('、')}</b> 顆<br>平均一桶有幾顆？</span>`, answer: avg, wrong: near3(avg, shuffle([sum, Math.max(...v), Math.min(...v), avg + 1, avg - 1]), 1), answerText: `${sum} ÷ ${n} ＝ ${avg}`, hint: () => `平均＝全部倒在一起，再平分<br>先加起來，再除以 <b>${n}</b> 桶`, why: `${v.join(' ＋ ')} ＝ ${sum}<br>${sum} ÷ ${n} 桶 ＝ <b>${avg}</b>` };
    if (L < 9) { const i = rand(n), a = v[i]; return { html: `<span>🍿 每桶：<b>${v.map((x, j) => j === i ? '？' : x).join('、')}</b> 顆<br>平均是 <b>${avg}</b> 顆，？是多少？</span>`, answer: a, wrong: near3(a, shuffle([avg, a + n, a - n, avg * 2 - a, a + 1]), 1), answerText: `${sum} − ${sum - a} ＝ ${a}`, hint: () => `平均 ${avg} 顆，有 ${n} 桶<br>那全部一共有幾顆？`, why: `全部：${avg} × ${n} ＝ ${sum}<br>扣掉看得到的 ${sum - a}：${sum} − ${sum - a} ＝ <b>${a}</b>` }; }
    const m = between(3, 5), up = between(1, 4), x = avg + up * (m + 1);
    return { html: `<span>小熊玩了 ${m} 次射擊，平均 <b>${avg}</b> 分<br>第 ${m + 1} 次要幾分，平均才會變成 <b>${avg + up}</b> 分？</span>`, answer: x, wrong: near3(x, shuffle([avg + up, avg + up * m, avg + up * 2, x + up]), 1), answerText: `要 ${x} 分`, hint: () => `前 ${m} 次一共幾分？（${avg} × ${m}）<br>${m + 1} 次平均 ${avg + up}，一共要幾分？`, why: `需要：${avg + up} × ${m + 1} ＝ ${(avg + up) * (m + 1)}<br>已有：${avg} × ${m} ＝ ${avg * m}<br>相減 ＝ <b>${x}</b>` };
  }
  function share(p) { // 動手把爆米花分到一樣多
    const L = p.len, n = L < 3 ? 3 : 4, avg = between(3, 5), v = Array(n).fill(avg), moves = L < 3 ? between(2, 3) : between(3, 5);
    for (let i = 0; i < moves; i++) { const a = rand(n), b = (a + between(1, n - 1)) % n; if (v[a] > 1 && v[b] < 9) { v[a]--; v[b]++; } }
    if (v.every(x => x === avg)) { v[0]++; v[1]--; }
    const start = [...v]; let sel = -1; p.units = 2; p.answerText = `每桶 ${avg} 顆`;
    p.lesson = `全部：${start.join(' ＋ ')} ＝ ${avg * n} 顆<br>平分給 ${n} 桶：${avg * n} ÷ ${n} ＝ <b>${avg}</b>　這就是「平均」`;
    p.stage.innerHTML = p.stageHTML = '<span>點<b>多的</b>那桶，再點<b>少的</b>那桶，搬一顆過去<br><b>分到每桶一樣多！</b></span>';
    p.pad.style.setProperty('--cols', n);
    p.pad.innerHTML = v.map((_, i) => `<button class="tub" data-i="${i}"></button>`).join('');
    const bs = [...p.pad.children], draw = () => bs.forEach((b, i) => { b.innerHTML = `<i>${'<u>🍿</u>'.repeat(v[i])}</i><b>${v[i]}</b>`; b.classList.toggle('sel', sel === i); b.classList.toggle('same', v[i] === avg); });
    bs.forEach((b, i) => press(b, () => {
      if (p.done || p.lock) return;
      if (sel < 0) { if (!v[i]) return; sel = i; beep(520, .08); return draw(); }
      if (sel === i) { sel = -1; return draw(); }
      if (v[i] >= 10) return buzz();
      v[sel]--; v[i]++; sel = -1; beep(700, .1); draw();
      if (v.every(x => x === avg)) { p.got = 2; p.tip = `一共 ${avg * n} 顆，每桶平均 ${avg} 顆`; finish(p, true); }
    }));
    draw(); p.next = () => sel >= 0 && v[sel] <= avg ? bs[sel] : bs[v.findIndex(x => sel < 0 ? x > avg : x < avg)];
  }

  /* ---------- 雲霄飛車：速度 ---------- */
  const CARS = ['紅車', '藍車', '黃車', '綠車'], CC = { 紅車: '#ff6b6b', 藍車: '#5fb0f0', 黃車: '#ffc53a', 綠車: '#77cf72' };
  const car = (x, y, c) => `<rect x="${x - 9}" y="${y - 7}" width="18" height="8" rx="3" fill="${c}"/><circle cx="${x - 5}" cy="${y + 2}" r="2.6" fill="#4a3b34"/><circle cx="${x + 5}" cy="${y + 2}" r="2.6" fill="#4a3b34"/>`;
  function coaster(p) {
    const L = p.len;
    if (L < 3) {
      const v = some(L === 1 ? [3, 4, 5, 6, 7, 8, 9, 10] : [4, 5, 6, 7, 8, 9, 12], 4), a = CARS[v.indexOf(L === 1 ? Math.max(...v) : Math.min(...v))];
      const pic = svg(150, 100, CARS.map((c, i) => L === 1 ? `<path d="M8 ${17 + i * 24}H${8 + v[i] * 11}" stroke="#d9c4a0" stroke-width="4"/>${car(8 + v[i] * 11, 14 + i * 24, CC[c])}${text(8 + v[i] * 11 + 20, 14 + i * 24, v[i] + '格', 8)}` : `<path d="M8 ${17 + i * 24}H112" stroke="#d9c4a0" stroke-width="4"/>${car(100, 14 + i * 24, CC[c])}${text(132, 14 + i * 24, v[i] + '秒', 10)}`).join(''));
      return { html: `${pic}<span>${L === 1 ? '四台車都跑 <b>5 秒</b><br>誰最快？' : '四台車跑<b>一樣遠</b><br>誰最快？'}</span>`, ...four(CARS, a), show: c => `<span class="word" style="color:${CC[c]}">■</span><span class="word">${c}</span>`, answerText: a, hint: () => row(pic, L === 1 ? '時間一樣，<br>看誰跑得<b>最遠</b>' : '距離一樣，<br>看誰用的時間<b>最少</b>'), why: row(pic, L === 1 ? `時間一樣時，跑最遠的最快<br><b>${a}</b>跑了 ${Math.max(...v)} 格` : `距離一樣時，用最少時間的最快<br><b>${a}</b>只要 ${Math.min(...v)} 秒`) };
    }
    const s = between(3, L < 5 ? 9 : 15), t = between(2, L < 5 ? 8 : 9), d = s * t;
    const track = (a, b) => svg(150, 62, `<path d="M6 46Q30 6 52 34T98 34T144 46" fill="none" stroke="#e0457a" stroke-width="4"/>${car(24, 24, '#ffc53a')}${text(75, 56, a, 10)}${text(110, 12, b, 10, '#2f7fb8')}`, 'fig wide');
    if (L < 5) return { html: `${track(d + ' 公尺', t + ' 秒')}<span><b>${t}</b> 秒跑 <b>${d}</b> 公尺<br>每秒跑幾公尺？</span>`, answer: s, wrong: near3(s, shuffle([d - t, s + 1, s - 1, t]), 1), answerText: `${d} ÷ ${t} ＝ ${s}`, hint: () => `速度＝<b>1 秒</b>跑多遠<br>把 ${d} 公尺，平分給 ${t} 秒`, why: `${d} ÷ ${t} ＝ <b>${s}</b><br>每 1 秒都跑 ${s} 公尺，這就叫「速度」` };
    if (L === 5) return { html: `${track('？公尺', t + ' 秒')}<span>每秒跑 <b>${s}</b> 公尺<br>跑 <b>${t}</b> 秒，一共跑多遠？</span>`, answer: d, wrong: near3(d, shuffle([s + t, d + s, d - s, d + t]), 1), answerText: `${s} × ${t} ＝ ${d}`, hint: () => `1 秒 ${s} 公尺，2 秒 ${s * 2} 公尺<br>那 ${t} 秒呢？`, why: `距離＝速度 × 時間<br>${s} × ${t} ＝ <b>${d}</b> 公尺` };
    if (L === 6) return { html: `${track(d + ' 公尺', '？秒')}<span>每秒跑 <b>${s}</b> 公尺<br>跑完 <b>${d}</b> 公尺，要幾秒？</span>`, answer: t, wrong: near3(t, shuffle([s, t + 1, t - 1, d - s]), 1), answerText: `${d} ÷ ${s} ＝ ${t}`, hint: () => `每秒跑掉 ${s} 公尺<br>${d} 公尺裡，有幾個 ${s}？`, why: `時間＝距離 ÷ 速度<br>${d} ÷ ${s} ＝ <b>${t}</b> 秒` };
    if (L === 7) { const m = pickOne([10, 15, 20, 30]), k = between(2, 9), a = k * 60 / m; return { html: `<span>🎢 小火車 <b>${m}</b> 分鐘跑 <b>${k}</b> 公里<br>照這樣，<b>1 小時</b>跑幾公里？</span>`, answer: a, wrong: near3(a, shuffle([k * m, k * 60, k + 60 / m, a - k, a + k]), 1), answerText: `${k} × ${60 / m} ＝ ${a}`, hint: () => `1 小時是 60 分鐘<br>60 分鐘裡，有幾個 ${m} 分鐘？`, why: `60 ÷ ${m} ＝ ${60 / m} 倍的時間<br>${k} × ${60 / m} ＝ <b>${a}</b> 公里` }; }
    if (L === 8) { const a = between(3, 9), b = between(2, 8), D = (a + b) * t; return { html: `<span>兩台車相距 <b>${D}</b> 公尺，面對面開過來<br>🚗 每秒 ${a} 公尺　🚙 每秒 ${b} 公尺<br>幾秒後碰面？</span>`, answer: t, wrong: near3(t, shuffle([Math.round(D / a), Math.round(D / b), t + 2, t - 1]), 1), answerText: `${D} ÷ ${a + b} ＝ ${t}`, hint: () => `每過 1 秒，兩台車<b>一共</b>靠近幾公尺？<br>${a} ＋ ${b}`, why: `每秒靠近 ${a} ＋ ${b} ＝ ${a + b} 公尺<br>${D} ÷ ${a + b} ＝ <b>${t}</b> 秒` }; }
    const T1 = between(2, 6), T2 = between(2, 6), v1 = between(4, 12), v2 = between(4, 14), D = T1 * v1 + T2 * v2; if (v1 === v2 || D % (T1 + T2)) return coaster(p); const a = D / (T1 + T2);
    return { html: `<span>前 <b>${T1}</b> 秒跑 <b>${T1 * v1}</b> 公尺<br>後 <b>${T2}</b> 秒跑 <b>${T2 * v2}</b> 公尺<br>全程平均，每秒跑幾公尺？</span>`, answer: a, wrong: near3(a, shuffle([v1, v2, Math.round((v1 + v2) / 2), a + 1]), 1), answerText: `${D} ÷ ${T1 + T2} ＝ ${a}`, hint: () => `不能把兩個速度直接平均喔！<br>先算<b>全部距離</b>，再除以<b>全部時間</b>`, why: `距離 ${T1 * v1} ＋ ${T2 * v2} ＝ ${D}<br>時間 ${T1} ＋ ${T2} ＝ ${T1 + T2}<br>${D} ÷ ${T1 + T2} ＝ <b>${a}</b>` };
  }

  Object.assign(SHOPGAMES, {
    lucky: { ...common, name: '🎯 露露幸運轉盤', short: '轉盤', host: 'lulu', desc: '猜猜看，轉盤最可能停在哪裡？', badge: '轉盤來囉！', intro: ['看清楚，每個顏色占了多大一塊。', 'i_lucky'], go: ['開始猜！', 'go_lucky'], levels: levels('最可能', '哪個轉盤', '幾分之幾', '抽兩次'), ask(p) { p.units = 2; quiz(p, () => lucky(p)); } },
    dress: { ...common, name: '👕 毛毛換裝間', short: '換裝間', host: 'momo', desc: '衣服和褲子，可以搭出幾種穿法？', badge: '新衣服來了！', intro: ['一件一件配配看，不要漏掉。', 'i_dress'], go: ['開始搭配！', 'go_dress'], levels: levels('兩樣搭配', '三樣搭配', '排隊', '選兩個'), ask(p) { p.units = 2; quiz(p, () => dress(p)); } },
    chart: { ...common, name: '📊 達達票亭', short: '票亭', host: 'dada', desc: '看圖表，找出大家最愛玩什麼！', badge: '圖表來了！', intro: ['先看清楚，一格代表幾個人。', 'i_chart'], go: ['開始看圖！', 'go_chart'], levels: levels('最多最少', '讀出數字', '比一比', '圓餅圖'), ask(p) { p.units = 2; quiz(p, () => chart(p)); } },
    popcorn: { ...common, name: '🍿 波波爆米花', short: '爆米花', host: 'popo', desc: '把爆米花分到每桶一樣多，這就是平均！', badge: '爆米花出爐！', intro: ['搬一搬，分到一樣多。', 'i_popcorn'], go: ['開始分！', 'go_popcorn'], levels: levels('搬到一樣多', '四桶平分', '算平均', '找出那一桶'), ask(p) { if (p.len < 5) return share(p); p.units = 2; quiz(p, () => average(p)); } },
    coaster: { ...common, name: '🎢 可可雲霄飛車', short: '雲霄飛車', host: 'coco', desc: '誰跑得最快？算算看速度！', badge: '飛車準備好了！', intro: ['想一想，一秒鐘跑多遠。', 'i_coaster'], go: ['出發！', 'go_coaster'], levels: levels('誰最快', '每秒多遠', '多遠多久', '面對面開'), ask(p) { p.units = 2; quiz(p, () => coaster(p)); } },
  });
})();
