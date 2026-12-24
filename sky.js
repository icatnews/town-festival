/* 天空島「數學樂園」。
   禮物店 gift 是不計時的闖關（labStart），其他四間和 shops.js 一樣可以左右對戰。 */
'use strict';
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a / gcd(a, b) * b;
const factors = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);

/* ================= 四間對戰的店 ================= */
(() => {
  const clear = players => { for (const p of players) { p.slots.innerHTML = ''; p.pad.innerHTML = ''; } };
  const between = (a, b) => a + rand(b - a + 1);
  // 從候選裡挑三個不重複、也不是答案的
  function three(answer, list, make) {
    const out = [];
    for (const v of shuffle(list.slice())) if (v !== answer && v > 0 && !out.includes(v) && out.length < 3) out.push(v);
    while (out.length < 3) { const v = make ? make() : answer + between(-5, 6); if (v > 0 && v !== answer && !out.includes(v)) out.push(v); }
    return out;
  }
  const common = { town: 'sky', min: 1, best: n => `最高解到第 <b>${n}</b> 級`, level: p => `第 ${p.len} 級`, prepare: clear, events: () => ['normal', 'normal'] };

  /* ---------- 磁磚：把地板畫成格子 ---------- */
  const floorSVG = (w, h) => {
    const s = 100 / Math.max(w, h * 1.7), W = w * s, H = h * s;
    let lines = '';
    for (let i = 1; i < w; i++) lines += `<path d="M${i * s} 0V${H}"/>`;
    for (let i = 1; i < h; i++) lines += `<path d="M0 ${i * s}H${W}"/>`;
    return `<svg class="floor" viewBox="-2 -2 ${W + 4} ${H + 4}"><rect width="${W}" height="${H}" rx="1.5" fill="#cfeefb" stroke="#3f8fc0" stroke-width="1.6"/><g stroke="#8cc8e6" stroke-width=".5">${lines}</g></svg>`;
  };
  /* ---------- 青蛙：數線 ---------- */
  const lineSVG = (max, hops) => {
    const X = v => 12 + v / max * 276;
    let s = `<path d="M12 62H288" stroke="#5a8f4a" stroke-width="4" stroke-linecap="round"/>`;
    for (let i = 0; i <= max; i++) s += `<circle cx="${X(i)}" cy="62" r="${max > 20 ? 2.4 : 3.6}" fill="#fff" stroke="#5a8f4a" stroke-width="1.5"/>${max <= 20 || i % 5 === 0 ? `<text x="${X(i)}" y="80" font-size="11" font-weight="700" text-anchor="middle" fill="#5a4332">${i}</text>` : ''}`;
    hops.forEach(([step, count, color], k) => { for (let i = 0; i < count; i++) { const a = X(i * step), b = X((i + 1) * step); s += `<path d="M${a} 56Q${(a + b) / 2} ${14 + k * 12} ${b} 56" fill="none" stroke="${color}" stroke-width="3"/>`; } });
    return `<svg class="line" viewBox="0 0 300 86">${s}</svg>`;
  };
  /* ---------- 披薩 ---------- */
  const pizzaSVG = (k, n, num) => {
    const at = (i, r) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
    let s = '<circle cx="50" cy="50" r="47" fill="#f4e8d4" stroke="#dccbb0" stroke-width="2"/>';
    for (let i = 0; i < n; i++) {
      const [x1, y1] = at(i, 44), [x2, y2] = at(i + 1, 44), [mx, my] = at(i + .5, 27);
      if (i < k) s += n === 1 ? '<circle cx="50" cy="50" r="44" fill="#ffd05a"/>' : `<path d="M50 50L${x1} ${y1}A44 44 0 ${n < 2 ? 1 : 0} 1 ${x2} ${y2}Z" fill="#ffd05a" stroke="#c9803a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${mx}" cy="${my}" r="${n > 8 ? 4 : 6}" fill="#e2574c"/>`;
      else s += `<path d="M50 50L${x1} ${y1}" stroke="#d5c2a4" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    }
    if (num) for (let i = 0; i < n; i++) { const [x, y] = at(i + .5, 28); s += `<circle cx="${x}" cy="${y}" r="8.5" fill="#fff"/><text x="${x}" y="${y + 4.2}" font-size="12" font-weight="700" text-anchor="middle" fill="#5a4332">${i + 1}</text>`; }
    return `<svg class="pizza" viewBox="0 0 100 100">${s}</svg>`;
  };
  // 一份披薩加上它的分數
  const slice = (v, cls = '') => `<span class="slice ${cls}">${pizzaSVG(...v.split('/').map(Number))}${frac(v)}</span>`;
  // 一排倍數；mark 是要圈起來的
  const times = (step, upTo, color, mark) => `<span class="times" style="--k:${color}">${Array.from({ length: Math.floor(upTo / step) }, (_, i) => (i + 1) * step).map(v => `<i class="${v === mark ? 'both' : ''}">${v}</i>`).join('')}</span>`;
  // 用邊長 v 的磁磚鋪鋪看，鋪不到的地方是紅色
  const triedSVG = (w, h, v) => {
    const k = 60 / w, nx = Math.floor(w / v), ny = Math.floor(h / v); let s = `<rect width="60" height="${h * k}" fill="#ff8b7a"/>`;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) s += `<rect x="${x * v * k}" y="${y * v * k}" width="${v * k}" height="${v * k}" fill="#8fd0f5" stroke="#fff" stroke-width=".8"/>`;
    return `<svg class="tried" viewBox="-1 -1 62 ${h * k + 2}">${s}<rect width="60" height="${h * k}" fill="none" stroke="#5a4332" stroke-width="1"/></svg>`;
  };
  const pills = (list, color, mark) => `<span class="times" style="--k:${color}">${list.map(v => `<i class="${v === mark ? 'both' : ''}">${v}</i>`).join('')}</span>`;
  const GREEN = '#3a9a3e', ORANGE = '#e8702a';
  const frac = v => { const [a, b] = v.split('/'); return b ? `<span class="frac"><b>${a}</b><b>${b}</b></span>` : v; };
  const val = v => { const [a, b = 1] = v.split('/'); return a / b; };
  // 湊三個「大小和答案不同、彼此也不同」的分數
  function fracs(answer, make) {
    const out = [];
    while (out.length < 3) { const v = make(); if ([answer, ...out].every(o => Math.abs(val(o) - val(v)) > 1e-9)) out.push(v); }
    return out;
  }
  const simple = (a, b) => `${a / gcd(a, b)}/${b / gcd(a, b)}`;

  Object.assign(SHOPGAMES, {
    gift: {
      play: () => labStart(),
      lab: true, town: 'sky', name: '🎁 小禮禮物店', short: '禮物店', host: 'li', min: 1,
      desc: '朋友要來參加派對，幫小禮分點心、裝禮物！',
      levels: ['① 分點心', '② 數字找朋友', '③ 兩種一起分', '④ 最多幾袋', '⑤ 派對大考驗'].map(label => ({ label, start: 1 })),
      best: n => `完成 <b>${n}</b> 關`,
    },

    /* ================= 磁磚店：公因數（用看的） ================= */
    tile: Object.assign({}, common, {
      name: '🟦 方方磁磚店', short: '磁磚店', host: 'wa', desc: '選一種正方形磁磚，要剛好鋪滿地板！', limit: 45, badge: '要鋪地板囉！',
      intro: ['磁磚不能切，要剛好鋪滿喔。', 'i_tile'], go: ['開始鋪！', 'go_tile'],
      levels: [{ label: '簡單・小地板', start: 1 }, { label: '普通・大地板', start: 3 }, { label: '挑戰・找最大的磁磚', start: 5 }, { label: '高手・沒有格子圖', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        quiz(p, () => {
          const big = p.len >= 5, top = p.len < 3 ? 12 : p.len < 5 ? 18 : p.len < 7 ? 24 : 60;
          let g, w, h;
          do { g = between(2, p.len < 3 ? 4 : p.len < 7 ? 6 : 15); w = g * between(2, 6); h = g * between(1, 5); } while (w > top || h >= w || (big && h === g && Math.random() < .6));
          const best = gcd(w, h);
          const all = factors(w).concat(factors(h));
          // 一般級：只有一個選項鋪得滿；挑戰級：小的也鋪得滿，但要找最大的
          const list = big ? all : all.concat([5, 7, 8, 9]).filter(v => best % v);
          const wrong = three(best, list, () => { const v = between(2, 16); return big || best % v ? v : 0; });
          const pic = p.level.expert ? '' : floorSVG(w, h);
          return {
            html: `${pic}<span>地板長 <b>${w}</b>、寬 <b>${h}</b><br>${big ? '最大' : ''}用邊長多少的磁磚？</span>`, answer: best, wrong,
            show: v => `<span class="sq">${v}</span>`, answerText: `邊長 ${best}：長排 ${w / best} 塊、寬排 ${h / best} 塊`,
            hint: v => { const bad = [['長', w], ['寬', h]].filter(([, n]) => n % v); return `<span class="duo-row">${triedSVG(w, h, +v)}<span>${bad.length ? `用 <b>${v}</b> 鋪，紅色的地方鋪不到！<br>${bad.map(([t, n]) => v > n ? `${t}只有 ${n}，磁磚太大` : `${t} ${n} ÷ ${v}，還剩 ${n % v}`).join('<br>')}` : `<b>${v}</b> 鋪得滿！可是還有更大的磁磚也鋪得滿<br><small>找長和寬都除得盡的大一點的數</small>`}</span></span>`; },
            why: big ? `長 ${w}${pills(factors(w), GREEN, best)}寬 ${h}${pills(factors(h), ORANGE, best)}兩排都有，最大的是 <b>${best}</b><small>：這就叫做「最大公因數」</small>`
              : `<span class="duo-row">${triedSVG(w, h, best)}<span>長 ${w} ÷ ${best} ＝ ${w / best}<br>寬 ${h} ÷ ${best} ＝ ${h / best}<br>兩邊都剛好，所以用 <b>${best}</b></span></span>`,
          };
        });
      },
    }),

    /* ================= 青蛙池塘：倍數、公倍數 ================= */
    frog: Object.assign({}, common, {
      name: '🐸 呱呱跳跳池', short: '跳跳池', host: 'gua', desc: '青蛙每次跳一樣遠，會跳到哪裡呢？', limit: 45, badge: '準備跳！',
      intro: ['看清楚青蛙一次跳幾格喔。', 'i_frog'], go: ['開始跳！', 'go_frog'],
      levels: [{ label: '簡單・跳到哪一格', start: 1 }, { label: '普通・踩得到嗎', start: 3 }, { label: '挑戰・兩隻碰面', start: 5 }, { label: '高手・三隻碰面', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        quiz(p, () => {
          if (p.len < 3) {
            const step = between(2, p.len === 1 ? 4 : 6), n = between(3, 5);
            return { html: `${lineSVG(Math.max(step * n, 12), [[step, 2, '#4cae4f']])}<span>每次跳 <b>${step}</b> 格，跳 <b>${n}</b> 次到哪裡？</span>`, answer: step * n, wrong: near(step * n, 1), answerText: `${step} × ${n} = ${step * n}`,
              hint: () => `${lineSVG(Math.max(step * n, 12), [[step, n - 1, '#4cae4f']])}<br>跳 ${n - 1} 次到 <b>${step * (n - 1)}</b>，再跳 ${step} 格呢？`,
              why: `${lineSVG(Math.max(step * n, 12), [[step, n, '#4cae4f']])}<br>${step} 格跳 ${n} 次：<b>${step} × ${n} = ${step * n}</b>` };
          }
          if (p.len < 5) {
            const step = between(3, p.len === 3 ? 6 : 9), ans = step * between(3, 9), wrong = three(ans, [], () => { const v = ans + between(-8, 8); return v % step ? v : 0; });
            return { html: `${lineSVG(20, [[step, 2, '#4cae4f']])}<span>從 0 開始，每次跳 <b>${step}</b> 格<br>牠會踩到哪一個？</span>`, answer: ans, wrong, answerText: `${step} × ${ans / step} = ${ans}`,
              hint: v => `<b>${v}</b> ÷ ${step} 還剩 ${v % step}，踩不到！<br>青蛙踩的是：${step}、${step * 2}、${step * 3}…<br><small>找一個除以 ${step} 剛好沒有剩的</small>`,
              why: `<b>${ans} ÷ ${step} = ${ans / step}</b>，剛好沒有剩<br>跳 ${ans / step} 次就踩到了<br><small>踩得到的數，都是 ${step} 的倍數</small>` };
          }
          if (!p.level.expert || p.len < 7) {
            let a, b; do { a = between(2, p.len < 7 ? 6 : 9); b = between(a + 1, p.len < 7 ? 8 : 12); } while (b % a === 0 && Math.random() < .7);
            const m = lcm(a, b);
            return { html: `${lineSVG(24, [[a, 2, '#4cae4f'], [b, 2, '#ff8a4a']])}<span><b style="color:#3a9a3e">綠青蛙跳 ${a} 格</b>，<b style="color:#e8702a">橘青蛙跳 ${b} 格</b><br>第一次碰面在哪裡？</span>`, answer: m, wrong: three(m, [a * b, m + a, m - b, m + b, m * 2, a + b]), answerText: `${a} 和 ${b} 都踩得到 ${m}`,
              hint: v => `${v % a ? `綠青蛙踩不到 ${v}！` : v % b ? `橘青蛙踩不到 ${v}！` : `${v} 都踩得到，可是還有更早碰面的！`}${times(a, m + a, GREEN)}${times(b, m + b, ORANGE)}<small>兩排都有的數，最小是哪一個？</small>`,
              why: `${times(a, m, GREEN, m)}${times(b, m, ORANGE, m)}第一個兩排都有的是 <b>${m}</b><br><small>這就叫做「最小公倍數」</small>` };
          }
          const [a, b, c] = pickOne([[2, 3, 4], [2, 3, 5], [3, 4, 6], [2, 5, 6], [4, 6, 8], [3, 6, 8], [4, 5, 10], [3, 5, 6], [6, 8, 12], [4, 6, 9]]), m = lcm(lcm(a, b), c);
          return { html: `<span>三隻青蛙各跳 <b>${a}</b>、<b>${b}</b>、<b>${c}</b> 格<br>第一次一起碰面在哪裡？</span>`, answer: m, wrong: three(m, [a * b * c, lcm(a, b), lcm(b, c), m * 2, m / 2, m + a].filter(Number.isInteger)), answerText: `三隻都踩得到 ${m}`,
            hint: v => { const no = [a, b, c].find(k => v % k); return `${no ? `跳 ${no} 格的青蛙踩不到 ${v}！` : `${v} 都踩得到，可是還有更早的！`}<br>從跳最遠的開始找，比較快：${times(c, m + c, ORANGE)}<small>哪一個也能被 ${a} 和 ${b} 除盡？</small>`; },
            why: `${times(c, m, ORANGE, m)}<b>${m}</b> ÷ ${a} = ${m / a}，${m} ÷ ${b} = ${m / b}，${m} ÷ ${c} = ${m / c}<br><small>三個都除得盡，而且是最小的</small>` };
        });
      },
    }),

    /* ================= 披薩店：分數 ================= */
    pizza: Object.assign({}, common, {
      name: '🍕 皮皮披薩店', short: '披薩店', host: 'pi', desc: '切披薩、比大小，看誰最會分！', limit: 45, badge: '披薩出爐！',
      intro: ['看清楚切成幾片喔。', 'i_pizza'], go: ['開始切！', 'go_pizza'],
      levels: [{ label: '簡單・還剩多少', start: 1 }, { label: '普通・誰比較大', start: 3 }, { label: '挑戰・一樣大的', start: 5 }, { label: '高手・加加減減', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        quiz(p, () => {
          const any = (lo, hi) => { const n = between(lo, hi); return `${between(1, n - 1)}/${n}`; };
          if (p.len < 3) {
            const n = between(3, p.len === 1 ? 6 : 10), k = between(1, n - 1), ans = `${k}/${n}`;
            return { html: `${pizzaSVG(k, n)}<span>還剩幾分之幾？</span>`, answer: ans, wrong: fracs(ans, () => pickOne([`${between(1, n - 1)}/${n}`, `${k}/${n + between(1, 2)}`, `${Math.max(1, k - 1)}/${n + 1}`, any(3, 10)])), show: frac, answerText: `切 ${n} 片，剩 ${k} 片`,
              hint: () => `<span class="duo-row">${pizzaSVG(k, n, true)}<span>一共切成幾片？寫<b>下面</b><br>還有餡料的幾片？寫<b>上面</b></span></span>`,
              why: `<span class="duo-row">${pizzaSVG(k, n, true)}<span>一共 ${n} 片，還剩 ${k} 片<br>就是 ${frac(ans)}</span></span>` };
          }
          if (p.len < 5) {
            const same = p.len === 3, list = [];
            while (list.length < 4) { const v = same ? `1/${between(2, 10)}` : any(3, 9); if (list.every(o => Math.abs(val(o) - val(v)) > .04)) list.push(v); }
            const ans = list.reduce((a, b) => val(a) > val(b) ? a : b), [a, b] = ans.split('/');
            return { html: '<span>肚子好餓！哪一份披薩<b>最多</b>？</span>', answer: ans, wrong: list.filter(v => v !== ans), show: frac, answerText: `最多的是 ${a}/${b}`,
              hint: () => `<span class="row4">${list.map(v => slice(v)).join('')}</span><small>${same ? '切越多片，每一片就越小！' : '畫出來比比看，哪一份最多？'}</small>`,
              why: `<span class="row4">${list.slice().sort((x, y) => val(y) - val(x)).map(v => slice(v, v === ans ? 'top' : '')).join('')}</span><small>${same ? '都只拿一片：切得越少片，那一片越大' : '從多排到少，最左邊的最多'}</small>` };
          }
          if (p.len < 7) {
            const [a, b] = simple(...any(3, 6).split('/').map(Number)).split('/').map(Number), k = between(2, 4), ans = `${a * k}/${b * k}`;
            return { html: `${pizzaSVG(a, b)}<span>和 ${frac(`${a}/${b}`)} 一樣多的是？</span>`, answer: ans, wrong: fracs(ans, () => pickOne([`${a + k}/${b + k}`, `${a * k}/${b * k + between(1, 2)}`, `${a}/${b * k}`, `${Math.min(a * k + 1, b * k - 1)}/${b * k}`, any(4, 12)])), show: frac, answerText: `上下都乘 ${k}：${ans}`,
              hint: v => `<span class="row4">${slice(`${a}/${b}`)}<b>≠</b>${slice(v)}</span><small>你選的不一樣多。上面和下面要乘<b>同一個數</b></small>`,
              why: `<span class="row4">${slice(`${a}/${b}`)}<b>＝</b>${slice(ans)}</span><small>每片再切成 ${k} 小片：上下都乘 ${k}，還是一樣多</small>` };
          }
          let a, b, c, d, minus, top;
          do { [a, b] = any(2, 6).split('/').map(Number); [c, d] = any(3, 8).split('/').map(Number); minus = Math.random() < .5; top = minus ? a * d - c * b : a * d + c * b; } while (b === d || top <= 0 || top >= b * d);
          const ans = simple(top, b * d), L = lcm(b, d), sumTop = minus ? a * L / b - c * L / d : a * L / b + c * L / d;
          return { html: `<span class="big-word">${frac(`${a}/${b}`)} ${minus ? '−' : '＋'} ${frac(`${c}/${d}`)} ＝ ？</span>`, answer: ans, wrong: fracs(ans, () => pickOne([simple(Math.max(1, minus ? Math.abs(a - c) : a + c), minus ? Math.max(2, Math.abs(b - d)) : b + d), simple(top + 1, b * d), simple(Math.max(1, top - 1), b * d), any(3, 12)])), show: frac, answerText: `答案是 ${ans}`,
              hint: () => `片的大小不一樣，不能直接${minus ? '減' : '加'}！先切成一樣大：<br>${frac(`${a}/${b}`)} ＝ ${frac(`${a * L / b}/${L}`)}　　${frac(`${c}/${d}`)} ＝ ${frac(`${c * L / d}/${L}`)}<br><small>下面一樣了，再算上面就好</small>`,
              why: `先切成一樣大的 ${L} 片：<br>${frac(`${a * L / b}/${L}`)} ${minus ? '−' : '＋'} ${frac(`${c * L / d}/${L}`)} ＝ ${frac(`${sumTop}/${L}`)}${`${sumTop}/${L}` === ans ? '' : ` ＝ ${frac(ans)}`}` };
        });
      },
    }),

    /* ================= 天秤店：代換、方程式的基礎 ================= */
    scale: Object.assign({}, common, {
      name: '⚖️ 平平天秤店', short: '天秤店', host: 'ping', desc: '天秤兩邊一樣重，猜猜是幾顆？', limit: 50, badge: '要平衡喔！',
      intro: ['兩邊要一樣重喔。', 'i_scale'], go: ['開始秤！', 'go_scale'],
      levels: [{ label: '簡單・換草莓', start: 1 }, { label: '普通・拿掉一樣的', start: 3 }, { label: '挑戰・換兩次', start: 5 }, { label: '高手・箱子裡有幾個', start: 7, expert: true }],
      ask(p) {
        p.units = 2;
        const pan = (l, r) => `<span class="pans"><i>${l}</i><em>＝</em><i>${r}</i></span>`;
        quiz(p, () => {
          const S = '🍓', A = pickOne(['🍎', '🍊', '🍐']), M = pickOne(['🍉', '🍍', '🥥']);
          if (p.len < 3) {
            const k = between(2, 4), n = p.len === 1 ? 2 : between(2, 4);
            return { html: `${pan(A, S.repeat(k))}<span>${A.repeat(n)} 等於幾顆 ${S}？</span>`, answer: k * n, wrong: near(k * n, 1), answerText: `${n} 個 × ${k} 顆 = ${k * n} 顆`,
              hint: () => `${`<span class="swap">${A} → ${S.repeat(k)}</span>`.repeat(n)}<br><small>每一個 ${A} 都換成 ${S}，再數一數</small>`,
              why: `${`<span class="swap">${S.repeat(k)}</span>`.repeat(n)}<br>${n} 個，每個換 ${k} 顆：<b>${n} × ${k} = ${n * k}</b>` };
          }
          if (p.len < 5) {
            const n = between(2, 3), k = between(2, 3), extra = p.len === 3 ? 0 : between(1, 3);
            return { html: `${pan(A.repeat(n) + S.repeat(extra), S.repeat(n * k + extra))}<span>1 個 ${A} 等於幾顆 ${S}？</span>`, answer: k, wrong: three(k, [k + 1, k + 2, k - 1, n * k, n * k + extra]), answerText: extra ? `兩邊先各拿掉 ${extra} 顆，再分給 ${n} 個` : `${n * k} 顆分給 ${n} 個`,
              hint: () => `${extra ? `兩邊都拿掉 ${extra} 顆 ${S}，還是一樣重：<br>` : ''}${pan(A.repeat(n), S.repeat(n * k))}<small>現在把 ${S} 平分給 ${n} 個 ${A}</small>`,
              why: `${extra ? `先兩邊都拿掉 ${extra} 顆，剩 ${n * k} 顆<br>` : ''}${n * k} 顆平分給 ${n} 個：<b>${n * k} ÷ ${n} = ${k}</b>${pan(A, S.repeat(k))}` };
          }
          if (p.len < 7) {
            const a = between(2, 4), b = between(2, 5), n = p.len === 5 ? 1 : 2;
            return { html: `${pan(M, A.repeat(a))}${pan(A, S.repeat(b))}<span>${M.repeat(n)} 等於幾顆 ${S}？</span>`, answer: n * a * b, wrong: three(n * a * b, [a + b, n * (a + b), a * b + a, a * b + b, a * b * 2, a * b - 1]), answerText: `${n > 1 ? n + ' × ' : ''}${a} × ${b} = ${n * a * b}`,
              hint: () => `先把 ${M} 換成 ${A}，再把每個 ${A} 換成 ${S}：<br>${M} ＝ ${`<span class="swap">${S.repeat(b)}</span>`.repeat(a)}<br><small>${n > 1 ? `這是 1 個 ${M}，題目問 ${n} 個喔` : '數數看一共幾顆'}</small>`,
              why: `1 個 ${M} ＝ ${a} 個 ${A}，每個 ${A} ＝ ${b} 顆 ${S}<br>1 個 ${M}：<b>${a} × ${b} = ${a * b}</b>${n > 1 ? `<br>${n} 個 ${M}：<b>${n} × ${a * b} = ${n * a * b}</b>` : ''}` };
          }
          const x = between(2, 12);
          if (p.len === 7) { const a = between(2, 5), b = between(1, 12); return { html: `${pan(`📦×${a}　＋ ${b}`, a * x + b)}<span>一個 📦 是多少？</span>`, answer: x, wrong: near(x, 1), answerText: `(${a * x + b} − ${b}) ÷ ${a} = ${x}`,
            hint: v => `放 <b>${v}</b> 試試：${a} × ${v} ＋ ${b} ＝ ${a * v + b}，不是 ${a * x + b}<br>兩邊都拿掉 ${b}：${pan(`📦×${a}`, a * x)}<small>再平分成 ${a} 份</small>`,
            why: `兩邊都拿掉 ${b}：📦×${a} ＝ ${a * x}<br>平分成 ${a} 份：<b>${a * x} ÷ ${a} = ${x}</b><br><small>檢查：${a} × ${x} ＋ ${b} ＝ ${a * x + b} ✔</small>` }; }
          if (p.len === 8) { const c = between(1, 3), a = c + between(1, 4), b = between(1, 9); return { html: `${pan(`📦×${a}　＋ ${b}`, `📦×${c}　＋ ${(a - c) * x + b}`)}<span>一個 📦 是多少？</span>`, answer: x, wrong: near(x, 1), answerText: `兩邊先各拿掉 ${c} 個 📦`,
            hint: v => `放 <b>${v}</b> 試試：左邊 ${a * v + b}，右邊 ${c * v + (a - c) * x + b}，不平！<br>兩邊都拿掉 ${c} 個 📦：${pan(`📦${a - c > 1 ? `×${a - c}` : ''}　＋ ${b}`, (a - c) * x + b)}`,
            why: `兩邊都拿掉 ${c} 個 📦，再都拿掉 ${b}：<br>📦${a - c > 1 ? `×${a - c}` : ''} ＝ ${(a - c) * x}${a - c > 1 ? `，所以 <b>📦 ＝ ${x}</b>` : ''}<br><small>檢查：左邊 ${a * x + b}，右邊 ${c * x + (a - c) * x + b} ✔</small>` }; }
          const y = between(1, x - 1), sum = x + y;
          return { html: `${pan('📦 ＋ 🎁', sum)}${pan('📦 − 🎁', x - y)}<span>一個 📦 是多少？</span>`, answer: x, wrong: near(x, 1), answerText: `(${sum} + ${x - y}) ÷ 2 = ${x}`,
            hint: v => `📦 放 <b>${v}</b>，🎁 就要是 ${sum - v}，可是 ${v} − ${sum - v} 不是 ${x - y}<br><small>兩個天秤加在一起，🎁 一加一減就不見了：</small>${pan('📦×2', `${sum} ＋ ${x - y}`)}`,
            why: `兩個天秤加在一起：📦×2 ＝ ${sum} ＋ ${x - y} ＝ ${sum + x - y}<br><b>📦 ＝ ${x}</b>，🎁 ＝ ${y}<br><small>檢查：${x} ＋ ${y} ＝ ${sum}，${x} − ${y} ＝ ${x - y} ✔</small>` };
        });
      },
    }),
  });
})();

/* ================= 禮物店：不計時的公因數闖關 =================
   原則：先動手分、自己發現，最後才告訴孩子「這個就叫公因數」。 */
const LAB = [
  { id: 1, ask: q => `有 ${q.a} 塊餅乾，分給幾個朋友會<b>剛好分完</b>？找出 ${q.goal.length} 種！`, sets: [[6], [8], [10]], say: '點數字，看看分給幾個人會剛好分完！',
    reveal: q => `能把 ${q.a} 剛好分完的數，就叫做 ${q.a} 的<b>「因數」</b>。<br>${q.goal.join('、')} 都是！`, voice: '你發現了！能剛好分完的數，就叫做因數！' },
  { id: 2, ask: q => `哪兩個數字<b>手牽手相乘</b>會變成 ${q.a}？幫大家都找到朋友！`, sets: [[12], [18], [20]], say: '點兩個數字，乘起來剛剛好，它們就是好朋友！',
    reveal: q => `因數都是<b>一對一對</b>的！<br>從 1 開始一對一對找，就不會漏掉。`, voice: '因數都是一對一對的，這樣找就不會漏掉！' },
  { id: 3, ask: q => `${q.a} 塊餅乾和 ${q.b} 顆糖，每一袋都要<b>裝得一樣</b>。可以裝幾袋？找出 ${q.goal.length} 種！`, sets: [[6, 9], [8, 12], [12, 18]], say: '餅乾和糖果，兩種都要剛好分完喔！',
    reveal: q => `${q.goal.join('、')}，<b>兩邊都分得完</b>！<br>這種兩邊「共同」的因數，就叫做<b>「公因數」</b>。`, voice: '兩邊都分得完的數，就叫做公因數！' },
  { id: 4, ask: q => `${q.a} 塊餅乾和 ${q.b} 顆糖，每袋一樣。朋友來好多，<b>最多</b>可以裝幾袋？`, sets: [[8, 12], [12, 18], [20, 30]], say: '朋友越多越好玩！最多可以裝幾袋呢？',
    reveal: q => `最多 ${q.goal.at(-1)} 袋！<br>公因數裡面<b>最大的那一個</b>，就叫做<b>「最大公因數」</b>。`, voice: '公因數裡面最大的那一個，就叫做最大公因數！' },
  { id: 5, ask: q => `${q.a} 和 ${q.b} 的<b>最大公因數</b>是多少？`, sets: [[8, 12], [12, 18], [15, 20], [16, 24], [18, 27], [14, 21], [20, 30], [24, 36], [9, 12], [10, 15]], say: '這次沒有餅乾了，在心裡分分看！',
    reveal: () => `學校的題目，其實就是在問：<br><b>「最多可以裝幾袋？」</b>你已經會了！`, voice: '你好厲害！學校的題目，你也會了！' },
];

function labStart() {
  run++; show('game'); portrait(); round = 0;
  const s = store.setup[0], who = record(keyOf(s, 0)), ch = LAB[labLevel('gift')];
  const sets = ch.id === 5 ? shuffle(ch.sets.slice()).slice(0, 4) : ch.sets;
  const doll = () => Dolls.kid(s.doll, wearOf(s, 0));
  const guests = shuffle(Array.from({ length: Dolls.count }, (_, i) => i).filter(i => i !== s.doll));
  let no = 0;
  const before = shopStars('gift', keyOf(s, 0));
  const box = $('game'); 
  const pics = (icon, n) => `<i>${icon}</i>`.repeat(n);

  function problem() {
    round++; // 讓上一題的延遲動作作廢
    const [a, b] = sets[no];
    const q = { a, b, goal: b ? factors(gcd(a, b)) : factors(a) }, found = [];
    let wrongs = 0, busy = false, picked = null;
    $('round').textContent = `派對 ${no + 1} / ${sets.length}`;
    box.innerHTML = `<div class="lab"><div class="lab-ask">${ch.ask(q)}</div>
      <div class="lab-play"></div>
      <div class="lab-tip"></div>
      <div class="lab-nums"></div>
      <div class="lab-foot"><img src="${doll()}" alt=""><div class="shelf"></div><div class="guests">${guests.slice(0, no).map(g => `<img src="${Dolls.kid(g)}" alt="">`).join('')}</div></div></div>`;
    const play = box.querySelector('.lab-play'), tip = box.querySelector('.lab-tip'), nums = box.querySelector('.lab-nums'), shelf = box.querySelector('.shelf');
    if (!no) say(ch.say, 'lab' + ch.id);
    Reader.add(box.querySelector('.lab'), box.querySelector('.lab-ask'));
    const me = box.querySelector('.lab-foot>img');
    const face = mood => { me.src = Dolls.kid(s.doll, wearOf(s, 0), mood); later(1400, () => me.src = doll()); };
    const drawShelf = () => shelf.innerHTML = ch.id >= 4 ? '' : `找到了 ${found.length} / ${ch.id === 2 ? q.goal.length / 2 : q.goal.length}　` + found.map(f => `<b>${f}</b>`).join('');
    const table = () => play.innerHTML = `<div class="table">${pics('🍪', a)}</div>${b ? `<div class="table">${pics('🍬', b)}</div>` : ''}`;
    const bad = () => { wrongs++; buzz(); face('sad'); };
    const hint = right => { if (wrongs >= 3 && wrongs % 2) nums.querySelector(`[data-n="${right}"]`)?.classList.add('hint'); };

    function solved() {
      busy = true; ding(); face('cheer');
      const r = record(keyOf(s, 0)); r.stars += 2; addShop('gift', keyOf(s, 0), 2); save();
      const g = document.createElement('img'); g.src = Dolls.kid(guests[no], {}, 'cheer'); g.className = 'new'; box.querySelector('.guests').appendChild(g);
      nums.innerHTML = `<button class="go">${no + 1 < sets.length ? '🎉 下一場派對' : '🎉 完成了！'}</button>`;
      nums.firstChild.addEventListener('click', () => { no++; no < sets.length ? problem() : finale(q); });
    }

    /* 分東西：一個一個發，剩下的會掉出來 */
    function deal(n) {
      busy = true;
      nums.querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.n === n));
      tip.textContent = '分分看…'; tip.className = 'lab-tip';
      play.innerHTML = `<div class="bags">${Array.from({ length: n }, () => `<div class="bag"><span></span>${b ? '🎁' : '🧒'}</div>`).join('')}</div><div class="left"></div>`;
      const bags = [...play.querySelectorAll('.bag span')], left = play.querySelector('.left');
      const seq = [];
      for (const [icon, total] of [['🍪', a], ['🍬', b || 0]]) { const full = total - total % n; for (let i = 0; i < total; i++) seq.push([icon, i < full ? i % n : -1]); }
      const gap = Math.min(110, 1700 / seq.length);
      seq.forEach(([icon, to], i) => later(200 + i * gap, () => {
        (to < 0 ? left : bags[to]).insertAdjacentHTML('beforeend', `<i>${icon}</i>`);
        if (i % 2 === 0) beep(to < 0 ? 200 : 420 + (i % 8) * 40, .06, 0, 'sine', .1);
      }));
      later(500 + seq.length * gap, () => {
        busy = false;
        const ra = a % n, rb = b ? b % n : 0;
        if (ra || rb) {
          const rest = [ra && `${ra} 塊餅乾`, rb && `${rb} 顆糖`].filter(Boolean).join('和');
          left.insertAdjacentHTML('afterbegin', '😢 ');
          tip.innerHTML = `還多出 <b>${rest}</b>，分不完！換一個數字試試`; tip.classList.add('no');
          bad(); say('哎呀，有多出來的，分不完！', 'lab_left');
          hint(ch.id === 4 ? q.goal.at(-1) : q.goal.find(f => !found.includes(f)));
          return;
        }
        play.querySelectorAll('.bag').forEach(x => x.classList.add('happy'));
        const each = `每${b ? '袋' : '人'} ${a / n} 塊餅乾${b ? `、${b / n} 顆糖` : ''}`;
        if (ch.id === 4 && n < q.goal.at(-1)) {
          wrongs++; beep(660, .15); tip.innerHTML = `${n} 袋，${each}，可以！<b>可是還能再多喔</b>`; tip.classList.add('ok');
          say('可以！可是還能再多喔！', 'lab_more'); hint(q.goal.at(-1)); return;
        }
        const again = found.includes(n);
        tip.innerHTML = again ? `${n} 已經找到囉，再找別的！` : `${n} ${b ? '袋' : '個人'}，${each}，<b>剛好分完！</b>`; tip.classList.add('ok');
        if (again) return;
        wrongs = 0; found.push(n); found.sort((x, y) => x - y); drawShelf();
        nums.querySelector(`[data-n="${n}"]`).classList.add('done');
        if (ch.id === 4 || found.length === q.goal.length) { say('剛好分完！', 'lab_ok'); solved(); }
        else { ding(); face('cheer'); say('剛好分完！', 'lab_ok'); }
      });
    }

    /* 配對：排成長方形給孩子看 */
    function pair(n, btn) {
      if (picked === null) { picked = n; btn.classList.add('on'); beep(520, .1); return; }
      const first = picked; picked = null;
      nums.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
      if (first === n) return;
      const [x, y] = [Math.min(first, n), Math.max(first, n)], m = x * y;
      if (m !== a) { tip.innerHTML = `${x} × ${y} = ${m}，${m > a ? '太多了！' : '太少了！'}`; tip.className = 'lab-tip no'; bad(); if (wrongs >= 3) { const f = q.goal.find(v => !found.some(t => t.split('×').includes(String(v)))); hint(f); } return; }
      play.innerHTML = `<div class="grid" style="--n:${y}">${pics('🍪', a)}</div>`;
      tip.innerHTML = `${x} 排，每排 ${y} 塊：<b>${x} × ${y} = ${a}</b> 好朋友！`; tip.className = 'lab-tip ok';
      for (const v of [x, y]) { const t = nums.querySelector(`[data-n="${v}"]`); t.disabled = true; t.classList.add('done'); t.classList.remove('hint'); }
      wrongs = 0; found.push(`${x}×${y}`); drawShelf(); ding(); face('cheer');
      if (found.length === q.goal.length / 2) solved();
    }

    /* 課本題：答錯就把兩邊的因數攤開來看 */
    function exam(n) {
      const g = q.goal.at(-1);
      if (n === g) { tip.innerHTML = `對！最多可以裝 <b>${g}</b> 袋`; tip.className = 'lab-tip ok'; showLists(); return solved(); }
      const fits = a % n === 0 && b % n === 0;
      tip.innerHTML = fits ? `${n} 兩邊都分得完，<b>可是還有更大的！</b>` : `${n} 沒辦法把兩邊都分完，看看上面的因數`; tip.className = 'lab-tip no';
      nums.querySelector(`[data-n="${n}"]`).disabled = true; showLists(); bad();
    }
    const showLists = () => play.innerHTML = [a, b].map(v => `<div class="facts"><b>${v}</b>${factors(v).map(f => `<i class="${q.goal.includes(f) ? 'both' : ''}">${f}</i>`).join('')}</div>`).join('') + '<small>黃色的是兩邊都有的</small>';

    let options;
    if (ch.id === 2) options = shuffle([...q.goal, ...shuffle([5, 7, 8, 11, 13].filter(v => a % v)).slice(0, 2)]);
    else if (ch.id === 5) {
      const g = q.goal.at(-1), set = new Set([g]);
      for (const v of shuffle([...q.goal.slice(1, -1), ...factors(a), ...factors(b)].filter(v => v > 1))) if (set.size < 4) set.add(v);
      for (let v = 2; set.size < 4; v++) set.add(v);
      options = [...set].sort((x, y) => x - y);
    } else options = Array.from({ length: Math.min(12, b ? Math.min(a, b) : a) }, (_, i) => i + 1);
    nums.innerHTML = options.map(n => `<button data-n="${n}">${n}</button>`).join('');
    nums.querySelectorAll('button').forEach(x => press(x, () => {
      if (busy) return; const n = +x.dataset.n;
      x.classList.remove('hint'); ch.id === 2 ? pair(n, x) : ch.id === 5 ? exam(n) : deal(n);
    }));
    drawShelf();
    if (ch.id === 5) play.innerHTML = `<div class="huge">${a}　和　${b}</div>`; else table();
    tip.textContent = ch.id === 2 ? '點兩個數字試試看' : ch.id === 5 ? '想一想：最多可以裝幾袋？' : '點一個數字，馬上分給你看';
    window.labDebug = { q, ch: ch.id, found, busy: () => busy };
  }

  /* 過關：這時候才說出名字 */
  function finale(q) {
    round++; fanfare();
    const first = (who.lab || 0) < ch.id, had = new Set(Wardrobe.owned(who));
    who.lab = Math.max(who.lab || 0, ch.id); who.stars += 4; addShop('gift', keyOf(s, 0), 4); labDone('gift');
    const got = Wardrobe.owned(who).filter(x => !had.has(x));
    who.wear = who.wear || {};
    for (const x of got) if (!who.wear[x.slot] || x.lab) who.wear[x.slot] = x.id;
    save();
    $('round').textContent = '';
    box.innerHTML = `<div class="lab final"><h1>🎊 派對成功！</h1><div class="party"><img class="me" src="${Dolls.kid(s.doll, wearOf(s, 0), 'cheer')}" alt="">${guests.slice(0, sets.length).map(g => `<img src="${Dolls.kid(g, { head: 'party' }, 'cheer')}" alt="">`).join('')}</div>
      <div class="secret"><small>💡 小祕密</small><p>${ch.reveal(q)}</p></div>
      ${got.length ? `<p>🎁 拿到新寶物：<b>${got.map(x => x.name).join('、')}</b></p>` : first ? '<p>⭐ 第一次完成這一關！</p>' : ''}
      <div class="big">${ch.id < 5 ? '<button class="go" data-go="next">下一關 ➜</button>' : ''}<button data-go="again">再玩一次</button><button data-go="map">🗺️ 回地圖</button></div></div>`;
    say(ch.voice, 'lab_r' + ch.id);
    box.querySelectorAll('[data-go]').forEach(x => x.addEventListener('click', () => {
      if (x.dataset.go === 'map') { grew = '禮物店'; stampCheck('gift', keyOf(s, 0), before); return home(); }
      if (x.dataset.go === 'next') setLabLevel('gift', ch.id);
      labStart();
    }));
  }
  problem();
}
