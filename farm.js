/* 彩虹農場：面積。
   菜園 plot 是不計時的闖關（先動手鋪、剪、拼，過關才說公式），其他四間可以左右對戰。 */
'use strict';
const Area = (() => {
  const U = 10; // 一格畫成 10
  const svg = (W, H, inner, cls = 'field', m = 10) => `<svg class="${cls}" viewBox="${-m} ${-m} ${W * U + m * 2} ${H * U + m * 2}">${inner}</svg>`;
  const grid = (W, H) => { let s = ''; for (let i = 0; i <= W; i++) s += `M${i * U} 0V${H * U}`; for (let i = 0; i <= H; i++) s += `M0 ${i * U}H${W * U}`; return `<path d="${s}" stroke="#b9c9a0" stroke-width=".5" fill="none"/>`; };
  const poly = (pts, fill = '#9ed36a', extra = '') => `<polygon points="${pts.map(([x, y]) => `${x * U},${y * U}`).join(' ')}" fill="${fill}" fill-opacity=".85" stroke="#4d7a2c" stroke-width="1.3" stroke-linejoin="round" ${extra}/>`;
  const line = (x1, y1, x2, y2, color = '#d9482b', dash = '2.5 2') => `<path d="M${x1 * U} ${y1 * U}L${x2 * U} ${y2 * U}" stroke="${color}" stroke-width="1.4" stroke-dasharray="${dash}" fill="none"/>`;
  const txt = (x, y, t, color = '#5a4332', size = 7) => `<text x="${x * U}" y="${y * U + size * .35}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}" stroke="#fff" stroke-width="1.6" paint-order="stroke">${t}</text>`;
  const cell = (x, y, fill, t = '') => `<rect x="${x * U + .4}" y="${y * U + .4}" width="${U - .8}" height="${U - .8}" rx="1.5" fill="${fill}" stroke="#4d7a2c" stroke-width=".6"/>${t === '' ? '' : txt(x + .5, y + .5, t, '#2f5a1c', 5)}`;
  const right = (x, y) => `<path d="M${x * U + 2.5} ${y * U}v-2.5h-2.5" stroke="#d9482b" stroke-width=".9" fill="none"/>`;

  /* 平行四邊形、三角形、梯形的四個角；cut / copy 是「剪下來搬」「再拿一塊一樣的」 */
  const para = (b, h, s) => [[s, 0], [s + b, 0], [b, h], [0, h]];
  const tri = (b, h, s) => [[s, 0], [b, h], [0, h]];
  const trap = (a, b, h, s) => [[s, 0], [s + a, 0], [b, h], [0, h]];
  const turned = (pts, cx, cy) => pts.map(([x, y]) => [cx - x, cy - y]); // 繞著中點轉半圈
  return { U, svg, grid, poly, line, txt, cell, right, para, tri, trap, turned };
})();

