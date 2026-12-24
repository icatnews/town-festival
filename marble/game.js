(function () {
  const $ = id => document.getElementById(id);
  const { R, WALL, HOLE, CATCH } = Levels;
  const SENS = [['慢', .7], ['中', 1], ['快', 1.45]];
  const KEY = 'marble-v1';
  let save = { done: {}, best: {}, sens: 1, sound: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };

  /* ---------- 傾斜 ---------- */
  let grav = null, zero = [0, 0, -1], tiltOn = false;
  function onOrient(e) {
    if (e.beta == null) return;
    const b = e.beta * Math.PI / 180, c = e.gamma * Math.PI / 180;
    grav = [Math.cos(b) * Math.sin(c), -Math.sin(b), -Math.cos(b) * Math.cos(c)];
  }
  async function askTilt() {
    if (tiltOn || !window.DeviceOrientationEvent) return;
    try {
      if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return;
      addEventListener('deviceorientation', onOrient); tiltOn = true;
    } catch (e) { }
  }
  const calibrate = () => { if (grav) zero = grav.slice(); };
  // 把「校正時的重力方向」轉回正下方，剩下的水平分量就是傾斜量
  function tilt() {
    if (!grav) return [0, 0];
    const [ax, ay, az] = zero, [x, y, z] = grav;
    const c = -az, vx = -ay, vy = ax;
    if (c < -.98) return [0, 0];
    const dot = vx * x + vy * y, k = 1 / (1 + c);
    const rx = x * c + vy * z + vx * dot * k;
    const ry = y * c - vx * z + vy * dot * k;
    return [rx, -ry];
  }

  /* 備用操作：手指拖曳、方向鍵（電腦上試玩用） */
  let drag = null, dragVec = [0, 0]; const keys = {};
  addEventListener('keydown', e => keys[e.key] = true);
  addEventListener('keyup', e => keys[e.key] = false);
  function input() {
    const k = .25;
    let x = (keys.ArrowRight ? k : 0) - (keys.ArrowLeft ? k : 0), y = (keys.ArrowDown ? k : 0) - (keys.ArrowUp ? k : 0);
    const t = tilt(); x += t[0] + dragVec[0]; y += t[1] + dragVec[1];
    const m = Math.hypot(x, y), max = .42;
    return m > max ? [x * max / m, y * max / m] : [x, y];
  }

  /* ---------- 聲音 ---------- */
  let ac = null, rollGain = null, rollFilter = null;
  function initSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (ac) { ac.resume(); return; }
    ac = new AC();
    const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .04 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    rollFilter = ac.createBiquadFilter(); rollFilter.type = 'lowpass'; rollFilter.frequency.value = 400;
    rollGain = ac.createGain(); rollGain.gain.value = 0;
    src.connect(rollFilter); rollFilter.connect(rollGain); rollGain.connect(ac.destination); src.start();
  }
  function tone(f, dur, vol, type, when = 0, slide) {
    if (!ac || !save.sound) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur);
  }
  function roll(speed) {
    if (!rollGain) return;
    const s = save.sound ? Math.min(1, speed / 6) : 0;
    rollGain.gain.setTargetAtTime(s * .35, ac.currentTime, .05);
    rollFilter.frequency.setTargetAtTime(200 + s * 900, ac.currentTime, .05);
  }

  /* ---------- 盤面 ---------- */
  const cv = $('cv'), ctx = cv.getContext('2d');
  const board = document.createElement('canvas');
  let lv = null, idx = 0, cell = 40, pad = 14, dpr = 1;
  let ball = { x: 0, y: 0, vx: 0, vy: 0 }, state = 'idle', fall = null, falls = 0, time = 0, cpHit = false, hintPath = null, showHint = false;

  function layout() {
    if (!lv) return;
    const w = $('wrap').clientWidth, h = $('wrap').clientHeight;
    if (!w || !h) return;
    pad = 14;
    cell = Math.min((w - pad * 2) / lv.cols, (h - pad * 2 - 4) / lv.rows, 80);
    dpr = Math.min(3, devicePixelRatio || 1);
    const W = lv.cols * cell + pad * 2, H = lv.rows * cell + pad * 2;
    for (const c of [cv, board]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    paintBoard(W, H);
  }

  function paintBoard(W, H) {
    const g = board.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    const frame = g.createLinearGradient(0, 0, W, H);
    frame.addColorStop(0, '#c99556'); frame.addColorStop(1, '#8c5c2b');
    g.fillStyle = frame; rr(0, 0, W, H, 16); g.fill();
    g.save(); rr(pad, pad, lv.cols * cell, lv.rows * cell, 4); g.clip();
    g.fillStyle = '#e9c58b'; g.fillRect(0, 0, W, H);
    let seed = idx * 31 + 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {            // 木紋
      const x = rnd() * W; g.strokeStyle = `rgba(150,100,45,${.06 + rnd() * .14})`; g.lineWidth = .6 + rnd() * 2.5;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 24 - 12, H * .33, x + rnd() * 24 - 12, H * .66, x + rnd() * 16 - 8, H); g.stroke();
    }
    g.translate(pad, pad);
    for (const [hx, hy] of lv.holes) {
      const x = hx * cell, y = hy * cell, r = HOLE * cell;
      g.fillStyle = '#b98a50'; g.beginPath(); g.arc(x, y, r * 1.1, 0, 7); g.fill();
      const gr = g.createRadialGradient(x, y + r * .35, r * .1, x, y, r);
      gr.addColorStop(0, '#120a04'); gr.addColorStop(.75, '#2a1a0c'); gr.addColorStop(1, '#6b4522');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const [gx, gy] = lv.goal;
    g.fillStyle = '#4f9588'; g.beginPath(); g.arc(gx * cell, gy * cell, cell * .34, 0, 7); g.fill();
    g.strokeStyle = '#fff8'; g.lineWidth = cell * .05; g.beginPath(); g.arc(gx * cell, gy * cell, cell * .22, 0, 7); g.stroke();
    g.lineCap = 'round';
    const lines = (color, width, dx, dy) => {
      g.strokeStyle = color; g.lineWidth = width; g.beginPath();
      for (const s of lv.walls) { g.moveTo(s[0] * cell + dx, s[1] * cell + dy); g.lineTo(s[2] * cell + dx, s[3] * cell + dy); }
      g.stroke();
    };
    const t = WALL * 2 * cell;
    lines('rgba(80,45,10,.35)', t, cell * .07, cell * .09);
    lines('#9a6a34', t, 0, 0);
    lines('#d6a766', t * .72, -.5, -1);
    lines('#f1d29c', t * .25, -1, -2);
    g.restore();
  }

  function draw(now) {
    const W = cv.width / dpr, H = cv.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(board, 0, 0, W, H);
    ctx.save(); ctx.translate(pad, pad);
    const pulse = (Math.sin(now / 300) + 1) / 2, [gx, gy] = lv.goal;
    ctx.strokeStyle = `rgba(255,240,170,${.35 + pulse * .55})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(gx * cell, gy * cell, cell * (.36 + pulse * .05), 0, 7); ctx.stroke();
    if (lv.cp) {
      const [x, y] = lv.cp;
      ctx.fillStyle = cpHit ? 'rgba(79,149,136,.55)' : 'rgba(120,80,30,.28)';
      ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .2, 0, 7); ctx.fill();
    }
    if (showHint && hintPath) {
      ctx.strokeStyle = 'rgba(40,120,200,.6)'; ctx.lineWidth = 3; ctx.setLineDash([3, 8]); ctx.lineCap = 'round';
      ctx.beginPath(); hintPath.forEach((p, i) => i ? ctx.lineTo(p[0] * cell, p[1] * cell) : ctx.moveTo(p[0] * cell, p[1] * cell));
      ctx.stroke(); ctx.setLineDash([]);
    }
    let { x, y } = ball, r = R * cell;
    if (fall) {
      const k = Math.min(1, (now - fall.t) / 450);
      x = fall.x + (fall.hx - fall.x) * Math.min(1, k * 2); y = fall.y + (fall.hy - fall.y) * Math.min(1, k * 2);
      r *= 1 - k * .6; ctx.globalAlpha = 1 - k * .85;
    }
    const px = x * cell, py = y * cell;
    ctx.fillStyle = 'rgba(60,35,10,.35)'; ctx.beginPath(); ctx.ellipse(px + r * .35, py + r * .45, r, r * .92, 0, 0, 7); ctx.fill();
    const gr = ctx.createRadialGradient(px - r * .38, py - r * .42, r * .05, px, py, r);
    gr.addColorStop(0, '#fff'); gr.addColorStop(.25, '#e4e9ee'); gr.addColorStop(.6, '#8d979f'); gr.addColorStop(.85, '#4b545c'); gr.addColorStop(1, '#8b949a');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
    ctx.restore();
  }

  function physics(dt) {
    const [ix, iy] = input(), power = 30 * SENS[save.sens][1];
    ball.vx += ix * power * dt; ball.vy += iy * power * dt;
    const drag_ = Math.exp(-1.6 * dt); ball.vx *= drag_; ball.vy *= drag_;
    const sp = Math.hypot(ball.vx, ball.vy), max = 7;
    if (sp > max) { ball.vx *= max / sp; ball.vy *= max / sp; }
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    const min = R + WALL;
    for (let pass = 0; pass < 2; pass++) for (const s of lv.walls) {
      const dx = s[2] - s[0], dy = s[3] - s[1];
      const t = Math.max(0, Math.min(1, ((ball.x - s[0]) * dx + (ball.y - s[1]) * dy) / (dx * dx + dy * dy)));
      const nx = ball.x - s[0] - dx * t, ny = ball.y - s[1] - dy * t, d = Math.hypot(nx, ny);
      if (d >= min || d === 0) continue;
      const ux = nx / d, uy = ny / d;
      ball.x += ux * (min - d); ball.y += uy * (min - d);
      const vn = ball.vx * ux + ball.vy * uy;
      if (vn < 0) {
        ball.vx -= 1.3 * vn * ux; ball.vy -= 1.3 * vn * uy;
        if (vn < -1.3) tone(170 + Math.random() * 40, .07, Math.min(.4, -vn * .06), 'triangle');
      }
    }
  }

  function check(now) {
    for (const [hx, hy] of lv.holes) if (Math.hypot(ball.x - hx, ball.y - hy) < CATCH) {
      state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx, hy }; falls++;
      tone(260, .4, .35, 'sine', 0, 60); navigator.vibrate && navigator.vibrate(60); roll(0); footer(); return;
    }
    if (lv.cp && !cpHit && Math.hypot(ball.x - lv.cp[0], ball.y - lv.cp[1]) < .35) { cpHit = true; tone(660, .2, .2, 'sine'); tone(880, .3, .2, 'sine', .1); }
    if (Math.hypot(ball.x - lv.goal[0], ball.y - lv.goal[1]) < .22) win();
  }

  function respawn() {
    const from = cpHit ? lv.cp : lv.start;
    ball = { x: from[0], y: from[1], vx: 0, vy: 0 }; fall = null; state = 'play';
    hintPath = Levels.solve(lv, from, lv.goal);
  }

  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!lv) return;
    if (state === 'play') {
      time += dt;
      for (let i = 0; i < 8 && state === 'play'; i++) { physics(dt / 8); check(now); }
      if (state === 'play') roll(Math.hypot(ball.vx, ball.vy));
    } else if (state === 'fall' && now - fall.t > 700) respawn();
    draw(now);
  }

  /* ---------- 畫面 ---------- */
  function popup(title, text, buttons) {
    $('card').innerHTML = `<h2>${title}</h2><p>${text}</p><div class="row"></div>`;
    for (const [label, fn, alt] of buttons) {
      const b = document.createElement('button'); b.textContent = label; if (alt) b.className = 'alt';
      b.onclick = () => { $('pop').classList.remove('on'); fn(); };
      $('card').lastChild.appendChild(b);
    }
    $('pop').classList.add('on');
  }
  function footer() {
    $('info').textContent = `掉洞 ${falls} 次`;
    $('hint').style.display = falls >= 5 ? '' : 'none';
    $('skip').style.display = falls >= 5 && idx < Levels.count - 1 ? '' : 'none';
  }
  const open = i => i === 0 || save.done[i - 1];
  function menu() {
    state = 'idle'; lv = null; roll(0);
    $('play').classList.remove('on'); $('menu').classList.add('on');
    const g = $('grid'); g.innerHTML = '';
    for (let i = 0; i < Levels.count; i++) {
      const b = document.createElement('button'); b.disabled = !open(i);
      const mark = save.best[i] ? '★ ' + Math.round(save.best[i]) + '秒' : save.done[i] ? '已跳過' : '';
      b.innerHTML = `${i + 1}<small>${mark}</small>`;
      b.onclick = () => start(i);
      g.appendChild(b);
    }
    $('sens').textContent = '靈敏度：' + SENS[save.sens][0];
    $('snd').textContent = '聲音：' + (save.sound ? '開' : '關');
  }
  async function start(i) {
    initSound(); await askTilt(); awake();
    idx = i; lv = Levels.make(i); falls = 0; time = 0; cpHit = false; showHint = false;
    $('menu').classList.remove('on'); $('play').classList.add('on');
    $('title').textContent = `${i + 1}. ${lv.name}`;
    footer(); respawn(); state = 'ready'; layout(); ready();
  }
  function ready() {
    state = 'ready'; roll(0);
    const tip = idx === 0 ? '輕輕傾斜手機，讓鋼珠滾到綠色圓圈。' : lv.cp ? '中間的小圓點是存檔點，碰到就不用從頭來。' : '別掉進洞裡。';
    const noTilt = tiltOn ? '' : '<br><b>沒有拿到傾斜感應的權限，目前只能用手指拖曳。把網頁整個關掉重開，出現詢問時按「允許」。</b>';
    popup(`第 ${idx + 1} 關`, `${tip}<br>用你舒服的角度拿好，按「開始」。${noTilt}`, [['開始', () => setTimeout(() => { calibrate(); initSound(); state = 'play'; }, 250)]]);
  }
  function win() {
    state = 'win'; roll(0);
    const first = !save.best[idx] || time < save.best[idx];
    if (first) save.best[idx] = Math.max(1, time);
    save.done[idx] = true; store();
    [523, 659, 784, 1047].forEach((f, k) => tone(f, .35, .2, 'sine', k * .1));
    const more = idx < Levels.count - 1;
    popup(more ? '過關！' : '第 1 章完成！', `用了 ${Math.round(time)} 秒，掉洞 ${falls} 次`,
      more ? [['下一關', () => start(idx + 1)], ['選關', menu, true]] : [['回選關', menu]]);
  }

  let lock = null;
  async function awake() { try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch (e) { } }

  $('back').onclick = menu;
  $('cal').onclick = () => { if (state === 'play') ready(); };
  $('hint').onclick = () => { showHint = !showHint; };
  $('skip').onclick = () => { save.done[idx] = true; store(); start(idx + 1); };
  $('sens').onclick = () => { save.sens = (save.sens + 1) % 3; store(); menu(); };
  $('snd').onclick = () => { save.sound = !save.sound; store(); menu(); };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag) dragVec = [(e.clientX - drag[0]) / 250, (e.clientY - drag[1]) / 250]; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; dragVec = [0, 0]; });
  addEventListener('resize', layout);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { roll(0); if (state === 'play') ready(); } else if (lv) awake(); });
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  window.__marble = { get state() { return state; }, get ball() { return ball; }, get level() { return lv; }, get path() { return hintPath; }, start, step() { if (state === 'fall') respawn(); if (state === 'ready') state = 'play'; if (state === 'play') { physics(1 / 120); check(performance.now()); } } };
  menu();
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
