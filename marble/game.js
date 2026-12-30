(function () {
  const $ = id => document.getElementById(id);
  const { R, WALL, HOLE, CATCH, BUMP } = Levels;
  const SENS = [['慢', .7], ['中', 1], ['快', 1.45]];
  const KEY = 'marble-v1';
  const blank = () => ({ done: {}, best: {}, stars: {}, ghost: {}, sens: 1, sound: true, chap: 0, log: [], skin: 0, box: 0, beat: false, coins: 0, rate: {}, tips: {}, owned: [], orb: '', tail: '', streak: { last: 0, n: 0 }, quest: { day: 0, got: {} }, items: { freeze: 2, shield: 2, fly: 2 }, album: {}, high: {}, wheel: 0, music: false, ver: 2, tickets: 0 });
  let root = null;
  try { root = JSON.parse(localStorage.getItem('marble-family')); } catch (e) { }
  if (!root) {                                   // 舊紀錄搬給第一位玩家
    let old = {}; try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
    root = { cur: '我', data: { '我': old } };
  }
  for (const n in root.data) {
    const d = root.data[n];                       // 以前過的關先補發金幣
    if (d.coins === undefined) d.coins = Object.keys(d.done || {}).length * 10;
    if (!d.ver) {                                 // 調高門檻前就解鎖的，繼續算他的
      const st = Object.values(d.stars || {}).reduce((a, b) => a + b, 0);
      d.keep = [[0, 5, 12, 24, 40].filter(v => st >= v).length, [0, 8, 18, 30].filter(v => st >= v).length];
    }
    root.data[n] = Object.assign(blank(), d);
  }
  if (root.free) {                               // 舊版的全開是整支手機一起開，改成只給「我」
    (root.data['我'] || root.data[root.cur]).free = true; delete root.free;
    try { localStorage.setItem('marble-family', JSON.stringify(root)); } catch (e) { }
  }
  let save = root.data[root.cur];
  // 2026-12-26 的暫停鍵曾把時間倒扣，最佳秒數變成 1。這種紀錄改記 999 秒（仍算過關），重玩就會蓋掉
  for (const p of Object.values(root.data)) for (const i in p.best || {}) if (p.best[i] <= 1) { p.best[i] = 999; if (p.ghost) delete p.ghost[i]; }
  const store = () => {
    try { localStorage.setItem('marble-family', JSON.stringify(root)); }
    catch (e) { for (const n in root.data) root.data[n].ghost = {}; try { localStorage.setItem('marble-family', JSON.stringify(root)); } catch (e2) { } }
  };
  const label = k => k >= 500 && k < 600 && typeof k === 'number' ? `寶藏關 ${k - 499}` : typeof k === 'number' && k >= 3000 ? `無限 ${k - 2999}` : typeof k === 'number' && k >= 1000 ? `${k < 2000 ? '雙珠' : '記憶'} ${k % 1000 + 1}` : typeof k === 'number' ? `第 ${k + 1} 關` : `每日 ${+String(k).slice(5, 7)}/${+String(k).slice(7)}`;
  const today = () => { const t = new Date(); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nextEndless = d => Math.max(2999, ...Object.keys(d.best).map(Number).filter(k => k >= 3000)) + 1;
  const starTotal = d => Object.values(d.stars).reduce((a, b) => a + b, 0);
  const passed = d => Object.keys(d.best).filter(k => k[0] !== 'd' && (k < 500)).length;
  const modeDone = (d, base) => [...Array(10).keys()].every(i => d.best[base + i]);

  /* ---------- 金幣商店 ---------- */
  const SHOP = [['orb', 'soccer', '⚽ 足球', 150], ['orb', 'earth', '🌍 地球', 300], ['orb', 'fire', '🔥 火球', 450], ['orb', 'rainbow', '🌈 彩虹', 600],
    ['tail', 'spark', '✨ 閃光拖尾', 100], ['tail', 'heart', '💗 愛心拖尾', 250], ['tail', 'rain', '🌈 彩虹拖尾', 400], ['tail', 'gold', '👑 黃金拖尾', 0], ['tail', 'meteor', '☄️ 流星拖尾', 0], ['orb', 'crystal', '🔮 水晶球', 0]];
  const ORB = { soccer: '⚽', earth: '🌍', fire: '🔥', crystal: '🔮' };
  let tail = [], boss = null, foe = null, shots = [];
  function dressBall(px, py, r) {
    if (Looks.orb(ctx, save.orb, px, py, r, ball ? (ball.x + ball.y) / R * .5 : 0)) return;
    if (save.orb === 'rainbow') {
      const g2 = ctx.createLinearGradient(px - r, py - r, px + r, py + r);
      ['#ff5f6d', '#ffc371', '#f9f871', '#5ee7a0', '#4facfe', '#b06ab3'].forEach((c, i) => g2.addColorStop(i / 5, c));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff9'; ctx.beginPath(); ctx.arc(px - r * .35, py - r * .38, r * .22, 0, 7); ctx.fill();
    } else if (ORB[save.orb]) { ctx.font = `${r * 2.15}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(ORB[save.orb], px, py + r * .07); }
  }
  function drawTail() {
    if (!save.tail || !ball) return;
    if (state === 'play') { const l = tail[tail.length - 1]; if (!l || Math.hypot(l[0] - ball.x, l[1] - ball.y) > .13) tail.push([ball.x, ball.y]); if (tail.length > 14) tail.shift(); }
    tail.forEach(([x, y], i) => {
      const k = (i + 1) / tail.length; ctx.globalAlpha = k * .75;
      if (save.tail === 'heart') icon('💗', x, y, .1 + .18 * k);
      else if (save.tail === 'meteor') { ctx.fillStyle = `hsl(${18 + i * 3},100%,${50 + k * 25}%)`; ctx.beginPath(); ctx.arc(x * cell, y * cell, R * cell * k * .85, 0, 7); ctx.fill(); if (i % 4 === 0) icon('⭐', x, y, .2); }
      else {
        ctx.fillStyle = save.tail === 'rain' ? `hsl(${i * 26},90%,60%)` : save.tail === 'gold' ? '#ffcf3f' : '#fff';
        ctx.beginPath(); ctx.arc(x * cell, y * cell, R * cell * k * (save.tail === 'spark' ? .4 : .7), 0, 7); ctx.fill();
        if (save.tail === 'gold' && i % 3 === 0) icon('✨', x, y, .22);
      }
    });
    ctx.globalAlpha = 1;
  }
  let shopTab = 'orb', shopCat = '寶石', boardCat = '材質';
  const BLOOK = { 材質: '🧱', 自然: '🌿', 海天: '🌊', 和風藝術: '🎨', 復古遊戲: '🕹️', 節慶: '🏮', 甜蜜可愛: '🍬' };
  const boardsIn = c => Looks.BOARDCATS.find(x => x[0] === c)[1];
  const CATS = ['寶石', '彈珠', '花紋', '球類', '星球', '水果', '點心', '動物', '花草', '海洋', '交通', '表情', '特別'];
  // [種類, id, 名字, 價錢, 是不是用任務章]
  const exclusive = id => id.startsWith('q_');
  const ware = (kind, id, name, price) => [kind, id, name, exclusive(id) ? price : price * 3, exclusive(id)];
  const goods = () => [...SHOP.map(x => ware(...x)), ...Looks.ORBS.map(o => ware('orb', o[0], o[2], o[3])), ...Looks.BOARDS.map(b => ware('board', b[0], b[1], b[2]))];
  // 作者（用密碼全開的玩家）拍影片要用：鋼珠、檯面、拖尾全部放進收藏櫃。別的玩家照常用金幣買
  const giveAll = () => {
    const ids = [...goods().map(x => x[1]), ...Looks.MONTHS.map((m, i) => `m_${i + 1}`)];
    for (const p of Object.values(root.data)) if (p.free) p.owned = [...new Set([...p.owned, ...ids])];
  };
  giveAll();
  for (const p of Object.values(root.data)) if (p.board && !Looks.board(p.board)) p.board = '';   // 淘汰掉的檯面換回原木
  // [圖示, 深色, 淺色]
  const SHOPLOOK = { 彈珠: ['🔮', '#3a5cc0', '#e0e8ff'], 花紋: ['🏁', '#8a3a5c', '#ffe0ec'], 水果: ['🍓', '#b8323c', '#ffe4e0'], 交通: ['🚗', '#2a6a80', '#d8eef4'], 表情: ['😄', '#a8720a', '#fff0c0'], 寶石: ['💎', '#7d47c2', '#efe3ff'], 球類: ['⚽', '#c9650f', '#ffe6cc'], 星球: ['🪐', '#343a8c', '#dfe2ff'], 點心: ['🍩', '#c23c6c', '#ffdfe9'],
    動物: ['🐼', '#8a5a28', '#f4e2c6'], 花草: ['🌸', '#357f33', '#dff3cf'], 海洋: ['🐠', '#0f728f', '#d3f0fa'], 特別: ['✨', '#94700a', '#fff0b8'], 檯面: ['🟩', '#2f6f62', '#dcefe8'], 限定: ['🎖️', '#8c2f39', '#fde3d8'], 拖尾: ['💫', '#a23f8a', '#fde0f4'] };
  function shop(keep) {
    const top = keep === true ? $('card').scrollTop : 0;
    const item = ([kind, id, name, price, ticket]) => {
      const money = ticket ? save.tickets : save.coins, unit = ticket ? '🎖️' : '🪙';
      const has = save.owned.includes(id), on = save[kind] === id, art = kind !== 'tail' && !ORB[id] && id !== 'rainbow';
      const face = art ? `<canvas width="144" height="144" data-kind="${kind}" data-art="${id}"></canvas>` : `<i class="em">${name.split(' ')[0]}</i>`;
      const tag = on ? '<small class="on">✓ 使用中</small>' : has ? '<small class="has">已擁有</small>' : price ? `<small class="buy${money < price ? ' poor' : ''}">${unit} ${price}</small>${money < price ? `<u>還差 ${price - money}</u>` : ''}` : `<small class="has">${{ crystal: '連玩 7 天獎勵', meteor: '連玩 14 天獎勵', s_gold30: '連玩 30 天獎勵' }[id] || '寶藏關獎勵'}</small>`;
      return `<button data-id="${id}" class="ware${on ? ' sel' : ''}">${face}<b>${art ? name : name.replace(/^\S+ /, '')}</b>${tag}</button>`;
    };
    const mine = goods().filter(x => x[0] !== 'tail' && save.owned.includes(x[1])).length, all = goods().filter(x => x[0] !== 'tail').length;
    const inCat = c => goods().filter(x => x[0] === 'orb' && (Looks.ORBS.find(o => o[0] === x[1]) || [0, '特別'])[1] === c);
    const key = shopTab === 'orb' ? shopCat : shopTab === 'board' ? '檯面' : shopTab === 'ex' ? '限定' : '拖尾', [icon0, dark, light] = SHOPLOOK[key], icon_ = shopTab === 'board' ? BLOOK[boardCat] : icon0;
    const list = shopTab === 'orb' ? inCat(shopCat) : goods().filter(x => shopTab === 'ex' ? x[4] : shopTab === 'board' ? x[0] === 'board' && boardsIn(boardCat).includes(x[1]) : x[0] === 'tail');
    const cats = shopTab === 'board' ? `<div class="shelfs four">${Looks.BOARDCATS.map(([c]) => `<button data-bcat="${c}" class="shelf${c === boardCat ? ' sel' : ''}"><i>${BLOOK[c]}</i>${c}</button>`).join('')}</div>` : shopTab !== 'orb' ? '' : `<div class="shelfs">${CATS.map(c => `<button data-cat="${c}" class="shelf${c === shopCat ? ' sel' : ''}" style="--d:${SHOPLOOK[c][1]};--l:${SHOPLOOK[c][2]}"><i>${SHOPLOOK[c][0]}</i>${c}</button>`).join('')}</div>`;
    const off = shopTab === 'tail' ? `<button data-off="1" class="ware${save.tail ? '' : ' sel'}"><i class="em">🚫</i><b>不要拖尾</b><small class="${save.tail ? 'has' : 'on'}">${save.tail ? '免費' : '✓ 使用中'}</small></button>` : '';
    popup('金幣商店', `<span class="wallet">🪙 <b>${save.coins}</b><em>🎖️ 任務章 ${save.tickets}　已收藏 ${mine}／${all}</em></span><span class="tabs3">${[['orb', '鋼珠'], ['board', '檯面'], ['tail', '拖尾'], ['ex', '限定']].map(([k, n]) => `<button data-tab="${k}" class="tab${k === shopTab ? ' sel' : ''}">${n}</button>`).join('')}</span>${cats}<span class="shelfbox" style="--d:${dark};--l:${light}"><span class="shelfname">${icon_} ${key}<em>已收 ${list.filter(x => save.owned.includes(x[1])).length}／${list.length}</em></span><span class="wares">${off}${list.map(item).join('')}</span></span>`,
      [['回收藏櫃', collection], ['完成', menu, true]]);
    $('card').className = 'gold';
    for (const c of $('card').querySelectorAll('canvas')) Looks.preview(c, c.dataset.kind, c.dataset.art);
    $('card').scrollTop = top;
    for (const b of $('card').querySelectorAll('.tab,.shelf,.ware')) b.onclick = () => {
      const d = b.dataset;
      if (d.tab) { shopTab = d.tab; return shop(); }
      if (d.cat) { shopCat = d.cat; return shop(true); }
      if (d.bcat) { boardCat = d.bcat; return shop(true); }
      if (d.off) { save.tail = ''; store(); return shop(true); }
      const [kind, id, , price, ticket] = goods().find(x => x[1] === d.id), purse = ticket ? 'tickets' : 'coins';
      if (!save.owned.includes(id)) {
        if (!price || save[purse] < price) { tone(180, .2, .2, 'triangle'); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
        save[purse] -= price; save.owned.push(id); tone(988, .2, .2); tone(1319, .3, .2, 'sine', .1);
      }
      save[kind] = save[kind] === id ? '' : id; store(); shop(true);
    };
  }

  /* ---------- 魔王：每章最後一關 ---------- */
  const BOSSES = [['👻'], ['🦉'], ['⛄', '❄️'], ['🐙'], ['👾', '☄️'], ['🐉', '🔥'], ['🤖', '⚡'], ['🌪️'], ['🧁', '🍬'], ['🦂', '🪨'], ['🧛', '🦇'], ['🤡', '🎈'], ['🧲'], ['📻', '🎵'], ['🏗️', '📦'], ['🎨', '💧'], ['🧙', '✨'], ['🚦', '🔴']];
  const bossFor = i => !daily && i < Levels.count && i % 20 === 19 ? { c: i / 20 | 0, face: BOSSES[i / 20 | 0][0], shot: BOSSES[i / 20 | 0][1] } : null;
  function resetBoss() {
    shots = [];
    foe = boss && { x: boss.shot ? lv.cols / 2 : lv.start[0], y: boss.shot ? lv.rows / 2 : lv.start[1], next: 5 };
  }
  function bossStep(dt) {                               // 回傳 true 代表被抓到
    if (!boss || frozen > 0) return false;
    const t = time - tries;
    if (t < 4) return false;
    if (!boss.shot) {                                   // 追逐型：穿牆慢慢靠近
      const dx = ball.x - foe.x, dy = ball.y - foe.y, d = Math.hypot(dx, dy) || 1, v = .28 + Math.min(14, boss.c) * .015;
      foe.x += dx / d * v * dt; foe.y += dy / d * v * dt;
      return d < .38;
    }
    if (t >= foe.next) {                                // 噴射型：朝鋼珠目前的位置丟
      foe.next = t + (boss.c >= 14 ? 9 : 4.8 - boss.c * .1); const dx = ball.x - foe.x, dy = ball.y - foe.y, d = Math.hypot(dx, dy) || 1, v = boss.c >= 14 ? .9 : 1.15 + boss.c * .05;
      shots.push({ x: foe.x, y: foe.y, vx: dx / d * v, vy: dy / d * v }); tone(150, .3, .2, 'sawtooth', 0, 300);
    }
    shots = shots.filter(q => q.x > 0 && q.y > 0 && q.x < lv.cols && q.y < lv.rows && !lv.walls.concat(lv.stubs, shutDoors()).some(w => Levels.segDist(q.x, q.y, w) < .1) && !crates.some(c => Math.abs(q.x - c.x - .5) < .4 && Math.abs(q.y - c.y - .5) < .4));   // 牆會擋住
    return shots.some(q => { q.x += q.vx * dt; q.y += q.vy * dt; return Math.hypot(q.x - ball.x, q.y - ball.y) < R + .13; });
  }
  function drawBoss(now) {
    if (!boss || !foe) return;
    const t = time - tries;
    ctx.globalAlpha = t < 4 && state !== 'ready' ? (now / 200 % 2 < 1 ? .35 : .8) : .92;
    const warn = boss.shot && state === 'play' && foe.next - t < .9 && foe.next - t > 0;
    if (warn) { ctx.fillStyle = 'rgba(255,60,40,.35)'; ctx.beginPath(); ctx.arc(foe.x * cell, foe.y * cell, cell * (.55 + .12 * Math.sin(now / 60)), 0, 7); ctx.fill(); }
    icon(boss.face, foe.x, foe.y, .9);
    for (const q of shots) icon(boss.shot, q.x, q.y, .45);
    ctx.globalAlpha = 1;
  }
  const rateSum = c => [...Array(20).keys()].reduce((a, i) => a + (save.rate[c * 20 + i] || 0), 0);
  const TREASURE = 48;
  const makeTreasure = i => Object.assign(Levels.make(0, { cfg: [7, 11, .15, 7 + (i - 500 >> 1), 3, 1, { stars: 8 }], seed: i * 911 }), { name: '黃金寶藏' });

  /* ---------- 每日任務與連續天數 ---------- */
  // 任務：[id, 名字, 目標, 去哪裡做, 進度(目前值, 事件, 今天的紀錄)]。三個等級各抽一個
  const won = f => (v, e) => e.t === 'win' && f(e) ? v + 1 : v;
  const stars = (v, e) => e.t === 'win' ? v + e.stars : v;
  const anyLv = '任何關卡過關都算', starTip = '第一章沒有 ⭐，到「每日挑戰」或「無限模式」撿', twinTip = '首頁點「雙珠模式」', memoTip = '首頁點「記憶迷宮」', itemTip = '畫面下方三顆道具都不要按';
  const TIERS = [['簡單', 30, [
    ['win3', '過 3 關', 3, anyLv, won(() => true)],
    ['clean1', '有 1 關一次都沒掉洞', 1, '前面的關卡最容易', won(e => !e.falls)],
    ['wheel', '轉一次幸運轉盤', 1, '遊樂場 → 幸運轉盤', (v, e) => e.t === 'wheel' ? 1 : v],
    ['old2', '重玩 2 個過過的關', 2, '挑以前過的關再玩一次', won(e => e.old)],
    ['star3', '撿到 3 顆 ⭐', 3, starTip, stars],
    ['quick1', '30 秒內過 1 關', 1, '挑一個熟悉的短關卡', won(e => e.secs <= 30)],
    ['noitem2', '不用道具過 2 關', 2, itemTip, won(e => !e.item)],
    ['wood2', '過 2 關原木盒', 2, '首頁點「原木盒」', won(e => e.chap === 0)],
    ['twin1', '過 1 關雙珠模式', 1, twinTip, won(e => e.twin)],
    ['memo1', '過 1 關記憶迷宮', 1, memoTip, won(e => e.memo)],
    ['daily1', '完成今天的每日挑戰', 1, '首頁點「每日挑戰」', won(e => e.daily)]]],
  ['中等', 40, [
    ['win5', '過 5 關', 5, anyLv, won(() => true)],
    ['clean2', '有 2 關一次都沒掉洞', 2, '前面的關卡最容易', won(e => !e.falls)],
    ['star6', '撿到 6 顆 ⭐', 6, starTip, stars],
    ['noitem4', '不用道具過 4 關', 4, itemTip, won(e => !e.item)],
    ['endless3', '過 3 關無限模式', 3, '首頁點「無限模式」', won(e => e.endless)],
    ['quick3', '30 秒內過 3 關', 3, '挑熟悉的短關卡', won(e => e.secs <= 30)],
    ['three1', '拿到 1 次三星 ★★★', 1, '不掉洞，而且在時間內', won(e => e.rating === 3)],
    ['new2', '第一次過 2 個新關卡', 2, '往後面沒過的關，或無限模式', won(e => !e.old && !e.run)],
    ['mode2', '雙珠或記憶過 2 關', 2, '首頁點「雙珠模式」或「記憶迷宮」', won(e => e.twin || e.memo)],
    ['classic3', '用經典鋼珠過 3 關', 3, '收藏櫃 → 經典鋼珠', won(e => e.classic)]]],
  ['挑戰', 60, [
    ['win8', '過 8 關', 8, anyLv, won(() => true)],
    ['clean4', '有 4 關一次都沒掉洞', 4, '慢慢滾', won(e => !e.falls)],
    ['three3', '拿到 3 次三星 ★★★', 3, '不掉洞，而且在時間內', won(e => e.rating === 3)],
    ['star12', '撿到 12 顆 ⭐', 12, starTip, stars],
    ['chain3', '連續 3 關都不掉洞', 3, '中間掉一次就重新算', (v, e, q) => { if (e.t !== 'win') return v; q.chain = e.falls ? 0 : (q.chain || 0) + 1; return Math.max(v, q.chain); }],
    ['pure3', '3 關不用道具又不掉洞', 3, itemTip, won(e => !e.item && !e.falls)],
    ['endless5', '過 5 關無限模式', 5, '首頁點「無限模式」', won(e => e.endless)],
    ['both', '雙珠和記憶各過 1 關', 2, '兩個模式都玩一關', (v, e, q) => { if (e.t !== 'win') return v; q.both = q.both || {}; if (e.twin) q.both.t = 1; if (e.memo) q.both.m = 1; return (q.both.t || 0) + (q.both.m || 0); }],
    ['rush4', '限時衝刺一次過 4 關', 4, '遊樂場 → 限時衝刺', (v, e) => e.t === 'run' && e.type === 'rush' ? Math.max(v, e.n) : v]]]];
  const WEEKLY = 12, MONTHLY = 40;
  const dayNo = offset => { const t = new Date(Date.now() - offset * 864e5); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
  const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  // 依日期抽題：每一級照固定步伐輪，三級數量互質，要很久才會出現一樣的組合
  const todays = () => { const k = localDay(); return TIERS.map(([tier, pay, list], n) => [...list[k * [3, 3, 2][n] % list.length], pay, tier]); };
  const quest = () => { if (save.quest.day !== dayNo(0)) save.quest = { day: dayNo(0), got: {} }; return save.quest; };
  const period = () => {                               // 本週、本月完成幾個任務
    const w = Math.floor((localDay() + 3) / 7), m = Math.floor(dayNo(0) / 100);
    if (!save.week || save.week.id !== w) save.week = { id: w, n: 0 };
    if (!save.month || save.month.id !== m) save.month = { id: m, n: 0 };
    return [save.week, save.month];
  };
  const streakNow = () => save.streak.last === dayNo(0) || save.streak.last === dayNo(1) ? save.streak.n : 0;
  const STREAKS = [[7, 'crystal', '🔮 水晶球'], [14, 'meteor', '☄️ 流星拖尾'], [30, 's_gold30', '👑 三十天金磚檯面和稱號']];
  function questAdd(e) {                               // 過關、轉盤、挑戰結束時呼叫；回傳要顯示的獎勵訊息
    let note = '';
    if (e.t === 'win' && save.streak.last !== dayNo(0)) {
      const n = streakNow() + 1, bonus = 10 * Math.min(n, 7);
      save.streak = { last: dayNo(0), n }; save.coins += bonus; note += `<br>🔥 連續第 ${n} 天　🪙 +${bonus}`;
      for (const [days, id, name] of STREAKS) if (n >= days && !save.owned.includes(id)) { save.owned.push(id); note += `<br>🎁 得到限定「${name}」！`; }
    }
    const q = quest(), [week, month] = period(), list = todays();
    for (const [id, name, goal, , f, pay] of list) {
      const before = q.got[id] || 0;
      q.got[id] = Math.min(goal, f(before, e, q));
      if (before >= goal || q.got[id] < goal) continue;
      save.coins += pay; save.tickets++; week.n++; month.n++; note += `<br>📋 任務完成：${name}　🪙 +${pay}　🎖️ +1`;
      if (week.n === WEEKLY) {
        let no; do no = 1000 + Math.floor(Math.random() * 9000); while (save.owned.includes('n_' + no));
        save.owned.push('n_' + no); note += `<br>🎁 週寶箱：得到「編號 ${no}」鋼珠！`;
      }
      if (month.n === MONTHLY) {
        const m = month.id % 100, ball_ = 'm_' + m;
        if (save.owned.includes(ball_)) { save.tickets += 5; note += '<br>🎁 本月大獎：任務章 +5'; }
        else { save.owned.push(ball_); note += `<br>🎁 本月限定：得到「${Looks.MONTHS[m - 1][0]}」鋼珠！`; }
      }
    }
    if (!q.bonus && list.every(([id, , goal]) => (q.got[id] || 0) >= goal)) { q.bonus = 1; save.tickets++; note += '<br>🎖️ 今天三個任務全部完成，多送 1 個任務章！'; }
    store(); return note;
  }
  function questBoard() {
    const q = quest(), n = streakNow(), [week, month] = period(), m = month.id % 100;
    const bar = (v, max) => `<i class="bar"><u style="width:${Math.min(100, v / max * 100)}%"></u></i>`;
    const next = STREAKS.find(x => !save.owned.includes(x[1]));
    popup('今日任務', `<span class="qhead">🔥 連續 ${n} 天　🎖️ 任務章 ${save.tickets}</span>${todays().map(([id, name, goal, where, , pay, tier]) => { const v = q.got[id] || 0; return `<span class="task${v >= goal ? ' ok' : ''}"><em>${tier}</em><b>${v >= goal ? '✓ ' : ''}${name}</b>${bar(v, goal)}<small>${v} / ${goal}　🪙 ${pay}　🎖️ 1</small><small>👉 ${where}</small></span>`; }).join('')}
      <span class="prize"><b>🎁 週寶箱　${Math.min(week.n, WEEKLY)} / ${WEEKLY}</b>${bar(week.n, WEEKLY)}<small>一顆獨一無二的編號珠，星期一重算</small></span>
      <span class="prize"><b>📅 ${m} 月限定　${Math.min(month.n, MONTHLY)} / ${MONTHLY}</b>${bar(month.n, MONTHLY)}<small>「${Looks.MONTHS[m - 1][0]}」鋼珠，下個月重算</small></span>
      <span class="prize"><b>🔥 連續天數</b><small>${next ? `再 ${Math.max(1, next[0] - n)} 天送 ${next[2]}` : '連續獎勵全部拿到了！'}</small></span>
      <small>三個全做完再多 1 個任務章。每天過第一關就算簽到。</small>`, [['好', menu]]);
    $('card').className = 'neu'; $('card').scrollTop = 0;
  }
  function questCard() {
    const q = quest(), done = todays().filter(([id, , goal]) => (q.got[id] || 0) >= goal).length;
    $('qsub').textContent = `完成 ${done}/3　🔥 ${streakNow()} 天`;
  }

  /* ---------- 道具 ---------- */
  const ITEMS = { freeze: ['❄️', '凍結', 60, '機關、魔王、岩漿停 6 秒'], shield: ['🛡️', '護盾', 50, '掉洞時彈回來一次'], fly: ['🎈', '飛行', 80, '5 秒內飄過洞'] };
  let frozen = 0, run = null, usedItem = false;
  function useItem(id) {
    if (state !== 'play' || !save.items[id] || balls || daily) return;
    if (id === 'freeze') frozen = 6; else if (id === 'shield') shield = 1; else float_ = 5;
    usedItem = true; save.items[id]--; store(); tone(700, .3, .25, 'sine', 0, 1400); footer();
  }
  function itemBar() {
    $('items').style.display = balls || daily ? 'none' : '';
    for (const b of $('items').children) { const [icon_, name] = ITEMS[b.dataset.i], n = save.items[b.dataset.i] || 0; b.textContent = `${icon_} ${name} ${n}`; b.disabled = !n; }
  }

  /* ---------- 挑戰模式 ---------- */
  const RUNS = { rush: ['⏱️ 限時衝刺', '2 分鐘內能過幾關？'], life: ['❤️ 三條命', '掉 3 次就結束，能撐幾關？'], party: ['🎡 瘋狂輪盤', '每關隨機變一種怪規則。'] };
  const MODS = [['🌙 月球重力：很飄很滑', v => v.slick = true], ['🚀 火箭加速：超級快', v => v.power = 1.7], ['🪞 左右顛倒', v => v.reverse = true], ['🐘 超大鋼珠', v => v.big = .31],
    ['🐜 迷你鋼珠', v => v.big = .15], ['🌀 盒子一直轉', v => v.flip = 8], ['🔦 停電了', v => v.night = true], ['👻 魔王亂入', () => boss = { c: 1, face: '👻' }]];
  const nextRun = () => { run.falls = 0; run.mod = null; start(3000 + 2 + Math.floor(Math.random() * 30) + run.n, run); };
  const startRun = type => { run = { type, n: 0, used: 0, lives: 3, falls: 0 }; nextRun(); };
  const spent = () => run.used + time;
  function runTick() {                                 // 每一小步檢查挑戰有沒有結束
    if (!run || state === 'over') return;
    if (falls > run.falls) { run.lives -= falls - run.falls; run.falls = falls; footer(); }
    if ((run.type === 'life' && run.lives <= 0) || (run.type === 'rush' && spent() >= 120)) endRun();
  }
  function endRun() {
    state = 'over'; roll(0);
    const best = save.high[run.type] || 0, n = run.n, type = run.type, coins = n * 8;
    save.high[type] = Math.max(best, n); save.coins += coins; const gift = questAdd({ t: 'run', type, n }); store(); if (n > best) confetti();
    popup(RUNS[type][0], `過了 <b>${n}</b> 關${n > best ? '　🏆 新紀錄！' : `<br>最高紀錄 ${best} 關`}<br>🪙 +${coins}${gift}`, [['再玩一次', () => startRun(type)], ['回首頁', menu, true]]);
  }
  function runWin() {
    const gift = questAdd({ t: 'win', run: true, falls: run.falls, rating: 0, secs: time, stars: got.size, item: usedItem, classic: !save.orb });
    run.used += time; run.n++; [659, 988].forEach((f, k) => tone(f, .2, .2, 'sine', k * .08));
    if (run.type === 'rush' && run.used >= 120) return endRun();
    popup('過關！', `${gift ? gift.slice(4) + '<br>' : ''}已經過 ${run.n} 關${run.type === 'rush' ? `　剩 ${Math.ceil(120 - run.used)} 秒` : run.type === 'life' ? `　${'❤️'.repeat(run.lives)}` : ''}`, [['下一關', nextRun], ['結束', endRun, true]]);
  }

  /* ---------- 扭蛋、轉盤、稱號、音樂 ---------- */
  const STICKERS = [...'🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦆🦉🦄🐝🦋🐌🐢🐙🦑🐬🐳🦈'].concat(['🐉', '🦖', '🦚', '🦜', '🐲', '👑']);
  const TITLES = [[0, '滾珠新手'], [10, '木盒學徒'], [30, '迷宮探險家'], [60, '傾斜高手'], [100, '滾珠達人'], [180, '迷宮大師'], [300, '傳說鋼珠王']];
  const rank = d => Object.values(d.rate).reduce((a, b) => a + b, 0) + Object.keys(d.album).length;
  const titleOf = d => d.owned.includes('s_gold30') ? '不間斷達人' : TITLES.filter(t => rank(d) >= t[0]).pop()[1];
  function gacha(msg = '') {
    const have = Object.keys(save.album).length;
    popup('扭蛋貼紙簿', `${msg}收集 ${have} / ${STICKERS.length}　🪙 ${save.coins}<div class="album">${STICKERS.map((e, i) => `<i>${save.album[i] ? e : '❔'}</i>`).join('')}</div>`, [['🎰 扭一次（🪙50）', () => {
      if (save.coins < 50) return gacha('金幣不夠，去過幾關吧！<br>');
      save.coins -= 50; const i = Math.floor(Math.random() * STICKERS.length), dup = save.album[i];
      save.album[i] = 1; if (dup) save.coins += 15;
      let note = `<div class="pic">${STICKERS[i]}</div>${dup ? '重複了，退 🪙15' : '新貼紙！'}<br>`;
      if (!dup && Object.keys(save.album).length === STICKERS.length) { save.coins += 1000; note += '🎉 全部收齊！🪙 +1000<br>'; }
      store(); tone(523, .2, .25, 'square'); tone(1047, .4, .2, 'sine', .15); if (!dup) confetti(); gacha(note);
    }], ['回遊樂場', funfair, true]]);
    if (!save.coins || save.coins < 50) $('card').querySelector('.row button').disabled = true;
  }
  function wheel() {
    const prizes = [['🪙 20 金幣', () => save.coins += 20], ['🪙 50 金幣', () => save.coins += 50], ['🪙 120 金幣', () => save.coins += 120],
      ['❄️ 凍結道具 ×2', () => save.items.freeze += 2], ['🛡️ 護盾道具 ×2', () => save.items.shield += 2], ['🎈 飛行道具 ×2', () => save.items.fly += 2]];
    const k = Math.floor(Math.random() * prizes.length); prizes[k][1](); save.wheel = dayNo(0); questAdd({ t: 'wheel' }); store();
    popup('幸運轉盤', '<div class="pic spin">🎡</div><div id="prize">轉動中…</div>', [['好', funfair]]);
    for (let i = 0; i < 10; i++) tone(400 + i * 40, .06, .15, 'square', i * .12);
    setTimeout(() => { if ($('prize')) { $('prize').innerHTML = `<b>抽到 ${prizes[k][0]}！</b><br>明天可以再轉一次。`; confetti(); tone(1047, .4, .25, 'sine'); } }, 1300);
  }
  function buyItems() {
    popup('道具店', `<span class="wallet">🪙 <b>${save.coins}</b></span>${Object.entries(ITEMS).map(([id, [ic, name, price, text]]) => { const poor = save.coins < price; return `<span class="item"><i>${ic}</i><span><b>${name}</b><small>${text}</small><em>現在有 ${save.items[id]} 個</em></span><button class="buy${poor ? ' poor' : ''}" data-id="${id}">🪙 ${price}<u>${poor ? '金幣不夠' : '買 1 個'}</u></button></span>`; }).join('')}<small>用掉就少 1 個，可以再來買。雙珠和每日挑戰不能用道具。</small>`, [['回遊樂場', funfair, true]]);
    $('card').className = 'neu';
    for (const b of $('card').querySelectorAll('.buy')) b.onclick = () => { const id = b.dataset.id; if (save.coins < ITEMS[id][2]) return tone(180, .2, .2, 'triangle'); save.coins -= ITEMS[id][2]; save.items[id]++; store(); tone(988, .2, .2); buyItems(); };
  }
  function funfair() {
    initSound();
    const list = [...Object.entries(RUNS).map(([id, [name, text]]) => [name, `${text}　最高 ${save.high[id] || 0} 關`, () => startRun(id)]),
      ['🎰 扭蛋貼紙簿', `收集 ${Object.keys(save.album).length} / ${STICKERS.length}`, () => gacha()],
      ['🎡 幸運轉盤', save.wheel === dayNo(0) ? '今天轉過了' : '每天免費轉一次', () => save.wheel === dayNo(0) ? funfair() : wheel()],
      ['🎒 道具店', '凍結、護盾、飛行', buyItems],
      [`🎵 背景音樂：${save.music ? '開' : '關'}`, '過關時的小旋律', () => { save.music = !save.music; store(); funfair(); }]];
    popup('遊樂場', `你的稱號：<b>${titleOf(save)}</b><div class="fair">${list.map((x, i) => `<button data-n="${i}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`, [['回首頁', menu, true]]);
    for (const b of $('card').querySelectorAll('.fair button')) b.onclick = () => { $('pop').classList.remove('on'); list[+b.dataset.n][2](); };
  }
  const TUNE = [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 659, 587, 523, 0];
  let beat = 0;
  setInterval(() => { if (save.music && state === 'play') { const f = TUNE[beat++ % TUNE.length]; if (f) tone(f / 2, .35, .06, 'triangle'); if (beat % 4 === 1) tone(TUNE[(beat >> 2) % 4 * 2] / 4, .7, .07, 'sine'); } }, 340);

  /* ---------- 新機關教學 ---------- */
  const TIPS = [
    ['mirror', v => v.mirror, '⚪➡️　🟠⬅️', '鏡像珠', '有 ⇄ 的橘珠，方向和你傾斜的相反。'],
    ['magnet', v => v.magnet, '⚪🧲🟠', '磁鐵珠', '兩顆靠近時會互相吸住或推開。'],
    ['plates', v => v.plates, '⚪🟧 ➜ 🔓🟠', '踏板開門', '踩到踏板，打開「另一顆」的門。'],
    ['size', v => v.radius, '⚪　🟠　🕳️', '大小珠', '大珠滾過小洞不會掉，小珠什麼洞都會掉。'],
    ['triple', v => v.start3, '⚪🟠🟢', '三珠', '一次控三顆，各自滾回同顏色的圈。'],
    ['memory', v => v.peek, '👀 ➡️ 🙈', '記憶迷宮', '開頭看清楚，時間到洞就隱形。'],
    ['blind', v => v.blind, '🧱 ➡️ 👻', '隱形牆', '牆也會消失，撞到才看得見。'],
    ['lava', v => v.lava, '⚪⬆️　🌋', '岩漿', '岩漿從下面漲上來，往上逃！'],
    ['planks', v => v.planks, '⚪💨 🪵💥', '木板', '虛線木板衝快一點可以撞破。'],
    ['flip', v => v.flip, '📦 🔄 180°', '旋轉木盒', '每隔幾秒整個盒子轉半圈，看清楚方向。'],
    ['ice', v => v.ice.length, '🧊 ⚪💨', '冰面', '很滑，早一點煞車。'],
    ['whirl', v => v.whirl.length, '⚪➰🌀', '漩渦', '會把鋼珠吸進去，反方向用力。'],
    ['jelly', v => v.jelly.length, '🪼 ➡️ 😵', '水母', '碰到會暈，方向顛倒 2 秒。'],
    ['anti', v => v.anti.length, '🟪 🎈', '飄起來', '滾進紫色格子，球會飄起來一下，可以飛過黑洞；牆還是擋得住。'],
    ['sand', v => v.sand.length, '🏜️ ⚪🐌', '流沙', '會把鋼珠往中心拖、變很慢，用力傾斜衝出去。'],
    ['storm', v => v.storm, '🌪️ 👀❓', '沙塵暴', '每隔幾秒颳一陣，只看得到鋼珠附近，停一下等它過去。'],
    ['torch', v => v.torch, '🔦 ⚪', '手電筒', '屋裡很黑，手電筒只照得到鋼珠前進的方向。'],
    ['movewall', v => v.torch && v.tide.length, '🧱 ⏱️', '移動的牆', '牆會自己開開關關，看準時機。'],
    ['tramp', v => v.tramp.length, '⚪⤴️ 🕳️', '彈跳床', '踩到會彈起來，短時間可以飛過洞。'],
    ['disc', v => v.disc.length, '🎡 🔄', '旋轉盤', '會帶著鋼珠轉圈，看準方向再出去。'],
    ['mags', v => v.mags.length, '🔵⬅️⚪　🔴➡️', '磁鐵', '藍色磁鐵把鋼珠吸過去，紅色磁鐵把鋼珠推開，傾斜手機跟它拔河。'],
    ['swaps', v => v.swaps.length, '⚪➡️🔘　🔵⇄🔴', '切換鈕', '滾過圓形切換鈕，所有磁鐵紅藍對調。'],
    ['notes', v => v.notes.length, '1️⃣➡️2️⃣➡️3️⃣', '音樂盒', '照號碼順序撞音符，全部撞完終點才打開。'],
    ['hear', v => v.hear, '👂➡️🎵', '聽順序', '開始時音符會照順序亮一次，記下來再照著撞。'],
    ['strict', v => v.strict, '❌➡️🔁', '撞錯重來', '撞錯順序，要從第一個音重新開始。'],
    ['paint', v => v.paint.length, '⚪➡️🟥🟥🔓', '塗色地板', '球滾過的格子會染色，全部塗滿終點才打開。掉洞不會洗掉顏色。'],
    ['scale', v => v.shrink.length, '🔵➡️🤏　🟠➡️🎱', '變大變小', '滾過藍色圓點變成小球，才鑽得過粉紅色窄門；滾過橘色圓點變回大球。'],
    ['heavy', v => v.heavy, '⚪➡️⚖️🔓', '重量鈕', '要用大球壓下重量鈕，終點才打開。小球太輕壓不動。'],
    ['doors', v => v.doors.length, '⚪➡️🔘　🔴⇄🔵', '紅藍開關門', '滾過圓按鈕，紅門和藍門輪流開關。按鈕的顏色就是現在會打開的門。'],
    ['crates', v => v.crates.length, '⚪➡️📦➡️🕳️', '推箱子', '頂著箱子傾斜，箱子會滑一格。推進壕溝就填平，可以走過去。卡住了按「重來」。'],
    ['tide', v => v.tide.length && !v.torch,  '🚧 ⏱️', '潮汐閘門', '定時開開關關。'],
    ['key', v => v.key, '🔑 ➡️ 🚪', '鑰匙', '先拿鑰匙，柵欄才會打開。'],
    ['need', v => v.need, '⭐⭐⭐ ➡️ 🔓', '星座鎖', '三顆星全拿到，終點才打開。'],
    ['boss', () => boss, '👹 💥 ⚪', '魔王關', '別被魔王或牠丟的東西碰到，滾到終點就贏。丟過來的東西，躲到牆後面就擋掉了。']];
  const tipsFor = () => TIPS.filter(t => t[1](lv));
  function showTips(list) {
    popup('新機關！', list.slice(0, 3).map(t => `<div class="tip"><div class="pic">${t[2]}</div><b>${t[3]}</b><br>${t[4]}</div>`).join(''), [['知道了', () => {
      list.slice(0, 3).forEach(t => save.tips[t[0]] = 1); store(); list.length > 3 ? showTips(list.slice(3)) : ready(true);
    }]]);
  }

  /* ---------- 評分與彩帶 ---------- */
  let par = 30, quick = false;          // quick：第一次來的人，打開就在第 1 關
  function setPar() {
    const path = Levels.solve(lv, lv.start, lv.goal);
    par = (path ? path.length / 12 * 1.5 : lv.cols * lv.rows * .4) * (lv.key || lv.need ? 1.7 : 1) * (lv.start2 ? 2 : 1) + 8 + (lv.peek || 0);
    if (lv.notes.length) par += lv.notes.length * 7 + demoLen();
    if (lv.paint.length) par = 12 + lv.paint.length * 1.8;
    par += lv.doors.length * 8 + lv.shrink.length * 3;
    if (lv.crates.length) { const r = Levels.solveCrates(lv, 0, lv.crates.map(c => c[1] * lv.cols + c[0]), lv.pits.map(c => c[1] * lv.cols + c[0])); par = 20 + (r ? r.pushes : 6) * 9; }
    par = Math.round(par);
  }
  function confetti() {
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random()}s`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
    }
  }

  /* ---------- 獎章與收藏 ---------- */
  const MEDALS = [
    ['👣', '第一步', '過 1 關', d => passed(d) >= 1],
    ['🔟', '十關達成', '過 10 關', d => passed(d) >= 10],
    ['🪵', '原木盒大師', '第 1–20 關全過', d => [...Array(20).keys()].every(i => d.best[i])],
    ['🌲', '森林探險家', '第 21–40 關全過', d => [...Array(20).keys()].every(i => d.best[i + 20])],
    ['❄️', '冰雪勇者', '第 41–60 關全過', d => [...Array(20).keys()].every(i => d.best[i + 40])],
    ['👯', '雙珠大師', '雙珠模式 10 關全過', d => modeDone(d, 1000)],
    ['🧠', '過目不忘', '記憶迷宮 10 關全過', d => modeDone(d, 2000)],
    ['🌊', '海洋之王', '第 61–80 關全過', d => [...Array(20).keys()].every(i => d.best[i + 60])],
    ['🌌', '星空大師', '第 81–100 關全過', d => [...Array(20).keys()].every(i => d.best[i + 80])],
    ['👑', '百關制霸', '100 關全部過關', d => [...Array(100).keys()].every(i => d.best[i])],
    ['🏆', '全部征服', '前 180 關全部過關', d => [...Array(180).keys()].every(i => d.best[i])],
    ['🎯', '一次沒掉', '任一關完全沒掉洞', d => d.log.some(r => !r.skip && r.f === 0)],
    ['🧘', '穩如泰山', '連續 5 次過關都沒掉洞', d => d.log.reduce((n, r) => n >= 5 ? n : !r.skip && r.f === 0 ? n + 1 : 0, 0) >= 5],
    ['⭐', '摘星手', '一關拿滿 3 顆星', d => Object.values(d.stars).some(v => v >= 3)],
    ['🌟', '星星收藏家', '累積 30 顆星', d => starTotal(d) >= 30],
    ['🚀', '超越自己', '打破自己的紀錄', d => d.beat],
    ['💪', '不放棄', '累積掉洞 100 次還在玩', d => d.log.reduce((a, r) => a + r.f, 0) >= 100],
    ['📅', '今天的挑戰', '完成 1 次每日挑戰', d => Object.keys(d.best).some(k => k[0] === 'd')],
    ['🔥', '七日挑戰者', '完成 7 天的每日挑戰', d => Object.keys(d.best).filter(k => k[0] === 'd').length >= 7]];
  const SKINS = [['鋼珠', 0, ['#fff', '#e4e9ee', '#8d979f', '#4b545c', '#8b949a']], ['藍玻璃珠', 30, ['#fff', '#bfe8ff', '#4aa8e0', '#1d5f9e', '#8fd0f5']],
    ['翡翠珠', 80, ['#fff', '#c6f5d8', '#3fb878', '#17704a', '#8fe0b4']], ['金珠', 150, ['#fff', '#ffefa8', '#e3b32c', '#8f6410', '#f3d36a']],
    ['紅寶石珠', 240, ['#fff', '#ffc4d0', '#e0445f', '#8a1630', '#f59aab']]];
  const BOXES = [['原木', 0, null], ['胡桃木', 50, ['#7a5232', '#43291a', '#c9a074']], ['櫻花', 120, ['#e59bae', '#a85a72', '#f8dfe2']], ['青瓷', 200, ['#8fc4b8', '#4d877b', '#dcefe6']]];

  // 有沒有解鎖：星星夠，或是舊版本時就拿到了
  const unlocked = (list, k, have = starTotal(save)) => save.free || have >= list[k][1] || k < (save.keep ? save.keep[list === SKINS ? 0 : 1] : 1);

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
  // 本關狀態：撿到的星星、鑰匙、幸運草、踩裂的葉子
  let opened = [], broken = new Set(), bumped = new Set(), daily = 0, balls = null, locked = [], seen = new Set(), trail = [], ghost = null, got = new Set(), hasKey = false, shield = 0, usedClover = false, cracked = [], clock = 0, saved = 0;
  // 畫面主題：章節決定；無限模式每 5 關換一種
  const th = () => idx >= 3000 ? ((idx - 3000) / 5 | 0) % 9 : idx >= 500 && idx < 600 ? idx - 500 : idx < 500 ? idx / 20 | 0 : 0;
  const goalsOf = () => [lv.goal, lv.goal2, lv.goal3], startsOf = () => [lv.start, lv.start2, lv.start3];
  const BALLS = [null, ['#fff', '#ffc58a', '#e06a1f', '#a4430c'], ['#fff', '#b9f5b0', '#3ea84a', '#1c6a28']], RING = ['#4f9588', '#e07a2f', '#3ea84a'];
  // 旋轉木盒：每隔幾秒轉半圈
  const angle = () => { if (!lv.flip) return 0; const t = Math.max(0, time - tries), k = t / lv.flip | 0; return k ? (k - 1 + Math.min(1, (t - k * lv.flip) / 1.2)) * Math.PI : 0; };
  const forest = () => th() === 1, snowy = () => th() === 2, ocean = () => th() === 3, space = () => th() === 4;
  const locked_ = () => (lv.need && got.size < lv.stars.length) || noteNo < lv.notes.length || painted.size < paintable.size || (!!lv.heavy && !pressed);
  // 音樂盒：撞到第幾個音、剛剛踩在哪個鈕上。磁鐵：紅藍有沒有對調。倉庫：箱子和壕溝
  let noteNo = 0, onNote = -1, swapped = false, onSwap = -1, crates = [], pits = [], filled = [], push = { n: -1, t: 0 }, demoShown = -1, keepCrates = false;
  const NOTE_HZ = [523, 659, 784, 880, 1047, 1175], NOTE_COLOR = ['#ff6b81', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc'];
  const demoLen = () => lv.hear ? lv.notes.length * .7 + .8 : 0;
  const demoing = () => time - tries < demoLen();
  const resetCrates = () => { crates = lv.crates.map(([x, y]) => ({ x, y, fx: x, fy: y, a: 1 })); pits = lv.pits.map(p => p.slice()); filled = []; push = { n: -1, t: 0 }; };
  const cellNo = (x, y) => y * lv.cols + x;
  const solveNow = () => Levels.solveCrates(lv, cellNo(Math.max(0, Math.min(lv.cols - 1, Math.floor(ball.x))), Math.max(0, Math.min(lv.rows - 1, Math.floor(ball.y)))), crates.map(c => cellNo(c.x, c.y)), pits.map(p => cellNo(p[0], p[1])));
  let dizzy = 0, float_ = 0, usedBubble = false, hop = -1, face = Math.PI / 2, lifted = false, liftK = 0;
  const shutTide = t => Math.sin(clock * 1.25 + t.phase) > .15;
  const peeking = () => lv.peek && time - tries < lv.peek;
  let tries = 0;
  const driftAt = b => { const e = Math.max(-1, Math.min(1, Math.sin(clock * 1.3 + b.phase) * 1.7)) * .23; return [b.x + b.dx * e, b.y + b.dy * e]; };
  const skinned = () => { const b = Looks.board(save.board); return b ? [b[3], b[4], b[5]] : null; };
  const theme = () => (idx >= 500 && idx < 600 ? ['#e0b23c', '#7a5510', '#ffe9a8'] : null) || skinned() || BOXES[save.box][2] || (th() === 9 ? ['#d9a55a', '#8a5a22', '#f3dcae'] : th() === 10 ? ['#5a4a72', '#241c36', '#b8a9c9'] : th() === 11 ? ['#3fb6c9', '#d2486b', '#fff1d6'] : th() === 12 ? ['#7d8ea8', '#35405a', '#d9e0ea'] : th() === 13 ? ['#7b5fc0', '#3a2766', '#efe6fb'] : th() === 14 ? ['#b5864f', '#5f3d1d', '#e6d2ae'] : th() === 15 ? ['#d96a98', '#8a2f5a', '#fbe3ee'] : th() === 16 ? ['#3fb0a0', '#1c655b', '#d8f2ec'] : th() === 17 ? ['#6572c8', '#2c3478', '#dfe2fa'] : null) || (th() === 5 ? ['#a8432a', '#4a1a10', '#d9b08a'] : th() === 6 ? ['#8d99a3', '#3f4a54', '#cfd5da'] : th() === 7 ? ['#5f8f8a', '#2c3f66', '#e6d3ad'] : th() === 8 ? ['#f08bb4', '#a4487a', '#fde4ee'] : space() ? ['#4a3f8f', '#1b1745', '#3a3670'] : ocean() ? ['#2f8f9d', '#14505f', '#bfe6e2'] : snowy() ? ['#8fbcd8', '#47728f', '#e4f1f7'] : forest() || daily ? ['#6f8a45', '#3d5426', '#d9cf8f'] : ['#c99556', '#8c5c2b', '#e9c58b']);
  // 塗色、變大變小、紅藍門
  let painted = new Set(), paintable = new Set(), pressed = false, flipped = false, onToggle = -1, onHeavy = false, small = false;
  const shutDoors = () => lv.doors.filter(d => d.c === (flipped ? 1 : 0)).map(d => d.s);
  const bugAt = b => { const k = Math.sin(clock * 1.7 + b.phase); const e = Math.max(-1, Math.min(1, k * 1.5)) * .26; return [b.x + b.dx * e, b.y + b.dy * e]; };
  function route() {
    const from = [Math.max(.33, Math.min(lv.cols - .33, ball.x)), Math.max(.33, Math.min(lv.rows - .33, ball.y))];
    if (lv.paint.length && painted.size < paintable.size) {      // 指向最近還沒塗的格子
      let best = null;
      for (const [x, y] of lv.paint) if (!painted.has(cellNo(x, y))) { const p = Levels.solve(lv, from, [x + .5, y + .5]); if (p && (!best || p.length < best.length)) best = p; }
      if (best) return best;
    }
    if (lv.doors.length) {                                       // 門關著就指向切換鈕
      const shut_ = shutDoors(), goal_ = Levels.solve(lv, from, lv.goal, shut_);
      if (goal_) return goal_;
      for (const p of lv.toggles.slice().reverse()) { if (Math.hypot(p[0] - ball.x, p[1] - ball.y) < .4) continue; const way = Levels.solve(lv, from, p, shut_); if (way) return way; }
    }
    if (lv.heavy && !pressed) return Levels.solve(lv, from, lv.heavy) || hintPath;
    const shut = lv.gate && !hasKey ? [lv.gate] : [];
    const star = lv.need && lv.stars.find((p, i) => !got.has(i));
    if (noteNo < lv.notes.length) return Levels.solve(lv, from, lv.notes[noteNo]) || hintPath;
    if (lv.crates.length) {                          // 倉庫：指到下一個要推的箱子背後，再指進箱子
      const r = solveNow(), mid = c => [c % lv.cols + .5, (c / lv.cols | 0) + .5];
      if (!r) return null;
      if (!r.first) return [from, lv.goal];
      return [from, mid(r.first[2]), mid(r.first[0])];
    }
    const tries = [star, !star && lv.goal, lv.key && !hasKey && lv.key, lv.portal && lv.portal.a];
    for (const to of tries) { if (!to) continue; const p = Levels.solve(lv, from, to, shut); if (p) return p; }
    return hintPath;
  }

  /* 錄影模式：木盒跟著手機實際的傾斜做 3D 透視（只改畫面，不改操控） */
  const box3d = $('box3d'), LAYERS = 9;
  // 三段強度：[名稱, 跟手傾斜的倍率, 最大角度, 靜止時的俯視角]
  const FILM = [null, ['弱', .45, 6, 4], ['中', .75, 11, 6], ['強', 1.2, 18, 10]];
  let shine = '';
  const div = cls => { const d = document.createElement('div'); d.className = cls; return d; };
  const cast = div('cast'), slabs = [...Array(LAYERS)].map(() => div('slab')), gloss = div('gloss');
  box3d.prepend(cast, ...slabs); box3d.append(gloss);
  let lean = [0, 0], leanAt = 0;
  function film() {
    const level = FILM[+save.film];
    if (!level) return;
    const [, gain, most, rest] = level;
    const now = performance.now(), dt = Math.min(.05, (now - leanAt) / 1000); leanAt = now;
    const deg = v => Math.max(-most, Math.min(most, Math.asin(Math.max(-1, Math.min(1, v))) * 180 / Math.PI * gain));
    const t = input(), k = 1 - Math.exp(-dt * 9);                     // 平滑：手抖不會跟著抖
    lean = [lean[0] + (deg(t[0]) - lean[0]) * k, lean[1] + (deg(t[1]) - lean[1]) * k];
    const [x, y] = lean, pose = `rotateX(${(rest - y).toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
    let spin = '';
    if (lv.flip) { const W = cv.width / dpr, H = cv.height / dpr, a = angle(), c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)); spin = ` rotate(${a}rad) scale(${Math.min(1, W / (W * c + H * n), H / (W * n + H * c))})`; }
    cv.style.transform = pose;
    gloss.style.transform = pose + spin + ' translateZ(.5px)';
    slabs.forEach((s, i) => s.style.transform = `translateY(${(i + 1) * .9}px) ${pose} translateZ(${-(i + 1) * 4}px)${spin}`);
    cast.style.transform = `translate(${-x * 1.1}px, ${22 - y * .9}px) ${pose} translateZ(-46px)${spin}`;
    // 沉下去的那一邊暗、翹起來的那一邊亮
    const m = Math.min(1, Math.hypot(x, y) / 18), to = Math.atan2(x, -y) * 180 / Math.PI;
    const look = `linear-gradient(${Math.round(to / 10) * 10}deg, rgba(255,246,220,${(Math.round(m * 10) * .02).toFixed(2)}), transparent 50%, rgba(20,10,0,${(Math.round(m * 10) * .034).toFixed(2)}))`;
    if (look !== shine) gloss.style.background = shine = look;          // 有變才重畫，手機比較不吃力
  }
  function filming() {
    $('wrap').classList.toggle('film', !!save.film);
    $('film').classList.toggle('on', !!save.film);
    $('film').textContent = '🎥' + (save.film ? FILM[+save.film][0] : '');
    if (!save.film) cv.style.transform = '';
    lean = [0, 0]; layout();
  }

  function layout() {
    if (!lv) return;
    const w = $('wrap').clientWidth, h = $('wrap').clientHeight;
    if (!w || !h) return;
    pad = 14;
    const room = save.film ? .88 : 1;                        // 錄影模式留一點邊給傾斜和厚度
    cell = Math.min((w * room - pad * 2) / lv.cols, (h * room - pad * 2 - 4) / lv.rows, 80);
    dpr = Math.min(3, devicePixelRatio || 1);
    const W = lv.cols * cell + pad * 2, H = lv.rows * cell + pad * 2;
    for (const c of [cv, board]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    box3d.style.width = W + 'px'; box3d.style.height = H + 'px';
    for (const s of slabs) s.style.background = `linear-gradient(#0005, #0005), ${theme()[1]}`;
    paintBoard(W, H);
  }

  function paintBoard(W, H) {
    const g = board.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    const frame = g.createLinearGradient(0, 0, W, H);
    frame.addColorStop(0, theme()[0]); frame.addColorStop(1, theme()[1]);
    g.fillStyle = frame; rr(0, 0, W, H, 16); g.fill();
    g.save(); rr(pad, pad, lv.cols * cell, lv.rows * cell, 4); g.clip();
    g.fillStyle = theme()[2]; g.fillRect(0, 0, W, H);
    let seed = (daily || idx) * 31 % 2000000000 + 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const look = idx >= 500 && idx < 600 ? null : Looks.board(save.board), wall = look ? look[7] : Looks.WOOD;
    if (look) Looks.paint(g, look, W, H, rnd); else for (let i = 0; i < 70; i++) {            // 木紋
      const x = rnd() * W; g.strokeStyle = `rgba(150,100,45,${.06 + rnd() * .14})`; g.lineWidth = .6 + rnd() * 2.5;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 24 - 12, H * .33, x + rnd() * 24 - 12, H * .66, x + rnd() * 16 - 8, H); g.stroke();
    }
    g.translate(pad, pad);
    if (space()) for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,230,${.2 + rnd() * .6})`; g.fillRect(rnd() * lv.cols * cell, rnd() * lv.rows * cell, 1.6, 1.6); }
    for (const [x, y] of lv.anti) {
      g.fillStyle = 'rgba(200,90,255,.38)'; g.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      g.fillStyle = '#fff'; g.font = `${cell * .5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⇧', (x + .5) * cell, (y + .5) * cell);
    }
    for (const [x, y] of lv.ice) {
      g.fillStyle = 'rgba(120,200,245,.45)'; g.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath();
      g.moveTo((x + .2) * cell, (y + .45) * cell); g.lineTo((x + .45) * cell, (y + .2) * cell);
      g.moveTo((x + .55) * cell, (y + .8) * cell); g.lineTo((x + .75) * cell, (y + .6) * cell); g.stroke();
    }
    for (const [x, y] of lv.mud) {
      g.fillStyle = 'rgba(92,62,32,.55)'; g.beginPath(); g.ellipse((x + .5) * cell, (y + .5) * cell, cell * .45, cell * .42, .4, 0, 7); g.fill();
      g.fillStyle = 'rgba(60,40,18,.45)'; for (const [a, b, r] of [[.3,.4,.09],[.62,.62,.13],[.66,.3,.06]]) { g.beginPath(); g.arc((x + a) * cell, (y + b) * cell, r * cell, 0, 7); g.fill(); }
    }
    for (const [hn, [hx, hy]] of (lv.peek ? [] : lv.holes).entries()) {
      const x = hx * cell, y = hy * cell, r = HOLE * cell * (lv.radius && hn % 2 === 0 ? .68 : 1);
      if (look) {                                            // 有花樣的檯面：洞外面加一圈亮邊，才看得清楚
        const halo = g.createRadialGradient(x, y, r, x, y, r * 1.75);
        halo.addColorStop(0, 'rgba(255,255,255,.9)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 1.75, 0, 7); g.fill();
      }
      g.fillStyle = wall[1]; g.beginPath(); g.arc(x, y, r * 1.1, 0, 7); g.fill();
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
      for (const s of lv.blind ? lv.walls.slice(0, 4) : lv.walls) { g.moveTo(s[0] * cell + dx, s[1] * cell + dy); g.lineTo(s[2] * cell + dx, s[3] * cell + dy); }
      g.stroke();
    };
    const t = WALL * 2 * cell;
    lines('rgba(80,45,10,.35)', t, cell * .07, cell * .09);
    lines(wall[0], t, 0, 0);
    lines(wall[1], t * .72, -.5, -1);
    lines(wall[2], t * .25, -1, -2);
    g.restore();
  }

  function icon(text, x, y, size) {
    ctx.font = `${size * cell}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
    ctx.fillText(text, x * cell, y * cell);
  }
  function extras(now) {
    for (const [x, y, dx, dy] of lv.wind) {            // 落葉風：箭頭往風吹的方向飄
      ctx.save(); ctx.translate((x + .5) * cell, (y + .5) * cell); ctx.rotate(Math.atan2(dy, dx));
      ctx.fillStyle = ocean() ? 'rgba(40,130,220,.28)' : 'rgba(120,170,80,.25)'; ctx.fillRect(-cell * .42, -cell * .42, cell * .84, cell * .84);
      ctx.strokeStyle = ocean() ? 'rgba(20,90,180,.8)' : 'rgba(70,115,40,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const o = (((now / 700 + i / 3) % 1) - .5) * cell * .7; ctx.beginPath(); ctx.moveTo(o - cell * .08, -cell * .14); ctx.lineTo(o + cell * .06, 0); ctx.lineTo(o - cell * .08, cell * .14); ctx.stroke(); }
      ctx.restore();
    }
    lv.cracks.forEach(([x, y], i) => {
      if (cracked[i] === 2) { ctx.fillStyle = '#1c1107'; ctx.beginPath(); ctx.arc(x * cell, y * cell, HOLE * cell, 0, 7); ctx.fill(); return; }
      icon('🍂', x, y, .5);
    });
    if (lv.portal) for (const [p, c] of [[lv.portal.a, '#7b4fd0'], [lv.portal.b, '#2f9ec4']]) {
      ctx.strokeStyle = c; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p[0] * cell, p[1] * cell, cell * (.12 + i * .09), now / 260 + i * 2, now / 260 + i * 2 + 4); ctx.stroke(); }
    }
    const pit = (x, y, a) => { ctx.fillStyle = `rgba(14,26,44,${a})`; ctx.beginPath(); ctx.arc(x * cell, y * cell, HOLE * cell, 0, 7); ctx.fill(); };
    for (const [x, y] of lv.hidden) {                      // 隱形洞：靠近才看得到
      const a = Math.max(0, Math.min(1, (1.5 - Math.hypot(ball.x - x, ball.y - y)) / .7));
      if (a > 0) pit(x, y, a);
    }
    for (const b of lv.drift) { const [x, y] = driftAt(b); pit(x, y, .92); ctx.strokeStyle = '#9fdcff'; ctx.lineWidth = 2; ctx.stroke(); }
    if (lv.peek) lv.holes.forEach(([x, y], i) => { if (peeking() || seen.has(i) || state === 'ready') pit(x, y, .95); });
    if (lv.start2) {
      ctx.strokeStyle = '#e07a2f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lv.goal2[0] * cell, lv.goal2[1] * cell, cell * .34, 0, 7); ctx.stroke();
    }
    if (lv.blind) {
      ctx.strokeStyle = '#9a6a34'; ctx.lineWidth = WALL * 2 * cell; ctx.lineCap = 'round'; ctx.beginPath();
      for (const s of lv.walls.slice(4)) if (peeking() || state === 'ready' || bumped.has(s)) { ctx.moveTo(s[0] * cell, s[1] * cell); ctx.lineTo(s[2] * cell, s[3] * cell); }
      ctx.stroke();
    }
    for (const s of lv.planks || []) if (!broken.has(s)) {
      ctx.strokeStyle = '#b5651d'; ctx.lineWidth = cell * .16; ctx.setLineDash([cell * .22, cell * .06]); ctx.beginPath(); ctx.moveTo(s[0] * cell, s[1] * cell); ctx.lineTo(s[2] * cell, s[3] * cell); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const [x, y] of lv.paint) {                   // 塗色地板
      if (painted.has(cellNo(x, y))) { ctx.fillStyle = (x + y) % 2 ? 'rgba(255,92,138,.5)' : 'rgba(255,122,160,.5)'; ctx.fillRect(x * cell + cell * .09, y * cell + cell * .09, cell * .82, cell * .82); }
      else { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc((x + .5) * cell, (y + .5) * cell, cell * .07, 0, 7); ctx.fill(); }
    }
    const bar = (s, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(s[0] * cell, s[1] * cell); ctx.lineTo(s[2] * cell, s[3] * cell); ctx.stroke(); };
    ctx.lineCap = 'round';
    for (const s of lv.stubs) { bar(s, '#5a1f4a', cell * .2); bar(s, '#ff8fd0', cell * .12); }
    for (const d of lv.doors) {
      const shut_ = d.c === (flipped ? 1 : 0), col = d.c ? '#2878eb' : '#e63c3c';
      if (shut_) { bar(d.s, '#fff', cell * .22); bar(d.s, col, cell * .16); }
      else { ctx.setLineDash([cell * .08, cell * .14]); bar(d.s, col, cell * .08); ctx.setLineDash([]); }
    }
    for (const [x, y] of lv.toggles) {                 // 按鈕顏色＝現在按下去會打開的門
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .28, 0, 7); ctx.fill();
      ctx.fillStyle = flipped ? '#2878eb' : '#e63c3c'; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .2, 0, 7); ctx.fill();
      icon('⇄', x, y, .24);
    }
    for (const [list, col, dot] of [[lv.shrink, '#22b8cf', .07], [lv.grow, '#f08c00', .18]]) for (const [x, y] of list) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * (.27 + Math.sin(now / 260) * .02), 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * dot, 0, 7); ctx.fill();
    }
    if (lv.heavy) {
      const [x, y] = lv.heavy, w = cell * .56, sink = pressed ? cell * .05 : 0;
      ctx.fillStyle = '#4a4f5a'; ctx.fillRect(x * cell - w / 2, y * cell - w / 2, w, w);
      ctx.fillStyle = pressed ? '#69db7c' : '#ffd43b'; ctx.fillRect(x * cell - w * .36 + sink / 2, y * cell - w * .36 + sink, w * .72 - sink, w * .72 - sink);
      icon(pressed ? '✓' : '⚖️', x, y, .26);
    }
    ctx.lineCap = 'butt';
    if (lv.gates) lv.plates.forEach((p, n) => {          // n 的踏板開另一顆的門
      ctx.fillStyle = RING[1 - n]; ctx.globalAlpha = opened[1 - n] ? .3 : .85; ctx.fillRect(p[0] * cell - cell * .22, p[1] * cell - cell * .22, cell * .44, cell * .44);
      ctx.strokeStyle = RING[n]; ctx.lineWidth = 3; ctx.strokeRect(p[0] * cell - cell * .22, p[1] * cell - cell * .22, cell * .44, cell * .44); ctx.globalAlpha = 1;
      const g_ = lv.gates[1 - n]; ctx.strokeStyle = RING[1 - n]; ctx.lineWidth = cell * .13; ctx.globalAlpha = opened[1 - n] ? .2 : 1;
      ctx.beginPath(); ctx.moveTo(g_[0] * cell, g_[1] * cell); ctx.lineTo(g_[2] * cell, g_[3] * cell); ctx.stroke(); ctx.globalAlpha = 1;
    });
    if (lv.goal3) { ctx.strokeStyle = RING[2]; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lv.goal3[0] * cell, lv.goal3[1] * cell, cell * .34, 0, 7); ctx.stroke(); }
    for (const [x, y] of lv.bumps) icon(th() === 9 ? '🌵' : th() === 8 ? '🍬' : snowy() ? '⛄' : '🍄', x, y, .36);
    lv.stars.forEach(([x, y], i) => { if (!got.has(i)) icon('⭐', x, y, .4 + Math.sin(now / 250 + i) * .03); });
    if (lv.key && !hasKey) icon('🔑', ...lv.key, .46);
    if (lv.gate) {
      const [a, b, c, d] = lv.gate; ctx.strokeStyle = hasKey ? 'rgba(120,70,20,.25)' : '#7a3b12'; ctx.lineWidth = cell * .14; ctx.setLineDash([cell * .14, cell * .08]);
      ctx.beginPath(); ctx.moveTo(a * cell, b * cell); ctx.lineTo(c * cell, d * cell); ctx.stroke(); ctx.setLineDash([]);
    }
    if (lv.clover && !usedClover) icon('🍀', ...lv.clover, .46);
    for (const [x, y, dx, dy] of lv.boost) {
      ctx.save(); ctx.translate((x + .5) * cell, (y + .5) * cell); ctx.rotate(Math.atan2(dy, dx)); ctx.strokeStyle = `rgba(255,200,40,${.55 + .4 * Math.sin(now / 90)})`; ctx.lineWidth = 4;
      for (const o of [-.18, .1]) { ctx.beginPath(); ctx.moveTo(o * cell, -cell * .2); ctx.lineTo((o + .18) * cell, 0); ctx.lineTo(o * cell, cell * .2); ctx.stroke(); }
      ctx.restore();
    }
    if (locked_()) icon('🔒', lv.goal[0], lv.goal[1], .42);
    for (const b of lv.bugs) icon(th() === 10 ? '👻' : space() ? '👾' : ocean() ? '🦀' : '🐞', ...bugAt(b), .36);
    for (const [x, y] of lv.whirl) {
      pit(x, y, .9); ctx.strokeStyle = 'rgba(30,110,200,.75)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * (.3 + i * .12), -now / 220 + i * 2.1, -now / 220 + i * 2.1 + 2.4); ctx.stroke(); }
    }
    for (const t of lv.tide) {
      const [a, b, c, d] = t.s, shut = shutTide(t);
      ctx.strokeStyle = shut ? '#0d6e8c' : 'rgba(13,110,140,.2)'; ctx.lineWidth = cell * .13; ctx.setLineDash(shut ? [] : [cell * .1, cell * .15]);
      ctx.beginPath(); ctx.moveTo(a * cell, b * cell); ctx.lineTo(c * cell, d * cell); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const [x, y] of lv.sand) {
      const cx_ = (x + .5) * cell, cy_ = (y + .5) * cell;
      ctx.fillStyle = 'rgba(196,140,58,.6)'; ctx.beginPath(); ctx.arc(cx_, cy_, cell * .46, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,78,24,.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const k = 1 - (now / 1600 + i / 3) % 1; ctx.beginPath(); ctx.arc(cx_, cy_, cell * .44 * k, now / 500 + i * 2, now / 500 + i * 2 + 4); ctx.stroke(); }
    }
    for (const [x, y, d] of lv.disc) {
      const a0 = d * now / 450;
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.7)' : 'rgba(225,80,120,.55)'; ctx.beginPath(); ctx.moveTo(x * cell, y * cell); ctx.arc(x * cell, y * cell, cell * .44, a0 + i * Math.PI / 3, a0 + (i + 1) * Math.PI / 3); ctx.fill(); }
    }
    for (const [x, y] of lv.tramp) {
      ctx.fillStyle = '#2b4b8f'; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = cell * .08; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .3, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * (.1 + .05 * Math.sin(now / 200)), 0, 7); ctx.stroke();
    }
    for (const [x, y] of filled) {                     // 填平的壕溝
      ctx.fillStyle = '#b98a4e'; ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);
      ctx.strokeStyle = 'rgba(80,50,20,.55)'; ctx.lineWidth = 2; ctx.beginPath();
      for (const o of [.34, .66]) { ctx.moveTo(x * cell + 3, (y + o) * cell); ctx.lineTo((x + 1) * cell - 3, (y + o) * cell); }
      ctx.stroke();
    }
    for (const [x, y] of pits) {
      const g2 = ctx.createLinearGradient(0, y * cell, 0, (y + 1) * cell); g2.addColorStop(0, '#0d0906'); g2.addColorStop(1, '#4a3420');
      ctx.fillStyle = g2; ctx.fillRect(x * cell, (y + .06) * cell, cell, cell * .88);
    }
    for (const c of crates) {
      const x = (c.fx + (c.x - c.fx) * c.a + .16) * cell, y = (c.fy + (c.y - c.fy) * c.a + .16) * cell, w = cell * .68;
      ctx.fillStyle = 'rgba(40,20,5,.4)'; ctx.fillRect(x + cell * .06, y + cell * .08, w, w);
      ctx.fillStyle = '#d99a4e'; ctx.fillRect(x, y, w, w);
      ctx.strokeStyle = '#7a4a1c'; ctx.lineWidth = cell * .07; ctx.strokeRect(x + cell * .035, y + cell * .035, w - cell * .07, w - cell * .07);
      ctx.lineWidth = cell * .05; ctx.beginPath(); ctx.moveTo(x + cell * .08, y + cell * .08); ctx.lineTo(x + w - cell * .08, y + w - cell * .08); ctx.moveTo(x + w - cell * .08, y + cell * .08); ctx.lineTo(x + cell * .08, y + w - cell * .08); ctx.stroke();
    }
    for (const [x, y, sign] of lv.mags) {
      const now_ = sign * (swapped ? -1 : 1), rgb = now_ > 0 ? '40,120,235' : '230,60,60';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const k = (now / 1300 + i / 3) % 1, q = now_ > 0 ? 1 - k : k; ctx.strokeStyle = `rgba(${rgb},${.55 * (now_ > 0 ? k : 1 - k)})`; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * (.22 + q * .7), 0, 7); ctx.stroke(); }
      ctx.fillStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); icon('🧲', x, y, .24);
    }
    for (const [x, y] of lv.swaps) {
      ctx.fillStyle = '#4a4f5a'; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .25, 0, 7); ctx.fill();
      for (const [a0, col] of [[0, swapped ? '#e63c3c' : '#2878eb'], [Math.PI, swapped ? '#2878eb' : '#e63c3c']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * .17, a0 + .8, a0 + .8 + Math.PI); ctx.fill(); }
    }
    if (lv.notes.length) lv.notes.forEach(([x, y], i) => {
      const demo = demoing(), flash = demo && state !== 'ready' && i === demoShown, done = i < noteNo;
      const hidden = lv.hear && !done && !flash;
      ctx.fillStyle = hidden ? '#8d86a8' : NOTE_COLOR[i];
      if (done || flash) { ctx.save(); ctx.shadowColor = NOTE_COLOR[i]; ctx.shadowBlur = 16; }
      ctx.beginPath(); ctx.arc(x * cell, y * cell, cell * (flash ? .38 : .28), 0, 7); ctx.fill();
      if (done || flash) ctx.restore();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = i === noteNo && !lv.hear ? 4 : 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `900 ${cell * .32}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(hidden ? '♪' : done ? '✓' : String(i + 1), x * cell, y * cell);
    });
    for (const j of lv.jelly) icon('🪼', ...bugAt(j), .4);
    if (lv.bubble && !usedBubble) icon('🫧', ...lv.bubble, .46);
  }

  const shade = document.createElement('canvas');
  function draw(now) {
    film();
    const W = cv.width / dpr, H = cv.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (lv.flip) { const a_ = angle(), c_ = Math.abs(Math.cos(a_)), n_ = Math.abs(Math.sin(a_)), k_ = Math.min(1, W / (W * c_ + H * n_), H / (W * n_ + H * c_)); ctx.translate(W / 2, H / 2); ctx.scale(k_, k_); ctx.rotate(a_); ctx.translate(-W / 2, -H / 2); }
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
    extras(now);
    if (showHint && hintPath) {
      ctx.strokeStyle = 'rgba(40,120,200,.6)'; ctx.lineWidth = 3; ctx.setLineDash([3, 8]); ctx.lineCap = 'round';
      ctx.beginPath(); hintPath.forEach((p, i) => i ? ctx.lineTo(p[0] * cell, p[1] * cell) : ctx.moveTo(p[0] * cell, p[1] * cell));
      ctx.stroke(); ctx.setLineDash([]);
    }
    if (ghost && (state === 'play' || state === 'fall')) {
      const f = time * 10, i = Math.floor(f), a = ghost[Math.min(i, ghost.length - 1)], b = ghost[Math.min(i + 1, ghost.length - 1)];
      const jump = Math.hypot(b[0] - a[0], b[1] - a[1]) > 100, t = jump ? 0 : f - i;
      const gx2 = (a[0] + (b[0] - a[0]) * t) / 100 * cell, gy2 = (a[1] + (b[1] - a[1]) * t) / 100 * cell;
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.strokeStyle = 'rgba(60,110,170,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx2, gy2, R * cell, 0, 7); ctx.fill(); ctx.stroke();
    }
    let { x, y } = ball, r = (ball.r || R) * cell;
    if (fall) {
      const k = Math.min(1, (now - fall.t) / 450);
      x = fall.x + (fall.hx - fall.x) * Math.min(1, k * 2); y = fall.y + (fall.hy - fall.y) * Math.min(1, k * 2);
      r *= 1 - k * .6; ctx.globalAlpha = 1 - k * .85;
    }
    if (hop > 0) r *= 1 + .5 * Math.sin(Math.min(1, hop / .8) * Math.PI);
    liftK += ((lifted && !fall ? 1 : 0) - liftK) * .14;           // 飄起來：球變大、影子留在下面
    const sr = r * (1 - liftK * .25), drop = liftK * cell * .34;
    r *= 1 + liftK * .45;
    const px = x * cell, py = y * cell;
    ctx.fillStyle = 'rgba(60,35,10,.35)'; ctx.beginPath(); ctx.ellipse(px + sr * .35 + drop * .6, py + sr * .45 + drop, sr, sr * .92, 0, 0, 7); ctx.fill();
    const gr = ctx.createRadialGradient(px - r * .38, py - r * .42, r * .05, px, py, r);
    SKINS[save.skin][2].forEach((c, i) => gr.addColorStop([0, .25, .6, .85, 1][i], c));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
    if (state !== 'fall') dressBall(px, py, r);
    if (balls) balls.forEach((q, n) => {
      if (!n) return;
      const bx = q.x * cell, by = q.y * cell, rr2 = (q.r || R) * cell, g2 = ctx.createRadialGradient(bx - rr2 * .38, by - rr2 * .42, rr2 * .05, bx, by, rr2);
      BALLS[n].forEach((c, i) => g2.addColorStop([0, .3, .75, 1][i], c));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(bx, by, rr2, 0, 7); ctx.fill();
      if (q.mirror && !locked[n]) { ctx.fillStyle = '#fff'; ctx.font = `bold ${rr2 * 1.5}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⇄', bx, by); }
    });
    drawTail(); drawBoss(now);
    if (lv.lava) {
      const top = (lv.rows - Math.max(0, time - tries - 4) * lv.lava) * cell, bottom = lv.rows * cell;
      if (top < bottom) {
        const lg = ctx.createLinearGradient(0, top, 0, top + cell * 2); lg.addColorStop(0, 'rgba(255,200,60,.92)'); lg.addColorStop(.25, 'rgba(240,90,20,.85)'); lg.addColorStop(1, 'rgba(150,20,10,.85)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, bottom);
        for (let q = 0; q <= 24; q++) ctx.lineTo(q / 24 * lv.cols * cell, top + Math.sin(q * .9 + now / 260) * 4);
        ctx.lineTo(lv.cols * cell, bottom); ctx.fill();
      }
    }
    if (peeking() && state === 'play') { ctx.fillStyle = 'rgba(90,58,23,.85)'; ctx.font = `bold ${cell * 1.4}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(Math.ceil(lv.peek - (time - tries)), lv.cols * cell / 2, lv.rows * cell / 2); }
    if (float_ > 0 && !(hop > 0) && !lifted) { ctx.fillStyle = 'rgba(190,235,255,.4)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, r + 7 + (float_ < 1 ? Math.sin(now / 50) * 3 : 0), 0, 7); ctx.fill(); ctx.stroke(); }
    if (dizzy > 0) icon('💫', x, y - .42, .34);
    if (shield) { ctx.strokeStyle = '#3fae4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, r + 4, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (lv.night) {                                    // 夜晚：只看得到鋼珠周圍
      const dark = ctx.createRadialGradient(px, py, cell * .9, px, py, cell * 2.3);
      dark.addColorStop(0, 'rgba(8,14,30,0)'); dark.addColorStop(1, 'rgba(8,14,30,.95)');
      ctx.fillStyle = dark; ctx.fillRect(-pad, -pad, W, H);
      for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(230,255,140,${.25 + .6 * Math.abs(Math.sin(now / 600 + i * 2))})`; ctx.beginPath(); ctx.arc((i * .618 % 1) * lv.cols * cell + Math.sin(now / 900 + i) * 8, (i * .381 % 1) * lv.rows * cell + Math.cos(now / 800 + i) * 8, 2, 0, 7); ctx.fill(); }
      ctx.strokeStyle = `rgba(255,240,170,${.4 + pulse * .4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx * cell, gy * cell, cell * .3, 0, 7); ctx.stroke();
    }
    if (lv.storm && state === 'play') {                 // 沙塵暴：每 9 秒颳 3 秒
      const t_ = (time - tries) % 9, k_ = t_ > 6 ? Math.min(1, (t_ - 6) * 2, (9 - t_) * 2) : 0;
      if (k_ > 0) {
        const veil = ctx.createRadialGradient(px, py, cell * 1.1, px, py, cell * 2.6);
        veil.addColorStop(0, 'rgba(198,150,80,0)'); veil.addColorStop(1, `rgba(198,150,80,${.93 * k_})`);
        ctx.fillStyle = veil; ctx.fillRect(-pad, -pad, W, H);
        ctx.strokeStyle = `rgba(255,236,190,${.55 * k_})`; ctx.lineWidth = 2;
        for (let i = 0; i < 26; i++) { const sx = ((i * .618 + now / 900) % 1) * W - pad, sy = (i * .381 % 1) * H - pad; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + cell * .5, sy + cell * .08); ctx.stroke(); }
      }
    }
    if (lv.torch) {                                     // 鬼屋：手電筒朝鋼珠前進的方向照
      if (Math.hypot(ball.vx, ball.vy) > .35) { const want = Math.atan2(ball.vy, ball.vx); face += Math.atan2(Math.sin(want - face), Math.cos(want - face)) * .12; }
      if (shade.width !== cv.width || shade.height !== cv.height) { shade.width = cv.width; shade.height = cv.height; }
      const k = shade.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
      k.globalCompositeOperation = 'source-over'; k.clearRect(-pad, -pad, W, H); k.fillStyle = 'rgba(14,8,28,.93)'; k.fillRect(-pad, -pad, W, H);
      k.globalCompositeOperation = 'destination-out';
      k.fillStyle = '#000d'; k.beginPath(); k.arc(px, py, cell * 1.15, 0, 7); k.fill();
      k.beginPath(); k.moveTo(px, py); k.arc(px, py, cell * 4.5, face - .6, face + .6); k.closePath(); k.fill();
      ctx.drawImage(shade, -pad, -pad, W, H);
      ctx.strokeStyle = `rgba(255,240,170,${.4 + pulse * .4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx * cell, gy * cell, cell * .3, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function physics(dt) {
    const [rx, ry] = input(), flip = (dizzy > 0 ? -.7 : 1) * (ball.mirror ? -1 : 1), a_ = angle(), ix = (rx * Math.cos(a_) + ry * Math.sin(a_)) * flip, iy = (-rx * Math.sin(a_) + ry * Math.cos(a_)) * flip, power = 30 * SENS[save.sens][1] * (lv.power || 1);
    ball.vx += ix * power * dt; ball.vy += iy * power * dt;
    if (!(frozen > 0)) clock += dt;
    const cx = Math.floor(ball.x), cy = Math.floor(ball.y);
    for (const [x, y, dx, dy] of lv.wind) if (x === cx && y === cy) { ball.vx += dx * 5 * dt; ball.vy += dy * 5 * dt; }
    for (const [x, y] of lv.whirl) {
      const dx = x - ball.x, dy = y - ball.y, d = Math.hypot(dx, dy);
      if (d < 1 && d > .01 && !(float_ > 0)) { const p = 6 * (1 - d) + 1.5; ball.vx += (dx / d * p - dy / d * p * .5) * dt; ball.vy += (dy / d * p + dx / d * p * .5) * dt; }
    }
    for (const [x, y, dx, dy] of lv.boost) if (x === cx && y === cy) { ball.vx += dx * 9 * dt; ball.vy += dy * 9 * dt; }
    for (const [x, y] of lv.sand) if (x === cx && y === cy) { ball.vx += (x + .5 - ball.x) * 14 * dt; ball.vy += (y + .5 - ball.y) * 14 * dt; const d_ = Math.exp(-3.2 * dt); ball.vx *= d_; ball.vy *= d_; }
    for (const [x, y, d] of lv.disc) {
      const dx = ball.x - x, dy = ball.y - y, r_ = Math.hypot(dx, dy);
      if (r_ < .44 && !(hop > 0)) { const p = 9 * d * dt / Math.max(r_, .15); ball.vx += -dy * p; ball.vy += dx * p; }
    }
    for (const [x, y, sign] of lv.mags) {
      const dx = x - ball.x, dy = y - ball.y, d = Math.hypot(dx, dy);
      if (d < 1.7 && d > .06 && !(float_ > 0) && !(frozen > 0)) { const p = 14 * (1 - d / 1.7) * sign * (swapped ? -1 : 1); ball.vx += dx / d * p * dt; ball.vy += dy / d * p * dt; }
    }
    if (boss && boss.c === 12 && foe && !(frozen > 0)) { const dx = foe.x - ball.x, dy = foe.y - ball.y, d = Math.hypot(dx, dy); if (d < 2.4 && d > .1) { ball.vx += dx / d * 4 * (1 - d / 2.4) * dt; ball.vy += dy / d * 4 * (1 - d / 2.4) * dt; } }
    const icy = lv.ice.some(([x, y]) => x === cx && y === cy);
    const muddy = lv.mud.some(([x, y]) => x === cx && y === cy);
    const drag_ = Math.exp((muddy ? -7 : icy || lv.slick ? -.3 : lifted ? -.9 : -1.6) * dt); ball.vx *= drag_; ball.vy *= drag_;
    const sp = Math.hypot(ball.vx, ball.vy), max = 7;
    if (sp > max) { ball.vx *= max / sp; ball.vy *= max / sp; }
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (crates.length) crateStep(dt, ix, iy);
    const min = (ball.r || R) + WALL;
    for (let pass = 0; pass < 2; pass++) for (const s of (lv.gate && !hasKey ? lv.walls.concat([lv.gate]) : lv.walls).concat(lv.tide.filter(shutTide).map(t => t.s), lv.stubs, shutDoors(),
      (lv.planks || []).filter(w => !broken.has(w)), lv.gates && !opened[ball.n || 0] ? [lv.gates[ball.n || 0]] : [])) {
      const dx = s[2] - s[0], dy = s[3] - s[1];
      const t = Math.max(0, Math.min(1, ((ball.x - s[0]) * dx + (ball.y - s[1]) * dy) / (dx * dx + dy * dy)));
      const nx = ball.x - s[0] - dx * t, ny = ball.y - s[1] - dy * t, d = Math.hypot(nx, ny);
      if (d >= min || d === 0) continue;
      const ux = nx / d, uy = ny / d;
      ball.x += ux * (min - d); ball.y += uy * (min - d);
      const vn = ball.vx * ux + ball.vy * uy;
      if (lv.blind) bumped.add(s);
      if (vn < -1.8 && lv.planks && lv.planks.includes(s)) { broken.add(s); ball.vx *= .5; ball.vy *= .5; tone(110, .25, .4, 'sawtooth'); continue; }
      if (vn < 0) {
        ball.vx -= 1.3 * vn * ux; ball.vy -= 1.3 * vn * uy;
        if (vn < -1.3) tone(170 + Math.random() * 40, .07, Math.min(.4, -vn * .06), 'triangle');
      }
    }
  }

  // 倉庫的箱子：實心方塊；頂著它傾斜一下下，就往前滑一格
  function crateStep(dt, ix, iy) {
    const br = ball.r || R, H = .34;
    let touched = -1;
    crates.forEach((c, n) => {
      if (c.a < 1) c.a = Math.min(1, c.a + dt / .2);
      const mx = c.x + .5, my = c.y + .5;
      const qx = Math.max(mx - H, Math.min(mx + H, ball.x)), qy = Math.max(my - H, Math.min(my + H, ball.y));
      let nx = ball.x - qx, ny = ball.y - qy, d = Math.hypot(nx, ny);
      if (d >= br) return;
      if (d === 0) { nx = ball.x - mx; ny = ball.y - my; d = Math.hypot(nx, ny) || 1; }
      const ux = nx / d, uy = ny / d;
      ball.x += ux * (br - d); ball.y += uy * (br - d);
      const vn = ball.vx * ux + ball.vy * uy;
      if (vn < 0) { ball.vx -= 1.2 * vn * ux; ball.vy -= 1.2 * vn * uy; if (vn < -1.3) tone(130, .08, Math.min(.35, -vn * .06), 'square'); }
      const dx = Math.abs(ball.x - mx) > Math.abs(ball.y - my) ? (ball.x < mx ? 1 : -1) : 0, dy = dx ? 0 : (ball.y < my ? 1 : -1);
      if (c.a === 1 && (dx ? Math.abs(ball.y - my) < H : Math.abs(ball.x - mx) < H) && ix * dx + iy * dy > .07) {
        touched = n;
        if (push.n !== n) push = { n, t: 0 };
        push.t += dt;
        if (push.t > .14) slide(n, dx, dy);
      }
    });
    if (touched < 0) push.t = Math.max(0, push.t - dt * 2);
  }
  function slide(n, dx, dy) {
    const c = crates[n], tx = c.x + dx, ty = c.y + dy, d = dx ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
    push = { n: -1, t: 0 };
    if (!c || !lv.open[cellNo(c.x, c.y)][d] || crates.some(o => o.x === tx && o.y === ty) || (lv.goal[0] === tx + .5 && lv.goal[1] === ty + .5)) return tone(90, .12, .25, 'square');
    Object.assign(c, { fx: c.x, fy: c.y, x: tx, y: ty, a: 0 }); tone(160, .22, .3, 'sawtooth', 0, 110);
    const k = pits.findIndex(p => p[0] === tx && p[1] === ty);
    if (k >= 0) { filled.push(pits.splice(k, 1)[0]); crates.splice(n, 1); tone(330, .2, .25, 'triangle', .16); tone(494, .3, .2, 'triangle', .26); }
    if (showHint) hintPath = route();
  }

  // 蘑菇和甲蟲：把球彈開
  function knock() {
    const things = lv.bumps.map(p => [p[0], p[1], 3.2]).concat(lv.bugs.map(b => [...bugAt(b), 2]));
    for (const [x, y, kick] of things) {
      const nx = ball.x - x, ny = ball.y - y, d = Math.hypot(nx, ny), min = R + BUMP;
      if (d >= min || d === 0) continue;
      const ux = nx / d, uy = ny / d, vn = ball.vx * ux + ball.vy * uy;
      ball.x += ux * (min - d); ball.y += uy * (min - d);
      if (vn < 0) { const out = Math.max(-vn * .7, kick * .5); ball.vx += (out - vn) * ux; ball.vy += (out - vn) * uy; if (vn < -.4) tone(330, .12, .25, 'sine', 0, 520); }
    }
  }
  const near = (p, d) => Math.hypot(ball.x - p[0], ball.y - p[1]) < d;
  function pickups() {
    if (!(hop > -.4) && lv.tramp.some(p => near(p, .32))) {
      hop = .8; float_ = Math.max(float_, .8); tone(220, .3, .3, 'sine', 0, 880);
      const sp_ = Math.hypot(ball.vx, ball.vy) || 1, to_ = Math.max(sp_ * 1.2, 2.2); ball.vx *= to_ / sp_; ball.vy *= to_ / sp_;
    }
    if (lv.bubble && !usedBubble && near(lv.bubble, .35)) { usedBubble = true; float_ = 5; tone(600, .5, .2, 'sine', 0, 1400); }
    if (dizzy <= -1 && lv.jelly.some(j => near(bugAt(j), R + .14))) { dizzy = 2.5; tone(200, .5, .25, 'sawtooth', 0, 500); }
    const at = lv.notes.findIndex(p => near(p, .3));
    if (at >= 0 && at !== onNote) {
      if (at === noteNo) {
        noteNo++; tone(NOTE_HZ[at], .45, .3, 'sine'); tone(NOTE_HZ[at] * 2, .3, .08, 'sine'); hintPath = route(); footer();
        if (noteNo === lv.notes.length) { [523, 659, 784, 659, 880, 1047, 784, 1319].forEach((f, k) => tone(f, .3, .2, 'triangle', .35 + k * .16)); }
      } else if (at > noteNo) {
        tone(150, .18, .25, 'triangle'); if (lv.strict && noteNo) { noteNo = 0; hintPath = route(); footer(); }
      } else tone(NOTE_HZ[at], .2, .12, 'sine');
    }
    onNote = at;
    const sw = lv.swaps.findIndex(p => near(p, .28));
    if (sw >= 0 && sw !== onSwap) { swapped = !swapped; tone(swapped ? 440 : 660, .18, .25, 'square'); tone(swapped ? 660 : 440, .2, .2, 'square', .09); footer(); }
    onSwap = sw;
    if (paintable.size) {
      const c = cellNo(Math.floor(ball.x), Math.floor(ball.y));
      if (paintable.has(c) && !painted.has(c) && !(float_ > 0)) {
        painted.add(c); tone(420 + painted.size / paintable.size * 600, .12, .14, 'sine'); footer(); if (showHint) hintPath = route();
        if (painted.size === paintable.size) [523, 659, 784, 1047].forEach((f, k) => tone(f, .3, .2, 'triangle', .1 + k * .14));
      }
    }
    if (!small && lv.shrink.some(p => near(p, .3))) { small = true; ball.r = .15; tone(900, .35, .25, 'sine', 0, 1500); footer(); }
    if (small && lv.grow.some(p => near(p, .3))) { small = false; ball.r = undefined; tone(500, .35, .25, 'sine', 0, 220); footer(); }
    if (lv.heavy) {
      const on = near(lv.heavy, .3);
      if (on && !onHeavy && !pressed) {
        if (small) tone(700, .12, .15, 'sine');
        else { pressed = true; tone(130, .3, .4, 'square'); [392, 523, 784].forEach((f, k) => tone(f, .3, .2, 'triangle', .2 + k * .14)); hintPath = route(); footer(); }
      }
      onHeavy = on;
    }
    const tg = lv.toggles.findIndex(p => near(p, .28));
    if (tg >= 0 && tg !== onToggle) { flipped = !flipped; tone(flipped ? 440 : 660, .18, .25, 'square'); tone(flipped ? 660 : 440, .2, .2, 'square', .09); hintPath = route(); footer(); }
    onToggle = tg;
    lv.stars.forEach((p, i) => { if (!got.has(i) && near(p, .35)) { got.add(i); tone(988, .18, .2, 'sine'); tone(1319, .25, .15, 'sine', .08); footer(); if (lv.need) hintPath = route(); } });
    if (lv.key && !hasKey && near(lv.key, .35)) { hasKey = true; tone(523, .15, .25, 'square'); tone(784, .3, .2, 'square', .12); hintPath = route(); footer(); }
    if (lv.clover && !usedClover && near(lv.clover, .35)) { usedClover = true; shield = 1; tone(700, .3, .2, 'sine', 0, 1100); footer(); }
    if (lv.portal && near(lv.portal.a, .22)) { ball.x = lv.portal.b[0]; ball.y = lv.portal.b[1]; ball.vx *= .3; ball.vy *= .3; tone(300, .35, .25, 'sine', 0, 900); hintPath = route(); }
    // 枯葉：第一次滾過去裂開，離開之後就變成洞
    lv.cracks.forEach((p, i) => {
      if (!cracked[i] && near(p, .3)) { cracked[i] = 1; tone(120, .2, .3, 'sawtooth'); }
      else if (cracked[i] === 1 && !near(p, .45)) cracked[i] = 2;
    });
  }

  function check(now) {
    knock(); pickups();
    if (bossStep(1 / 960)) {
      keepCrates = lv.crates.length > 0;
      state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx: ball.x, hy: ball.y }; falls++; tone(180, .6, .35, 'sawtooth', 0, 60); navigator.vibrate && navigator.vibrate(120); roll(0); footer(); return;
    }
    if (lv.lava && ball.y > lv.rows - Math.max(0, time - tries - 4) * lv.lava) {
      state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx: ball.x, hy: ball.y }; falls++; tone(200, .6, .35, 'sawtooth', 0, 70); roll(0); footer(); return;
    }
    dizzy -= 1 / 960; float_ -= 1 / 960; hop -= 1 / 960;
    // 紫色格子：球飄起來 1.5 秒，可以飛過洞；時間到了還在洞上面，就等飄過去才落地
    if (lv.anti.some(([x, y]) => x === Math.floor(ball.x) && y === Math.floor(ball.y))) {
      if (!lifted) tone(300, .45, .25, 'sine', 0, 760);
      lifted = true; float_ = Math.max(float_, 1.5);
    } else if (lifted && float_ <= .05) {
      const under = lv.holes.concat(lv.whirl, lv.cracks.filter((_, i) => cracked[i] === 2), lv.hidden, lv.drift.map(driftAt));
      if (under.some(([x, y]) => Math.hypot(ball.x - x, ball.y - y) < CATCH + .08)) float_ = .05; else lifted = false;
    }
    const holes = float_ > 0 ? [] : lv.holes.concat(lv.whirl,lv.cracks.filter((_, i) => cracked[i] === 2), lv.hidden, lv.drift.map(driftAt));
    for (const [hx, hy] of holes) if (Math.hypot(ball.x - hx, ball.y - hy) < CATCH) {
      if (shield) {                                    // 幸運草：彈回來一次
        shield = 0; const dx = ball.x - hx, dy = ball.y - hy, d = Math.hypot(dx, dy) || 1;
        ball.x = hx + dx / d * .3; ball.y = hy + dy / d * .3; ball.vx = dx / d * 1.5; ball.vy = dy / d * 1.5; saved = now; tone(880, .3, .3, 'sine', 0, 440); footer(); return;
      }
      if (saved && now - saved < 400) return;
      if (lv.peek) seen.add(lv.holes.findIndex(h => h[0] === hx && h[1] === hy));
      state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx, hy }; falls++;
      tone(260, .4, .35, 'sine', 0, 60); navigator.vibrate && navigator.vibrate(60); roll(0); footer(); return;
    }
    if (pits.length && !(float_ > 0) && pits.some(([x, y]) => Math.abs(ball.x - x - .5) < .4 && Math.abs(ball.y - y - .5) < .4)) {
      if (shield) { shield = 0; ball.x -= ball.vx * .12; ball.y -= ball.vy * .12; ball.vx *= -1; ball.vy *= -1; saved = now; footer(); return; }
      if (saved && now - saved < 400) return;
      const hx = Math.floor(ball.x) + .5, hy = Math.floor(ball.y) + .5;
      state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx, hy }; falls++;
      tone(260, .4, .35, 'sine', 0, 60); navigator.vibrate && navigator.vibrate(60); roll(0); footer(); return;
    }
    if (lv.cp && !cpHit && Math.hypot(ball.x - lv.cp[0], ball.y - lv.cp[1]) < .35) { cpHit = true; tone(660, .2, .2, 'sine'); tone(880, .3, .2, 'sine', .1); }
    if (!locked_() && Math.hypot(ball.x - lv.goal[0], ball.y - lv.goal[1]) < .22) win();
  }

  // 雙珠：同一個傾斜控制兩顆；進了自己的洞杯就固定住，掉洞只有那一顆回起點
  function twinStep(dt) {
    const main = balls[0];
    const inside = p => [Math.max(.33, Math.min(lv.cols - .33, p.x)), Math.max(.33, Math.min(lv.rows - .33, p.y))];
    const rehint = () => { const q = balls.find((_, n) => !locked[n]); if (q) { ball = q; hintPath = Levels.solve(lv, inside(q), goalsOf()[q.n]) || Levels.solve(lv, startsOf()[q.n], goalsOf()[q.n]); } };
    balls.forEach((b, n) => {
      if (locked[n]) return;
      ball = b; physics(dt); knock();
      const goal = goalsOf()[n], start = startsOf()[n];
      if (lv.plates && !opened[1 - n] && Math.hypot(b.x - lv.plates[n][0], b.y - lv.plates[n][1]) < .36) { opened[1 - n] = true; tone(440, .15, .25, 'square'); tone(660, .25, .2, 'square', .1); }
      // 大珠不會掉進小洞
      if (lv.holes.some(([x, y], h) => !(lv.radius && n === 0 && h % 2 === 0) && Math.hypot(b.x - x, b.y - y) < CATCH)) {
        falls++; tone(260, .4, .35, 'sine', 0, 60); Object.assign(b, { x: start[0], y: start[1], vx: 0, vy: 0 }); footer();
        if (locked.some(Boolean)) rehint();
      } else if (Math.hypot(b.x - goal[0], b.y - goal[1]) < .22) {
        locked[n] = true; Object.assign(b, { x: goal[0], y: goal[1], vx: 0, vy: 0 }); tone(784, .3, .25, 'sine'); hintPath = null; rehint();
      }
    });
    ball = main;
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      if (locked[i] || locked[j]) continue;
      const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, min = (a.r || R) + (b.r || R);
      const ux = dx ? dx / d : 1, uy = dy / d;
      if (lv.magnet && d < 2.5) { const f = lv.magnet * 4 * (1 - d / 2.5) * dt; a.vx += ux * f; a.vy += uy * f; b.vx -= ux * f; b.vy -= uy * f; }
      if (d < min) {                                     // 實心：相撞彈開
        const push = (min - d) / 2, v = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
        a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
        if (v < 0) { a.vx += v * ux * .65; a.vy += v * uy * .65; b.vx -= v * ux * .65; b.vy -= v * uy * .65; if (v < -1.3) tone(520, .08, .2, 'triangle'); }
      }
    }
    if (locked.every(Boolean)) win();
  }
  function advance(dt, now) {
    if (peeking()) return;
    if (demoing()) {
      const k = Math.floor((time - tries - .5) / .7);
      if (k >= 0 && k < lv.notes.length && k !== demoShown) { demoShown = k; tone(NOTE_HZ[k], .45, .3, 'sine'); }
      return;
    }
    if (frozen > 0) { frozen -= dt; tries += dt; }
    if (balls) twinStep(dt); else { physics(dt); check(now); }
    runTick();
  }

  function respawn() {
    const from = cpHit ? lv.cp : lv.start;
    cracked = []; saved = 0; tries = time; dizzy = -1; float_ = 0; usedBubble = false; hop = -1; face = Math.PI / 2; lifted = false; liftK = 0;
    flipped = false; onToggle = -1; onHeavy = false; small = false;
    swapped = false; onSwap = -1; onNote = -1; demoShown = -1; if (keepCrates) keepCrates = false; else resetCrates();
    ball = { x: from[0], y: from[1], vx: 0, vy: 0 }; fall = null; state = 'play';
    balls = null; locked = []; opened = []; broken = new Set();
    if (lv.start2) {
      balls = startsOf().filter(Boolean).map((p, n) => ({ x: p[0], y: p[1], vx: 0, vy: 0, n, r: lv.radius ? lv.radius[n] : 0, mirror: lv.mirror && n === 1 }));
      ball = balls[0]; locked = balls.map(() => false);
    }
    hintPath = route(); resetBoss();
    if (lv.big) ball.r = lv.big;
    if (lv.reverse) ball.mirror = true;
  }

  function sample() { while (trail.length <= time * 10 && trail.length < 1800) trail.push([Math.round(ball.x * 100), Math.round(ball.y * 100)]); }
  let last = 0, pausedAt = 0, pausedSum = 0;
  // 暫停：球、秒數、魔王和各種機關一起停住（遊戲用的時鐘扣掉暫停的時間）
  function pause() {
    if (state !== 'play') return;
    state = 'pause'; roll(0); pausedAt = performance.now(); drag = null; dragVec = [0, 0];
    popup('⏸ 暫停', '球和時間都停住了。<br>拿好手機再按「繼續」。', [['繼續', () => setTimeout(() => { if (state !== 'pause') return; calibrate(); pausedSum += performance.now() - pausedAt; state = 'play'; }, 250)], ['‹ 選關', menu, true]]);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (state === 'pause') { last = now - pausedSum; if (lv) draw(pausedAt - pausedSum); return; }      // 畫面照畫，只是時間不走
    now -= pausedSum;
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)); last = now;   // 不能是負的：暫停後第一格會倒退
    if (!lv) return;
    if (state === 'play') {
      time += dt; sample();
      if (run && run.type === 'rush') footer();
      if (lv.limit) {
        footer();
        if (time - tries > lv.limit) { state = 'fall'; fall = { t: now, x: ball.x, y: ball.y, hx: ball.x, hy: ball.y }; falls++; tone(400, .6, .3, 'square', 0, 90); footer(); }
      }
      for (let i = 0; i < 8 && state === 'play'; i++) { advance(dt / 8, now); }
      if (state === 'play') roll(Math.hypot(ball.vx, ball.vy));
    } else if (state === 'fall' && now - fall.t > 700) respawn();
    draw(now);
  }

  /* ---------- 畫面 ---------- */
  function popup(title, text, buttons) {
    $('card').className = '';
    $('card').innerHTML = `<h2>${title}</h2><p>${text}</p><div class="row"></div>`;
    for (const [label, fn, alt] of buttons) {
      const b = document.createElement('button'); b.textContent = label; if (alt) b.className = 'alt';
      b.onclick = () => { $('pop').classList.remove('on'); fn(); };
      $('card').lastChild.appendChild(b);
    }
    $('pop').classList.add('on');
  }
  function footer() {
    const bits = [`掉洞 ${falls} 次`];
    if (lv.limit) bits.push(`⏳${Math.max(0, Math.ceil(lv.limit - (time - tries)))} 秒`);
    if (lv.stars.length) bits.push(`⭐${got.size}/${lv.stars.length}${lv.need ? '（要全拿）' : ''}`);
    if (lv.key) bits.push(hasKey ? '🔑已拿到' : '🔑還沒拿');
    if (shield) bits.push('🍀保護中');
    if (lv.notes.length) bits.push(noteNo < lv.notes.length ? `🎵 ${noteNo}/${lv.notes.length}` : '🎵 全部完成！');
    if (lv.swaps.length) bits.push(swapped ? '🧲 紅藍對調中' : '藍吸・紅推');
    else if (lv.mags.length) bits.push('藍吸・紅推');
    if (lv.crates.length) bits.push('📦 推箱子填壕溝');
    if (paintable.size) bits.push(painted.size < paintable.size ? `🎨 ${painted.size}/${paintable.size}` : '🎨 全部塗滿！');
    if (lv.heavy) bits.push(pressed ? '⚖️ 重量鈕壓下了' : small ? '⚖️ 要變大才壓得動' : '⚖️ 去壓重量鈕');
    if (lv.doors.length) bits.push(flipped ? '🔵 藍門關著' : '🔴 紅門關著');
    if (lv.mirror) bits.push('⇄ 橘珠方向相反');
    if (lv.magnet) bits.push(lv.magnet > 0 ? '🧲 兩珠互相吸' : '🧲 兩珠互相推');
    if (lv.plates) bits.push('踏板開對方的門');
    if (lv.radius) bits.push('大珠不掉小洞');
    if (run) bits.unshift(run.type === 'rush' ? `⏱️${Math.max(0, Math.ceil(120 - spent()))} 秒` : run.type === 'life' ? '❤️'.repeat(Math.max(0, run.lives)) : run.mod);
    if (frozen > 0) bits.push('❄️ 凍結中');
    $('info').textContent = bits.join('　'); itemBar();
    $('again').style.display = lv.start2 || lv.crates.length ? '' : 'none';
    $('hint').style.display = falls >= 5 ? '' : 'none';
    $('skip').style.display = !run && falls >= 5 && idx < Levels.count - 1 ? '' : 'none';
  }
  // 過一關開下一關；玩過的可以重玩。save.free 是藏起來的全開開關，跟著玩家走
  const open = i => save.free || i === 0 || i === 1000 || i === 2000 || !!save.done[i] || !!save.done[i - 1];
  const CHAPS = [['🪵', '原木盒', '認識木盒與洞'], ['🌲', '森林', '星星・鑰匙・樹洞'], ['❄️', '冰雪', '冰面・隱形洞'], ['🌊', '海洋', '洋流・漩渦・水母'], ['🌌', '星空', '無重力・星座鎖'],
    ['🌋', '火山', '岩漿上升'], ['🏭', '機械工廠', '撞破木板'], ['🌀', '旋轉木盒', '整盒翻轉'], ['🍬', '糖果屋', '軟糖・糖漿'],
    ['🏜️', '沙漠', '流沙・沙塵暴'], ['🏚️', '鬼屋', '手電筒・移動牆'], ['🎡', '遊樂園', '彈跳床・旋轉盤'],
    ['🧲', '磁鐵工廠', '吸力・推力'], ['🎵', '音樂盒', '照順序撞音符'], ['📦', '倉庫推箱', '推箱子填壕溝'],
    ['🎨', '塗色地板', '地板全部塗滿'], ['🔍', '變大變小', '鑽窄門・壓按鈕'], ['🚦', '紅藍開關門', '想好開門順序']];
  let homePage = null;
  let view = null;                                      // null＝首頁，0–4＝某一章的選關
  const cleared = k => [...Array(20).keys()].filter(i => save.best[k * 20 + i]).length;
  function menu() {
    state = 'idle'; lv = null; roll(0);
    for (const id of ['play', 'rec', 'chap', 'menu', 'cab']) $(id).classList.remove('on');
    if (view === null) home(); else chapter(view);
  }
  function home() {
    questCard(); $('fsub').textContent = titleOf(save);
    nowArt($('nowart')); $('nowtext').innerHTML = `<b>${orbName()}</b><small>檯面：${boardName()}</small>`;
    $('now').onclick = collection;
    $('menu').classList.add('on');
    $('who').textContent = `👤 ${root.cur} ▾`;
    const box = $('chapters'); box.innerHTML = '';
    if (homePage === null) homePage = save.chap >= 9 ? 1 : 0;
    const pages = [0, 1].map(() => { const p = document.createElement('div'); p.className = 'page'; box.appendChild(p); return p; });
    CHAPS.forEach(([icon_, name, sub], k) => {
      const b = document.createElement('button'), n = cleared(k); b.className = 'cc t' + k + (open(k * 20) ? '' : ' shut');
      b.innerHTML = `<em>${open(k * 20) ? icon_ : '🔒'}</em><b>${name}</b><small>${k * 20 + 1}–${k * 20 + 20}</small><i><u style="width:${n * 5}%"></u></i>`;
      b.onclick = () => { if (!open(k * 20)) return popup('還沒解鎖', `先過完第 ${k * 20} 關，才能進入「${name}」。`, [['好', menu]]); view = k; save.chap = k; store(); menu(); };
      pages[k / 9 | 0].appendChild(b);
    });
    for (let k = CHAPS.length; k < 18; k++) { const b = document.createElement('div'); b.className = 'cc soon'; b.innerHTML = '<em>⏳</em><b>敬請期待</b>'; pages[1].appendChild(b); }
    const dots = $('dots'); dots.innerHTML = '';
    // 翻頁列：‹ 範圍 頁數 ›，頁再多寬度也不變；點中間可以直接挑
    const range = n => `${n * 180 + 1}–${n * 180 + 180}`, go = n => box.scrollTo({ left: n * box.clientWidth, behavior: 'smooth' });
    const nav = (text, fn) => { const d_ = document.createElement('button'); d_.textContent = text; d_.onclick = fn; dots.appendChild(d_); return d_; };
    const prev_ = nav('‹', () => go(homePage - 1)), now_ = nav('', () => { popup('選一頁', '', pages.map((p, n) => [range(n), () => go(n), n !== homePage])); $('card').className = 'pager'; }), next_ = nav('›', () => go(homePage + 1));
    now_.className = 'now';
    const mark_ = () => { now_.innerHTML = `${range(homePage)}<small>${homePage + 1} / ${pages.length}</small>`; prev_.disabled = homePage === 0; next_.disabled = homePage === pages.length - 1; };
    box.onscroll = () => { if (!box.clientWidth) return; const n = Math.round(box.scrollLeft / box.clientWidth); if (n !== homePage) { homePage = n; mark_(); } };
    box.scrollLeft = homePage * box.clientWidth; mark_();
    const d = 'd' + today();
    $('daily').querySelector('small').textContent = save.best[d] ? `今天 ${Math.round(save.best[d])} 秒 ✓` : '今天的新迷宮';
    $('endless').querySelector('small').textContent = `第 ${nextEndless(save) - 2999} 關`;
    $('sens').querySelector('span').textContent = '靈敏度 ' + SENS[save.sens][0];
    $('snd').querySelector('em').textContent = save.sound ? '🔊' : '🔇';
    $('snd').querySelector('span').textContent = '聲音' + (save.sound ? '開' : '關');
  }
  function chapter(k) {
    $('chap').className = 'screen on c' + k;
    $('cname').textContent = CHAPS[k][1];
    const stars = [...Array(20).keys()].reduce((a, i) => a + (save.stars[k * 20 + i] || 0), 0);
    $('cprog').textContent = `過了 ${cleared(k)} / 20 關` + (k ? `　⭐ ${stars} / 60` : '');
    $('chint').textContent = '👑 大關卡　第 ' + (k * 20 + 20) + ' 關有魔王';
    const g = $('grid'); g.innerHTML = '';
    for (let i = k * 20; i < k * 20 + 20; i++) {
      const b = document.createElement('button'); if (i % 10 === 9) b.className = 'boss';
      const st = Math.min(3, save.stars[i] || 0);
      const mark = save.best[i] ? (k ? '★'.repeat(st) + '☆'.repeat(3 - st) : '✓' + Math.round(save.best[i]) + '秒') : save.done[i] ? '跳過' : k ? '☆☆☆' : '';
      b.disabled = !open(i);
      b.innerHTML = `${i + 1}<small>${open(i) ? mark : '🔒'}</small>${save.rate[i] ? `<s>${['', '🥉', '🥈', '🥇'][save.rate[i]]}</s>` : ''}`;
      b.onclick = () => start(i);
      g.appendChild(b);
    }
    const t = document.createElement('button'), have = rateSum(k), can = save.free || have >= TREASURE;
    t.className = 'treasure'; t.disabled = !can;
    t.innerHTML = `${can ? '🏆' : '🔒'} 黃金寶藏關<small>${save.best[500 + k] ? '已挖到寶藏 ✓' : `評分星 ${have} / ${TREASURE}${can ? '，可以挑戰了' : ' 開啟'}`}</small>`;
    t.onclick = () => start(500 + k); g.appendChild(t);
  }
  // 匿名次數統計（GoatCounter）：只送事件名稱和來源，不送任何個人資料。GC 空白＝不統計
  const GC = 'marblebox';
  const SRC = (() => {
    const q = (new URLSearchParams(location.search).get('src') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
    try { if (q) localStorage.setItem('marble-src', q); return q || localStorage.getItem('marble-src') || (matchMedia('(display-mode: standalone)').matches ? 'app' : 'direct'); }
    catch (e) { return q || 'direct'; }
  })();
  // 開發者自己（全部解鎖中）和電腦上的測試不算
  function count(name, level) {
    if (!GC || Object.values(root.data).some(d => d.free) || !location.hostname.endsWith('github.io')) return;
    new Image().src = `https://${GC}.goatcounter.com/count?e=true&p=${encodeURIComponent([name, SRC, level].filter(Boolean).join('-'))}&rnd=${Math.random().toString(36).slice(2)}`;
  }
  const levelTag = () => run ? 'fun' : daily ? 'daily' : idx >= 3000 ? 'endless' : idx >= 2000 ? 'memory' : idx >= 1000 ? 'twin' : idx >= 500 && idx < 600 ? 'treasure' : 'L' + String(idx + 1).padStart(3, '0');
  async function start(i, r = null) {
    run = r; frozen = 0;
    daily = typeof i === 'string' ? +i.slice(1) : 0;
    view = !daily && i < Levels.count ? i / 20 | 0 : !daily && i >= 500 && i < 600 ? i - 500 : null;
    if (view !== null && view !== save.chap) { save.chap = view; store(); }
    if (!quick) { initSound(); await askTilt(); awake(); }        // 還沒點過畫面時，手機不准問傾斜、放聲音
    idx = i; bumped = new Set(); lv = daily ? Levels.daily(daily) : i >= 3000 ? Levels.endless(i - 3000) : i >= 1000 ? Levels.mode(i) : i >= 500 ? makeTreasure(i) : Levels.make(i); boss = bossFor(i);
    if (run && run.type === 'party') { const m = MODS[Math.floor(Math.random() * MODS.length)]; run.mod = m[0]; m[1](lv);
      if (lv.big > R && !Levels.solve(lv, lv.start, lv.goal, [], lv.big)) { lv.big = .15; run.mod = '🐜 迷你鋼珠'; } } seen = new Set(); trail = []; ghost = run || save.noGhost ? null : save.ghost[i] || null; falls = 0; time = 0; cpHit = false; showHint = false;
    $('menu').classList.remove('on'); $('chap').classList.remove('on'); $('play').classList.add('on');
    $('title').textContent = daily ? label(i) + ' 挑戰' : i >= 500 && i < 600 ? label(i) : i >= 1000 ? label(i) : `${i + 1}. ${lv.name}`;
    if (run) $('title').textContent = `${RUNS[run.type][0]} 第 ${run.n + 1} 關`;
    usedItem = false; got = new Set(); hasKey = false; shield = 0; usedClover = false; clock = 0;
    tail = []; noteNo = 0; keepCrates = false; painted = new Set(); pressed = false; paintable = new Set(lv.paint.map(([x, y]) => cellNo(x, y))); setPar(); respawn(); footer(); state = 'ready'; layout(); ready();
  }
  function ready(seen_) {
    state = 'ready'; roll(0);
    const unseen = tipsFor().filter(t => !save.tips[t[0]]);
    if (unseen.length && !seen_) return showTips(unseen);
    const news = { 20: '撿星星！每關有 3 顆，撿不撿都能過關。', 22: '🍄 蘑菇會把鋼珠彈開。', 24: '先拿 🔑，柵欄才會打開。', 26: '爛泥巴會讓鋼珠變慢。', 27: '落葉風會把鋼珠往箭頭方向推。',
      28: '滾進紫色樹洞，會從藍色樹洞出來。', 30: '🍀 撿到幸運草，掉洞時會彈回來一次。', 32: '🐞 甲蟲爬來爬去，等牠讓路再過。', 34: '天黑了，只看得到鋼珠附近。', 36: '🍂 枯葉只能滾過一次，第二次就是洞。',
      40: '藍色冰面很滑，早一點煞車！', 42: '有些冰洞靠近了才看得見，慢慢走。', 44: '冰洞會左右漂，等它漂開再過。', 46: '⏳ 限時！時間到冰就融了，要重來。',
      60: '藍色箭頭是洋流，會推著你走。', 62: '漩渦會把鋼珠吸過去，反方向用力傾斜！', 64: '潮汐閘門會開開關關，看準時機。',
      66: '🪼 碰到水母會暈，方向顛倒 2 秒！', 68: '🫧 吃到泡泡，5 秒內可以飄過洞。',
      80: '星座鎖：3 顆星全部拿到，終點才會打開。', 100: '🌋 岩漿會從下面漫上來，快往上逃！', 120: '虛線木板用力撞可以撞破，有捷徑喔。', 140: '🌀 每隔幾秒，整個木盒會轉半圈。', 160: '🍬 軟糖很彈，糖漿很黏。', 180: '🏜️ 沙漠到了！流沙會把鋼珠拖住。', 200: '👻 鬼屋到了！手電筒只照得到前面。', 220: '🎡 遊樂園到了！彈跳床可以飛過洞。', 240: '🧲 磁鐵工廠到了！藍的吸、紅的推。', 260: '🎵 音樂盒到了！照順序撞音符。', 280: '📦 倉庫到了！把箱子推進壕溝。', 300: '🎨 塗色地板到了！全部塗滿才能過。', 320: '🔍 變大變小到了！小球才鑽得過窄門。', 340: '🚦 紅藍開關門到了！按鈕決定哪扇門開。', 81: '黃色箭頭是加速帶，會衝出去！', 82: '紫色格子會讓球飄起來，可以飛過黑洞。' };
    const KIND = { mirror: '鏡像珠：橘珠的方向相反！', plates: '踩自己顏色框的踏板，會打開對方顏色的門。', size: '大珠不會掉進小洞，小珠什麼洞都會掉。', magnet: lv.magnet > 0 ? '磁鐵珠：靠近會互相吸住。' : '磁鐵珠：靠近會互相推開。', triple: '一次控三顆！' };
    const modeTip = lv.kind ? KIND[lv.kind] : lv.blind ? `先看 ${lv.peek} 秒，之後連牆都會隱形，撞到才看得見！` : idx >= 3000 ? '全新的迷宮！機關是隨機搭配的。' : idx >= 2000 ? `先看 ${lv.peek} 秒記住洞的位置，之後洞就隱形了！` : idx >= 1000 ? '一次控制兩顆！鋼珠進綠色圈、橘珠進橘色圈。掉洞的那顆回起點。' : '';
    const tip = modeTip ? modeTip : (daily ? '今天大家都是同一題，比比看誰快！' : news[idx]) ? (daily ? '今天大家都是同一題，比比看誰快！' : news[idx]) : idx >= 20 ? (lv.cp ? '有存檔點，新舊機關一起來。' : '小心機關。') : idx === 0 ? '輕輕傾斜手機，讓鋼珠滾到綠色圓圈。' : lv.cp ? '中間的小圓點是存檔點，碰到就不用從頭來。' : '別掉進洞裡。';
    const noTilt = tiltOn ? '' : '<br><b>沒有拿到傾斜感應的權限，目前只能用手指拖曳。把網頁整個關掉重開，出現詢問時按「允許」。</b>';
    if (run) return popup(RUNS[run.type][0], `第 ${run.n + 1} 關${run.mod ? `<br><b>${run.mod}</b>` : ''}<br>${RUNS[run.type][1]}`, [['開始', () => setTimeout(() => { calibrate(); initSound(); count('level_start', levelTag()); state = 'play'; }, 250)]]);
    const rec = save.ghost[idx];
    const go = () => setTimeout(() => { calibrate(); initSound(); if (time === 0) { trail = []; count('level_start', levelTag()); } state = 'play'; }, 250);
    if (quick) return popup(label(idx), `${tip}${window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission ? '<br>接著手機問「動作和方向」時，請按「允許」。' : ''}`, [['開始玩', async () => {
      quick = false; initSound(); awake(); await askTilt(); tiltOn ? setTimeout(go, 250) : ready(true);     // 沒允許：換成一般卡片，說明怎麼辦
    }]]);
    const card = () => popup(daily ? '每日挑戰' : label(idx), `${tip}${ghost ? '<br>半透明的影子是你最快的那次，追過它！' : ''}<br>用你舒服的角度拿好，按「開始」。${noTilt}`, [['開始', go]].concat(tipsFor().length ? [['機關說明', () => showTips(tipsFor()), true]] : []).concat(rec ? [['👻 影子：' + (save.noGhost ? '關' : '開'), () => { save.noGhost = !save.noGhost; store(); ghost = save.noGhost ? null : rec; card(); }, true]] : []));
    card();
  }
  function win() {
    state = 'win'; roll(0); sample(); count('level_clear', levelTag());
    if (run) return runWin();
    const had = MEDALS.map(m => m[3](save));
    const oldBest = save.best[idx], first = !oldBest || time < oldBest;
    if (first) { if (oldBest) save.beat = true; save.best[idx] = Math.max(1, time); }
    if (first || !save.ghost[idx]) { if (!(idx >= 3000 || (idx >= 1000 && idx % 1000 >= 10))) save.ghost[idx] = trail.slice(); }
    save.done[idx] = true; save.stars[idx] = Math.max(save.stars[idx] || 0, got.size);
    const prev = save.log.filter(r => r.i === idx && !r.skip);
    const fewest = prev.length ? Math.min(...prev.map(r => r.f)) : null;
    let note = '';
    if (first && oldBest) note = `<br>🏆 新紀錄！比之前快 ${Math.max(1, Math.round(oldBest - time))} 秒`;
    else if (oldBest) note = `<br>最快紀錄 ${Math.round(oldBest)} 秒`;
    if (fewest !== null && falls < fewest) note += '<br>👏 掉洞次數是歷來最少';
    record({ s: Math.max(1, Math.round(time)), f: falls, st: got.size });
    const rating = 1 + (falls <= 1 ? 1 : 0) + (falls === 0 && time <= par ? 1 : 0);
    const coins = (oldBest ? rating * 2 : 20 + rating * 5) + (boss ? 50 : 0) + (idx >= 500 && idx < 600 ? 200 : 0);
    save.rate[idx] = Math.max(save.rate[idx] || 0, rating); save.coins += coins;
    if (idx >= 500 && idx < 600 && !save.owned.includes('gold')) { save.owned.push('gold'); save.tail = 'gold'; }
    const extra = questAdd({ t: 'win', falls, rating, secs: time, stars: got.size, old: !!oldBest, item: usedItem, classic: !save.orb, daily: !!daily, twin: idx >= 1000 && idx < 2000, memo: idx >= 2000 && idx < 3000, endless: idx >= 3000, chap: !daily && idx < 20 ? 0 : -1 });
    store(); confetti();
    [523, 659, 784, 1047].forEach((f, k) => tone(f, .35, .2, 'sine', k * .1));
    const more = !daily && (idx >= 1000 || idx < Levels.count - 1);
    const earned = MEDALS.filter((m, k) => !had[k] && m[3](save)).map(m => `<br>${m[0]} 得到獎章「${m[1]}」`).join('');
    const secs = Math.max(1, Math.round(time));
    const text = `<div class="rate">${'★'.repeat(rating)}<span>${'★'.repeat(3 - rating)}</span></div>${boss ? '<b>打敗魔王！</b><br>' : ''}🪙 +${coins}${extra}<br>（共 ${save.coins} 金幣）<br>${rating < 3 ? `三星：不掉洞，而且 ${par} 秒內<br>` : ''}用了 ${secs} 秒，掉洞 ${falls} 次` + (lv.stars.length ? `<br>星星 ${got.size} / ${lv.stars.length}` : '') + note + earned;
    const pic = document.createElement('canvas'); pic.width = board.width; pic.height = board.height; pic.getContext('2d').drawImage(board, 0, 0);
    const data = { i: idx, rating, secs, falls, board: pic };
    const title = daily ? '今日挑戰完成！' : idx < 1000 && idx % 20 === 19 ? `第 ${(idx + 1) / 20} 章完成！` : '過關！';
    const next = daily ? [['回選關', menu, true]] : more ? [['下一關', () => start(idx + 1)], ['選關', menu, true]] : [['回選關', menu]];
    const done_ = () => popup(title, text, (daily ? [['分享成績', () => share(`滾珠小木盒 ${label(idx)} 挑戰：${root.cur} 用了 ${secs} 秒，掉洞 ${falls} 次，星星 ${got.size}/3！換你了：`)]] : [])
      .concat(next.slice(0, more && !daily ? 1 : 0), [['📸 成績卡', () => scoreCard(data, more && !daily ? [['下一關', () => start(idx + 1), true], ['返回', done_, true]] : [['返回', done_, true]]), true]], next.slice(more && !daily ? 1 : 0)));
    done_();
  }
  /* ---------- 成績卡：在手機上畫一張圖，用手機的分享選單傳出去 ---------- */
  // 成績卡的 QR 碼：固定指向 ?src=card（掃進來的次數會記在 GoatCounter）
  const CARD_QR = ['111111100100110010010001001111111','100000101001111100001101101000001','101110101111110011100010001011101','101110100111011100110010001011101','101110101000011010100101101011101','100000101101011001010010101000001','111111101010101010101010101111111','000000001100101001001100100000000','110100110010000110010100101110110','001111011011001100001110101001001','100000100110000000010110011111001','010110000000001110000110000000011','011000111000100011011101101101001','100101001011100001010010101011111','000001100000100011000101111111010','101010001110111001111100111001010','100011101001011011101101101010001','100111000100000011000001010001100','111110101010010001000000111001011','100010011111010111100100011001000','011111100001101010100101110001010','001011011101110010101100111000101','111011101111111011011110010001001','011000000101110000100100101001011','110101110001001011000100111110000','000000001011011001111110100011101','111111101001011000101000101010110','100000100111000111110110100010000','101110100100110111001110111110010','101110101110111000100110001010000','101110100111101001101110010111001','100000101100101011001101110010000','111111101000000010001100100011010'];
  // 成績卡底色跟著主題走：[亮, 中, 暗]，順序同 CHAPS
  const CARD_BG = [['#c8935a', '#80532f', '#38220f'], ['#6aa99d', '#356660', '#152c2b'], ['#98cbea', '#4581b0', '#16385a'], ['#3d9cc2', '#135b88', '#052a45'],
    ['#8273c9', '#3d357d', '#130f31'], ['#dd6c47', '#902e1e', '#330f0b'], ['#98a5b3', '#535f70', '#1d2631'], ['#b377c0', '#69397c', '#261138'],
    ['#ee94b8', '#b24a7b', '#481833'], ['#e0b160', '#9c6a26', '#40250a'], ['#6b6986', '#323049', '#0d0c16'], ['#f6926a', '#c2435d', '#46153c'],
    ['#8fa6cc', '#465a86', '#171f36'], ['#a98ae8', '#5b3f9e', '#1e1240'], ['#d3a366', '#8a5c2c', '#33200c'],
    ['#f79ac0', '#b8457c', '#45122c'], ['#74d3c4', '#23877c', '#08332f'], ['#8d9bf0', '#4651b0', '#151a45']];
  const cardBg = i => typeof i === 'number' && i < CARD_BG.length * 20 ? CARD_BG[i / 20 | 0] : i >= 500 && i < 600 ? ['#d9b553', '#8c6a18', '#352603'] : ['#7f9fb0', '#465c73', '#1a2232'];
  function cardImage(d) {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    const lin = (x0, y0, x1, y1, cols) => { const l = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((col, i) => l.addColorStop(i / (cols.length - 1), col)); return l; };
    const shadow = (blur, dy, col = '#0009') => { g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetY = dy; };
    // 立體字：先疊幾層深色當厚度，再蓋上亮面
    const write = (t, x, y, size, fill = '#fff', deep = 0, edge = '#0007') => {
      g.font = `900 ${size}px system-ui, sans-serif`; g.fillStyle = edge;
      for (let k = deep; k > 0; k--) g.fillText(t, x, y + k, 900);
      g.fillStyle = fill; g.fillText(t, x, y, 900);
    };
    // 外框：有厚度的木框
    g.fillStyle = lin(0, 0, 1080, 1350, ['#d9a766', '#9a6530', '#c98f4e', '#6d4220']); g.fillRect(0, 0, 1080, 1350);
    for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(80,45,10,${.05 + (i * 7 % 11) / 110})`; g.lineWidth = 1 + i % 3; const x = i * 8.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 18 * Math.sin(i), 450, x - 18 * Math.cos(i), 900, x + 9 * Math.sin(i * 3), 1350); g.stroke(); }
    g.strokeStyle = '#ffe6bd99'; g.lineWidth = 6; box(8, 8, 1064, 1334, 30); g.stroke();
    const tone_dark = cardBg(d.i)[2];
    shadow(30, 0, '#000b'); g.fillStyle = tone_dark; box(34, 34, 1012, 1282, 44); g.fill(); shadow(0, 0);
    const bg = g.createRadialGradient(540, 420, 40, 540, 520, 900); const tone_ = cardBg(d.i); bg.addColorStop(0, tone_[0]); bg.addColorStop(.55, tone_[1]); bg.addColorStop(1, tone_[2]);
    g.fillStyle = bg; box(34, 34, 1012, 1282, 44); g.fill();
    g.save(); box(34, 34, 1012, 1282, 44); g.clip();
    for (let i = 0; i < 12; i++) { g.save(); g.translate(540, 500); g.rotate(i * Math.PI / 6); g.fillStyle = '#ffffff0a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -110); g.lineTo(900, 110); g.fill(); g.restore(); }
    g.restore();
    g.strokeStyle = '#0008'; g.lineWidth = 8; box(38, 38, 1004, 1274, 40); g.stroke();
    // 標題
    write('滾珠小木盒', 540, 122, 92, lin(0, 76, 0, 168, ['#fff7d6', '#ffd66b', '#e09a2c']), 9, '#4a2a08');
    write('作者：Joanne', 540, 198, 32, '#ffffffcc', 2);
    // 木盒迷宮：稍微轉個角度，下面疊出厚度
    g.save(); g.translate(540, 500); g.rotate(-.045);
    if (d.board) {
      const k = Math.min(560 / d.board.width, 510 / d.board.height), w = d.board.width * k, h = d.board.height * k;
      shadow(60, 40, '#000b'); g.fillStyle = '#5a3516'; box(-w / 2, -h / 2 + 26, w, h, 24); g.fill(); shadow(0, 0);
      for (let t = 24; t > 0; t -= 2) { g.fillStyle = lin(-w / 2, 0, w / 2, 0, ['#8a5a2b', '#a9743c', '#5f3a19']); box(-w / 2, -h / 2 + t, w, h, 24); g.fill(); }
      g.drawImage(d.board, -w / 2, -h / 2, w, h);
      g.strokeStyle = '#fff6'; g.lineWidth = 4; box(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 20); g.stroke();
      g.fillStyle = lin(-w / 2, -h / 2, w / 3, h / 4, ['#ffffff38', '#ffffff00']); box(-w / 2, -h / 2, w, h, 24); g.fill();
      g.restore(); g.save(); g.translate(540 + w / 2 - 6, 500 + h / 2 - 40);
    } else {
      g.restore(); g.save(); g.translate(540, 490);
    }
    // 大鋼珠（目前用的那顆）
    const r = d.board ? 92 : 225;
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(14, r * .9, r * .95, r * .28, 0, 0, 7); g.fill();
    ballArt(g, 0, 0, r, save.orb, save.skin); g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // 關卡緞帶
    for (const sx of [-1, 1]) { g.fillStyle = '#a8561c'; g.beginPath(); g.moveTo(540 + sx * 200, 800); g.lineTo(540 + sx * 325, 800); g.lineTo(540 + sx * 290, 842); g.lineTo(540 + sx * 325, 884); g.lineTo(540 + sx * 200, 884); g.fill(); }
    shadow(22, 12); g.fillStyle = lin(0, 780, 0, 870, ['#ffb75a', '#e2761f']); box(290, 780, 500, 90, 22); g.fill(); shadow(0, 0);
    g.strokeStyle = '#fff7'; g.lineWidth = 3; box(298, 788, 484, 74, 16); g.stroke();
    write(label(d.i), 540, 827, 56, '#fff', 4, '#7a3606');
    // 立體星星
    [[350, 958, 66, -.18], [540, 945, 86, 0], [730, 958, 66, .18]].forEach(([x, y, R_, a], n) => {
      const on = n < d.rating, path = dy => { g.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + a + i * Math.PI / 5, q = i % 2 ? R_ * .48 : R_; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + dy + Math.sin(t) * q); } g.closePath(); };
      g.lineJoin = 'round';
      shadow(20, 12); path(9); g.fillStyle = on ? '#a86510' : '#0006'; g.fill(); shadow(0, 0);
      path(0); g.fillStyle = on ? lin(x, y - R_, x, y + R_, ['#fff6b8', '#ffcb33', '#f09a12']) : '#0003'; g.fill();
      g.strokeStyle = on ? '#fff4c2' : '#ffffff30'; g.lineWidth = 4; path(0); g.stroke();
    });
    // 成績：兩塊浮起來的牌子
    for (const [x, t, v] of [[322, '用時', `${d.secs} 秒`], [758, '掉洞', `${d.falls} 次`]]) {
      shadow(24, 12); g.fillStyle = lin(0, 1040, 0, 1140, ['#fffaf0', '#ead9bb']); box(x - 175, 1040, 350, 100, 30); g.fill(); shadow(0, 0);
      g.fillStyle = '#b79a6c'; box(x - 160, 1140, 320, 6, 3); g.fill();
      write(t, x - 82, 1091, 34, '#8a6b3f'); write(v, x + 58, 1091, 56, '#3f2a10');
    }
    // QR 碼和連結
    shadow(22, 10); g.fillStyle = '#fff'; box(96, 1168, 136, 136, 18); g.fill(); shadow(0, 0);
    const u = 120 / CARD_QR.length; g.fillStyle = '#14201f';
    CARD_QR.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') g.fillRect(104 + i * u, 1176 + j * u, u + .4, u + .4); });
    write('換你挑戰！', 625, 1200, 46, '#ffd66b', 4, '#3a2405');
    write('掃 QR 碼，或在瀏覽器輸入', 625, 1248, 28, '#ffffffcc');
    write('icatnews.github.io/town-festival/marble/?src=card', 625, 1288, 27, '#fff');
    return c.toDataURL('image/png');
  }
  function scoreCard(d, buttons) {
    const url = cardImage(d), bin = atob(url.split(',')[1]), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const file = new File([bytes], 'marble-box.png', { type: 'image/png' });
    const show = () => popup('成績卡', `<img class="scard" src="${url}" alt=""><br><small>長按圖片也可以存到相簿</small>`, [['分享', async () => {
      count('card_share');
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: 'https://icatnews.github.io/town-festival/marble/?src=share' });
        else { const a = document.createElement('a'); a.href = url; a.download = 'marble-box.png'; document.body.appendChild(a); a.click(); a.remove(); }
      } catch (e) { }
      show();
    }]].concat(buttons));
    show();
  }

  /* ---------- 公告欄：內容由作者寫；許願表單連結填好（WISH）才出現按鈕 ---------- */
  const WISH = 'https://docs.google.com/forms/d/e/1FAIpQLScC-3nKi99bhSYQFLMG03J6B98n0Mwa3RVBSV1DS9rucQeKHw/viewform';
  const NEWS = [
    ['🎨 新章節：塗色地板、變大變小、紅藍開關門', '第 301–360 關，把地板塗滿、變小鑽窄門、按鈕切換紅藍門。'],
    ['🧲 新章節：磁鐵工廠、音樂盒、倉庫推箱', '第 241–300 關，有吸力和推力的磁鐵、照順序撞的音符，還有推箱子填壕溝。'],
    ['💡 許願箱開張', '想要什麼新關卡或玩法，按下面的「我要許願」告訴我。'],
    ['🏜️ 新章節：沙漠、鬼屋、遊樂園', '第 181–240 關，有流沙、沙塵暴、手電筒、移動的牆、彈跳床和旋轉盤。'],
    ['📸 成績卡', '過關畫面和「紀錄」裡，可以把成績做成一張圖分享。'],
    ['👻 影子鋼珠開關', '在「開始」那張卡片可以關掉或打開。']];
  function board_() {
    popup('公告欄', `<div class="news">${NEWS.map(([t, b]) => `<div><b>${t}</b><p>${b}</p></div>`).join('')}</div>`,
      (WISH ? [['💡 我要許願', () => window.open(WISH, '_blank', 'noopener')]] : []).concat([['知道了', menu, !!WISH]]));
    $('card').scrollTop = 0;
  }

  /* ---------- 紀錄本 ---------- */
  function record(r) { save.log.push({ i: idx, d: Date.now(), ...r }); if (save.log.length > 1000) save.log.shift(); store(); }
  const clock2 = sec => sec < 60 ? `${sec} 秒` : sec < 3600 ? `${sec / 60 | 0} 分 ${sec % 60} 秒` : `${sec / 3600 | 0} 小時 ${sec % 3600 / 60 | 0} 分`;
  const when = d => { const t = new Date(d); return `${t.getMonth() + 1}/${t.getDate()} ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`; };
  let tab = 0;
  function records() {
    $('menu').classList.remove('on'); $('rec').classList.add('on');
    const wins = save.log.filter(r => !r.skip), levels = [];
    for (const i of [...new Set(Object.keys(save.best).map(k => k[0] === 'd' ? k : +k).concat(save.log.map(r => r.i)))].sort((a, b) => (typeof a === 'string') - (typeof b === 'string') || (a > b ? 1 : -1))) levels.push(i);
    const sum = k => save.log.reduce((a, r) => a + r[k], 0);
    $('sum').innerHTML = [['過了幾關', `${passed(save)} / ${Levels.count}`], ['星星', Object.values(save.stars).reduce((a, b) => a + b, 0)],
      ['掉洞總數', sum('f')], ['遊戲時間', clock2(sum('s'))]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
    document.querySelectorAll('#rtabs button').forEach((b, k) => b.className = 'pill' + (k === tab ? ' on' : ''));
    const rows = tab === 2 ? family() : tab === 3 ? MEDALS.map(m => `<li class="${m[3](save) ? '' : 'no'}"><span><b>${m[0]} ${m[1]}</b><small>${m[2]}</small></span><span>${m[3](save) ? '已獲得' : '未獲得'}</span></li>`) : tab === 0
      ? save.log.slice().reverse().map(r => `<li><span><b>${label(r.i)}</b><small>${when(r.d)}</small></span><span>${r.skip ? '跳過' : clock2(r.s)}<small>掉洞 ${r.f} 次${(r.i >= 20 && r.i < 1000) || r.i >= 3000 || typeof r.i === 'string' ? '　⭐' + r.st : ''}</small></span></li>`)
      : levels.map(i => {
        const w = wins.filter(r => r.i === i);
        return `<li>${save.best[i] ? `<button class="mini" data-card="${i}">📸</button>` : ''}<span><b>${label(i)}</b><small>${typeof i === 'string' ? '每日挑戰' : Levels.names[i] || '特別模式'}</small></span><span>${save.best[i] ? '最快 ' + clock2(Math.max(1, Math.round(save.best[i]))) : '還沒過'}<small>${w.length ? `過關 ${w.length} 次　最少掉 ${Math.min(...w.map(r => r.f))} 次` : ''}</small></span></li>`;
      });
    $('reclist').innerHTML = rows.join('') || '<li><span>還沒有紀錄，去過一關吧！</span></li>';
    $('reclist').scrollTop = 0;
    for (const b of $('reclist').querySelectorAll('[data-card]')) b.onclick = () => {
      const i = b.dataset.card[0] === 'd' ? b.dataset.card : +b.dataset.card, w = wins.filter(r => r.i === i);
      scoreCard({ i, rating: save.rate[i] || 1, secs: Math.max(1, Math.round(save.best[i])), falls: w.length ? Math.min(...w.map(r => r.f)) : 0 }, [['返回', () => { }, true]]);
    };
  }
  function family() {
    const names = Object.keys(root.data);
    const rank = names.map(n => { const d = root.data[n], w = d.log.filter(r => !r.skip); return { n, p: passed(d), s: starTotal(d), f: w.length ? (w.reduce((a, r) => a + r.f, 0) / w.length).toFixed(1) : '—' }; })
      .sort((a, b) => b.p - a.p || b.s - a.s);
    const rows = rank.map((r, k) => `<li><span><b>${['🥇', '🥈', '🥉'][k] || k + 1} ${esc(r.n)}</b><small>過 ${r.p} 關　♾️ ${nextEndless(root.data[r.n]) - 3000}</small></span><span>⭐ ${r.s}<small>平均掉洞 ${r.f} 次</small></span></li>`);
    const keys = [...new Set(names.flatMap(n => Object.keys(root.data[n].best).filter(k => !(k >= 3000))))].sort((a, b) => (b[0] === 'd') - (a[0] === 'd') || a.localeCompare(b, undefined, { numeric: true }));
    for (const k of keys) {
      const top = names.filter(n => root.data[n].best[k]).sort((a, b) => root.data[a].best[k] - root.data[b].best[k]);
      rows.push(`<li><span><b>${label(k[0] === 'd' ? k : +k)}</b><small>最快的人</small></span><span>👑 ${esc(top[0])}<small>${Math.max(1, Math.round(root.data[top[0]].best[k]))} 秒</small></span></li>`);
    }
    return rows;
  }
  /* ---------- 備份：整份紀錄存成檔案，清掉瀏覽器資料或換手機都能放回來。不經過任何伺服器 ---------- */
  const MARK = '===滾珠小木盒紀錄===';
  const bkFile = () => {
    const t = new Date();
    return new File([`這是「滾珠小木盒」的紀錄，請不要改裡面的字。\n${MARK}\n${JSON.stringify(root)}`], `滾珠小木盒紀錄_${today()}.txt`, { type: 'text/plain' });
  };
  const clean = v => typeof v === 'string' ? v.replace(/[<>]/g, '') : Array.isArray(v) ? v.map(clean)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__').map(([k, x]) => [clean(k), clean(x)])) : v;
  function readBackup(t) {
    const at = t.indexOf(MARK); if (at < 0 || t.length > 4e6) return null;
    let r; try { r = clean(JSON.parse(t.slice(at + MARK.length))); } catch (e) { return null; }
    const obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    if (!obj(r) || !obj(r.data) || !obj(r.data[r.cur]) || !Object.values(r.data).every(obj)) return null;
    return r;
  }
  const pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.txt,text/plain'; pick.hidden = true; document.body.appendChild(pick);
  pick.onchange = async () => {
    const f = pick.files[0]; pick.value = ''; if (!f) return;
    const r = f.size > 4e6 ? null : readBackup(await f.text());
    if (!r) return popup('看不懂這個檔案', '請選名字是「滾珠小木盒紀錄」的檔案。', [['好', records]]);
    const who = Object.entries(r.data).map(([n, d]) => `${esc(n)}：過 ${Object.keys(d.best || {}).length} 關`).join('<br>');
    popup('放回紀錄？', `${who}<br><br>現在這支手機的紀錄會被換掉。`, [['放回去', () => {
      try { localStorage.setItem('marble-family', JSON.stringify(r)); } catch (e) { return popup('存不進去', '可能是空間不夠，或正在用無痕模式。', [['好', records]]); }
      location.reload();
    }], ['先不要', records, true]]);
  };
  function backup() {
    const f = bkFile(), buttons = [['💾 存一份', async () => {
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { } return records(); }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); records();
    }], ['📂 放回紀錄', () => { records(); pick.click(); }], ['取消', records, true]];
    popup('備份紀錄', '紀錄平常就存在這支手機裡。另外存一份檔案，清掉瀏覽器資料或換手機時可以放回來。', buttons);
  }
  $('bk').onclick = backup;
  if (navigator.storage && navigator.storage.persist && location.protocol === 'https:') navigator.storage.persist().catch(() => { });
  /* ---------- 遊戲規則 ---------- */
  function rules() {
    const ul = a => `<ul>${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
    const parts = [
      ['🕹️ 怎麼玩', ul(['遊戲中按上方的 ⏸ 可以暫停，球、秒數和機關都會停住。', '傾斜手機，讓鋼珠滾進綠色圓圈。掉進洞裡就回起點（有存檔點就回存檔點）。', '按「開始」時拿手機的角度就是「水平」，躺著玩也可以；歪了按右上角「校正」。', '右上角的 🎥 是錄影模式：按一下是弱、再按是中、強、關；打開後木盒會跟著手機傾斜、看起來立體，適合螢幕錄影。平常是關的。', '下面的 🎯 可以調靈敏度：慢、中、快。', '過一關才開下一關。同一關掉洞 5 次，會出現「提示」和「跳過」。'])],
      ['★ 評分和三星', ul(['★ 有過關。', '★★ 掉洞 0 或 1 次。', '★★★ 一次都沒掉洞，<b>而且</b>在目標秒數內。每關秒數不同，沒拿到三星時，過關畫面會告訴你。', '選關畫面的 🥉🥈🥇 就是 1、2、3 星。'])],
      ['⭐ 迷宮裡的星星', ul(['第 2 章起，迷宮裡有 ⭐ 可以撿，不撿也能過關。', '撿到的 ⭐ 用來解鎖「收藏櫃」裡的鋼珠和木盒。和上面的評分是兩回事。', `經典鋼珠要 ⭐ ${SKINS.slice(1).map(x => x[1]).join('、')}；木盒要 ⭐ ${BOXES.slice(1).map(x => x[1]).join('、')}。`, '有「星座鎖」的關卡，要 3 顆全撿到，終點才會開。'])],
      ['⏱️ 時間有什麼用', ul(['在目標秒數內又不掉洞，才有第 3 顆星。', '最快紀錄會存起來，再玩同一關有半透明「影子鋼珠」跟你比。不想看影子的話，在「開始」那張卡片按「👻 影子」可以關掉，再按一次打開；紀錄照樣會存。', '「紀錄 → 家人排行」會列出各關最快的人。總排名先比過幾關，再比 ⭐。', '過得快不會另外多拿金幣。'])],
      ['🪙 金幣怎麼拿', ul(['第一次過這一關：★ 25、★★ 30、★★★ 35。', '重玩過的關只有 ★ 2、★★ 4、★★★ 6。打敗魔王 +50。寶藏關 +200。', '每日任務、連續天數也會給（見下面）。', '可以在「金幣商店」換鋼珠、檯面、拖尾。'])],
      ['📋 每日任務', `<p>每天自動出 3 個：簡單、中等、挑戰各一個，共 ${TIERS.reduce((a, t) => a + t[2].length, 0)} 種。</p>${ul(['簡單 🪙30、中等 🪙40、挑戰 🪙60，每個再加 1 個任務章。', '三個全做完再送 1 個任務章。', '當天沒做完就換新的，不能補。'])}`],
      ['🎁 週、月、連續獎勵', ul([`一週完成 ${WEEKLY} 個任務：一顆編號珠，每顆花色不同。星期一重算。`, `一個月完成 ${MONTHLY} 個任務：當月限定鋼珠，一年 12 款。`, '每天第一次過關算一天：第 1 天 🪙10，每多連續一天多 10，最多 🪙70。', ...STREAKS.map(x => `連續 ${x[0]} 天：${x[2]}。`)])],
      ['🎖️ 任務章和限定收藏', ul(['任務章一天最多 4 個。', '金幣商店的「限定」只收任務章，花金幣買不到。', `限定鋼珠有 ${Looks.ORBS.filter(o => o[1] === '限定').length} 顆（6～45 章），檯面 2 款（20、40 章）。`])],
      ['👹 魔王和 🏆 寶藏關', ul(['每章第 20 關是魔王關。別被魔王或牠丟的東西碰到，丟的東西躲到牆後面就擋掉。', `一章的評分星累積到 ${TREASURE} 顆（滿分 60），會開那一章的黃金寶藏關。`])],
      ['🧩 各種機關', ul(TIPS.map(t => `<b>${t[3]}</b>：${t[4]}`).concat(['<b>其他</b>：🍄 蘑菇和雪人會把鋼珠彈開；爛泥和糖漿讓你變慢；風和洋流會推你；樹洞和星門會傳送；🍀 保你一次不掉洞；枯葉第二次滾過會破；🫧 泡泡讓你暫時飄過洞；⏳ 限時關時間到要重來。']))],
      ['🎮 其他玩法', ul(['<b>成績卡</b>：過關後按「📸 成績卡」，或在「紀錄 → 各關最佳」按 📸，做一張圖分享。', '<b>每日挑戰</b>：每天一個新迷宮，大家同一題，可以分享成績。', '<b>無限模式</b>：迷宮永遠玩不完。', '<b>雙珠、記憶迷宮</b>：各 50 關，過完開無限。'])],
      ['🎪 遊樂場和道具', ul([...Object.values(RUNS).map(r => `<b>${r[0]}</b>：${r[1]}`), '挑戰結束後，每過 1 關得 🪙8。', ...Object.values(ITEMS).map(x => `<b>${x[0]} ${x[1]}</b>：${x[3]}`), '雙珠和每日挑戰不能用道具。', '扭蛋 🪙50 一次，重複退 15，36 張全收齊送 1000。幸運轉盤每天免費一次。', `稱號看「評分星＋貼紙數」：${TITLES.map(t => `${t[1]}(${t[0]})`).join('、')}`])],
      ['💾 紀錄和離線', ul(['第一次要連網打開，之後沒網路也能玩。', '紀錄存在自己的手機裡，別人看不到。玩到一半關掉的那一關不會存。', '「紀錄」右上角的「備份」可以存成檔案，換手機時放回來。', 'iPhone 建議「加入主畫面」後，固定從那個圖示玩。'])],
      ['🛡️ 安全和隱私', ul(['走路、騎車、開車時不要玩。累了就休息。', '只做匿名次數統計（打開、開始、過關、點贊助的次數），不收集個人資料，沒有廣告。紀錄只存在你的手機。', '刪掉主畫面的圖示，紀錄會一起不見，刪之前先備份。'])],
      ['🌐 About (English)', ul(['<b>Marble Box</b>: tilt your phone to roll the marble into the green circle. Do not fall into the holes.', 'iPhone: open in Safari, tap <b>Allow</b> for motion access, then Add to Home Screen. Android: open in Chrome.', 'The way you hold the phone when you start counts as level.', 'No ads and no personal data: only anonymous counts (opens, starts, clears, donation clicks). Your progress stays on your phone.', 'Do not play while walking, cycling or driving.', 'Created by Joanne © 2026. All rights reserved.'])]
    ];
    popup('遊戲規則', `點標題打開<div class="rules">${parts.map(([t, b]) => `<details><summary>${t}</summary>${b}</details>`).join('')}</div>`, [['知道了', menu]]);
    $('card').scrollTop = 0;
  }
  $('rules').onclick = rules;
  $('news').textContent = WISH ? '📌 公告・許願' : '📌 公告欄';
  $('news').onclick = board_;
  $('book').onclick = records;
  $('rback').onclick = () => { $('rec').classList.remove('on'); menu(); };
  document.querySelectorAll('#rtabs button').forEach((b, k) => b.onclick = () => { tab = k; records(); });

  async function share(text) {
    const url = 'https://icatnews.github.io/town-festival/marble/';
    try {
      text = window.TR ? TR(text) : text;
      if (navigator.share) await navigator.share({ text: text + ' ' + url });
      else { await navigator.clipboard.writeText(text + ' ' + url); popup('已複製', '貼到 LINE 就可以傳給家人。', [['好', menu]]); return; }
    } catch (e) { }
    menu();
  }
  function choosePlayer() {
    popup('現在是誰在玩？', '每個人的紀錄分開記。', Object.keys(root.data).map(n => [n, () => { root.cur = n; save = root.data[n]; store(); menu(); }, n !== root.cur]).concat([['＋ 新玩家', addPlayer, true]]));
  }
  function addPlayer() {
    popup('新玩家', '<input id="nm" maxlength="8" placeholder="輸入名字">', [['加入', () => {
      const n = $('nm').value.trim(); if (!n) return menu();
      if (!Object.prototype.hasOwnProperty.call(root.data, n)) root.data[n] = blank();
      root.cur = n; save = root.data[n]; store(); menu();
    }], ['取消', menu, true]]);
  }
  /* ---------- 收藏櫃：透明抽屜 ---------- */
  const FACE = { rainbow: ['#ff5f6d', '#ffc371', '#f9f871', '#5ee7a0', '#4facfe', '#b06ab3'] };
  function ballArt(g, px, py, r, orb, skin, turn = 0) {
    g.fillStyle = 'rgba(30,15,5,.35)'; g.beginPath(); g.ellipse(px + r * .18, py + r * .34, r * .98, r * .85, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(px - r * .38, py - r * .42, r * .05, px, py, r);
    SKINS[skin][2].forEach((c, i) => gr.addColorStop([0, .25, .6, .85, 1][i], c));
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    if (!orb || Looks.orb(g, orb, px, py, r, turn)) return;
    if (FACE[orb]) {
      const l = g.createLinearGradient(px - r, py - r, px + r, py + r); FACE[orb].forEach((c, i) => l.addColorStop(i / 5, c));
      g.fillStyle = l; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    } else if (ORB[orb]) { g.font = `${r * 2.1}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(ORB[orb], px, py + r * .07); }
  }
  function tileArt(c, board, box) {
    if (board) return Looks.preview(c, 'board', board);
    const g = c.getContext('2d'), w = c.width, col = BOXES[box][2] || ['#bd915c', '#83592f', '#e7c795'];
    const l = g.createLinearGradient(0, 0, w, w); l.addColorStop(0, col[0]); l.addColorStop(1, col[1]);
    g.fillStyle = l; g.fillRect(0, 0, w, w); g.fillStyle = col[2]; g.fillRect(w * .08, w * .08, w * .84, w * .84);
  }
  const orbName = () => {
    if (!save.orb) return SKINS[save.skin][0];
    const o = Looks.find(save.orb); if (o) return o[2];
    const x = SHOP.find(v => v[1] === save.orb); return x ? x[2].replace(/^\S+ /, '') : SKINS[save.skin][0];
  };
  const boardName = () => save.board ? Looks.board(save.board)[1] : BOXES[save.box][0];
  function nowArt(c, ball_ = .26) {                    // 目前的檯面＋鋼珠
    tileArt(c, save.board, save.box);
    ballArt(c.getContext('2d'), c.width / 2, c.height / 2, c.width * ball_, save.orb, save.skin);
  }
  // 每個抽屜：[名字, 代表色, 擁有的東西, 全部幾個]；東西＝[種類, 值, 名字]
  function drawers() {
    const have = starTotal(save), mine = id => save.owned.includes(id);
    const list = [['經典鋼珠', '#dfe6ec', SKINS.map((v, k) => ['skin', k, v[0]]).filter(x => unlocked(SKINS, x[1], have)), SKINS.length]];
    for (const cat of CATS) {
      const all = Looks.ORBS.filter(o => o[1] === cat).map(o => ['orb', o[0], o[2]]).concat(cat === '特別' ? SHOP.filter(x => x[0] === 'orb').map(x => ['orb', x[1], x[2].replace(/^\S+ /, '')]) : []);
      list.push([cat, { 彈珠: '#a8c0ff', 花紋: '#ffb8d0', 水果: '#ff9f9f', 交通: '#9fd8e0', 表情: '#ffe08a', 寶石: '#ff9fb4', 球類: '#ffc078', 星球: '#b7a6ff', 點心: '#ffd97a', 動物: '#e8c39e', 花草: '#b6e38f', 海洋: '#8fdcef', 特別: '#ffe27a' }[cat], all.filter(x => mine(x[1])), all.length]);
    }
    const ex = Looks.ORBS.filter(o => o[1] === '限定');
    list.push(['任務限定', '#fde3d8', ex.filter(o => mine(o[0])).map(o => ['orb', o[0], o[2]]), ex.length]);
    list.push(['每月限定', '#fde3d8', save.owned.filter(id => id.startsWith('m_')).map(id => ['orb', id, Looks.find(id)[2]]), 12]);
    const nums = save.owned.filter(id => id.startsWith('n_'));
    list.push(['編號珠', '#fde3d8', nums.map(id => ['orb', id, Looks.find(id)[2]]), Infinity]);
    const boxes = BOXES.map((v, k) => ['box', k, v[0]]).filter(x => unlocked(BOXES, x[1], have));
    list.push(['原木檯面', '#c9e4d6', boxes, BOXES.length]);
    for (const [cat, ids] of Looks.BOARDCATS) list.push([`${cat}檯面`, '#c9e4d6', ids.filter(mine).map(id => ['board', id, Looks.board(id)[1]]), ids.length]);
    list.push(['限定檯面', '#c9e4d6', Looks.BOARDS.filter(b => b[0].startsWith('q_') && mine(b[0])).map(b => ['board', b[0], b[1]]), Looks.BOARDS.filter(b => b[0].startsWith('q_')).length]);
    const tails = SHOP.filter(x => x[0] === 'tail');
    list.push(['拖尾', '#ffd1ee', [['tail', '', '不要拖尾']].concat(tails.filter(x => mine(x[1])).map(x => ['tail', x[1], x[2].replace(/^\S+ /, '')])), tails.length]);
    return list;
  }
  const inUse = ([kind, v]) => kind === 'skin' ? !save.orb && save.skin === v : kind === 'box' ? !save.board && save.box === v : save[kind] === v;
  function itemArt(c, [kind, v]) {
    const g = c.getContext('2d'), w = c.width;
    g.clearRect(0, 0, w, w);
    if (kind === 'skin') ballArt(g, w / 2, w / 2, w * .4, '', v);
    else if (kind === 'orb') ballArt(g, w / 2, w / 2, w * .4, v, save.skin);
    else if (kind === 'box') tileArt(c, '', v);
    else if (kind === 'board') tileArt(c, v);
    else { g.font = `${w * .62}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText({ '': '🚫', spark: '✨', heart: '💗', rain: '🌈', gold: '👑', meteor: '☄️' }[v], w / 2, w * .54); }
  }
  let openDrawer = -1, spinning = 0;
  const canvasTag = (cls, size) => `<canvas class="${cls}" width="${size}" height="${size}"></canvas>`;
  function showStand() {
    $('cnow').innerHTML = `<small>現在使用</small><b>${orbName()}</b><small>${boardName()}${save.tail ? '・有拖尾' : ''}</small>`;
  }
  function spin(t) {                                    // 展示台上的鋼珠慢慢轉
    const c = $('cstand'); if (!$('cab').classList.contains('on')) { spinning = 0; return; }
    const g = c.getContext('2d'), w = c.width;
    tileArt(c, save.board, save.box);
    ballArt(g, w / 2, w / 2 + Math.sin(t / 620) * w * .03, w * .29, save.orb, save.skin, t / 1100);
    spinning = requestAnimationFrame(spin);
  }
  function collection() {
    state = 'idle';
    for (const id of ['menu', 'chap', 'rec', 'play']) $(id).classList.remove('on');
    $('cab').classList.add('on');
    $('ccoin').textContent = `⭐ ${starTotal(save)}　🪙 ${save.coins}　🎖️ ${save.tickets}`;
    showStand(); if (!spinning) spinning = requestAnimationFrame(spin);
    const box = $('drawers'); box.innerHTML = '';
    drawers().forEach(([name, color, items, total], n) => {
      const d = document.createElement('div'), got_ = name === '拖尾' ? items.length - 1 : items.length;
      d.className = 'drawer' + (n === openDrawer ? ' open' : ''); d.style.setProperty('--c', color);
      d.innerHTML = `<div class="front"><span class="tag"><b>${name}</b><small>${got_ ? total === Infinity ? `收了 ${got_} 顆` : `收了 ${got_}／${total}` : total === Infinity ? '還沒有・週寶箱會送' : `還沒有・共 ${total} 個`}</small></span><span class="peek"></span><i class="arrow">›</i></div><div class="tray"><div><div class="slots"></div></div></div>`;
      const peek = d.querySelector('.peek');
      for (const it of items.filter(x => x[0] !== 'tail' || x[1]).slice(-3)) { peek.insertAdjacentHTML('beforeend', canvasTag('mini', 60)); itemArt(peek.lastChild, it); }
      const slots = d.querySelector('.slots');
      items.forEach((it, i) => {
        const b = document.createElement('button'); b.className = 'slot' + (inUse(it) ? ' use' : ''); b.style.setProperty('--i', i);
        b.innerHTML = canvasTag('art', 96) + `<small>${it[2]}</small>`; slots.appendChild(b); itemArt(b.firstChild, it);
        b.onclick = () => {
          const [kind, v] = it;
          if (kind === 'skin') { save.skin = v; save.orb = ''; } else if (kind === 'box') { save.box = v; save.board = ''; } else save[kind] = v;
          store(); showStand(); tone(880, .12, .15); tone(1320, .18, .12, 'sine', .07);
          for (const o of box.querySelectorAll('.slot.use')) if (o.closest('.drawer') === d || (kind === 'skin' || kind === 'orb')) o.classList.remove('use');
          b.classList.add('use');
          const c = $('cstand'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
        };
      });
      if (!items.length) slots.innerHTML = '<p class="none">抽屜還是空的，到金幣商店挑一個吧。</p>';
      d.querySelector('.front').onclick = () => {
        const was = d.classList.contains('open');
        for (const o of box.querySelectorAll('.drawer.open')) o.classList.remove('open');
        openDrawer = was ? -1 : n;
        tone(was ? 220 : 180, .16, .18, 'triangle', 0, was ? 140 : 330);
        if (!was) { d.classList.add('open'); setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 380); }
      };
      box.appendChild(d);
    });
  }
  $('cabback').onclick = () => menu();
  // iPhone 的 🪙 是銀色的：畫面上出現就換成自己畫的金幣
  function goldCoins() {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = [];
    while (walk.nextNode()) if (walk.currentNode.data.includes('🪙') && !/SCRIPT|STYLE/.test(walk.currentNode.parentNode.nodeName)) found.push(walk.currentNode);
    for (const node of found) {
      const parts = node.data.split('🪙'), box = document.createDocumentFragment();
      parts.forEach((t, i) => { if (i) box.appendChild(Object.assign(document.createElement('i'), { className: 'coin' })); if (t) box.appendChild(document.createTextNode(t)); });
      node.replaceWith(box);
    }
  }
  new MutationObserver(goldCoins).observe(document.body, { childList: true, subtree: true, characterData: true });
  goldCoins();
  $('cabshop').onclick = shop;
  function pickMode(base, title, text) {
    let next = base; while (save.best[next] || (save.done[next])) next++;
    const btn = (i, label_) => `<button data-i="${i}" ${open(i) ? '' : 'disabled'}>${label_}<small>${save.best[i] ? '✓' : open(i) ? '' : '🔒'}</small></button>`;
    popup(title, `${text}<div class="modes">${[...Array(50).keys()].map(k => btn(base + k, k + 1)).join('')}</div>`,
      [[`♾️ 無限（第 ${Math.max(51, next - base + 1)} 關）`, () => start(Math.max(base + 50, next))], ['回首頁', menu, true]]);
    if (!open(base + 50)) $('card').querySelector('.row button').disabled = true;
    for (const b of $('card').querySelectorAll('.modes button')) b.onclick = () => { $('pop').classList.remove('on'); start(+b.dataset.i); };
  }
  $('twin').onclick = () => pickMode(1000, '雙珠模式', '一次控制兩顆珠子，都要到家。');
  $('memo').onclick = () => pickMode(2000, '記憶迷宮', '先看清楚洞在哪，然後憑記憶走。');
  $('endless').onclick = () => start(nextEndless(save));
  // 開發者解鎖：長按最下面的作者那行 3 秒，再輸入密碼（程式裡只存雜湊值）
  const scramble = s => { let h = 2166136261; for (let r = 0; r < 5000; r++) for (const c of 'marble:' + s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  function askCode(wrong) {
    popup(save.free ? '目前全部開放' : '輸入密碼', `${wrong ? '密碼不對，再試一次。<br>' : save.free ? '輸入密碼可以鎖回去。<br>' : ''}<input id="nm" type="tel" inputmode="numeric" maxlength="8" autocomplete="off">`, [['確定', () => {
      if (scramble($('nm').value.trim()) !== 1379029909) return askCode(true);
      save.free = !save.free; giveAll(); store(); popup(save.free ? '🔓 全部開放了' : '🔒 鎖回去了', save.free ? '只有這位玩家每一關都可以選。' : '這位玩家要一關一關過。', [['好', menu]]);
    }], ['取消', menu, true]]);
  }
  let held = null;
  const letGo = () => { clearTimeout(held); $('by').classList.remove('holding'); };
  $('by').addEventListener('pointerdown', () => { letGo(); $('by').classList.add('holding'); held = setTimeout(() => { letGo(); askCode(false); }, 3000); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('by').addEventListener(t, letGo));
  $('by').addEventListener('contextmenu', e => e.preventDefault());
  $('who').onclick = choosePlayer;
  $('bag').onclick = () => shop();
  $('quest').onclick = questBoard;
  $('daily').onclick = () => start('d' + today());

  let lock = null;
  async function awake() { try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch (e) { } }

  $('back').onclick = menu;
  $('cback').onclick = () => { view = null; menu(); };
  $('cal').onclick = () => { if (state === 'play') ready(); };
  $('film').onclick = () => { save.film = (+(save.film || 0) + 1) % 4; store(); filming(); };     // 關 → 弱 → 中 → 強
  $('pause').onclick = pause;
  $('again').onclick = () => start(idx);
  $('fun').onclick = funfair;
  for (const b of $('items').children) b.onclick = () => useItem(b.dataset.i);
  $('hint').onclick = () => { showHint = !showHint; };
  $('skip').onclick = () => { record({ skip: true, s: Math.round(time), f: falls, st: got.size }); save.done[idx] = true; store(); start(idx + 1); };
  $('sens').onclick = () => { save.sens = (save.sens + 1) % 3; store(); menu(); };
  $('snd').onclick = () => { save.sound = !save.sound; store(); menu(); };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag) dragVec = [(e.clientX - drag[0]) / 250, (e.clientY - drag[1]) / 250]; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; dragVec = [0, 0]; });
  addEventListener('resize', layout);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { roll(0); pause(); } else if (lv) awake(); });
  document.addEventListener('touchmove', e => { if (!e.target.closest('#reclist,#menu,#chap,#card,#cab')) e.preventDefault(); }, { passive: false });

  window.__marble = { get boss() { return boss && { ...foe, shots: shots.length }; }, get state() { return state; }, get ball() { return ball; }, get level() { return lv; }, get path() { return hintPath; }, get balls() { return balls; }, get locked() { return locked; }, get angle() { return angle(); }, get opened() { return opened; }, get broken() { return broken; }, start, step() { if (state === 'fall') respawn(); if (state === 'ready') state = 'play'; if (state === 'play') { time += 1 / 120; sample(); advance(1 / 120, performance.now()); } } };
  menu();
  filming();
  $('kofi').onclick = () => count('kofi_click');
  count('game_open');
  // 從沒玩過的人：不用先找世界和關卡，打開就是第 1 關，按一下就玩
  if (Object.keys(root.data).length === 1 && !save.free && !save.log.length && !Object.keys(save.done).length) { quick = true; start(0); }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