(() => {
  const { U, svg, grid, poly, line, txt, cell, right, para, tri, trap, turned } = Area;
  const between = (a, b) => a + rand(b - a + 1);
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } };
  // 三個錯的選項：先用「常見的錯法」，不夠再湊附近的數
  function wrongs(answer, list) {
    const out = [];
    for (const v of list) if (v !== answer && v > 0 && Number.isInteger(v) && !out.includes(v) && out.length < 3) out.push(v);
    while (out.length < 3) { const v = answer + pickOne([-4, -3, -2, -1, 1, 2, 3, 4, 6]); if (v > 0 && v !== answer && !out.includes(v)) out.push(v); }
    return out;
  }
  const row = (pic, text) => `<span class="duo-row">${pic}<span>${text}</span></span>`;
  const common = { town: 'farm', min: 1, limit: 50, best: n => `最高解到第 <b>${n}</b> 級`, level: p => `第 ${p.len} 級`, prepare: clear, events: () => ['normal', 'normal'] };
  const CM = '<small>平方公分</small>', M = '<small>平方公尺</small>';
  const PINK = '#ffb0c8', BLUE = '#8fd0f5', GOLD = '#ffd97a';

  Object.assign(SHOPGAMES, {
    plot: {
      lab: true, town: 'farm', name: '🥕 田田菜園', short: '菜園', host: 'tian', min: 1,
      desc: '幫田田鋪草皮、剪一剪、拼一拼，算出菜園有多大！',
      levels: ['① 鋪草皮', '② 一排一排', '③ 歪歪的地', '④ 三角形', '⑤ 梯形', '⑥ 大考驗'].map(label => ({ label, start: 1 })),
      play: () => plotStart(),
    },

    /* ================= 拼布店：數格子、組合圖形 ================= */
    patch: Object.assign({}, common, {
      name: '🧵 布布拼布店', short: '拼布店', host: 'bu', desc: '這塊布有多大？數一數、切一切就知道！', badge: '新的布來了！',
      intro: ['看清楚布的形狀喔。', 'i_patch'], go: ['開始算！', 'go_patch'],
      levels: [{ label: '簡單・數格子', start: 1 }, { label: '普通・有半格', start: 3 }, { label: '挑戰・切成兩塊', start: 5 }, { label: '高手・挖洞和小路', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        quiz(p, () => p.len < 3 ? countCells(p.len) : p.len < 5 ? halfCells() : p.len < 7 ? ellShape() : pickOne(p.len < 8 ? [hole] : [hole, roads])());
      },
    }),

    /* ================= 圍籬店：周長和面積 ================= */
    fence: Object.assign({}, common, {
      name: '🐑 綿綿圍籬店', short: '圍籬店', host: 'mian', desc: '圍一圈是周長，裡面的大小是面積，別搞混喔！', badge: '小羊要新家！',
      intro: ['看清楚是問一圈，還是問裡面。', 'i_fence'], go: ['開始圍！', 'go_fence'],
      levels: [{ label: '簡單・圍一圈', start: 1 }, { label: '普通・周長或面積', start: 3 }, { label: '挑戰・找另一邊', start: 5 }, { label: '高手・圍最大的地', start: 7, expert: true }],
      ask(p) { p.units = 2; quiz(p, () => p.len < 3 ? around() : p.len < 5 ? pickOne([around, inside])(true) : p.len < 7 ? otherSide() : pickOne([biggest, notch, grow])()); },
    }),

    /* ================= 風箏店：平行四邊形、三角形、梯形 ================= */
    kite: Object.assign({}, common, {
      name: '🪁 風風風箏店', short: '風箏店', host: 'feng', desc: '各種形狀的風箏，要用多少紙呢？', badge: '做新風箏！',
      intro: ['找到底和高，就算得出來。', 'i_kite'], go: ['開始做風箏！', 'go_kite'],
      levels: [{ label: '簡單・平行四邊形', start: 1 }, { label: '普通・三角形', start: 3 }, { label: '挑戰・小心斜邊', start: 5 }, { label: '高手・菱形和反過來算', start: 7, expert: true }],
      ask(p) { p.units = 2; quiz(p, () => p.len < 3 ? paraQ(true) : p.len < 5 ? triQ(true) : p.len < 7 ? pickOne([paraQ, triQ, trapQ])(false) : pickOne([rhombus, findHeight, trapQ])(false)); },
    }),

    /* ================= 穀倉：比大小、單位、圓 ================= */
    barn: Object.assign({}, common, {
      name: '🐮 牛牛穀倉', short: '穀倉', host: 'niu', desc: '哪一塊田比較大？該用什麼單位？', badge: '牛牛有問題！',
      intro: ['先想一想，大概有多大。', 'i_barn'], go: ['開始量！', 'go_barn'],
      levels: [{ label: '簡單・哪塊最大', start: 1 }, { label: '普通・選單位', start: 3 }, { label: '挑戰・換單位', start: 5 }, { label: '高手・圓形的地', start: 7, expert: true }],
      ask(p) { p.units = 2; quiz(p, () => p.len < 3 ? largest() : p.len < 5 ? unit(p) : p.len < 7 ? convert() : circle(p.len)); },
    }),
  });

  /* ---------- 拼布店的題目 ---------- */
  function countCells(len) {
    // 每一排連在一起，和上一排至少有一格相鄰
    const H = len < 2 ? 2 : 3, W = 5, rows = [];
    for (let y = 0; y < H; y++) { let a, n; do { n = between(2, 5); a = rand(W - n + 1); } while (y && (a > rows[y - 1][0] + rows[y - 1][1] - 1 || a + n - 1 < rows[y - 1][0])); rows.push([a, n]); }
    const total = rows.reduce((s, r) => s + r[1], 0);
    let k = 0;
    const draw = num => svg(W, H, grid(W, H) + rows.map(([a, n], y) => Array.from({ length: n }, (_, i) => cell(a + i, y, PINK, num ? ++k : '')).join('')).join(''), 'field', 3);
    return {
      html: `${draw()}<span>一格是 1 ${CM}<br>這塊布有多大？</span>`, answer: total, wrong: wrongs(total, [total + 1, total - 1, W * H]), answerText: `一共 ${total} 格`,
      hint: () => row(draw(), `一排一排數，才不會漏掉：<br>${rows.map((r, y) => `第${'一二三'[y]}排 ${r[1]} 格`).join('<br>')}`),
      why: (k = 0, row(draw(true), `${rows.map(r => r[1]).join(' ＋ ')} ＝ <b>${total}</b><br>有幾格，面積就是幾平方公分`)),
    };
  }
  function halfCells() {
    const W = pickOne([4, 5]), H = between(1, 3), peaks = between(1, 2), full = W * H, halves = peaks * 2, total = full + peaks;
    const roof = i => [[i * 2, 1], [i * 2 + 1, 0], [i * 2 + 1, 1]], roof2 = i => [[i * 2 + 1, 0], [i * 2 + 2, 1], [i * 2 + 1, 1]];
    const draw = join => svg(W, H + 1, grid(W, H + 1) + Array.from({ length: full }, (_, i) => cell(i % W, 1 + Math.floor(i / W), PINK, join ? i + 1 : '')).join('') + Array.from({ length: peaks }, (_, i) => poly(roof(i), GOLD) + poly(roof2(i), GOLD)).join(''), 'field', 3);
    return {
      html: `${draw()}<span>一格是 1 ${CM}<br>這塊布有多大？</span>`, answer: total, wrong: wrongs(total, [full + halves, full, total + 1]), answerText: `完整 ${full} 格，半格 ${halves} 個`,
      hint: v => row(draw(), `${+v === full + halves ? '半格不能當成一格喔！<br>' : +v === full ? '黃色的半格也要算喔！<br>' : ''}完整的有 ${full} 格<br>黃色半格有 ${halves} 個<br><small>兩個半格，剛好拼成一格</small>`),
      why: row(draw(true), `半格 ${halves} 個，拼成 ${halves} ÷ 2 ＝ ${peaks} 格<br>${full} ＋ ${peaks} ＝ <b>${total}</b>`),
    };
  }
  function ellShape() {
    const W = between(6, 9), H = between(4, 6), w = between(2, W - 3), h = between(2, H - 2), a = W - w, b = H - h, total = a * H + w * b;
    const pts = [[0, 0], [a, 0], [a, h], [W, h], [W, H], [0, H]];
    const sides = txt(-.55, H / 2, H) + txt(W / 2, H + .55, W) + txt(a / 2, -.5, a) + txt(W + .5, h + b / 2, b);
    const draw = cut => svg(W, H, (cut ? poly([[0, 0], [a, 0], [a, H], [0, H]], BLUE) + poly([[a, h], [W, h], [W, H], [a, H]], PINK) + line(a, h, a, H) + txt(a + w / 2, H - b / 2, w, '#d9482b') : poly(pts, PINK)) + sides);
    return {
      html: `${draw()}<span>這塊布是幾 ${CM}？</span>`, answer: total, wrong: wrongs(total, shuffle([W * H, a * H + W * b, a * H, w * b + a * b, total + w])), answerText: `切成兩塊：${a * H} 和 ${w * b}`,
      hint: v => row(draw(true), `${+v === W * H ? '缺一角，不能整塊算喔！<br>' : ''}切一刀，變成兩塊長方形：<br>藍色 ${a} × ${H}<br>粉紅色 ${w} × ${b}<br><small>${w} 是用 ${W} − ${a} 算出來的</small>`),
      why: row(draw(true), `藍色 ${a} × ${H} ＝ ${a * H}<br>粉紅色 ${w} × ${b} ＝ ${w * b}<br>${a * H} ＋ ${w * b} ＝ <b>${total}</b>`),
    };
  }
  function hole() {
    const W = between(7, 12), H = between(5, 8), w = between(2, W - 4), h = between(2, H - 3), total = W * H - w * h, x = (W - w) / 2, y = (H - h) / 2;
    const pic = svg(W, H, poly([[0, 0], [W, 0], [W, H], [0, H]], PINK) + poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#fff') + txt(W / 2, H + .6, W) + txt(-.65, H / 2, H) + txt(W / 2, y + h - .6, w, '#2f7fb8') + txt(x + .7, H / 2 - .3, h, '#2f7fb8'));
    return {
      html: `${pic}<span>中間挖掉一塊<br>剩下幾 ${CM}？</span>`, answer: total, wrong: wrongs(total, shuffle([W * H, W * H + w * h, (W - w) * (H - h), total + w])), answerText: `${W * H} − ${w * h} ＝ ${total}`,
      hint: v => row(pic, `${+v === W * H ? '洞還沒扣掉喔！<br>' : ''}先算整塊：${W} × ${H}<br>再算白色的洞：${w} × ${h}<br><small>整塊扣掉洞，就是剩下的</small>`),
      why: row(pic, `整塊 ${W} × ${H} ＝ ${W * H}<br>洞 ${w} × ${h} ＝ ${w * h}<br>${W * H} − ${w * h} ＝ <b>${total}</b>`),
    };
  }
  function roads() {
    const W = between(8, 14), H = between(6, 10), r = between(1, 2), a = Math.floor((W - r) / 2), b = Math.floor((H - r) / 2), total = (W - r) * (H - r);
    const parts = [[0, 0, a, b], [a + r, 0, W - a - r, b], [0, b + r, a, H - b - r], [a + r, b + r, W - a - r, H - b - r]];
    const blocks = (g = 0) => parts.map(([x, y, w, h]) => { const X = g ? Math.min(x, a) + (x ? 0 : 0) : x, Y = g ? Math.min(y, b) : y; return poly([[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]], PINK); }).join('');
    const base = poly([[0, 0], [W, 0], [W, H], [0, H]], '#efe6d2');
    const pic = svg(W, H, base + blocks() + txt(W / 2, H + .7, W, '#5a4332', 9) + txt(-.7, H / 2, H, '#5a4332', 9) + txt(a + r / 2, .8, r, '#d9482b', 9), 'field', 13);
    const moved = svg(W, H, base + blocks(1) + txt((W - r) / 2, H - r + .7, W - r, '#5a4332', 9) + txt(-.7, (H - r) / 2, H - r, '#5a4332', 9), 'field', 13);
    return {
      html: `${pic}<span>中間兩條小路，都是 ${r} 寬<br>粉紅色一共幾 ${CM}？</span>`, answer: total, wrong: wrongs(total, shuffle([W * H, W * H - W * r - H * r, total - r * r, W * H - r])), answerText: `(${W} − ${r}) × (${H} − ${r}) ＝ ${total}`,
      hint: () => row(moved, `把四塊推在一起，小路就不見了！<br>長變成 ${W} − ${r}<br>寬變成 ${H} − ${r}`),
      why: row(moved, `推在一起，變成一塊長方形：<br>長 ${W} − ${r} ＝ ${W - r}<br>寬 ${H} − ${r} ＝ ${H - r}<br>${W - r} × ${H - r} ＝ <b>${total}</b>`),
    };
  }

  /* ---------- 圍籬店的題目 ---------- */
  const penSVG = (w, h, o = {}) => svg(w, h, (o.grid ? grid(w, h) : '') + poly([[0, 0], [w, 0], [w, h], [0, h]], o.fill || '#cdeea8', o.edge ? 'style="stroke:#d9482b;stroke-width:2.6"' : '') + (o.all ? txt(w / 2, -.55, w) + txt(w + .6, h / 2, h) : '') + txt(w / 2, h + .6, o.w ?? w) + txt(-.6, h / 2, o.h ?? h) + (o.sheep === false ? '' : `<text x="${w * U / 2}" y="${h * U / 2 + 4}" font-size="11" text-anchor="middle">🐑</text>`));
  const sizes = big => { const h = between(2, big ? 6 : 4), w = h + between(1, big ? 4 : 3); return [w, h]; };
  function around(big) {
    const [w, h] = sizes(big), ans = 2 * (w + h);
    return {
      html: `${penSVG(w, h)}<span>圍<b>一圈</b>籬笆（周長）<br>要幾公尺？</span>`, answer: ans, wrong: wrongs(ans, [w * h, w + h, 2 * w + h]), answerText: `(${w} ＋ ${h}) × 2 ＝ ${ans}`,
      hint: v => row(penSVG(w, h, { edge: true, all: true }), `${+v === w + h ? '只走了兩邊，還有兩邊沒圍！<br>' : +v === w * h ? '那是裡面的大小（面積）！<br>' : ''}沿著紅線走一圈，四個邊都要：<br>${w}、${h}、${w}、${h}`),
      why: row(penSVG(w, h, { edge: true, all: true }), `${w} ＋ ${h} ＋ ${w} ＋ ${h} ＝ <b>${ans}</b><br><small>也可以算 (${w} ＋ ${h}) × 2 ＝ ${ans}</small>`),
    };
  }
  function inside() {
    const [w, h] = sizes(true), ans = w * h;
    return {
      html: `${penSVG(w, h)}<span>裡面的草地（<b>面積</b>）<br>是幾 ${M}？</span>`, answer: ans, wrong: wrongs(ans, [2 * (w + h), w + h, ans + w]), answerText: `${w} × ${h} ＝ ${ans}`,
      hint: v => row(penSVG(w, h, { grid: true, sheep: false }), `${+v === 2 * (w + h) ? '那是圍一圈的長度（周長）！<br>' : ''}面積是裡面鋪了幾格：<br>一排 ${w} 格，有 ${h} 排`),
      why: row(penSVG(w, h, { grid: true, sheep: false }), `一排 ${w} 格，有 ${h} 排<br>${w} × ${h} ＝ <b>${ans}</b>`),
    };
  }
  function otherSide() {
    const [w, h] = sizes(true), byArea = Math.random() < .5, area = w * h, len = 2 * (w + h);
    const pic = penSVG(w, h, { h: '？' });
    return byArea ? {
      html: `${pic}<span>面積是 <b>${area}</b> ${M}<br>長 ${w} 公尺，寬幾公尺？</span>`, answer: h, wrong: wrongs(h, shuffle([area - w, h + 1, h - 1, h + 2])), answerText: `${area} ÷ ${w} ＝ ${h}`,
      hint: v => row(pic, `放 ${v} 試試：${w} × ${v} ＝ ${w * v}，不是 ${area}<br><small>${w} 乘多少會變成 ${area}？</small>`),
      why: row(penSVG(w, h), `長 × 寬 ＝ 面積，倒過來算：<br>${area} ÷ ${w} ＝ <b>${h}</b><br><small>檢查：${w} × ${h} ＝ ${area}</small>`),
    } : {
      html: `${pic}<span>圍一圈用了 <b>${len}</b> 公尺<br>長 ${w} 公尺，寬幾公尺？</span>`, answer: h, wrong: wrongs(h, shuffle([len - w, len / 2, len - 2 * w, h + 1])), answerText: `${len} ÷ 2 − ${w} ＝ ${h}`,
      hint: v => row(pic, `${+v === len - 2 * w ? '這是兩個寬加起來，還要分一半！' : `一圈有兩個長、兩個寬<br>所以「一個長加一個寬」是一圈的一半：<br>${len} ÷ 2 ＝ ${len / 2}`}<br><small>再扣掉長 ${w} 就是寬</small>`),
      why: row(penSVG(w, h, { all: true }), `一半是 ${len} ÷ 2 ＝ ${len / 2}<br>扣掉長：${len / 2} − ${w} ＝ <b>${h}</b><br><small>檢查：(${w} ＋ ${h}) × 2 ＝ ${len}</small>`),
    };
  }
  function biggest() {
    const s = between(4, 7), half = s * 2, all = Array.from({ length: s - 1 }, (_, i) => i + 1).map(h => [half - h, h]); // 一樣長的圍籬
    const name = ([w, h]) => `${w} × ${h}`, ans = name([s, s]), wrong = shuffle(all.slice()).slice(0, 3).map(name);
    const list = [ans, ...wrong].sort((a, b) => a.split(' × ')[1] - b.split(' × ')[1]), area = v => v.split(' × ').reduce((a, b) => a * b);
    return {
      html: `<span>籬笆都是 <b>${half * 2}</b> 公尺，怎麼圍<br>小羊的草地<b>最大</b>？</span>`, answer: ans, wrong, show: v => `<span class="dims">${v}</span>`, answerText: `${ans} 最大`,
      hint: v => `<b>${v}</b> 的草地是 ${v} ＝ ${area(v)}<br>其他的也乘乘看，哪一個最大？<br><small>籬笆一樣長，裡面不一定一樣大喔！</small>`,
      why: `${list.map(v => `${v} ＝ ${v === ans ? `<b>${area(v)}</b>` : area(v)}`).join('　')}<br>籬笆一樣長時，<b>越接近正方形，草地越大</b>`,
    };
  }
  function notch() { // 缺一角，周長和整塊一樣
    const W = between(6, 10), H = between(5, 8), w = between(2, W - 3), h = between(2, H - 2), a = W - w, ans = 2 * (W + H);
    const pts = [[0, 0], [a, 0], [a, h], [W, h], [W, H], [0, H]];
    const pic = show => svg(W, H, poly(pts, '#cdeea8') + (show ? line(a, 0, W, 0) + line(W, 0, W, h) + txt(a + w / 2, -.5, w, '#d9482b') + txt(W + .5, h / 2, h, '#d9482b') : '') + txt(W / 2, H + .6, W) + txt(-.65, H / 2, H));
    return {
      html: `${pic()}<span>圍這塊缺角的地<br>一圈要幾公尺？</span>`, answer: ans, wrong: wrongs(ans, shuffle([W + H, W * H - w * h, ans - w - h, ans - 2 * w])), answerText: `把邊推出去，和長方形一樣：${ans}`,
      hint: () => row(pic(true), `把缺角的兩條邊往外推（紅線）<br>就變成一個完整的長方形！<br><small>一圈的長度沒有變</small>`),
      why: row(pic(true), `推出去變成 ${W} 和 ${H} 的長方形<br>(${W} ＋ ${H}) × 2 ＝ <b>${ans}</b><br><small>缺了一角，周長還是一樣！</small>`),
    };
  }
  function grow() {
    const a = between(2, 5), k = between(2, 3), ans = k * k;
    const pic = svg(a * k, a * k, Array.from({ length: k * k }, (_, i) => poly([[i % k * a, Math.floor(i / k) * a], [(i % k + 1) * a, Math.floor(i / k) * a], [(i % k + 1) * a, (Math.floor(i / k) + 1) * a], [i % k * a, (Math.floor(i / k) + 1) * a]], i ? '#e4f5cf' : '#9ed36a')).join('') + txt(a / 2, a * k + .7, a, '#5a4332', 9) + txt(-.8, a * k / 2, a * k, '#d9482b', 9), 'field', 13);
    return {
      html: `<span>正方形邊長 <b>${a}</b> 公尺<br>每一邊都變成 <b>${k}</b> 倍長<br>面積會變成幾倍？</span>`, answer: ans, wrong: wrongs(ans, [k, k * 2, k + 1, k * 4]), answerText: `${k} × ${k} ＝ ${ans} 倍`,
      hint: v => row(pic, `${+v === k ? `不是 ${k} 倍喔！長變長，寬也變長<br>` : ''}數數看，大正方形裡<br>放得下幾個原來的（深綠色）？`),
      why: row(pic, `橫的放 ${k} 個，直的放 ${k} 排<br>${k} × ${k} ＝ <b>${ans}</b> 倍<br><small>原來 ${a} × ${a} ＝ ${a * a}，變成 ${a * k} × ${a * k} ＝ ${a * a * k * k}</small>`),
    };
  }

  /* ---------- 風箏店的題目 ---------- */
  const slantText = (s, h) => (Math.round(Math.hypot(s, h) * 10) / 10);
  function paraQ(easy) {
    const b = between(3, easy ? 7 : 9), h = between(2, easy ? 4 : 6), s = between(1, Math.min(3, b - 1)), W = b + s, ans = b * h, slant = Math.ceil(slantText(s, h));
    // 有斜邊的題目，用整數的斜邊（比高長一點）當陷阱
    const pic = svg(W, h, (easy ? grid(W, h) : '') + poly(para(b, h, s), BLUE) + line(s, 0, s, h) + right(s, h) + txt(b / 2, h + .6, b) + txt(s + .55, h / 2, h, '#d9482b') + (easy ? '' : txt(W - s / 2 + .75, h / 2 + .3, `約${slant}`, '#8a7a68', 5.5)));
    const moved = svg(W, h, (easy ? grid(W, h) : '') + poly([[s, 0], [s + b, 0], [b, h], [s, h]], BLUE) + poly([[0, h], [s, 0], [s, h]], '#fff', 'stroke-dasharray="2 2"') + poly([[b, h], [s + b, 0], [s + b, h]], GOLD) + txt(s + b / 2, h + .6, b) + txt(s - .5, h / 2, h, '#d9482b'));
    return {
      html: `${pic}<span>平行四邊形風箏<br>要幾 ${CM} 的紙？</span>`, answer: ans, wrong: wrongs(ans, easy ? [2 * (b + h), W * h, ans - h, ans + b] : [b * slant, ans / 2, W * h, ans + b]), answerText: `底 ${b} × 高 ${h} ＝ ${ans}`,
      hint: v => row(moved, `${!easy && +v === b * slant ? '斜斜的邊不是高！紅線才是高<br>' : ''}把左邊的三角形剪下來，搬到右邊（黃色）<br>就變成長方形了！長 ${b}、寬 ${h}`),
      why: row(moved, `剪下來搬過去，變成長方形<br>底 × 高：${b} × ${h} ＝ <b>${ans}</b>`),
    };
  }
  function triQ(easy) {
    let b, h; do { b = between(3, easy ? 7 : 10); h = between(2, easy ? 4 : 7); } while (b * h % 2);
    const s = between(1, b - 1), ans = b * h / 2, W = b + s, slant = Math.ceil(slantText(s, h));
    const pic = svg(b, h, (easy ? grid(b, h) : '') + poly(tri(b, h, s), GOLD) + line(s, 0, s, h) + right(s, h) + txt(b / 2, h + .6, b) + txt(s + (s > b - 1.5 ? -.55 : .55), h * .62, h, '#d9482b') + (easy ? '' : txt(s / 2 - .9, h / 2, `約${slant}`, '#8a7a68', 5.5)));
    const twin = svg(W, h, (easy ? grid(W, h) : '') + poly(tri(b, h, s), GOLD) + poly(turned(tri(b, h, s), b + s, h), '#fff3cf', 'stroke-dasharray="2 2"') + txt(b / 2, h + .6, b) + line(s, 0, s, h) + txt(s + .5, h * .62, h, '#d9482b'));
    return {
      html: `${pic}<span>三角形風箏<br>要幾 ${CM} 的紙？</span>`, answer: ans, wrong: wrongs(ans, easy ? [b * h, b + h, ans + 1, ans - 1] : [b * h, b * slant / 2, b + h, ans + h]), answerText: `${b} × ${h} ÷ 2 ＝ ${ans}`,
      hint: v => row(twin, `${+v === b * h ? '這是兩塊合起來的！一塊是一半<br>' : !easy && +v === b * slant / 2 ? '斜斜的邊不是高！紅線才是高<br>' : ''}再拿一塊一樣的，倒過來拼<br>變成平行四邊形：底 ${b}、高 ${h}<br><small>三角形是它的一半</small>`),
      why: row(twin, `兩塊拼起來 ${b} × ${h} ＝ ${b * h}<br>一塊是一半：${b * h} ÷ 2 ＝ <b>${ans}</b>`),
    };
  }
  function trapQ() {
    let a, b, h; do { a = between(2, 6); b = a + between(2, 4); h = between(2, 6); } while ((a + b) * h % 2);
    const s = between(0, Math.min(2, b - a)), ans = (a + b) * h / 2, W = a + b + s;
    const pic = svg(b, h, poly(trap(a, b, h, s), PINK) + line(s, 0, s, h) + right(s, h) + txt(s + a / 2, -.5, a) + txt(b / 2, h + .6, b) + txt(s + .55, h / 2, h, '#d9482b'));
    const twin = svg(W, h, poly(trap(a, b, h, s), PINK) + poly(turned(trap(a, b, h, s), a + b + s, h), '#ffe4ec', 'stroke-dasharray="2 2"') + txt(b / 2, h + .6, b) + txt(b + a / 2, h + .6, a) + line(s, 0, s, h) + txt(s + .55, h / 2, h, '#d9482b'));
    return {
      html: `${pic}<span>梯形風箏<br>要幾 ${CM} 的紙？</span>`, answer: ans, wrong: wrongs(ans, shuffle([(a + b) * h, b * h, a * h, a * b * h / 2])), answerText: `(${a} ＋ ${b}) × ${h} ÷ 2 ＝ ${ans}`,
      hint: v => row(twin, `${+v === (a + b) * h ? '這是兩塊合起來的！一塊是一半<br>' : ''}再拿一塊一樣的，倒過來拼<br>變成平行四邊形！<br>底是 ${b} ＋ ${a}，高是 ${h}`),
      why: row(twin, `兩塊拼起來：(${a} ＋ ${b}) × ${h} ＝ ${(a + b) * h}<br>一塊是一半：${(a + b) * h} ÷ 2 ＝ <b>${ans}</b>`),
    };
  }
  function rhombus() {
    const w = between(2, 5) * 2, h = between(2, 4) * 2, ans = w * h / 2, d = [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]];
    const pic = box => svg(w, h, (box ? poly([[0, 0], [w, 0], [w, h], [0, h]], '#fff3cf', 'stroke-dasharray="2 2"') : '') + poly(d, BLUE) + line(0, h / 2, w, h / 2) + line(w / 2, 0, w / 2, h) + txt(w * .28, h / 2 - .55, w, '#d9482b') + txt(w / 2 + .6, h * .72, h, '#d9482b'));
    return {
      html: `${pic()}<span>菱形風箏，兩根竹子<br>長 ${w} 和 ${h}，要幾 ${CM} 的紙？</span>`, answer: ans, wrong: wrongs(ans, [w * h, w + h, 2 * (w + h), ans / 2]), answerText: `${w} × ${h} ÷ 2 ＝ ${ans}`,
      hint: v => row(pic(true), `${+v === w * h ? '這是外面整個長方形喔！<br>' : ''}外面框一個長方形：${w} × ${h}<br>四個角的空白，剛好可以<br>拼成另一個一樣的菱形`),
      why: row(pic(true), `長方形 ${w} × ${h} ＝ ${w * h}<br>菱形剛好是一半：${w * h} ÷ 2 ＝ <b>${ans}</b>`),
    };
  }
  function findHeight() {
    let b, h; do { b = between(4, 10); h = between(2, 8); } while (b * h % 2 || h === b);
    const s = between(1, b - 1), area = b * h / 2, pic = svg(b, h, poly(tri(b, h, s), GOLD) + line(s, 0, s, h) + right(s, h) + txt(b / 2, h + .6, b) + txt(s + (s > b - 1.5 ? -.6 : .6), h * .62, '？', '#d9482b'));
    return {
      html: `${pic}<span>用了 <b>${area}</b> ${CM} 的紙<br>底是 ${b}，高是多少？</span>`, answer: h, wrong: wrongs(h, shuffle([h / 2, h * 2, h + 1, area - b])), answerText: `${area} × 2 ÷ ${b} ＝ ${h}`,
      hint: v => row(pic, `${+v === h / 2 ? '忘記三角形只有一半囉！<br>' : ''}三角形是一半，先變回兩塊：<br>${area} × 2 ＝ ${area * 2}<br><small>${b} 乘多少會變成 ${area * 2}？</small>`),
      why: row(pic, `兩塊是 ${area} × 2 ＝ ${area * 2}<br>${area * 2} ÷ ${b} ＝ <b>${h}</b><br><small>檢查：${b} × ${h} ÷ 2 ＝ ${area}</small>`),
    };
  }

  /* ---------- 穀倉的題目 ---------- */
  function largest() {
    const list = []; while (list.length < 4) { const w = between(1, 6), h = between(1, 4); if (!list.some(x => x[0] * x[1] === w * h)) list.push([w, h]); }
    list.sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    const name = 'ABCD', order = {}; // 選項代號和大小無關
    shuffle([0, 1, 2, 3]).forEach((k, i) => order[name[i]] = list[k]);
    const top = Object.keys(order).find(k => order[k] === list[0]), mini = k => svg(6, 4, grid(6, 4) + poly([[0, 0], [order[k][0], 0], [order[k][0], order[k][1]], [0, order[k][1]]], '#9ed36a'), 'mini', 2);
    return {
      html: '<span>哪一塊地<b>最大</b>？</span>', answer: top, wrong: [...name].filter(k => k !== top), show: mini, answerText: '數數看格子',
      hint: v => `你選的這塊，一排 ${order[v][0]} 格、有 ${order[v][1]} 排，是 ${order[v][0] * order[v][1]} 格<br><small>長長的不一定最大！別塊也數數看</small>`,
      why: `最大的是 <b class="hide">${top}</b>一排 ${list[0][0]} 格、${list[0][1]} 排的那塊<br>${list.map(([w, h], i) => `${w} × ${h} ＝ ${i ? w * h : `<b>${w * h}</b>`}`).join('　')}`,
    };
  }
  const THINGS = [['🏫 教室的地板', '60', '平方公尺'], ['✉️ 一張郵票', '6', '平方公分'], ['📘 課本的封面', '500', '平方公分'], ['🏀 籃球場', '420', '平方公尺'], ['🇹🇼 臺灣', '36000', '平方公里'], ['🛏️ 一張雙人床', '3', '平方公尺'], ['🏙️ 臺北市', '272', '平方公里'], ['🧽 橡皮擦的一面', '10', '平方公分'], ['🚗 一個停車位', '12', '平方公尺'], ['🍪 一片餅乾', '20', '平方公分']];
  const FEEL = { 平方公分: '大約是一片指甲那麼大', 平方公尺: '大約是一張小方桌那麼大', 平方公里: '走路繞一圈，大約要一個小時' };
  let used = [];
  function unit() {
    if (used.length > 6) used = [];
    const [thing, n, ans] = pickOne(THINGS.filter(x => !used.includes(x[0]))); used.push(thing);
    const wrong = Object.keys(FEEL).filter(u => u !== ans).concat('公尺');
    return {
      html: `<span>${thing}<br>大約是 <b>${n}</b> ＿＿＿？</span>`, answer: ans, wrong, show: v => `<span class="word">${v}</span>`, answerText: `${n} ${ans}`,
      hint: v => v === '公尺' ? '「公尺」是量<b>長度</b>的，像量身高。<br>量<b>大小</b>要用「平方」開頭的單位' : `1 ${v}${FEEL[v]}<br>放 ${n} 個，會${(v === '平方公分') || (v === '平方公尺' && ans === '平方公里') ? '太小了' : '太大了'}！`,
      why: `${thing}大約 ${n} <b>${ans}</b><br><small>1 平方公分：${FEEL.平方公分}<br>1 平方公尺：${FEEL.平方公尺}<br>1 平方公里：${FEEL.平方公里}</small>`,
    };
  }
  function convert() {
    const n = between(2, 9), [from, to, k, side] = pickOne([['平方公尺', '平方公分', 10000, ['1 公尺', '100 公分', 100]], ['公畝', '平方公尺', 100, ['1 公畝的邊', '10 公尺', 10]], ['公頃', '平方公尺', 10000, ['1 公頃的邊', '100 公尺', 100]], ['平方公里', '公頃', 100, ['1 平方公里的邊', '10 個 100 公尺', 10]]]);
    const show = v => `<span class="word">${(+v).toLocaleString('en-US')}</span>`, ans = n * k;
    return {
      html: `<span><b>${n}</b> ${from}<br>是幾 ${to}？</span>`, answer: ans, wrong: [n * 10, n * 100, n * 1000, n * 10000, n * 100000].filter(v => v !== ans).sort((a, b) => Math.abs(Math.log(a / ans)) - Math.abs(Math.log(b / ans))).slice(0, 3), show, answerText: `1 ${from} ＝ ${k} ${to}`,
      hint: () => `把 1 ${from} 想成一個大正方形<br>${side[0]}是 ${side[1]}<br>所以裡面有 ${side[2]} × ${side[2]} ＝ ${k} ${to}<br><small>那 ${n} 個呢？</small>`,
      why: `${side[2]} × ${side[2]} ＝ ${k}，所以 1 ${from} 是 ${k} ${to}<br>${k} × ${n} ＝ <b>${ans}</b>`,
    };
  }
  function circle(len) {
    const r = pickOne([2, 3, 4, 5, 6, 10]), useD = len >= 8 && Math.random() < .5, half = len >= 9 && Math.random() < .5, f = x => String(+x.toFixed(2)), full = r * r * 3.14, ans = f(half ? full / 2 : full);
    const R = 30, pic = `<svg class="field" viewBox="-36 -36 72 ${half ? 46 : 72}">${half ? `<path d="M-30 0A30 30 0 0 1 30 0Z" fill="${GOLD}" stroke="#4d7a2c" stroke-width="2"/>` : `<circle r="${R}" fill="${GOLD}" stroke="#4d7a2c" stroke-width="2"/>`}<path d="M${useD ? -30 : 0} 0H30" stroke="#d9482b" stroke-width="2"/><circle r="2" fill="#5a4332"/><text x="${useD ? 0 : 15}" y="-4" font-size="11" font-weight="700" text-anchor="middle" fill="#d9482b">${useD ? r * 2 : r}</text></svg>`;
    const list = []; for (const v of [r * 2 * 3.14, 4 * full, half ? full : full / 2, r * 3.14, r * r, (r + 1) * (r + 1) * 3.14, (r + 2) * r * 3.14].map(f)) if (v !== ans && !list.includes(v) && list.length < 3) list.push(v);
    return {
      html: `${pic}<span>${half ? '半圓形' : '圓形'}的地，${useD ? '直徑' : '半徑'} ${useD ? r * 2 : r} 公尺<br>是幾 ${M}？<small>（圓周率 3.14）</small></span>`, answer: ans, wrong: list, show: v => `<span class="word">${v}</span>`, answerText: `${r} × ${r} × 3.14`,
      hint: v => row(pic, `${v === f(r * 2 * 3.14) ? '那是繞圓一圈的長度！<br>' : v === f(4 * full) && useD ? '這是用直徑算的，要先變成半徑！<br>' : ''}圓面積 ＝ 半徑 × 半徑 × 3.14<br>${useD ? `半徑是直徑的一半：${r * 2} ÷ 2 ＝ ${r}` : `半徑是 ${r}，先算 ${r} × ${r}`}${half ? '<br>最後別忘了，只有半個圓' : ''}`),
      why: row(pic, `${r} × ${r} × 3.14 ＝ ${half ? f(full) : `<b>${ans}</b>`}${half ? `<br>半個圓：${f(full)} ÷ 2 ＝ <b>${ans}</b>` : ''}<br><small>圓切成很多小片再拼起來，很像長方形：<br>長是半圈、寬是半徑</small>`),
    };
  }
})();

