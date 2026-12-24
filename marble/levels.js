/* 關卡產生器：同一個編號永遠產生同一關。單位＝一格。 */
(function (g) {
  const WALL = 0.07, R = 0.25, HOLE = 0.27, CATCH = 0.2;
  // [欄, 列, 打通比例, 死路的洞, 路上的洞, 中途存檔]
  const TABLE = [
    [4,6,.10,0,0],[4,6,.10,2,0],[5,7,.15,3,0],[5,7,.10,4,0],[5,8,.10,5,1],
    [5,8,.15,6,1],[6,9,.10,6,1],[6,9,.10,7,2],[6,9,.10,8,2],[7,10,.08,9,3,1],
    [6,9,.20,8,3],[6,10,.10,9,3],[7,10,.10,10,3],[7,10,.10,11,4],[7,11,.10,12,4],
    [7,11,.08,13,4],[7,11,.10,13,5],[8,12,.08,14,5],[8,12,.08,15,6],[8,12,.06,16,7,1]
  ];
  const NAMES = ['第一次傾斜','小心腳下','轉角','四個洞','走窄路','岔路口','繞遠一點','貼著牆走','慢慢來','小考驗',
    '開闊盤面','長廊','左右為難','穩住','深呼吸','步步為營','迷魂陣','大木盒','最後一段','原木大師'];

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
  function solve(lv, a, b) {
    const N = 20, W = lv.cols * N + 1, H = lv.rows * N + 1;
    const free = new Uint8Array(W * H).fill(1);
    const block = (x0, y0, x1, y1, rad, test) => {
      for (let y = Math.max(0, Math.floor((y0-rad)*N)); y <= Math.min(H-1, Math.ceil((y1+rad)*N)); y++)
        for (let x = Math.max(0, Math.floor((x0-rad)*N)); x <= Math.min(W-1, Math.ceil((x1+rad)*N)); x++)
          if (test(x/N, y/N)) free[y*W+x] = 0;
    };
    for (const s of lv.walls) block(s[0], s[1], s[2], s[3], WALL + R, (x,y) => segDist(x,y,s) < WALL + R);
    for (const h of lv.holes) block(h[0], h[1], h[0], h[1], CATCH + .04, (x,y) => Math.hypot(x-h[0], y-h[1]) < CATCH + .04);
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

  function make(index) {
    const [cols, rows, braid, offN, onN, hasCp] = TABLE[index];
    const rand = rng(9173 + index * 7919), n = cols * rows;
    const m = maze(cols, rows, braid, rand);
    const { prev, dist } = cellPath(m, n, 0);
    const goalCell = dist.indexOf(Math.max(...dist));
    const onPath = []; for (let c = goalCell; c >= 0; c = prev[c]) onPath.unshift(c);
    const center = c => [c % cols + .5, (c / cols | 0) + .5];
    const lv = { cols, rows, name: NAMES[index], walls: segments(m, cols, rows), holes: [], start: center(0), goal: center(goalCell), cp: null };
    if (hasCp) lv.cp = center(onPath[onPath.length >> 1]);
    const used = new Set([0, goalCell, onPath[1]]);
    if (hasCp) used.add(onPath[onPath.length >> 1]);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand() * (i+1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    // 洞靠著有牆的那一側放，留一條路讓球閃過去
    const place = c => {
      const walls = [0,1,2,3].filter(d => !m.open[c][d]);
      if (!walls.length) return false;
      const [x, y] = center(c); let hx = x, hy = y;
      const v = walls.find(d => d % 2 === 0), h = walls.find(d => d % 2 === 1), pick = [];
      if (v !== undefined) pick.push(v);
      if (h !== undefined) pick.push(h);
      for (const d of pick) { hx += DIRS[d][0] * .2; hy += DIRS[d][1] * .2; }
      lv.holes.push([hx, hy]);
      const ok = solve(lv, lv.start, lv.goal) && (!lv.cp || (solve(lv, lv.start, lv.cp) && solve(lv, lv.cp, lv.goal)));
      if (!ok) lv.holes.pop(); else used.add(c);
      return ok;
    };
    const set = new Set(onPath);
    let need = onN; for (const c of shuffle(onPath.slice(2, -1))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    need = offN; for (const c of shuffle([...Array(n).keys()].filter(c => !set.has(c)))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    // 死路不夠放時，改放在路上
    for (const c of shuffle(onPath.slice(2, -1))) { if (need <= 0) break; if (!used.has(c) && place(c)) need--; }
    return lv;
  }

  g.Levels = { count: TABLE.length, make, solve, segDist, names: NAMES, WALL, R, HOLE, CATCH };
})(typeof window !== 'undefined' ? window : globalThis);
