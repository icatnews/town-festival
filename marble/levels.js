/* 關卡產生器：同一個編號永遠產生同一關。單位＝一格。 */
(function (g) {
  const WALL = 0.07, R = 0.25, HOLE = 0.27, CATCH = 0.2, BUMP = 0.13;
  // [欄, 列, 打通比例, 死路的洞, 路上的洞, 中途存檔]
  const TABLE = [
    [4,6,.10,0,0],[4,6,.10,2,0],[5,7,.15,3,0],[5,7,.10,4,0],[5,8,.10,5,1],
    [5,8,.15,6,1],[6,9,.10,6,1],[6,9,.10,7,2],[6,9,.10,8,2],[7,10,.08,9,3,1],
    [6,9,.20,8,3],[6,10,.10,9,3],[7,10,.10,10,3],[7,10,.10,11,4],[7,11,.10,12,4],
    [7,11,.08,13,4],[7,11,.10,13,5],[8,12,.08,14,5],[8,12,.08,15,6],[8,12,.06,16,7,1],
    // 第 2 章・森林
    [5,8,.10,3,0,0,{stars:3}],            [6,9,.10,5,1,0,{stars:3}],
    [5,8,.15,3,0,0,{stars:3,bump:4}],     [6,9,.12,4,1,0,{stars:3,bump:7}],
    [5,8,0,3,0,0,{stars:3,key:1}],        [6,9,0,5,1,0,{stars:3,key:1}],
    [6,9,.12,5,2,0,{stars:3,mud:8}],      [6,9,.12,5,1,0,{stars:3,wind:8}],
    [6,9,0,5,1,0,{stars:3,portal:1}],     [7,10,0,7,2,1,{stars:3,key:1,bump:5,mud:4}],
    [6,9,.10,9,3,0,{stars:3,clover:1}],   [7,10,.10,11,4,0,{stars:3,clover:1,bump:3}],
    [6,9,.15,4,1,0,{stars:3,bug:3}],      [7,10,.12,6,2,0,{stars:3,bug:4,mud:4}],
    [6,9,.10,4,1,0,{stars:3,night:1}],    [7,10,0,6,2,0,{stars:3,night:1,key:1}],
    [6,10,.10,5,1,0,{stars:3,crack:7}],   [7,10,0,7,2,0,{stars:3,portal:1,wind:6,crack:4}],
    [7,11,0,9,3,0,{stars:3,key:1,bug:3,bump:4,clover:1}],
    [8,12,0,11,4,1,{stars:3,portal:1,bump:5,mud:5,wind:5,crack:4,bug:3,clover:1}],
    // 第 3 章・冰雪
    [6,9,.10,5,2,0,{stars:3,ice:14}],              [7,10,.08,7,3,0,{stars:3,ice:24}],
    [7,10,.10,6,3,0,{stars:3,ice:10,hidden:6}],    [7,10,.08,8,3,0,{stars:3,ice:14,hidden:8}],
    [7,10,.10,6,2,0,{stars:3,ice:10,drift:3}],     [7,10,.08,8,3,0,{stars:3,ice:14,drift:4}],
    [7,10,.10,8,3,0,{stars:3,ice:14,limit:1}],     [7,11,0,8,3,0,{stars:3,ice:14,key:1,limit:1}],
    [7,11,.10,8,3,0,{stars:3,wind:10,ice:12}],     [8,11,0,11,4,1,{stars:3,ice:20,key:1,bump:5,hidden:5}],
    [7,11,.10,10,4,0,{stars:3,ice:30,clover:1}],   [7,11,0,8,3,0,{stars:3,ice:12,portal:1,drift:4}],
    [8,11,.08,10,4,0,{stars:3,ice:16,bug:4,crack:6}], [7,11,.10,8,3,0,{stars:3,ice:16,night:1,hidden:4}],
    [8,11,.08,11,4,1,{stars:3,ice:14,drift:3,limit:1}], [8,12,0,11,4,0,{stars:3,key:1,wind:10,crack:6,ice:12}],
    [8,12,.08,13,6,0,{stars:3,ice:24,hidden:10,clover:1}], [8,12,0,10,4,1,{stars:3,portal:1,bug:5,drift:4,ice:16,limit:1}],
    [8,12,.06,15,7,1,{stars:3,ice:20,hidden:8,drift:5,clover:1}],
    [8,12,0,12,5,1,{stars:3,key:1,ice:20,bump:5,wind:6,crack:5,drift:4,hidden:6,limit:1,clover:1}],
    // 第 4 章・海洋
    [6,9,.10,5,2,0,{stars:3,wind:8}],               [7,10,.10,6,3,0,{stars:3,wind:12}],
    [7,10,.10,6,2,0,{stars:3,whirl:4}],             [7,10,.10,7,3,0,{stars:3,whirl:6,wind:6}],
    [7,10,.10,8,3,0,{stars:3,tide:4}],              [7,10,.08,8,3,0,{stars:3,tide:5,wind:8}],
    [7,11,.10,8,3,0,{stars:3,jelly:4}],             [7,11,.10,8,3,0,{stars:3,jelly:4,whirl:4}],
    [7,11,.10,11,5,0,{stars:3,bubble:1}],           [8,11,0,11,4,1,{stars:3,key:1,tide:4,whirl:4,bug:3}],
    [8,11,.08,10,4,0,{stars:3,bug:5,wind:8}],       [7,11,0,8,3,0,{stars:3,portal:1,whirl:6}],
    [8,11,.08,12,5,0,{stars:3,jelly:3,tide:4,bubble:1}], [8,11,.10,8,3,0,{stars:3,night:1,jelly:4}],
    [8,11,.08,11,4,0,{stars:3,whirl:8,wind:10,limit:1}], [8,12,0,11,4,0,{stars:3,key:1,tide:6,crack:5}],
    [8,12,.08,13,6,0,{stars:3,hidden:6,whirl:5,bubble:1,clover:1}], [8,12,0,10,4,1,{stars:3,portal:1,jelly:4,tide:4,wind:8,limit:1}],
    [8,12,.06,15,7,1,{stars:3,whirl:6,bug:4,bubble:1,clover:1}],
    [8,12,0,12,5,1,{stars:3,key:1,whirl:5,tide:5,jelly:3,bug:3,wind:8,bubble:1,clover:1,limit:1}],
    // 第 5 章・星空
    [6,9,.10,5,2,0,{stars:3,need:1}],                [7,10,.10,6,3,0,{stars:3,need:1,boost:6}],
    [7,10,.10,6,3,0,{stars:3,anti:4}],               [7,10,.10,7,3,0,{stars:3,anti:5,boost:5}],
    [7,10,.10,7,3,0,{stars:3,drift:4}],              [7,11,.10,8,3,0,{stars:3,drift:4,need:1}],
    [7,11,.10,8,3,0,{stars:3,whirl:6}],              [7,11,.08,8,3,0,{stars:3,tide:5,boost:6}],
    [8,11,.10,9,4,0,{stars:3,hidden:6,anti:4}],      [8,11,0,11,4,1,{stars:3,key:1,whirl:4,drift:1,tide:3}],
    [8,11,.10,9,4,0,{stars:3,night:1,need:1}],       [8,11,0,9,3,0,{stars:3,portal:1,anti:5,boost:6}],
    [8,11,.08,11,4,0,{stars:3,crack:6,drift:4,bubble:1}], [8,11,.10,10,4,0,{stars:3,need:1,limit:1,boost:8}],
    [8,12,.08,11,5,0,{stars:3,whirl:6,anti:5,clover:1}], [8,12,0,11,4,0,{stars:3,key:1,tide:6,jelly:3,bug:3}],
    [8,12,.08,12,6,0,{stars:3,need:1,hidden:6,drift:4,bubble:1}], [8,12,0,10,4,1,{stars:3,portal:1,anti:5,whirl:4,limit:1,boost:6}],
    [8,12,.06,14,7,1,{stars:3,need:1,drift:4,whirl:4,tide:3,bubble:1,clover:1}],
    [8,12,0,12,5,1,{stars:3,key:1,need:1,whirl:4,drift:3,tide:3,anti:4,boost:5,hidden:5,bug:2,jelly:2,crack:4,bubble:1,clover:1}]
  ];
  const NAMES = ['第一次傾斜','小心腳下','轉角','四個洞','走窄路','岔路口','繞遠一點','貼著牆走','慢慢來','小考驗',
    '開闊盤面','長廊','左右為難','穩住','深呼吸','步步為營','迷魂陣','大木盒','最後一段','原木大師',
    '撿星星','林間小路','彈彈菇','蘑菇園','鑰匙與柵欄','找鑰匙','爛泥巴','落葉風','樹洞傳送','森林守門人',
    '幸運草','再一次機會','甲蟲散步','甲蟲大街','螢火蟲之夜','夜裡找鑰匙','枯葉陷阱','風與樹洞','深林','森林之王',
    '初雪','溜冰場','看不見的洞','霧裡探路','漂流冰洞','左閃右躲','融冰倒數','趕在融化前','暴風雪','雪人守衛',
    '大冰原','冰下傳送','裂冰甲蟲','極夜','冰河急流','寒風鑰匙','步步驚心','冰封樹洞','暴雪之巔','冰雪之王',
    '下水囉','順流逆流','小漩渦','漩渦群島','潮汐閘門','等退潮','水母來了','水母漂漂','泡泡護身','深海守衛',
    '螃蟹橫行','漩渦隧道','潮間帶','深海夜光','急流漩渦','沉船寶藏','暗礁','海底迷城','怒海','海洋之王',
    '點亮星座','流星跑道','無重力','天旋地轉','流星雨','追星','黑洞','星門','暗物質','太空站',
    '銀河夜航','蟲洞','碎裂小行星','超光速','引力漩渦','外星訪客','獵戶座','時空亂流','宇宙盡頭','星空大師'];

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const DIRS = [[0,-1],[1,0],[0,1],[-1,0]]; // 上右下左

  function maze(cols, rows, braid, rand) {
    const open = Array.from({ length: cols * rows }, () => [false,false,false,false]);
    const seen = new Set([0]), stack = [0];
    const nb = (i, d) => { const x = i % cols + DIRS[d][0], y = (i / cols | 0) + DIRS[d][1]; return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y * cols + x; };
    const link = (i, d) => { open[i][d] = true; open[nb(i, d)][(d + 2) % 4] = true; };
    while (stack.length) {
      const i = stack[stack.length - 1];
      const ds = [0,1,2,3].filter(d => nb(i, d) >= 0 && !seen.has(nb(i, d)));
      if (!ds.length) { stack.pop(); continue; }
      const d = ds[rand() * ds.length | 0]; link(i, d); seen.add(nb(i, d)); stack.push(nb(i, d));
    }
    for (let i = 0; i < cols * rows; i++) for (const d of [1,2]) if (nb(i, d) >= 0 && !open[i][d] && rand() < braid) link(i, d);
    return { open, nb };
  }

  function cellPath(m, n, from) {
    const prev = new Array(n).fill(-2), dist = new Array(n).fill(-1), q = [from]; prev[from] = -1; dist[from] = 0;
    for (let k = 0; k < q.length; k++) for (let d = 0; d < 4; d++) if (m.open[q[k]][d]) {
      const j = m.nb(q[k], d); if (prev[j] === -2) { prev[j] = q[k]; dist[j] = dist[q[k]] + 1; q.push(j); }
    }
    return { prev, dist };
  }

  function segments(m, cols, rows) {
    const s = [[0,0,cols,0],[0,rows,cols,rows],[0,0,0,rows],[cols,0,cols,rows]];
    for (let i = 0; i < cols * rows; i++) {
      const x = i % cols, y = i / cols | 0;
      if (x < cols - 1 && !m.open[i][1]) s.push([x+1,y,x+1,y+1]);
      if (y < rows - 1 && !m.open[i][2]) s.push([x,y+1,x+1,y+1]);
    }
    return s;
  }

  function segDist(px, py, s) {
    const dx = s[2]-s[0], dy = s[3]-s[1];
    const t = Math.max(0, Math.min(1, ((px-s[0])*dx + (py-s[1])*dy) / (dx*dx+dy*dy)));
    return Math.hypot(px - s[0] - dx*t, py - s[1] - dy*t);
  }

  /* 用細格子實際走一遍：球（含半徑）能不能從 a 到 b 而不碰牆、不掉洞 */
  function solve(lv, a, b, extra = [], r = R) {
    const N = 20, W = lv.cols * N + 1, H = lv.rows * N + 1;
    const free = new Uint8Array(W * H).fill(1);
    const block = (x0, y0, x1, y1, rad, test) => {
      for (let y = Math.max(0, Math.floor((y0-rad)*N)); y <= Math.min(H-1, Math.ceil((y1+rad)*N)); y++)
        for (let x = Math.max(0, Math.floor((x0-rad)*N)); x <= Math.min(W-1, Math.ceil((x1+rad)*N)); x++)
          if (test(x/N, y/N)) free[y*W+x] = 0;
    };
    for (const s of lv.walls.concat(extra, lv.planks || [])) block(s[0], s[1], s[2], s[3], WALL + r, (x,y) => segDist(x,y,s) < WALL + r);
    for (const h of lv.holes) block(h[0], h[1], h[0], h[1], CATCH + .04, (x,y) => Math.hypot(x-h[0], y-h[1]) < CATCH + .04);
    for (const h of (lv.cracks || []).concat(lv.hidden || [], lv.whirl || [])) block(h[0], h[1], h[0], h[1], CATCH + .04, (x,y) => Math.hypot(x-h[0], y-h[1]) < CATCH + .04);
    for (const h of lv.bumps || []) block(h[0], h[1], h[0], h[1], BUMP + r, (x,y) => Math.hypot(x-h[0], y-h[1]) < BUMP + r);
    const at = p => Math.round(p[1]*N) * W + Math.round(p[0]*N);
    const start = at(a), end = at(b), prev = new Int32Array(W*H).fill(-2), q = [start]; prev[start] = -1;
    for (let k = 0; k < q.length; k++) {
      const c = q[k]; if (c === end) break;
      for (const d of [-1, 1, -W, W]) { const j = c + d; if (j >= 0 && j < W*H && prev[j] === -2 && free[j]) { prev[j] = c; q.push(j); } }
    }
    if (prev[end] === -2) return null;
    const path = [];
    for (let c = end; c >= 0; c = prev[c]) path.push([(c % W)/N, (c / W | 0)/N]);
    return path.reverse();
  }

  function make(index, custom) {
    const [cols, rows, braid, offN, onN, hasCp, f = {}] = custom ? custom.cfg : TABLE[index];
    if (f.ware !== undefined) return warehouse(f.ware, custom ? custom.seed : WARE_SEEDS[f.ware]);
    const rand = rng(custom ? custom.seed : 9173 + index * 7919), n = cols * rows;
    const m = maze(cols, rows, braid, rand);
    const { prev, dist } = cellPath(m, n, 0);
    // 火山關的終點先放在最下排，做完整個上下翻轉，變成由下往上爬
    const goalCell = f.lava ? [...Array(cols).keys()].map(x => (rows - 1) * cols + x).sort((a, b) => dist[b] - dist[a])[0] : dist.indexOf(Math.max(...dist));
    const onPath = []; for (let c = goalCell; c >= 0; c = prev[c]) onPath.unshift(c);
    const center = c => [c % cols + .5, (c / cols | 0) + .5];
    const lv = { cols, rows, name: custom ? '' : NAMES[index], walls: segments(m, cols, rows), holes: [], cracks: [], bumps: [], stars: [], mud: [], wind: [], bugs: [],
      start: center(0), goal: center(goalCell), cp: null, key: null, gate: null, portal: null, clover: null, night: !!f.night, ice: [], hidden: [], drift: [], whirl: [], tide: [], jelly: [], bubble: null, anti: [], boost: [], sand: [], tramp: [], disc: [], storm: !!f.storm, torch: !!f.torch, mags: [], swaps: [], paint: [], stubs: [], shrink: [], grow: [], heavy: null, doors: [], toggles: [], notes: [], hear: !!f.hear, strict: !!f.strict, crates: [], pits: [], need: !!f.need, limit: f.limit ? Math.round(cols * rows * .9 + 20) : 0 };
    let cpCell = -1;
    if (hasCp) { cpCell = onPath[f.key || f.portal ? Math.round(onPath.length * .75) : onPath.length >> 1]; lv.cp = center(cpCell); }
    const used = new Set([0, goalCell, onPath[1]]);
    if (hasCp) used.add(cpCell);

    // 鑰匙柵欄／樹洞：在路中間擋一道，起點這一側另外找地方放鑰匙或入口（這些關卡沒有打通，只有一條路）
    let side = null;
    if (f.key || f.portal) {
      const k = onPath.length * .55 | 0, c1 = onPath[k], c2 = onPath[k + 1];
      const x1 = c1 % cols, y1 = c1 / cols | 0, x2 = c2 % cols, y2 = c2 / cols | 0;
      const seg = x1 !== x2 ? [Math.max(x1,x2), y1, Math.max(x1,x2), y1 + 1] : [x1, Math.max(y1,y2), x1 + 1, Math.max(y1,y2)];
      const d = [0,1,2,3].find(d => m.nb(c1, d) === c2);
      m.open[c1][d] = false; m.open[c2][(d + 2) % 4] = false;
      side = cellPath(m, n, 0).dist;
      const before = new Set(onPath.slice(0, k + 1));
      const spot = [...Array(n).keys()].filter(c => c && side[c] >= 0 && !before.has(c)).sort((a, b) => side[b] - side[a])[0]
        ?? onPath[Math.max(1, k - 1)];
      used.add(spot); used.add(c1); used.add(c2);
      if (f.key) { lv.gate = seg; lv.key = center(spot); }
      else { lv.walls.push(seg); lv.portal = { a: center(spot), b: center(c2) }; }
    }
    if (f.twin) {                                 // 第二顆珠子從右上角出發，有自己的終點
      const c2 = cols - 1, far = cellPath(m, n, c2).dist;
      const g2 = [...Array(n).keys()].filter(c => c !== goalCell && c !== 0 && c !== c2).sort((a, b) => far[b] - far[a])[0];
      lv.start2 = center(c2); lv.goal2 = center(g2); used.add(c2); used.add(g2);
    }
    if (f.triple) {                                // 第三顆從左下角出發
      const c3 = (rows - 1) * cols, far = cellPath(m, n, c3).dist;
      const g3 = [...Array(n).keys()].filter(c => !used.has(c) && c !== c3).sort((a, b) => far[b] - far[a])[0];
      lv.start3 = center(c3); lv.goal3 = center(g3); used.add(c3); used.add(g3);
    }
    if (f.plates) {                                // 兩道顏色門：自己路上的踏板打開「對方」的門
      const route_ = (from, to) => { const pv = cellPath(m, n, from).prev; const p = []; for (let c = to; c >= 0; c = pv[c]) p.unshift(c); return p; };
      const cellOf = p => (p[1] - .5) * cols + p[0] - .5;
      const paths = [onPath, route_(cols - 1, cellOf(lv.goal2))];
      lv.gates = []; lv.plates = [];
      paths.forEach((p, i) => {
        const k = Math.max(1, Math.min(p.length - 2, Math.round(p.length * .65))), c1 = p[k], c2 = p[k + 1];
        const x1 = c1 % cols, y1 = c1 / cols | 0, x2 = c2 % cols, y2 = c2 / cols | 0;
        lv.gates[i] = x1 !== x2 ? [Math.max(x1,x2), y1, Math.max(x1,x2), y1 + 1] : [x1, Math.max(y1,y2), x1 + 1, Math.max(y1,y2)];
        const pc = p[Math.max(1, Math.round(p.length * .3))]; lv.plates[i] = center(pc); used.add(pc);
      });
    }
    if (f.size) lv.radius = [.32, .18];
    if (f.magnet) lv.magnet = f.magnet;
    if (f.mirror) lv.mirror = true;
    const shut = lv.gate ? [lv.gate] : [];
    const legs = () => {
      const l = lv.key ? [[lv.start, lv.key, shut], [lv.key, lv.goal, []]]
        : lv.portal ? [[lv.start, lv.portal.a, []], [lv.portal.b, lv.goal, []]] : [[lv.start, lv.goal, []]];
      if (lv.start2) l.push([lv.start2, lv.goal2, []]);
      if (lv.start3) l.push([lv.start3, lv.goal3, []]);
      if (lv.radius) { l[0][3] = lv.radius[0]; l[1][3] = lv.radius[1]; }
      if (lv.cp) l.push([lv.portal ? lv.portal.b : lv.start, lv.cp, []], [lv.cp, lv.goal, []]);
      return l;
    };
    const passable = () => legs().every(([a, b, e, r]) => solve(lv, a, b, e, r)) && lv.notes.every(p => solve(lv, lv.start, p)) && lv.toggles.concat(lv.shrink, lv.grow, lv.heavy ? [lv.heavy] : []).every(p => solve(lv, lv.start, p)) && lv.stars.every(p => [lv.start, lv.portal && lv.portal.b].some(a => a && solve(lv, a, p)));
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand() * (i+1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    // 洞靠著有牆的那一側放，留一條路讓球閃過去
    const place = (c, list = lv.holes, off = .2) => {
      const walls = [0,1,2,3].filter(d => !m.open[c][d]);
      if (!walls.length) return false;
      const [x, y] = center(c); let hx = x, hy = y;
      const v = walls.find(d => d % 2 === 0), h = walls.find(d => d % 2 === 1), pick = [];
      if (v !== undefined) pick.push(v);
      if (h !== undefined) pick.push(h);
      for (const d of pick) { hx += DIRS[d][0] * off; hy += DIRS[d][1] * off; }
      list.push([hx, hy]);
      const ok = passable();
      if (!ok) list.pop(); else used.add(c);
      return ok;
    };
    if (f.notes) {                                 // 音符：放在死路裡，路過不會誤觸
      const ends = shuffle([...Array(n).keys()].filter(c => !used.has(c) && m.open[c].filter(Boolean).length === 1));
      for (const c of ends.concat(shuffle([...Array(n).keys()].filter(c => !used.has(c) && !ends.includes(c))))) {
        if (lv.notes.length >= f.notes) break;
        if (solve(lv, lv.start, center(c))) { lv.notes.push(center(c)); used.add(c); }
      }
    }
    const set = new Set(onPath);
    const between = (c1, c2) => { const x1 = c1 % cols, y1 = c1 / cols | 0, x2 = c2 % cols, y2 = c2 / cols | 0;
      return x1 !== x2 ? [Math.max(x1,x2), y1, Math.max(x1,x2), y1 + 1] : [x1, Math.max(y1,y2), x1 + 1, Math.max(y1,y2)]; };
    // 這一格是從路上第幾步岔出去的
    const attach = c => { while (c >= 0 && !set.has(c)) c = prev[c]; return onPath.indexOf(c); };
    const spur = (lo, hi) => [...Array(n).keys()].filter(c => !used.has(c) && !set.has(c) && attach(c) >= lo && attach(c) <= hi)
      .sort((a, b) => (m.open[a].filter(Boolean).length === 1 ? 0 : 1) - (m.open[b].filter(Boolean).length === 1 ? 0 : 1) || dist[b] - dist[a])[0];
    const L = onPath.length - 1, step_ = q => Math.max(1, Math.min(L - 1, Math.round(L * q)));
    if (f.scale) {                                 // 縮小點 → 窄門 → 變大點；最後要用大球壓下重量鈕
      const put = (list, q) => { let k = step_(q); while (k < L - 1 && used.has(onPath[k])) k++; list.push(center(onPath[k])); used.add(onPath[k]); return k; };
      const spans = f.scale > 1 ? [[.08, .36], [.46, .74]] : [[.15, .7]];
      let last = 0;
      for (const [a, b] of spans) {
        const i = put(lv.shrink, a), j = put(lv.grow, b); last = j;
        const gates = j - i > 5 ? [i + Math.round((j - i) * .33), i + Math.round((j - i) * .67)] : [i + j >> 1];
        for (const k of gates) {
          const [x1, y1, x2, y2] = between(onPath[k], onPath[k + 1]), q = .21;
          lv.stubs.push([x1, y1, x1 + (x2 - x1) * q, y1 + (y2 - y1) * q], [x2 - (x2 - x1) * q, y2 - (y2 - y1) * q, x2, y2]);
        }
      }
      let c = spur(last + 1, L);
      if (c === undefined) c = onPath.slice(last + 1, -1).find(c => !used.has(c));
      if (c === undefined) c = goalCell;
      lv.heavy = center(c); used.add(c);
    }
    if (f.doors) {                                 // 紅藍門排在路上，每一段都有自己的切換鈕
      let lo = 0;
      for (let i = 0; i < f.doors; i++) {
        const k = step_((i + 1) / (f.doors + .6));
        let c = spur(lo, k);
        if (c === undefined) c = onPath.slice(Math.max(2, lo + 1), k + 1).find(c => !used.has(c));
        if (c === undefined) continue;
        lv.toggles.push(center(c)); used.add(c);
        lv.doors.push({ s: between(onPath[k], onPath[k + 1]), c: lv.doors.length % 2 });
        lo = k + 1;
      }
    }
    let need = onN; for (const c of shuffle(onPath.slice(2, -1))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    need = offN; for (const c of shuffle([...Array(n).keys()].filter(c => !set.has(c)))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    // 死路不夠放時，改放在路上
    for (const c of shuffle(onPath.slice(2, -1))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    // 第 2 章的花樣
    const free = () => shuffle([...Array(n).keys()].filter(c => !used.has(c)));
    const scatter = (count, fn) => { for (const c of free()) { if (count <= 0) break; if (fn(c)) count--; } };
    const reach = p => [lv.start, lv.portal && lv.portal.b].some(a => a && solve(lv, a, p, []));
    if (f.stars) {
      const ends = free().sort((a, b) => m.open[a].filter(Boolean).length - m.open[b].filter(Boolean).length);
      for (const c of ends) { if (lv.stars.length >= f.stars) break; if (reach(center(c))) { lv.stars.push(center(c)); used.add(c); } }
    }
    if (f.clover) for (const c of onPath.slice(2)) if (!used.has(c)) { lv.clover = center(c); used.add(c); break; }
    scatter(f.bump || 0, c => place(c, lv.bumps, .26));
    scatter(f.crack || 0, c => place(c, lv.cracks, .18));
    scatter(f.mud || 0, c => { lv.mud.push([c % cols, c / cols | 0]); used.add(c); return true; });
    if (f.hidden) scatter(f.hidden, c => place(c, lv.hidden));
    // 漂流冰洞：在走道裡左右漂，漂到一邊時從另一邊過
    if (f.drift) scatter(f.drift, c => {
      const o = m.open[c], across = o[0] && o[2] && !o[1] && !o[3] ? [1, 0] : o[1] && o[3] && !o[0] && !o[2] ? [0, 1] : null;
      if (!across) return false;
      const [x, y] = center(c); lv.drift.push({ x, y, dx: across[0], dy: across[1], phase: rand() * 6.28 }); used.add(c); return true;
    });
    scatter(f.wind || 0, c => {
      const d = [0,1,2,3].filter(d => m.open[c][d]); if (!d.length) return false;
      lv.wind.push([c % cols, c / cols | 0, ...DIRS[d[rand() * d.length | 0]]]); used.add(c); return true;
    });
    if (f.ice) for (const c of shuffle([...Array(n).keys()].filter(c => c && c !== goalCell)).slice(0, f.ice)) lv.ice.push([c % cols, c / cols | 0]);
    if (f.whirl) scatter(f.whirl, c => place(c, lv.whirl));
    if (f.bubble) for (const c of onPath.slice(3)) if (!used.has(c)) { lv.bubble = center(c); used.add(c); break; }
    // 潮汐閘門：裝在路上的格子之間，會定時開關
    if (f.tide) for (const k of shuffle([...Array(onPath.length - 3).keys()].map(k => k + 2))) {
      if (lv.tide.length >= f.tide) break;
      const c1 = onPath[k], c2 = onPath[k + 1]; if (c2 === undefined) continue;
      const x1 = c1 % cols, y1 = c1 / cols | 0, x2 = c2 % cols, y2 = c2 / cols | 0;
      if (lv.portal && !m.open[c1].some((o, d) => o && m.nb(c1, d) === c2)) continue;
      lv.tide.push({ s: x1 !== x2 ? [Math.max(x1,x2), y1, Math.max(x1,x2), y1 + 1] : [x1, Math.max(y1,y2), x1 + 1, Math.max(y1,y2)], phase: rand() * 6.28 });
    }
    if (f.jelly) scatter(f.jelly, c => {
      const o = m.open[c], across = o[0] && o[2] && !o[1] && !o[3] ? [1, 0] : o[1] && o[3] && !o[0] && !o[2] ? [0, 1] : null;
      if (!across) return false;
      const [x, y] = center(c); lv.jelly.push({ x, y, dx: across[0], dy: across[1], phase: rand() * 6.28 }); used.add(c); return true;
    });
    if (f.anti) scatter(f.anti, c => { lv.anti.push([c % cols, c / cols | 0]); used.add(c); return true; });
    if (f.boost) scatter(f.boost, c => {
      const d = [0,1,2,3].filter(d => m.open[c][d]); if (!d.length) return false;
      lv.boost.push([c % cols, c / cols | 0, ...DIRS[d[rand() * d.length | 0]]]); used.add(c); return true;
    });
    // 沙漠、遊樂園：流沙多半在路上；彈跳床、旋轉盤也是（都不擋路）
    const along = (count, fn) => { for (const c of shuffle(onPath.slice(2, -1)).concat(free())) { if (count <= 0) break; if (!used.has(c)) { fn(c); used.add(c); count--; } } };
    if (f.sand) along(f.sand, c => lv.sand.push([c % cols, c / cols | 0]));
    if (f.tramp) along(f.tramp, c => lv.tramp.push(center(c)));
    if (f.disc) along(f.disc, c => lv.disc.push([...center(c), rand() < .5 ? 1 : -1]));
    if (f.swap) along(f.swap, c => lv.swaps.push(center(c)));
    if (f.mag) along(f.mag, c => {                 // 磁鐵嵌在地板上、靠牆；1＝吸（藍），-1＝推（紅）
      const d = [0,1,2,3].find(d => !m.open[c][d]), [x, y] = center(c);
      const sign = f.pole || (lv.mags.length % 2 ? -1 : 1);
      lv.mags.push(d === undefined ? [x, y, sign] : [x + DIRS[d][0] * .22, y + DIRS[d][1] * .22, sign]);
    });
    if (f.planks) {                                // 可以撞破的木板（撞不破也走得到終點）
      const inner = shuffle(lv.walls.slice(4).filter(w => w !== lv.gate)).slice(0, f.planks);
      lv.walls = lv.walls.filter(w => !inner.includes(w)); lv.planks = inner;
    }
    if (f.flip) lv.flip = f.flip;
    // 甲蟲：在走道裡左右來回爬
    scatter(f.bug || 0, c => {
      const o = m.open[c], across = o[0] && o[2] && !o[1] && !o[3] ? [1, 0] : o[1] && o[3] && !o[0] && !o[2] ? [0, 1] : null;
      if (!across) return false;
      const [x, y] = center(c); lv.bugs.push({ x, y, dx: across[0], dy: across[1], phase: rand() * 6.28 }); used.add(c); return true;
    });
    if (f.paint) {                                 // 要塗色的格子：沒有洞、而且走得到
      const holed = new Set(lv.holes.concat(lv.cracks, lv.whirl, lv.hidden).map(h => Math.floor(h[1]) * cols + Math.floor(h[0])));
      for (let c = 0; c < n; c++) if (c !== goalCell && !holed.has(c) && solve(lv, lv.start, center(c))) lv.paint.push([c % cols, c / cols | 0]);
    }
    if (f.lava) {                                  // 上下翻轉，再依路線長度算岩漿速度
      const fy = p => { if (p) p[1] = rows - p[1]; };
      lv.walls = lv.walls.map(w => [w[0], rows - w[3], w[2], rows - w[1]]);
      [lv.start, lv.goal, lv.cp, lv.bubble, ...lv.holes, ...lv.cracks, ...lv.stars].forEach(fy);
      for (const b of lv.boost) { b[1] = rows - 1 - b[1]; b[3] = -b[3]; }
      const path = solve(lv, lv.start, lv.goal);
      lv.lava = Math.max(.05, Math.min(.4, ...path.map((p, i) => (rows - p[1]) / (i / 12 + 4))));
    }
    return lv;
  }

  // 第 6–9 章：火山、機械工廠、旋轉木盒、糖果屋
  ['火山', '機械工廠', '旋轉木盒', '糖果屋'].forEach((theme, c) => {
    for (let k = 0; k < 20; k++) {
      const step = d => k / d | 0;
      const f = [
        { stars: 3, lava: 1, bubble: k >= 8 ? 1 : 0, boost: k >= 4 ? 4 : 0, crack: k >= 12 ? 4 : 0 },
        { stars: 3, wind: 5 + step(3), planks: 4 + step(4), key: k >= 6 && k % 2 ? 1 : 0, boost: k >= 10 ? 4 : 0, bug: k >= 14 ? 2 : 0 },
        { stars: 3, flip: k < 10 ? 10 : 7, whirl: k >= 10 ? 3 : 0, ice: k >= 15 ? 10 : 0 },
        { stars: 3, bump: 4 + step(4), mud: 4 + step(4), clover: k % 3 === 0 ? 1 : 0, jelly: k >= 8 ? 3 : 0, tide: k >= 14 ? 3 : 0, need: k >= 16 ? 1 : 0 }
      ][c];
      TABLE.push([Math.min(8, 6 + step(6)), Math.min(12, 9 + step(5)), f.key ? 0 : .1, 4 + step(3), 2 + step(5), k % 10 === 9 ? 1 : 0, f]);
      NAMES.push(`${theme} ${k + 1}`);
    }
  });

  // 第 10–12 章：沙漠、鬼屋、遊樂園
  ['沙漠', '鬼屋', '遊樂園'].forEach((theme, c) => {
    for (let k = 0; k < 20; k++) {
      const step = d => k / d | 0;
      const f = [
        { stars: 3, sand: 5 + step(3), storm: k >= 6 ? 1 : 0, bump: k >= 3 ? 3 + step(6) : 0, crack: k >= 12 ? 4 : 0, key: k >= 14 && k % 2 ? 1 : 0 },
        { stars: 3, torch: 1, tide: k >= 3 ? 3 + step(8) : 0, bug: k >= 6 ? 2 + step(8) : 0, key: k >= 10 && k % 2 ? 1 : 0, portal: k >= 15 && k % 2 === 0 ? 1 : 0 },
        { stars: 3, tramp: 3 + step(5), disc: k >= 2 ? 3 + step(5) : 0, boost: k >= 8 ? 3 : 0, bump: k >= 12 ? 4 : 0 }
      ][c];
      const dark = c === 1;
      TABLE.push([Math.min(8, 6 + step(6)), Math.min(12, 9 + step(5)), f.key || f.portal ? 0 : .1, dark ? 3 + step(4) : 4 + step(3), dark ? 1 + step(6) : 2 + step(5), k % 10 === 9 ? 1 : 0, f]);
      NAMES.push(`${theme} ${k + 1}`);
    }
  });

  // 第 13–15 章：磁鐵工廠、音樂盒、倉庫推箱
  ['磁鐵工廠', '音樂盒'].forEach((theme, c) => {
    for (let k = 0; k < 20; k++) {
      const step = d => k / d | 0;
      const f = [
        { stars: 3, mag: 3 + step(4), pole: k < 3 ? 1 : k < 6 ? -1 : 0, swap: k >= 8 ? 2 + step(10) : 0, bump: k >= 12 ? 3 : 0, crack: k >= 15 ? 4 : 0 },
        { stars: 3, notes: k < 4 ? 3 : k < 10 ? 4 : k < 16 ? 5 : 6, hear: k >= 10 ? 1 : 0, strict: k >= 14 ? 1 : 0, bump: k >= 6 ? 3 : 0, mud: k >= 12 ? 3 : 0 }
      ][c];
      TABLE.push([Math.min(8, 6 + step(6)), Math.min(12, 9 + step(5)), .1, 3 + step(4), 1 + step(6), k % 10 === 9 ? 1 : 0, f]);
      NAMES.push(`${theme} ${k + 1}`);
    }
  });
  // 倉庫：每一關是事先挑好、用 solveCrates 驗證過解得開的亂數種子
  const WARE_SEEDS = [100003,200011,300009,400016,500015,600024,700054,800027,900027,1000030,1100033,1200039,1300040,1400046,1500052,1600048,1700060,1800056,1900063,2000062];
  const wareCfg = k => [k < 6 ? 6 : 7, k < 4 ? 8 : k < 10 ? 9 : 10, k < 7 ? 1 : k < 15 ? 2 : 3, k < 3 ? 1 : k < 12 ? 2 : 3];   // 欄, 列, 壕溝數, 多的箱子
  for (let k = 0; k < 20; k++) { TABLE.push([...wareCfg(k).slice(0, 2), .7, 0, 0, 0, { ware: k }]); NAMES.push(`倉庫 ${k + 1}`); }

  function warehouse(k, seed) {
    const [cols, rows, trenches, extra] = wareCfg(k), rand = rng(seed), n = cols * rows;
    const m = maze(cols, rows, .72, rand);
    const center = c => [c % cols + .5, (c / cols | 0) + .5];
    const at = [[.7], [.4, .72], [.3, .55, .8]][trenches - 1].map(v => Math.min(rows - 2, Math.round(rows * v)));
    const pits = at.flatMap(y => [...Array(cols).keys()].map(x => y * cols + x));
    const goal = (rows - 1) * cols + (rand() * cols | 0);
    // 箱子放在第一道壕溝之前和各壕溝之間，不貼著外牆
    const inner = [...Array(n).keys()].filter(c => c % cols > 0 && c % cols < cols - 1 && (c / cols | 0) > 0 && (c / cols | 0) < rows - 1 && !pits.includes(c) && c !== goal);
    const crates = [];
    const zone = c => at.filter(y => y < (c / cols | 0)).length;
    for (let i = 0; i < trenches + extra; i++) {
      const want = i < trenches ? i : 0, pool = inner.filter(c => !crates.includes(c) && zone(c) === want);
      const from = pool.length ? pool : inner.filter(c => !crates.includes(c) && zone(c) === 0);
      crates.push(from[rand() * from.length | 0]);
    }
    const lv = { cols, rows, name: NAMES[280 + k], walls: segments(m, cols, rows), holes: [], cracks: [], bumps: [], stars: [], mud: [], wind: [], bugs: [],
      start: center(0), goal: center(goal), cp: null, key: null, gate: null, portal: null, clover: null, night: false, ice: [], hidden: [], drift: [], whirl: [], tide: [], jelly: [], bubble: null, anti: [], boost: [], sand: [], tramp: [], disc: [], storm: false, torch: false, need: false, mags: [], swaps: [], paint: [], stubs: [], shrink: [], grow: [], heavy: null, doors: [], toggles: [], notes: [], hear: false, strict: false,
      crates: crates.map(c => [c % cols, c / cols | 0]), pits: pits.map(c => [c % cols, c / cols | 0]) };
    lv.open = m.open;
    const reach = region(lv, 0, crates, pits);
    const spots = [...reach].filter(c => c && !crates.includes(c));
    while (lv.stars.length < 3 && spots.length) lv.stars.push(center(spots.splice(rand() * spots.length | 0, 1)[0]));
    return lv;
  }

  // 球在格子上走得到哪裡（牆、箱子、還沒填的壕溝都過不去）
  function region(lv, from, crates, pits) {
    const { cols } = lv, seen = new Set([from]), q = [from];
    for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) {
      if (!lv.open[q[i]][d]) continue;
      const j = q[i] + DIRS[d][0] + DIRS[d][1] * cols;
      if (!seen.has(j) && !crates.includes(j) && !pits.includes(j)) { seen.add(j); q.push(j); }
    }
    return seen;
  }
  /* 推箱子解法：回傳最少推幾次、第一步推哪一箱往哪邊；解不開回傳 null */
  function solveCrates(lv, ball, crates, pits, limit = 60000) {
    const { cols } = lv, goal = (lv.goal[1] - .5) * cols + lv.goal[0] - .5;
    const start = { at: ball, c: crates.slice(), p: pits.slice(), n: 0, first: null };
    const key = (s, reg) => `${[...s.c].sort((a, b) => a - b)}|${s.p}|${Math.min(...reg)}`;
    const q = [start], done = new Set([key(start, region(lv, ball, crates, pits))]);
    for (let i = 0; i < q.length && i < limit; i++) {
      const s = q[i], reg = region(lv, s.at, s.c, s.p);
      if (reg.has(goal)) return { pushes: s.n, first: s.first };
      for (const c of s.c) for (let d = 0; d < 4; d++) {
        const step = DIRS[d][0] + DIRS[d][1] * cols, behind = c - step, t = c + step;
        if (!lv.open[c][d] || !lv.open[c][(d + 2) % 4] || !reg.has(behind) || s.c.includes(t) || t === goal) continue;
        const fill = s.p.includes(t);
        const next = { at: behind, c: fill ? s.c.filter(x => x !== c) : s.c.map(x => x === c ? t : x), p: fill ? s.p.filter(x => x !== t) : s.p, n: s.n + 1, first: s.first || [c, d, behind] };
        const kk = key(next, region(lv, next.at, next.c, next.p));
        if (!done.has(kk)) { done.add(kk); q.push(next); }
      }
    }
    return null;
  }

  // 每日挑戰：用日期當種子，每支手機同一天拿到同一題
  const DAILY = [
    [7,10,.10,7,2,0,{stars:3,bump:5}], [7,10,0,6,2,0,{stars:3,key:1,mud:4}], [7,10,.10,6,2,0,{stars:3,bug:3,crack:4}],
    [7,10,0,6,2,0,{stars:3,portal:1,wind:6}], [7,10,.10,10,3,0,{stars:3,clover:1}], [7,10,0,5,2,0,{stars:3,night:1,key:1}],
    [7,11,.10,7,3,0,{stars:3,mud:5,wind:5,bump:3}]
  ];
  const daily = n => make(0, { cfg: DAILY[n % DAILY.length], seed: n * 31 + 7 });

  // 雙珠模式（編號 1000 起）與記憶迷宮（編號 2000 起），各 10 關
  const TWIN = [[4,6,.15,0,0],[5,7,.15,0,0],[5,7,.15,2,0],[5,8,.15,3,0],[5,8,.12,4,1],[6,8,.15,4,1],[6,9,.12,5,1],[6,9,.10,6,2],[7,10,.12,7,2],[7,10,.08,8,3]];
  const MEMO = [[4,6,.10,3,0],[5,7,.10,4,0],[5,8,.10,5,1],[5,8,.10,6,1],[6,9,.10,7,1],[6,9,.10,8,2],[7,10,.10,9,2],[7,10,.08,10,3],[7,11,.08,12,3],[8,11,.08,13,4]];
  const KINDS = ['mirror', 'plates', 'size', 'magnet', 'triple'];
  const mode = i => {
    const twin = i < 2000, k = i % 1000;
    if (k < 10) {
      const lv = make(0, { cfg: [...(twin ? TWIN : MEMO)[k], 0, twin ? { twin: 1 } : {}], seed: i * 577 + 13 });
      if (!twin) lv.peek = k < 3 ? 6 : k < 7 ? 5 : 4;
      return lv;
    }
    if (twin) {                                    // 11–50 每 8 關一種新花樣，之後輪流
      const kind = KINDS[k < 50 ? (k - 10) / 8 | 0 : (k * 7) % 5], f = { twin: 1 };
      f[kind] = kind === 'magnet' ? (k % 2 ? 1 : -1) : 1;
      const lv = make(0, { cfg: [6 + k % 3, 8 + k % 4, kind === 'plates' ? 0 : .12, Math.min(9, 3 + (k / 10 | 0)), Math.min(4, 1 + (k / 15 | 0)), 0, f], seed: i * 577 + 13 });
      if (kind === 'mirror') openWay(lv);
      lv.kind = kind; return lv;
    }
    const lv = make(0, { cfg: [Math.min(8, 6 + (k / 12 | 0)), Math.min(12, 9 + (k / 10 | 0)), .08, Math.min(14, 8 + (k / 8 | 0)), Math.min(5, 2 + (k / 15 | 0)), 0, {}], seed: i * 577 + 13 });
    lv.peek = k < 30 ? 5 : k < 40 ? 4 : 3;
    lv.blind = (k >= 20 && k < 30) || (k >= 30 && k % 2 === 1);    // 連牆都會隱形
    return lv;
  };

  // 鏡像珠兩顆方向相反，沒辦法靠邊閃洞：找一組「踩到最少洞」的走法，把擋在那條路上的洞拿掉
  function openWay(lv) {
    const C = lv.cols, R = lv.rows, cell = p => Math.floor(p[1]) * C + Math.floor(p[0]);
    const walls = new Set(lv.walls.map(String));
    const step = (c, d) => {
      const x = c % C, y = c / C | 0, nx = x + DIRS[d][0], ny = y + DIRS[d][1];
      if (nx < 0 || ny < 0 || nx >= C || ny >= R) return c;
      const seg = DIRS[d][0] ? [Math.max(x, nx), y, Math.max(x, nx), y + 1] : [x, Math.max(y, ny), x + 1, Math.max(y, ny)];
      return walls.has(String(seg)) ? c : ny * C + nx;
    };
    const holes = new Set(lv.holes.map(cell)), g1 = cell(lv.goal), g2 = cell(lv.goal2);
    const first = { a: cell(lv.start), b: cell(lv.start2), la: 0, lb: 0, cost: 0, from: null };
    const buckets = [[first]], best = new Map();
    for (let w = 0; w < buckets.length; w++) for (let i = 0; i < (buckets[w] || []).length; i++) {
      const q = buckets[w][i];
      if (q.la && q.lb) {                          // 找到了：沿路上的洞拿掉
        const used = new Set();
        for (let p = q; p; p = p.from) { used.add(p.a); used.add(p.b); }
        lv.holes = lv.holes.filter(h => !used.has(cell(h)));
        return;
      }
      for (let d = 0; d < 4; d++) {
        const a = q.la ? q.a : step(q.a, d), b = q.lb ? q.b : step(q.b, (d + 2) % 4);
        if (a === b) continue;
        const la = q.la || +(a === g1), lb = q.lb || +(b === g2), key = `${a},${b},${la},${lb}`;
        const cost = q.cost + (a !== q.a && holes.has(a) ? 1 : 0) + (b !== q.b && holes.has(b) ? 1 : 0);
        if (best.has(key) && best.get(key) <= cost) continue;
        best.set(key, cost); (buckets[cost] = buckets[cost] || []).push({ a, b, la, lb, cost, from: q });
      }
    }
  }

  // 無限模式：關卡號碼就是亂數種子，越後面越大、機關越多
  function endless(n) {
    const rand = rng(n * 104729 + 50021), up = (base, every, max) => Math.min(max, base + (n / every | 0));
    const pool = [['bump',4],['mud',5],['wind',7],['ice',14],['crack',4],['hidden',5],['drift',2],['whirl',4],['tide',4],['jelly',2],['bug',3],['anti',4],['boost',5],
      ['key',1],['portal',1],['night',1],['limit',1],['bubble',1],['need',1]];
    const f = { stars: 3 };
    for (let want = up(1, 8, 4); want > 0;) {
      const [name, count] = pool.splice(rand() * pool.length | 0, 1)[0];
      if ((name === 'portal' && (f.key || f.need)) || ((name === 'key' || name === 'need') && f.portal)) continue;
      f[name] = count; want--;
    }
    if (rand() < .3) f.clover = 1;
    const cfg = [up(5, 4, 8), up(8, 4, 12), f.key || f.portal ? 0 : .1, up(3, 3, 11), up(1, 6, 5), n > 7 && n % 5 === 4 ? 1 : 0, f];
    return make(0, { cfg, seed: n * 7907 + 331 });
  }

  // 第 16–18 章：塗色地板、變大變小、紅藍開關門
  ['塗色地板', '變大變小', '紅藍開關門'].forEach((theme, c) => {
    for (let k = 0; k < 20; k++) {
      const step = d => k / d | 0;
      if (c === 0) TABLE.push([4 + step(7), Math.min(8, 5 + step(4)), .35, 1 + step(5), 1 + step(5), 0, { paint: 1, ice: k >= 10 ? 4 + step(4) : 0, bug: k >= 15 ? 2 : 0 }]);
      else if (c === 1) TABLE.push([Math.min(8, 6 + step(7)), Math.min(11, 9 + step(6)), 0, 3 + step(5), 1 + step(5), 0, { stars: 3, scale: k >= 9 ? 2 : 1, mud: k >= 6 ? 3 : 0, bug: k >= 14 ? 2 : 0 }]);
      else TABLE.push([Math.min(8, 6 + step(7)), Math.min(12, 9 + step(5)), 0, 3 + step(5), 1 + step(5), 0, { stars: 3, doors: k < 4 ? 1 : k < 12 ? 2 : 3, bug: k >= 8 ? 2 : 0, crack: k >= 10 ? 3 : 0, night: k >= 16 && k % 2 === 0 ? 1 : 0 }]);
      NAMES.push(`${theme} ${k + 1}`);
    }
  });

  g.Levels = { solveCrates, warehouse, endless, daily, mode, count: TABLE.length, make, solve, segDist, names: NAMES, WALL, R, HOLE, CATCH, BUMP };
})(typeof window !== 'undefined' ? window : globalThis);