/* ================= 田田菜園：不計時的面積闖關 =================
   先動手鋪、剪、拼，看到為什麼，最後才說公式。 */
const PLOTS = [
  { ask: '這塊菜園要鋪滿草皮，需要<b>幾塊</b>？', kind: 'rect', sets: [[3, 2], [4, 3], [5, 3]], say: '猜猜看要幾塊草皮，馬上鋪給你看！',
    reveal: '鋪滿用了幾格，就是它的<b>「面積」</b>。<br>一格邊長 1 公分，就是 1 平方公分。', voice: '鋪滿用了幾格，就叫做面積！' },
  { ask: '只鋪了<b>一排</b>和<b>一直行</b>，全部鋪滿要幾塊？', kind: 'rows', sets: [[6, 4], [7, 3], [8, 5]], say: '不用一格一格數，有更快的方法喔！',
    reveal: '一排幾格 × 有幾排<br>所以長方形面積 ＝ <b>長 × 寬</b>！', voice: '一排有幾格，再乘上有幾排，就是長乘以寬！' },
  { ask: '這塊地<b>歪歪的</b>，草皮鋪不整齊！剪一刀試試看', kind: 'para', sets: [[5, 3, 2], [6, 4, 2], [7, 4, 3]], say: '歪歪的菜園怎麼鋪呢？拿剪刀剪一刀！',
    reveal: '剪下來搬過去，就變成長方形！<br>平行四邊形面積 ＝ <b>底 × 高</b>', voice: '剪下來搬過去，就變成長方形了！所以是底乘以高！' },
  { ask: '<b>三角形</b>的菜園有多大？找一塊一樣的來幫忙', kind: 'tri', sets: [[6, 4, 2], [8, 3, 3], [5, 4, 4]], say: '一塊三角形不好算，再拿一塊一樣的來拼！',
    reveal: '兩塊一樣的三角形，拼成一個平行四邊形<br>三角形面積 ＝ <b>底 × 高 ÷ 2</b>', voice: '兩塊三角形拼成一個平行四邊形，所以要除以二！' },
  { ask: '<b>梯形</b>的菜園有多大？也找一塊一樣的來拼', kind: 'trap', sets: [[2, 4, 3, 1], [3, 5, 4, 1], [3, 6, 2, 2]], say: '梯形也可以用一樣的方法喔！',
    reveal: '兩塊拼起來，底就是「上底加下底」<br>梯形面積 ＝ <b>(上底 ＋ 下底) × 高 ÷ 2</b>', voice: '兩塊梯形拼起來，底就是上底加下底！' },
  { ask: '', kind: 'exam', sets: [], say: '這次沒有草皮了，用你學會的方法算算看！',
    reveal: '忘記公式也沒關係！<br>在心裡<b>剪一剪、拼一拼</b>，變成長方形就會算了。', voice: '你好厲害！學校的面積題目，你也會了！' },
];
const SHAPE_NAME = { rows: '長方形', para: '平行四邊形', tri: '三角形', trap: '梯形' };

function plotStart() {
  run++; show('game'); portrait(); round = 0;
  const { U, svg, grid, poly, line, txt, cell, right, para, tri, trap } = Area;
  const s = store.setup[0], who = record(keyOf(s, 0)), at = labLevel('plot'), ch = PLOTS[at], exam = ch.kind === 'exam';
  const sets = exam ? shuffle(['rows', 'para', 'tri', 'trap', pickOne(['para', 'tri', 'trap'])].map(k => [k, pickOne({ rows: [[9, 6], [12, 5], [8, 7]], para: [[9, 4, 2], [8, 6, 3], [12, 5, 2]], tri: [[8, 5, 3], [10, 6, 4], [9, 4, 2]], trap: [[4, 8, 5, 1], [3, 7, 6, 2], [5, 9, 4, 1]] }[k])])) : ch.sets.map(x => [ch.kind, x]);
  const doll = () => Dolls.kid(s.doll, wearOf(s, 0)), before = shopStars('plot', keyOf(s, 0)), box = $('game');
  const crops = ['🥕', '🍅', '🌽', '🍓', '🎃']; let no = 0;

  function problem() {
    round++;
    const [kind, d] = sets[no]; let wrongs = 0, busy = false, ready = !['para', 'tri', 'trap'].includes(kind) || exam;
    const area = kind === 'rect' || kind === 'rows' ? d[0] * d[1] : kind === 'para' ? d[0] * d[1] : kind === 'tri' ? d[0] * d[1] / 2 : (d[0] + d[1]) * d[2] / 2;
    const both = kind === 'tri' || kind === 'trap' ? area * 2 : 0;
    $('round').textContent = `菜園 ${no + 1} / ${sets.length}`;
    box.innerHTML = `<div class="lab plot"><div class="lab-ask">${exam ? `這塊<b>${SHAPE_NAME[kind]}</b>菜園是幾平方公尺？` : ch.ask}</div><div class="lab-play"></div><div class="lab-tip"></div><div class="lab-nums"></div>
      <div class="lab-foot"><img src="${doll()}" alt=""><div class="shelf"></div><div class="crops">${crops.slice(0, no).map(c => `<i>${c}</i>`).join('')}</div></div></div>`;
    const play = box.querySelector('.lab-play'), tip = box.querySelector('.lab-tip'), nums = box.querySelector('.lab-nums'), me = box.querySelector('.lab-foot>img');
    if (!no) say(ch.say, 'plot' + (at + 1));
    Reader.add(box.querySelector('.lab'), box.querySelector('.lab-ask'));
    const face = mood => { me.src = Dolls.kid(s.doll, wearOf(s, 0), mood); later(1400, () => me.src = doll()); };
    const setTip = (html, cls = '') => { tip.innerHTML = html; tip.className = 'lab-tip ' + cls; };

    /* ---------- 畫面 ---------- */
    const W = kind === 'para' ? d[0] + d[2] : kind === 'tri' ? d[0] + d[2] : kind === 'trap' ? d[0] + d[1] + d[3] : d[0], H = kind === 'trap' ? d[2] : d[1];
    const GREEN = '#9ed36a', LIGHT = '#d5efb4';
    const g = (cls, inner) => `<g class="${cls}">${inner}</g>`;
    function draw() {
      const lines = exam ? '' : grid(W, H);
      if (kind === 'rect') return svg(W, H, poly([[0, 0], [W, 0], [W, H], [0, H]], '#d9b98a') + lines, 'plotfield', 4);
      if (kind === 'rows') {
        const full = poly([[0, 0], [W, 0], [W, H], [0, H]], exam ? GREEN : '#d9b98a');
        const some = exam ? '' : Array.from({ length: W * H }, (_, i) => i % W === 0 || i < W ? cell(i % W, Math.floor(i / W), GREEN) : '').join('');
        return svg(W, H, full + lines + some + txt(W / 2, H + .6, `${W}`) + txt(-.6, H / 2, `${H}`), 'plotfield');
      }
      if (kind === 'para') {
        const [b, h, k] = d;
        return svg(W, H, lines + poly([[k, 0], [k + b, 0], [b, h], [k, h]], GREEN, 'class="main"') + g('piece-move', poly([[0, h], [k, 0], [k, h]], '#ffd97a')) + (exam ? poly(para(b, h, k), GREEN, 'class="whole"') : poly(para(b, h, k), GREEN, 'class="whole"')) + line(k, 0, k, h) + right(k, h) + txt(b / 2, h + .6, `底 ${b}`) + txt(k + .9, h / 2, `高 ${h}`, '#d9482b', 6));
      }
      if (kind === 'tri') {
        const [b, h, k] = d, pts = tri(b, h, k);
        return svg(W, H, lines + g('piece-turn', poly(pts, '#ffd97a')) + poly(pts, GREEN) + line(k, 0, k, h) + right(k, h) + txt(b / 2, h + .6, `底 ${b}`) + txt(k + (k > b - 2 ? -.95 : .95), h * .66, `高 ${h}`, '#d9482b', 6));
      }
      const [a, b, h, k] = d, pts = trap(a, b, h, k);
      return svg(W, H, lines + g('piece-turn', poly(pts, '#ffd97a')) + poly(pts, GREEN) + line(k, 0, k, h) + right(k, h) + txt(k + a / 2, -.5, `上底 ${a}`, '#5a4332', 6) + txt(b / 2, h + .6, `下底 ${b}`, '#5a4332', 6) + txt(k + .95, h / 2, `高 ${h}`, '#d9482b', 6));
    }
    play.innerHTML = draw();

    // 剪下來搬到右邊
    const cut = () => play.querySelector('.whole')?.remove();
    const moveTo = () => play.querySelector('.piece-move').style.transform = `translate(${d[0] * U}px,0px)`;
    // 另一塊繞著右邊的中點轉半圈
    const twin = () => { const t = play.querySelector('.piece-turn'); t.style.opacity = 1; t.style.transform = `translate(${(kind === 'tri' ? d[0] + d[2] : d[0] + d[1] + d[3]) * U}px,${H * U}px) rotate(180deg)`; };

    /* ---------- 選數字 ---------- */
    function numbers() {
      const set = new Set([area]);
      for (const v of shuffle([both, kind === 'para' ? W * H : 0, kind === 'rows' || kind === 'rect' ? 2 * (d[0] + d[1]) : 0, area + (kind === 'trap' ? H : d[0]), area - 1, area + 2, area + 1, area + 3])) if (set.size < 5 && v > 0) set.add(v);
      if (both) set.add(both);
      nums.innerHTML = [...set].sort((x, y) => x - y).map(n => `<button data-n="${n}">${n}</button>`).join('');
      nums.querySelectorAll('button').forEach(x => press(x, () => { if (!busy) choose(+x.dataset.n, x); }));
    }
    function solved() {
      busy = true; ding(); face('cheer');
      const r = record(keyOf(s, 0)); r.stars += 2; addShop('plot', keyOf(s, 0), 2); save();
      box.querySelector('.crops').insertAdjacentHTML('beforeend', `<i class="new">${crops[no]}</i>`);
      nums.innerHTML = `<button class="go">${no + 1 < sets.length ? '🎉 下一塊菜園' : '🎉 完成了！'}</button>`;
      nums.firstChild.addEventListener('click', () => { no++; no < sets.length ? problem() : finale(); });
    }
    const bad = html => { wrongs++; buzz(); face('sad'); setTip(html, 'no'); say('再想想看！', 'plot_no'); if (wrongs >= 3) nums.querySelector(`[data-n="${area}"]`)?.classList.add('hint'); };
    const good = html => { setTip(html, 'ok'); say('答對了！', 'plot_ok'); solved(); };

    function choose(n, btn) {
      btn.classList.remove('hint');
      if (kind === 'rect' || (kind === 'rows' && !exam)) return lay(n);
      const how = kind === 'rows' ? `${d[0]} × ${d[1]} ＝ ${area}` : kind === 'para' ? `底 ${d[0]} × 高 ${d[1]} ＝ ${area}` : kind === 'tri' ? `${d[0]} × ${d[1]} ＝ ${both}，一半是 ${area}` : `(${d[0]} ＋ ${d[1]}) × ${d[2]} ＝ ${both}，一半是 ${area}`;
      if (exam && kind !== 'rows') { if (kind === 'para') { cut(); setTimeout(moveTo, 60); } else twin(); } // 答完就示範一次
      if (n === area) return good(`<b>${how}</b>`);
      btn.disabled = true;
      if (n === both) return bad(`${both} 是<b>兩塊合起來</b>的喔！我們只要綠色的那一塊`);
      if (kind === 'para' && n === W * H) return bad(`搬過去以後，長方形的長是 <b>${d[0]}</b>，不是 ${W} 喔`);
      bad(kind === 'rows' ? `一排 ${d[0]} 格，有 ${d[1]} 排，是幾個 ${d[0]} 呢？` : kind === 'para' ? `看長方形：一排 ${d[0]} 格，有 ${d[1]} 排` : `先算兩塊合起來：一排 ${kind === 'tri' ? d[0] : `${d[0]} ＋ ${d[1]}`} 格，有 ${H} 排。再分一半`);
    }
    /* 鋪草皮：一塊一塊放給孩子看 */
    function lay(n) {
      busy = true; setTip('鋪鋪看…');
      const pic = play.querySelector('svg'); pic.querySelectorAll('.sod').forEach(x => x.remove()); play.querySelector('.extra')?.remove();
      const gap = Math.min(110, 1700 / n), rowsMode = kind === 'rows';
      for (let i = 0; i < Math.min(n, area); i++) later(100 + i * gap, () => {
        pic.insertAdjacentHTML('beforeend', `<g class="sod">${cell(i % W, Math.floor(i / W), i % W === W - 1 && rowsMode ? '#7fc04a' : GREEN, rowsMode && i % W !== W - 1 ? '' : i + 1)}</g>`);
        if (i % 2 === 0) beep(420 + (i % 8) * 40, .06, 0, 'sine', .1);
      });
      later(400 + n * gap, () => {
        busy = false;
        if (n === area) return good(rowsMode ? `一排 ${W} 塊，有 ${H} 排：<b>${W} × ${H} ＝ ${area}</b>` : `剛好鋪滿！一共 <b>${area}</b> 塊`);
        if (n > area) play.insertAdjacentHTML('beforeend', `<div class="extra">${'🟩'.repeat(Math.min(n - area, 12))}</div>`);
        bad(n < area ? `還有 <b>${area - n}</b> 格沒鋪到！` : `多了 <b>${n - area}</b> 塊！`);
      });
    }

    /* 剪和拼的步驟 */
    function steps() {
      if (kind === 'para') {
        setTip('✂️ 沿著紅色虛線，把左邊的三角形剪下來');
        nums.innerHTML = '<button class="tool" data-t="cut">✂️ 剪一刀</button>';
        press(nums.firstChild, () => {
          cut(); beep(700, .08); beep(500, .1, .1); setTip('黃色這塊要搬到哪裡，才會變成長方形？');
          nums.innerHTML = '<button class="tool" data-t="up">⬆️ 搬到上面</button><button class="tool" data-t="right">➡️ 搬到右邊</button>';
          const [up, ok] = nums.children;
          press(up, () => { buzz(); up.disabled = true; setTip('放上面會凸出來，不是長方形喔！', 'no'); });
          press(ok, () => {
            nums.innerHTML = ''; moveTo(); beep(520, .1); beep(780, .2, .5);
            later(1100, () => { setTip(`變成長方形了！一排 ${d[0]} 格，有 ${d[1]} 排，是幾格？`, 'ok'); numbers(); });
          });
        });
      } else {
        setTip('一塊不好算，再拿一塊<b>一模一樣</b>的來！');
        nums.innerHTML = '<button class="tool" data-t="twin">🟨 再拿一塊，倒過來拼</button>';
        press(nums.firstChild, () => {
          nums.innerHTML = ''; twin(); beep(520, .1); beep(780, .2, .6);
          later(1300, () => { setTip('拼成平行四邊形了！那<b>綠色那一塊</b>是多少？', 'ok'); numbers(); });
        });
      }
    }
    if (ready) { numbers(); setTip(exam ? '在心裡剪一剪、拼一拼' : kind === 'rect' ? '點一個數字，馬上鋪給你看' : `一排有 ${W} 塊，有 ${H} 排`); } else steps();
    window.labDebug = { plot: true, area, busy: () => busy };
  }

  function finale() {
    round++; fanfare();
    const first = (who.area || 0) < at + 1, had = new Set(Wardrobe.owned(who));
    who.area = Math.max(who.area || 0, at + 1); who.stars += 4; addShop('plot', keyOf(s, 0), 4); labDone('plot');
    const got = Wardrobe.owned(who).filter(x => !had.has(x)); who.wear = who.wear || {};
    for (const x of got) if (!who.wear[x.slot] || x.area) who.wear[x.slot] = x.id;
    save(); $('round').textContent = '';
    box.innerHTML = `<div class="lab plot final"><h1>🌻 菜園大豐收！</h1><div class="party"><i>${crops.slice(0, 3).join('')}</i><img class="me" src="${Dolls.kid(s.doll, wearOf(s, 0), 'cheer')}" alt=""><i>${crops.slice(2).join('')}</i></div>
      <div class="secret"><small>💡 小祕密</small><p>${ch.reveal}</p></div>
      ${got.length ? `<p>🎁 拿到新寶物：<b>${got.map(x => x.name).join('、')}</b></p>` : first ? '<p>⭐ 第一次完成這一關！</p>' : ''}
      <div class="big">${at < 5 ? '<button class="go" data-go="next">下一關 ➜</button>' : ''}<button data-go="again">再玩一次</button><button data-go="map">🗺️ 回地圖</button></div></div>`;
    say(ch.voice, 'plot_r' + (at + 1));
    box.querySelectorAll('[data-go]').forEach(x => x.addEventListener('click', () => {
      if (x.dataset.go === 'map') { grew = '菜園'; stampCheck('plot', keyOf(s, 0), before); return home(); }
      setLabLevel('plot', x.dataset.go === 'next' ? at + 1 : at); plotStart();
    }));
  }
  problem();
}
