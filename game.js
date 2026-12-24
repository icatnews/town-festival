/* 小鎮慶典：比賽的共用流程（選角、回合、道具、事件、結算）。各店玩法在 shops.js */
'use strict';
const $ = id => document.getElementById(id);
const AUTHOR = 'Joanne'; // 作者的筆名或品牌：填了就會出現在地圖和「關於」頁
const COLORS = ['#2f86d6', '#e0556b'];
let ROUNDS = 6; // 自己出題時，照題本有幾題

/* ---------- 搗蛋道具（兩人比賽，連續答對 2 次拿到） ---------- */
const ITEMS = {
  ink: { icon: '🖤', name: '墨汁', clip: 'ink' },
  mix: { icon: '🌀', name: '大洗牌', clip: 'mix' },
  cat: { icon: '🐈', name: '搗蛋貓', clip: 'cat' },
};
const STREAK = 2;
/* ---------- 突發事件（normal 用各店自己的台詞，special 由各店提供） ---------- */
const EVENTS = {
  normal: { times: 1 },
  reverse: { badge: '🔄 倒著拿！', text: '注意！這位客人要倒著拿喔！', clip: 'reverse', times: 1 },
  change: { badge: '✏️ 小心改單', text: '這位客人很愛改主意，聽到最後喔！', clip: 'change', times: 1 },
  dark: { badge: '💡 停電了！', text: '哎呀停電了！畫面會一閃一閃喔！', clip: 'dark2', times: 1 },
  gold: { badge: '👑 金色時間！三倍', text: '金色時間！分數三倍！', clip: 'gold2', times: 3 },
  final: { badge: '🌟 最後一題！兩倍', text: '最後一題！分數兩倍！', clip: 'final2', times: 2 },
};
let plan = [], event = 'normal', shop = SHOPGAMES.bread;
let boss = false, relay = []; // 大魔王挑戰：五種題目接力
const shopId = () => shop.own ? 'own' : Object.keys(SHOPGAMES).find(k => SHOPGAMES[k] === shop);
let sprint = false; // 限時衝刺：60 秒，兩邊各自一題接一題
const SPRINT = 60;
let climb = false; // 搶先登頂：和衝刺一樣各答各的，先答對 6 題就贏
const climbing = () => sprint && climb, CLIMB_MAX = 240;
let topped = false, climbT0 = 0;
// 示範一題：每間店第一次進去，先用一根手指玩一題給孩子看
let demoing = false, wantDemo = false;
const townNow = () => store.townNow || 'home';
const townShops = (town = townNow()) => Object.keys(SHOPGAMES).filter(id => (SHOPGAMES[id].town || 'home') === town);
const raceShops = () => townShops().filter(id => !SHOPGAMES[id].lab);
const townStars = town => townShops(town).reduce((n, id) => n + (store.town[id] || 0), 0);
/* 船票、機票：每個人各算各的，自己在一間店拿到 10 顆星蓋一個章，五個章就能出發（兩個人裡有一個集滿就能一起去） */
// 平常要集滿章才能出發；大人想先逛，可以在票卡的標題「長按 3 秒」打開（store.openAll），只在自己的電腦上有效，放到網路上就沒有這個功能
const STAMP_AT = 10;
const TICKETS = {
  sea: { name: '海邊小鎮', ticket: '船票', icon: '⛵', from: 'home', kind: 'boat' },
  farm: { name: '彩虹農場', ticket: '火車票', icon: '🚂', from: 'home', kind: 'train' },
  sky: { name: '天空島', ticket: '機票', icon: '✈️', from: 'sea', kind: 'plane' },
  space: { name: '星星太空站', ticket: '火箭票', icon: '🚀', from: 'farm', kind: 'rocket' },
  deep: { name: '海底城', ticket: '潛水艇票', icon: '🫧', from: 'sky', kind: 'sub' },
};
for (const t in NEWTOWNS) TICKETS[t] = NEWTOWNS[t];
const nowKeys = () => [...new Set(store.setup.map(keyOf))];
const shopStars = (id, key) => { const w = store.who[key]; return (w && w.shop && w.shop[id]) || 0; };
// 星星記在這個人身上；store.town 是兩個人加起來的，只用來佈置小鎮
const addShop = (id, key, n) => { const w = record(key); w.shop = w.shop || {}; w.shop[id] = (w.shop[id] || 0) + n; store.town[id] = (store.town[id] || 0) + n; };
// 沒說是誰，就看現在這兩個人有沒有人做到
const stamped = (id, key) => typeof key === 'string' ? shopStars(id, key) >= STAMP_AT : nowKeys().some(k => stamped(id, k));
const ticketFull = (to, key) => typeof key === 'string' ? townShops(TICKETS[to].from).every(id => stamped(id, key)) : nowKeys().some(k => ticketFull(to, k));
// 去過的地方以後都能再去
const MY_PC = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
const allOpen = () => MY_PC && !!store.openAll;
const canGo = to => allOpen() || ticketFull(to) || !!(store.been || {})[to];
function stampCheck(id, key, before) { if (before < STAMP_AT && stamped(id, key) && Object.values(TICKETS).some(k => k.from === (SHOPGAMES[id].town || 'home'))) { if (!newStamp || newStamp.id !== id) newStamp = { id, keys: [] }; newStamp.keys.push(key); } }
// 闖關店（禮物店、菜園）記住玩到第幾關
const labLevel = id => Math.min((store.labs || {})[id] || 0, SHOPGAMES[id].levels.length - 1);
const setLabLevel = (id, n) => { (store.labs = store.labs || {})[id] = n; save(); };
const labDone = id => { House.toast(House.played(keyOf(store.setup[0], 0), store.setup[0].doll, { lab: 1 })); Notebook.toast(Notebook.track({ shops: [id], right: 3, stars: 10, keys: [keyOf(store.setup[0], 0)] })); };
let newStamp = null;
/* 每間店練什麼：進店前寫給孩子和大人看 */
const SKILLS = {
  bread: ['記憶', '把聽到、看到的順序記在腦中'], fish: ['專心和反應', '看清楚目標，不被別的魚騙走'], flower: ['觀察', '一個一個比，找出不一樣的地方'],
  grocery: ['計算', '數量、價錢和找零，買東西用得到'], book: ['找規律', '看前面怎麼變，猜下一個是什麼'],
  music: ['聽力和記憶', '用耳朵記住聲音的順序'], clock: ['看時間', '會看時鐘，也會算過了多久'], post: ['方向和記憶', '記住路線，在腦中走一遍'],
  block: ['空間想像', '在腦中把積木轉一轉'], english: ['英文單字', '看圖、聽發音、拼出單字'],
  gift: ['因數和公因數', '動手分一分，自己發現怎麼剛好分完'], tile: ['公因數', '用看的，找出剛好鋪滿的大小'], frog: ['倍數和公倍數', '一樣遠地跳，會在哪裡碰面'],
  pizza: ['分數', '切成幾份、拿了幾份，再比大小'], scale: ['等量和方程式', '兩邊一樣重，一樣的可以一起拿掉'],
  octo: ['分配注意力', '同時顧好幾件事，不漏掉'], shell: ['位置記憶', '記住什麼東西放在哪裡'], wreck: ['用線索推理', '每條線索都檢查，不亂猜'],
  maze: ['規劃', '先想好路線、數好步數，再動手'], shark: ['排除法', '把不可能的刪掉，剩下的就是答案'],
  plot: ['面積', '動手剪一剪、拼一拼，自己發現公式'], patch: ['組合圖形的面積', '切成幾塊，或是扣掉一塊'], fence: ['周長和面積', '分清楚「圍一圈」和「裡面多大」'],
  kite: ['三角形、平行四邊形、梯形', '找到底和高，斜邊不是高'], barn: ['大小感覺和單位', '估一估有多大，選對單位'],
  sudoku: ['邏輯推理', '用「誰不可能」找出答案，不用猜'], code: ['推理和整理線索', '每猜一次，都用上前面的線索'], fuel: ['靈活算數', '加減乘除自由組合，湊出目標'],
  hanoi: ['規劃和步驟', '先想最難的那一步，再拆成小步驟'], line: ['觀察和規劃', '數一數線，找出從哪裡開始'],
};
Object.assign(SKILLS, NEWSKILLS);
const TIERS = ['簡單（低年級）', '普通（中年級）', '挑戰（高年級）', '高手（國中）'];
const eventInfo = () => event === 'normal' ? { badge: shop.badge, text: shop.intro[0], clip: shop.intro[1], times: 1 }
  : event === 'special' ? shop.special : EVENTS[event];

/* ---------- 存檔（只存在這台平板） ---------- */
let store = {};
try { store = JSON.parse(localStorage.getItem('maiBreakfast')) || {}; } catch (e) { }
const save = () => { try { localStorage.setItem('maiBreakfast', JSON.stringify(store)); } catch (e) { } };
store.setup = store.setup || [{ doll: 0, level: 0, name: '' }, { doll: 1, level: 0, name: '' }];
store.who = store.who || {};
store.town = store.town || {};
// 以前兩個人的星星混在一起：舊的章每個人都留著，之後才各算各的
if (!store.v3) { store.v3 = 1; for (const w of Object.values(store.who)) if (w && w.stars > 0) w.shop = Object.assign({}, store.town); }
const record = name => store.who[name] || (store.who[name] = { stars: 0, best: 0 });
const bestOf = (who, id) => (who.bests && who.bests[id]) || (id === 'bread' ? who.best || 0 : 0);
// 沒填名字時，左右兩邊各自有一個衣櫃
const keyOf = (s, i) => s.name || (i ? '右邊' : '左邊');
const wearOf = (s, i) => Object.assign({}, record(keyOf(s, i)).wear);

/* ---------- 聲音 ---------- */
let ac;
const voice = new Audio();
function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) ac = new AC();
  if (ac && ac.state === 'suspended') ac.resume();
}
function beep(f, dur = .15, delay = 0, type = 'sine', vol = .18) {
  if (!ac) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
const ding = () => { beep(784, .15); beep(1047, .3, .1); };
const buzz = () => beep(150, .3, 0, 'square', .08);
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .35, i * .14, 'triangle', .22));
// 等店主把話講完（最多 8 秒），下一句才不會蓋掉上一句
async function talked(min) {
  await wait(min);
  for (let i = 0; i < 60 && !voice.paused && !voice.ended; i++) await wait(100);
}
function say(text, clip) {
  $('say').textContent = text;
  if (clip) { voice.src = 'voice/' + clip + '.mp3'; voice.play().catch(() => { }); }
}

/* ---------- 畫面 ---------- */
let players = 2, P = [], round = 0, run = 0; // run：回主畫面時讓舊的倒數全部作廢
const wait = ms => { const r = run; return new Promise(ok => setTimeout(() => { if (r === run) ok(); }, ms)); };
// 只在「還是同一題」時才執行的延遲動作
function later(ms, fn) { const r = run, n = round; setTimeout(() => { if (r === run && n === round) fn(); }, ms); }
const show = id => { ['menu', 'setup', 'game', 'party', 'house', 'maker', 'end'].forEach(s => $(s).hidden = s !== id); $('bAbout').hidden = id !== 'menu'; if (id !== 'menu') TownMap.close(); };
const portrait = () => $('mai').src = Dolls.owner(shop.host);

const WELCOME = {
  home: ['歡迎！慶典快到了，快點一間店來幫忙！', 'home'], sea: ['歡迎來到海邊小鎮！這裡有五間新的店！', 'home_sea'], sky: ['歡迎來到天空島！這裡是好玩的數學樂園！', 'home_sky2'],
  deep: ['歡迎來到泡泡海底城！想挑戰大海怪，就點左下角！', 'home_deep2'], farm: ['歡迎來到彩虹農場！一起算算看，菜園有多大！', 'home_farm'], space: ['歡迎來到星星太空站！這裡的題目，大人也要想一想！', 'home_space'],
};
for (const t in NEWTOWNS) WELCOME[t] = [NEWTOWNS[t].welcome, 'home_' + t];
let grew = null; // 剛比完、小鎮有新裝飾時要慶祝
function home() {
  if (shop.own) shop = SHOPGAMES.bread; // 離開題本就換回一般的店
  run++; demoing = false; kraken = false; Party.on = Party.ended = false; $('end').classList.remove('pt'); voice.pause(); Wardrobe.close(); show('menu'); $('mode').hidden = true; $('round').textContent = '';
  $('mai').src = Dolls.mai();
  Reader.stop(); Notebook.close(); Coins.close(); Notebook.badge(); Backup.badge(); document.querySelectorAll('.toast').forEach(x => x.remove());
  const town = townNow(), deep = town === 'deep', all = townShops(town), total = townStars(town);
  $('menu').classList.remove('traveling'); $('trip').hidden = true; $('bBoss').hidden = false; $('bBoss').textContent = deep ? '🦑 大海怪' : '👑 大魔王'; $('hint').hidden = false;
  const lit = all.filter(id => store.town[id] > 0).length;
  $('goal').textContent = `⭐ 全鎮 ${total} 顆　🎪 熱鬧起來的店 ${lit} / ${all.length}`;
  TownMap.open(store.town, store.setup.map((s, i) => ({ doll: s.doll, wear: wearOf(s, i) })), town, House.onMap(town));
  const party = town === 'home' ? 'party' : 'party' + town[0].toUpperCase() + town.slice(1);
  if (Notebook.finished() && !store.partyAll) { store.partyAll = true; save(); grew = newStamp = null; TownMap.celebrate(20); later(1200, Notebook.award); }
  else if (lit === all.length && !store[party]) { store[party] = true; save(); grew = null; TownMap.celebrate(10); fanfare(); say('五間店都亮起來了！慶典開始囉！', 'party'); }
  else if (grew) { TownMap.celebrate(4); fanfare(); say(`哇！${grew}越來越熱鬧了！`, 'lit2'); grew = null; }
  else say(...WELCOME[town]);
  // 剛拿到新的章：打開票來蓋
  if (newStamp) { const id = newStamp; newStamp = null; later(2600, () => openTrip(id)); }
}

/* ---------- 去旅行：票卡 ---------- */
let tripKey = '', tripFresh = null;
const hasPlayed = k => ((store.who[k] || {}).stars || 0) > 0;
const nameTag = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function openTrip(news, who) {
  const here = townNow(), keys = nowKeys(); tripFresh = news || null;
  tripKey = who || (news ? news.keys[0] : keys.find(hasPlayed) || keys[0]);
  const fresh = news && news.keys.includes(tripKey) ? news.id : null, tabs = keys.length > 1 && keys.some(k => k !== tripKey && hasPlayed(k));
  $('trip').querySelector('h2').innerHTML = tabs ? '🎫' : '🎫 我的票卡';
  $('trip').querySelector('.whose').innerHTML = tabs ? keys.map(k => `<button data-who="${nameTag(k)}" class="${k === tripKey ? 'on' : ''}"><img alt="" src="${Dolls.kid(store.setup.find((s, i) => keyOf(s, i) === k).doll, wearOf(...store.setup.map((s, i) => [s, i]).find(x => keyOf(...x) === k)))}">${nameTag(k)} 的票卡${news && k !== tripKey && news.keys.includes(k) ? ' 🔴' : ''}</button>`).join('') : '';
  $('trip').querySelector('.rule').innerHTML = `每間店自己拿滿 <b>⭐ ${STAMP_AT} 顆</b>（答對 5 題）蓋一個章，集滿 <b>5 個章</b>就能出發${tabs ? '！一個人集滿，就能帶另一個人一起去' : '！'}`;
  const back = `<div class="ticket back"><h3>🏡 微光小鎮</h3>${here === 'home' ? '<b>📍 你在這裡</b>' : `<p>回家不用票</p><button data-to="home" class="go">${{ deep: '🫧 浮上去回家', sky: '✈️ 搭飛機回家', sea: '⛵ 坐船回家', farm: '🚂 搭火車回家', space: '🚀 搭火箭回家' }[here] || NEWTOWNS[here].back}</button>`}</div>`;
  $('trip').querySelector('.tickets').innerHTML = back + Object.keys(TICKETS).map(to => {
    const k = TICKETS[to], ids = townShops(k.from), have = ids.filter(id => stamped(id, tripKey)).length, full = ticketFull(to, tripKey);
    const stamps = ids.map(id => `<i class="${stamped(id, tripKey) ? 'on' : ''} ${id === fresh ? 'fresh' : ''}"><b>${SHOPGAMES[id].name.split(' ')[0]}</b><small>${stamped(id, tripKey) ? '完成' : `⭐${shopStars(id, tripKey)}/${STAMP_AT}`}</small></i>`).join('');
    const go = here === to ? '<b>📍 你在這裡</b>' : canGo(to) ? `<button data-to="${to}" class="go">${k.icon} 出發！</button>` : `<b>🔒 還差 ${ids.length - have} 個章</b>`;
    return `<div class="ticket ${to} ${full ? 'full' : ''}" ${k.color ? `style="background:${k.color}"` : ''}><h3>${k.icon} ${k.name}${k.ticket}</h3><p>在「${k.from === 'home' ? '微光小鎮' : TICKETS[k.from].name}」蓋章　${have}/${ids.length}</p><div class="stamps">${stamps}</div>${go}</div>`;
  }).join('');
  $('trip').hidden = false; Coins.badge();
  if (!fresh) return;
  const to = Object.keys(TICKETS).filter(t => townShops(TICKETS[t].from).includes(fresh));
  later(500, () => {
    beep(180, .2, 0, 'square', .12); beep(1047, .3, .15);
    if (ticketFull(to[0], tripKey)) { fanfare(); say(`${to.map(t => TICKETS[t].ticket).join('和')}集滿了！可以出發囉！`, to[0] === 'sky' ? 'full_sky' : to[0] === 'deep' ? 'full_deep' : 'full_any'); }
    else say('蓋一個章！', 'stamp');
  });
}
const rideOf = kind => Object.values(NEWTOWNS).find(t => t.kind === kind);
function goTravel(to) {
  // 海底只能坐潛水艇，太空只能搭火箭；從天空島走都搭飛機；其他看目的地
  const here = townNow(), kind = NEWTOWNS[to] ? NEWTOWNS[to].kind : to === 'deep' || here === 'deep' ? 'sub' : to === 'space' || here === 'space' ? 'rocket' : to === 'sky' || here === 'sky' ? 'plane' : TICKETS[to === 'home' ? here : to].kind, sub = kind === 'sub', plane = kind === 'plane';
  ding(); $('trip').hidden = true; $('mode').hidden = true; $('menu').classList.add('traveling');
  if (sub) to === 'deep' ? say('上潛水艇囉！準備下潛！', 'go_sub') : say('往上浮囉！', 'go_up');
  else say(...{ plane: ['上飛機囉！繫好安全帶，出發！', 'go_plane'], boat: ['上船囉！出發！', 'go_boat'], train: ['火車要開囉！牛牛擋路，就點牠一下！', 'go_train'], rocket: ['火箭準備發射！三、二、一！', 'go_rocket'] }[kind] || [rideOf(kind).go, 'go_' + kind]);
  const lv = Meteor.start(kind, nowKeys(), to === 'deep'), rank = lv > 1 ? `・第 ${lv} 級` : '';
  if (lv > 1) Notebook.toast([{ icon: '🌠', text: `第 ${lv} 級：${Meteor.NEWS[lv]}` }]);
  TownMap.travel(kind, here, to, {
    engine: () => kind === 'train' ? (beep(622, .35, 0, 'triangle', .2), beep(784, .35, 0, 'triangle', .2), beep(622, .8, .45, 'triangle', .2), beep(784, .8, .45, 'triangle', .2)) : kind === 'rocket' ? (beep(90, 1.8, 0, 'sawtooth', .09), beep(60, 2.2, .1, 'sawtooth', .09)) : sub ? (beep(110, .8, 0, 'sine', .3), beep(740, .5, .2, 'sine', .15)) : plane ? beep(130, .9, 0, 'sawtooth', .05) : (beep(196, .5, 0, 'triangle', .3), beep(196, .9, .6, 'triangle', .3)),
    tap: () => { beep(660, .1); beep(880, .15, .08); },
    star: (n, got = 1) => { if (got > 0) ding(); else buzz(); if (got > 2) { beep(1319, .2, .2); beep(1568, .3, .3); } $('goal').textContent = (got < 0 ? '💥 少 1 顆！' : got > 2 ? `✨ +${got}！` : '') + (sub ? `⚪ 撿到 ${n} 個寶貝${rank || '（到了會變成流星 🌠）'}` : `🌠 撿到 ${n} 顆流星${rank || '，可以換禮物'}`); },
    done: score => {
      const r = Meteor.done(score), n = r.n;
      // 路上一起撿的是流星，每個人都拿到一樣多，可以到流星小舖換禮物
      if (n) for (const k of nowKeys()) record(k).coins = (record(k).coins || 0) + n;
      store.townNow = to; (store.been = store.been || {})[to] = true; save(); fanfare(); home();
      if (n) Notebook.toast([{ icon: '🌠', text: r.all ? `全部撿到！一共 ${n} 顆流星（多送 ${r.bonus} 顆）` : `撿到 ${n} 顆流星！到「流星小舖」換禮物` }, ...(r.up ? [{ icon: '🎖️', text: `撿流星升到第 ${r.up} 級：${Meteor.NEWS[r.up]}` }] : [])]);
    },
  });
  $('goal').textContent = sub ? '🫧 咕嚕咕嚕…' : kind === 'train' ? '👆 點星星撿起來，點牛牛請牠讓路！' : kind === 'rocket' ? '🚀 準備發射…' : rideOf(kind) ? rideOf(kind).hint : '👆 點星星可以撿起來！';
}

function pickShop(picked) {
  unlock(); ding(); boss = false;
  TownMap.goTo(picked, () => {
    if (boss) return;
    shop = SHOPGAMES[picked.id]; portrait();
    $('mode').querySelector('h2').textContent = shop.name;
    const stars = store.town[picked.id] || 0, next = TownMap.STEPS.find(x => stars < x.at);
    $('mode').querySelector('p').innerHTML = `${shop.desc}<br><span class="skill">🧠 練<b>${SKILLS[picked.id][0]}</b>：${SKILLS[picked.id][1]}</span><br><small>🎫 蓋章：${nowKeys().filter((k, i) => !i || hasPlayed(k)).map((k, i, a) => `${a.length > 1 ? nameTag(k) + ' ' : ''}${stamped(picked.id, k) ? '完成 ✅' : `⭐${shopStars(picked.id, k)}/${STAMP_AT}`}`).join('　')}　｜　🎪 ${next ? `小鎮再 ${next.at - stars} 顆星就「${next.name}」` : '佈置完成！🎉'}</small>`;
    document.querySelector('#mode .prize').innerHTML = shop.lab ? '' : House.prizes(picked.id);
    $('mode').hidden = false; if (shop.noSprint || shop.lab) sprint = false; $('bSprint').hidden = !!(shop.noSprint || shop.lab); markSprint(); modeButtons();
    say(shop.desc, 'd_' + picked.id);
  });
}

// 禮物店是一個人慢慢闖關，不比賽
function modeButtons() {
  wantDemo = canDemo() && !(store.shown || {})[shopId()]; $('bDemo').hidden = !canDemo(); $('bDemo').classList.toggle('on', wantDemo);
  kraken = false;
  document.querySelector('#mode [data-n="2"]').hidden = !!shop.lab; document.querySelector('#mode [data-n="2"]').textContent = '👫 兩個人比賽';
  document.querySelector('#mode [data-n="1"]').textContent = shop.lab ? '🎈 開始玩（不計時）' : '🙂 一個人挑戰';
}

function pickBoss() {
  document.querySelector('#mode .prize').innerHTML = '';
  unlock(); ding(); boss = true; sprint = false; shop = SHOPGAMES[raceShops()[0]]; portrait(); modeButtons();
  $('bSprint').hidden = true; kraken = townNow() === 'deep';
  if (kraken) {
    $('mode').querySelector('h2').textContent = '🦑 大海怪';
    $('mode').querySelector('p').innerHTML = '這次不比賽，<b>一起打敗牠！</b>答對就打中牠，兩個人接連答對是合體攻擊。<br><small>被觸手纏住時，隊友要快點救！</small>';
    document.querySelector('#mode [data-n="2"]').textContent = '🤝 兩個人合作';
    $('mode').hidden = false;
    return say('大海怪來了！這次不比賽，要一起打敗牠！', 'd_kraken');
  }
  $('mode').querySelector('h2').textContent = '👑 大魔王挑戰';
  $('mode').querySelector('p').innerHTML = `${raceShops().length} 種題目大接力，一題換一種！<br><small>答對 4 題以上有大魔王限定寶物</small>`;
  $('mode').hidden = false;
  say('大魔王來了！一題換一種，敢不敢挑戰？', 'd_boss2');
}

function setup(n) {
  players = n; show('setup'); portrait();
  say('選你的玩偶和難度吧！', 'pick');
  $('bStart').textContent = kraken ? '出發打海怪！' : shop.lab ? '出發！' : '開始比賽！';
  $('sides').innerHTML = '';
  for (let i = 0; i < n; i++) {
    const s = store.setup[i];
    const el = document.createElement('div');
    el.className = 'side'; el.style.setProperty('--c', COLORS[i]);
    el.innerHTML = `<b>${n === 1 ? '挑戰者' : i ? '右邊' : '左邊'}</b>
      <div class="stagebox"><img alt="你的玩偶"></div>
      <div class="row dolls">${Array.from({ length: Dolls.count }, (_, d) => `<button class="doll" data-d="${d}"><img src="${Dolls.kid(d)}" alt="玩偶${d + 1}"></button>`).join('')}</div>
      <div class="row"><input maxlength="6" placeholder="打上你的名字（可不填）"><button class="closet">👗 衣櫃</button></div>
      <div class="row levels">${shop.levels.map((l, k) => `<button data-l="${k}">${boss ? TIERS[k] : l.label}</button>`).join('')}</div>`;
    const big = el.querySelector('.stagebox img'), box = el.querySelector('.stagebox');
    const input = el.querySelector('input');
    let spinning = false;
    const stand = () => {
      const w = wearOf(s, i), d = s.doll; Dolls.live(big, Dolls.kid(d, w), () => Dolls.kid(d, w, 'blink'));
      el.querySelectorAll('.doll img').forEach((im, k) => im.src = Dolls.kid(k, w.look && w.look[k] ? { look: { [k]: w.look[k] } } : {})); // 捏過的娃娃，選單裡也是新樣子
      box.dataset.title = Wardrobe.title(w);
    };
    // 點一下：轉一圈、舉手打招呼
    const greet = () => {
      if (spinning) return;
      spinning = true; unlock(); ding(); say('Hi！我們一起加油！', 'hi');
      const wear = wearOf(s, i), doll = s.doll, r = run;
      const b = document.createElement('div'); b.className = 'bubble'; b.textContent = 'Hi！'; box.appendChild(b);
      let k = 0;
      const timer = setInterval(() => {
        k++;
        if (k <= 12) big.src = Dolls.kid(doll, wear, '', k / 12 * Math.PI * 2);
        if (k === 13) big.src = Dolls.kid(doll, wear, 'cheer');
        if (k >= 24 || r !== run) { clearInterval(timer); b.remove(); spinning = false; stand(); }
      }, 60);
    };
    const mark = () => {
      el.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', +x.dataset.d === s.doll));
      el.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', +x.dataset.l === (shop.lab ? labLevel(shopId()) : Math.min(s.level, shop.levels.length - 1))));
    };
    box.addEventListener('click', greet);
    el.addEventListener('click', e => {
      const x = e.target.closest('button'); if (!x) return;
      beep(660, .08);
      if (x.classList.contains('closet')) return Wardrobe.open(keyOf(s, i), record(keyOf(s, i)), s.doll, stand);
      if (x.dataset.d) { s.doll = +x.dataset.d; spinning = false; stand(); greet(); }
      if (x.dataset.l) { if (shop.lab) setLabLevel(shopId(), +x.dataset.l); else s.level = +x.dataset.l; }
      mark(); save();
    });
    input.value = s.name;
    input.addEventListener('input', () => { s.name = input.value.trim(); save(); stand(); });
    mark(); stand(); $('sides').appendChild(el);
  }
}

/* ---------- 比賽 ---------- */
const canDemo = () => !boss && !kraken && !shop.own && !shop.lab;
function start() {
  unlock(); $('game').classList.remove('kraken'); demoing = false;
  if (shop.lab) return shop.play();
  if (wantDemo && canDemo()) { wantDemo = false; return demo(begin); }
  begin();
}
async function demo(done) {
  const id = shopId(), many = players, s = store.setup[0]; let over = false;
  run++; players = 1; demoing = true; round = 0; event = 'normal'; show('game'); $('round').textContent = '示範';
  const p = { i: 0, name: '小老師', key: '', li: 0, lens: {}, winsBy: {}, triesBy: {}, right: 0, doll: s.doll, level: shop.levels[0], len: shop.levels[0].start, score: 0, top: 0, wear: wearOf(s, 0), streak: 0, item: null, got: 0, miss: 0, done: false, ok: false, lock: false, asking: false, tip: '', lesson: '', q: 0 };
  P = [p]; halves(); p.el.querySelector('small').textContent = '先看一題，再換你！'; p.el.querySelector('.pts').textContent = '';
  const cover = document.createElement('div'); cover.className = 'demo';
  cover.innerHTML = '<b>👀 先看我玩一題！</b><button class="go">跳過，直接玩 ▶</button><i>👆</i>'; $('game').appendChild(cover);
  const hand = cover.querySelector('i');
  const end = () => { if (over) return; over = true; run++; demoing = false; players = many; (store.shown = store.shown || {})[id] = 1; save(); cover.remove(); done(); };
  cover.querySelector('button').addEventListener('click', () => { beep(660, .1); end(); });
  shop.prepare(P, 'normal'); p.stage.innerHTML = `<span>${shop.badge}</span>`;
  say('先看我玩一題！', 'demo'); await talked(1700);
  say(...shop.intro); await talked(1500);
  if (shop.present) await shop.present(P, 'normal');
  p.t0 = performance.now(); p.asking = true; shop.ask(p, 'normal'); p.slots.querySelector('.timer')?.remove();
  const t0 = Date.now(); let n = 0;
  await wait(900);
  while (!p.done && Date.now() - t0 < 45000) {
    const at = () => { const b = p.next && p.next(); if (!b || b.disabled) return null; const a = b.getBoundingClientRect(), g = $('game').getBoundingClientRect(); hand.style.left = a.left - g.left + a.width / 2 + 'px'; hand.style.top = a.top - g.top + a.height * .55 + 'px'; hand.classList.add('on'); return b; };
    if (!at()) { await wait(120); continue; }
    await wait(n < 6 ? 620 : 260);
    const b = at(); if (!b) continue;
    hand.classList.add('tap'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); n++;
    await wait(n < 7 ? 420 : 160); hand.classList.remove('tap');
  }
  hand.classList.remove('on'); await wait(700);
  p.stage.innerHTML = '<span>👉 換你了！</span>'; cover.querySelector('b').textContent = '👉 換你了！'; say('換你了！', 'demo_go'); await talked(1300);
  end();
}
function begin() {
  run++; ROUNDS = shop.own && !boss ? shop.count : 6;
  P = store.setup.slice(0, players).map((s, i) => {
    const name = s.name || (players === 1 ? '挑戰者' : i ? '右邊' : '左邊'), li = Math.min(s.level, shop.levels.length - 1), level = shop.levels[li];
    return { i, name, key: keyOf(s, i), li, lens: {}, winsBy: {}, triesBy: {}, right: 0, doll: s.doll, level, len: level.start, score: 0, top: 0, wear: wearOf(s, i), streak: 0, item: null };
  });
  round = 0; show('game');
  // 第 1 題正常、最後一題兩倍，中間四題每場隨機
  const mid = ['dark', 'gold', ...(shop.events ? shop.events(P) : ['special', 'normal'])];
  plan = ['normal', ...shuffle(mid), 'final'];
  if (boss) {
    const ids = shuffle(raceShops());
    relay = [...ids];
    while (relay.length < ROUNDS) relay.push(pickOne(ids.filter(id => id !== relay.at(-1))));
    plan = ['normal', ...shuffle(['dark', 'gold', 'normal', 'normal']), 'final'];
  }
  if (shop.own) plan = Array.from({ length: ROUNDS }, (_, i) => i === ROUNDS - 1 ? 'final' : 'normal');
  halves();
  kraken ? krakenStart() : sprint ? sprintStart() : nextRound();
}
// 左右兩半的畫面（派對也用）
function halves() {
  $('game').innerHTML = ''; topped = false;
  for (const p of P) {
    const el = p.el = document.createElement('section');
    el.className = 'half ' + shop.host; el.style.setProperty('--c', p.col || COLORS[p.i]);
    el.innerHTML = `<div class="head"><img src="${Dolls.kid(p.doll, p.wear)}" alt=""><div><b></b><small></small></div><button class="item" hidden></button><span class="pts">0</span></div>
      <div class="stage"></div><div class="slots"></div><div class="pad"></div>`;
    el.querySelector('b').textContent = p.name;
    p.stage = el.querySelector('.stage'); p.slots = el.querySelector('.slots'); p.pad = el.querySelector('.pad');
    p.itemBtn = el.querySelector('.item');
    press(p.itemBtn, () => useItem(p));
    $('game').appendChild(el);
  }
  // 中間的燈塔：答對一題亮一盞燈，玩偶往上爬一格
  if (!demoing && !kraken && !Party.on && (climbing() || (!sprint && players === 2))) {
    const t = document.createElement('div'); t.className = 'tower'; t.style.setProperty('--n', ROUNDS);
    t.innerHTML = `<div class="top">🏆</div><div class="lanes">${P.map(p => `<div class="lane" style="--c:${COLORS[p.i]};--at:0"><img alt="">${'<i></i>'.repeat(ROUNDS)}</div>`).join('')}</div>`;
    P[0].el.after(t);
    P.forEach((p, i) => { p.lane = t.querySelectorAll('.lane')[i]; p.lane.querySelector('img').src = Dolls.kid(p.doll, p.wear); });
  }
}
function lamp(p) {
  if (!p.lane) return;
  p.lane.style.setProperty('--at', p.right);
  p.lane.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', i < p.right));
  p.lane.classList.toggle('near', p.right === ROUNDS - 1);
  beep(520 + p.right * 110, .18, .25, 'triangle', .2);
}

/* ---------- 限時衝刺 ---------- */
async function sprintStart() {
  round = 1; event = 'normal';
  climbing() ? say('先點亮六盞燈、爬到塔頂的人就贏！', 'climb_go') : say(...shop.intro);
  for (const p of P) p.el.querySelector('small').textContent = shop.level(p);
  for (const n of [3, 2, 1]) {
    for (const p of P) p.stage.innerHTML = `<span class="count">${n}</span>`;
    beep(520, .15);
    await wait(800);
  }
  beep(1040, .4); say(...shop.go);
  climbT0 = Date.now();
  const r = run, endAt = Date.now() + (climbing() ? CLIMB_MAX : SPRINT) * 1000;
  const tick = () => {
    if (r !== run || topped) return;
    const left = Math.ceil((endAt - Date.now()) / 1000);
    if (left <= 0) return end();
    $('round').textContent = climbing() ? `🗼 ${Math.floor((Date.now() - climbT0) / 1000)} 秒` : `⏱️ ${left} 秒`;
    if (left <= 5) beep(880, .08);
    setTimeout(tick, 1000);
  };
  tick();
  P.forEach(sprintAsk);
}
async function sprintAsk(p) {
  if (topped) return;
  p.q = (p.q || 0) + 1;
  p.got = 0; p.miss = 0; p.done = false; p.ok = false; p.lock = false; p.asking = false;
  p.el.classList.remove('good', 'bad');
  p.el.querySelector('small').textContent = shop.level(p);
  calm(p);
  p.tip = ''; p.lesson = '';
  shop.prepare([p], 'normal');
  if (shop.present) await shop.present([p], 'normal');
  if (topped) return;
  p.t0 = performance.now(); p.asking = true;
  shop.ask(p, 'normal');
  p.slots.querySelector('.timer')?.remove(); // 衝刺沒有每題限時
  refreshItems();
}
async function sprintStep(p) {
  if (p.ok) {
    p.right++; p.winsBy[shopId()] = (p.winsBy[shopId()] || 0) + 1;
    p.score += 2; p.el.querySelector('.pts').textContent = p.score;
    lamp(p);
    if (climbing() && !topped && p.right >= ROUNDS) return reachTop(p);
  }
  p.len = Math.max(shop.min, Math.min(9, p.len + (p.ok ? 1 : -1)));
  await wait(p.ok ? 700 : 1600);
  sprintAsk(p);
}

async function reachTop(p) {
  topped = true; p.secs = Math.max(1, Math.round((Date.now() - climbT0) / 1000));
  for (const q of P) if (q !== p) {
    q.done = true; q.asking = false; q.lock = true;
    q.el.querySelectorAll('.pad button,.slots button').forEach(b => b.disabled = true);
    q.stage.innerHTML = '<span>對方先到塔頂了！<br>你也爬得很棒！</span>';
  }
  p.stage.innerHTML = '<span>🏆 登頂成功！</span>'; p.lane.parentNode.parentNode.classList.add('won');
  refreshItems(); fanfare(); say(`${p.name} 登頂成功！`, 'climb_win');
  await talked(2600);
  end();
}

// 比賽中的頭像：平常會眨眼
const calm = p => Dolls.live(p.el.querySelector('.head img'), Dolls.kid(p.doll, p.wear), () => Dolls.kid(p.doll, p.wear, 'blink'));
async function nextRound() {
  round++;
  event = plan[round - 1];
  if (boss) { // 每一題換一間店
    shop = SHOPGAMES[relay[round - 1]]; portrait();
    for (const p of P) {
      p.el.className = 'half ' + shop.host;
      p.level = shop.levels[p.li]; p.len = p.lens[shopId()] ?? p.level.start;
      p.pad.className = 'pad'; p.pad.removeAttribute('style'); p.pad.innerHTML = ''; p.slots.innerHTML = '';
    }
  }
  const ev = eventInfo();
  $('round').textContent = `第 ${round} / ${ROUNDS} 題`;
  for (const p of P) {
    p.got = 0; p.miss = 0; p.done = false; p.ok = false; p.lock = false; p.asking = false; p.tip = ''; p.lesson = '';
    p.el.classList.remove('good', 'bad', 'dark');
    p.el.classList.toggle('gold', event === 'gold');
    p.el.querySelectorAll('.fx').forEach(x => x.remove());
    p.el.querySelector('small').textContent = shop.level(p);
    calm(p);
  }
  shop.prepare(P, event);
  for (const p of P) p.stage.innerHTML = `<span>${event === 'reverse' && p.level.start <= 2 ? shop.badge : `${boss ? shop.name + '<br>' : ''}${ev.badge}`}</span>`;
  say(ev.text, ev.clip);
  await talked(event === 'normal' ? 2000 : 3200);
  if (shop.present) await shop.present(P, event);
  say(...shop.go);
  const t = performance.now();
  for (const p of P) {
    p.t0 = t; p.asking = true;
    shop.ask(p, event);
    p.el.classList.toggle('dark', event === 'dark');
  }
  refreshItems();
  if (!shop.calm) later(8000, () => { for (const p of P) if (!p.done) p.stage.insertAdjacentHTML('beforeend', '<i class="angry">💢</i>'); });
  later(shop.limit * 1000, () => { for (const p of P) if (!p.done) finish(p, false); }); // 想太久就換下一題
}

/* ---------- 作答結果（shops.js 呼叫） ---------- */
function hit(p) { p.got++; beep(520 + p.got * 90, .1); }
function miss(p, hint) {
  p.miss++; buzz();
  p.el.classList.remove('shake'); void p.el.offsetWidth; p.el.classList.add('shake');
  if (p.miss >= 2) return finish(p, false);
  p.lock = true;
  p.back = p.stage.innerHTML; const asked = p.q, teach = hint && !sprint; // 衝刺要快，不停下來講解
  p.stage.innerHTML = teach ? `<span class="teach">${hint}</span>` : '<span>不是喔！再一次</span>';
  const close = () => { if (p.done || p.q !== asked) return; p.stage.classList.remove('tap'); p.stage.onpointerdown = null; if (p.reading) Reader.stop(); if (p.done || !p.lock || p.q !== asked) return; p.lock = false; p.stage.innerHTML = p.back; };
  if (teach) Reader.attach(p);
  if (teach) later(900, () => { if (p.done) return; p.stage.classList.add('tap'); p.stage.onpointerdown = close; });
  const auto = () => p.reading ? later(600, auto) : close(); // 還在唸就等它唸完
  later(teach ? 9000 : 1100, auto);
}
// 等答錯的人看完講解：自己點一下就繼續，最多等 ms
async function lessonWait(list, ms) {
  const left = new Set(list);
  for (const p of list) { p.stage.classList.add('tap'); p.stage.onpointerdown = () => { left.delete(p); p.stage.classList.remove('tap'); if (p.reading) Reader.stop(); }; }
  for (let t = 0; t < ms && left.size; t += [...left].some(p => p.reading) ? 0 : 100) await wait(100);
  for (const p of list) { p.stage.classList.remove('tap'); p.stage.onpointerdown = null; }
}
function finish(p, ok) {
  if (p.done) return;
  p.done = true; p.asking = false; p.ok = ok; if (p.reading) Reader.stop();
  p.perItem = (performance.now() - p.t0) / p.units;
  p.el.classList.remove('dark');
  p.slots.querySelector('.timer')?.remove();
  p.el.querySelectorAll('.fx').forEach(x => x.remove());
  p.pad.querySelectorAll('button').forEach(b => b.disabled = true);
  const sid = kraken ? p.sid : shopId(); p.triesBy[sid] = (p.triesBy[sid] || 0) + 1;
  p.streak = ok ? p.streak + 1 : 0;
  if (players === 2 && !kraken && !Party.on && p.streak >= STREAK && !p.item) {
    p.item = pickOne(Object.keys(ITEMS)); p.streak = 0;
    beep(880, .1, .2); beep(1175, .25, .3);
  }
  p.el.classList.add(ok ? 'good' : 'bad');
  if (ok) { ding(); p.top = Math.max(p.top, p.len); }
  p.stage.classList.remove('tap'); p.stage.onpointerdown = null;
  p.stage.innerHTML = ok ? '<span>✅ 成功！</span>' : p.lesson && !sprint ? `<span class="teach">${p.lesson}</span>` : `<span>${p.answerText}</span>`;
  if (!ok) Reader.attach(p);
  const face = p.el.querySelector('.head img');
  face.src = Dolls.kid(p.doll, p.wear, ok ? 'cheer' : 'sad');
  face.classList.remove('jump'); void face.offsetWidth; if (ok) face.classList.add('jump');
  refreshItems();
  if (demoing) return;
  if (Party.on) Party.step(p);
  else if (kraken) krakenStep(p);
  else if (sprint) sprintStep(p);
  else if (P.every(q => q.done)) score();
}

/* ---------- 道具 ---------- */
function refreshItems() {
  for (const p of P) {
    const other = P[1 - p.i], it = ITEMS[p.item];
    p.itemBtn.hidden = !it;
    if (!it) continue;
    p.itemBtn.textContent = `${it.icon} 丟${it.name}`;
    p.itemBtn.disabled = !(other && other.asking && !other.done);
  }
}
function useItem(p) {
  const other = P[1 - p.i], id = p.item;
  if (!id || !other || !other.asking || other.done) return;
  p.item = null; refreshItems();
  say(`${p.name} 丟出${ITEMS[id].name}！`, ITEMS[id].clip);
  beep(220, .25, 0, 'sawtooth', .1); beep(440, .25, .15, 'sawtooth', .1);
  const fx = document.createElement('div');
  fx.className = 'fx ' + id;
  if (id === 'ink') fx.innerHTML = '<i></i>'.repeat(6);
  if (id === 'cat') fx.innerHTML = '<b>🐈</b><b>🐈‍⬛</b><b>🐈</b>';
  if (id === 'mix') {
    fx.textContent = '🌀';
    const mix = () => { if (other.done) return; if (shop.mix) shop.mix(other); else shuffle([...other.pad.children]).forEach(b => other.pad.appendChild(b)); };
    mix(); later(1100, mix); later(2200, mix);
  }
  other.el.appendChild(fx);
  setTimeout(() => fx.remove(), 3500);
}

/* ---------- 計分與結算 ---------- */
async function score() {
  const right = P.filter(p => p.ok), times = eventInfo().times;
  // 快手加分比「平均每一步花多久」，難度高的人不吃虧
  const fast = players === 2 && right.length ? right.reduce((a, b) => a.perItem < b.perItem ? a : b) : null;
  for (const p of P) {
    const got = p.ok ? (2 + (p === fast ? 1 : 0)) * times : 0;
    if (p.ok) { p.right++; p.winsBy[shopId()] = (p.winsBy[shopId()] || 0) + 1; lamp(p); }
    p.score += got;
    p.el.querySelector('.pts').textContent = p.score;
    if (p.ok) p.stage.innerHTML = `<span>✅ +${got}${p === fast ? ' ⚡快手！' : ''}${p.tip ? `<br><small>${p.tip}</small>` : ''}</span>`;
    p.len = p.lens[shopId()] = Math.max(shop.min, Math.min(9, p.len + (p.ok ? 1 : -1)));
  }
  if (right.length === P.length) say('好厲害！都答對了！', 'good2');
  else if (right.length) say('有人答對囉！下一題！', 'one2');
  else say('哎呀，沒關係，下一題！', 'oops2');
  await talked(2600);
  const learners = P.filter(p => !p.ok && p.lesson);
  if (learners.length) await lessonWait(learners, 7000);
  round < ROUNDS ? nextRound() : end();
}

const addTries = (who, p) => { who.tries = who.tries || {}; for (const k in p.triesBy) who.tries[k] = (who.tries[k] || 0) + p.triesBy[k]; };
function end() {
  run++; show('end'); fanfare(); $('bMap').textContent = shop.own && !boss ? '✏️ 回題本' : '🗺️ 看小鎮變化'; $('round').textContent = '';
  const max = Math.max(...P.map(p => p.score));
  const winners = P.filter(p => p.score === max);
  if (players === 1) { $('winner').textContent = '辛苦了！'; say('辛苦了！今天表現真好！', 'done2'); }
  else if (winners.length === 2) { $('winner').textContent = '🤝 平手！'; say('平手！兩個都好棒！', 'tie'); }
  else { $('winner').textContent = `🏆 ${winners[0].name} 贏了！`; say('恭喜冠軍！要不要再比一次？', 'win'); }
  const id = boss ? 'boss' : climbing() ? 'climb_' + shopId() : sprint ? 'sprint_' + shopId() : shopId();
  const own = !boss && shop.own; // 自己出的題目：不算進小鎮的星星和寶物題數
  if (!boss && !own) {
    const id = shopId(), before = store.town[id] || 0;
    for (const p of P) { const mine = shopStars(id, p.key); addShop(id, p.key, p.score); stampCheck(id, p.key, mine); }
    const total = store.town[id];
    if (TownMap.STEPS.some(x => before < x.at && total >= x.at)) grew = shop.short;
  }
  $('result').innerHTML = ''; $('result').style.setProperty('--n', P.length);
  const hadBy = P.map(p => new Set(Wardrobe.owned(record(p.key))));
  const news = Notebook.track({ shops: boss ? [...new Set(relay)] : own ? [] : [shopId()], right: own ? 0 : P.reduce((n, p) => n + p.right, 0), stars: P.reduce((n, p) => n + p.score, 0), boss: boss ? 1 : 0, sprint: sprint ? 1 : 0, keys: [...new Set(P.map(p => p.key))] });
  for (const p of P) {
    const who = record(p.key), had = hadBy[p.i], cl = !boss && climbing(), top = cl ? p.secs || 0 : boss || sprint || own ? p.right : p.top, old = own ? top : bestOf(who, id), newBest = cl ? top && (!old || top < old) : top > old;
    const furn = House.played(p.key, p.doll, boss ? { sp: 'boss' } : own ? { sp: 'maker' } : { shop: shopId(), li: p.li, right: p.right });
    who.stars += own ? Math.min(6, p.score) : p.score;
    if (!own) (who.bests = who.bests || {})[id] = cl ? (newBest ? top : old) : Math.max(old, top);
    who.wins = who.wins || {};
    if (!own) for (const k in p.winsBy) who.wins[k] = (who.wins[k] || 0) + p.winsBy[k];
    if (!own) addTries(who, p);
    const got = Wardrobe.owned(who).filter(x => !had.has(x)), next = Wardrobe.nextItem(who);
    who.wear = who.wear || {};
    for (const x of got) if (!who.wear[x.slot]) who.wear[x.slot] = x.id; // 空著的部位直接穿上新的
    const el = document.createElement('div');
    el.className = 'side'; el.style.setProperty('--c', COLORS[p.i]);
    const pic = () => el.querySelector('img').src = Dolls.kid(p.doll, who.wear, players === 1 || p.score === max ? 'cheer' : '');
    el.innerHTML = `<img alt=""><b class="who"></b><strong>${p.score} 分${boss || own ? '' : `<small class="stp">🎫 ${stamped(shopId(), p.key) ? '蓋章完成' : `蓋章 ⭐${shopStars(shopId(), p.key)}/${STAMP_AT}`}</small>`}</strong>
      <p>${boss ? `六題答對 <b>${top}</b> 題` : cl ? (top ? `🗼 登頂花了 <b>${top}</b> 秒` : `🗼 爬到第 <b>${p.right}</b> 層`) : sprint ? `${SPRINT} 秒答對 <b>${top}</b> 題` : shop.best(top)}${own ? '' : newBest ? '　🎉新紀錄！' : cl ? (old ? `（最快 ${old} 秒）` : '') : `（最高 ${old}）`}</p>
      <div class="got">${got.slice(0, 3).map(x => `<span><img alt="" src="${Dolls.kid(p.doll, { [x.slot]: x.id, look: p.wear.look })}"><small>${x.name}</small></span>`).join('')}</div>
      <p>${got.length ? `🎁 拿到新寶物！${got.length > 3 ? `（還有 ${got.length - 3} 件在衣櫃）` : ''}` : next ? `再 ${next.at - who.stars} 顆星拿「${next.name}」${next.icon}` : '寶物收集完成！'}</p>
      ${Notebook.newsHTML(news, p.key)}${House.chip(furn)}
      <button>👗 打開衣櫃</button>`;
    el.querySelector('.who').textContent = p.name;
    el.querySelector('button').addEventListener('click', () => Wardrobe.open(p.key, who, p.doll, pic));
    pic();
    $('result').appendChild(el);
  }
  Notebook.allNews(news);
  save();
}

/* ---------- 啟動 ---------- */
TownMap.init($('menu'), pickShop);
$('bMap').addEventListener('click', () => shop.own && !boss && !Party.ended ? Maker.open() : home());
$('bModeClose').addEventListener('click', home);
const RULES = { n: '一起答同一題，答得快還有加分', s: '60 秒內，看誰答對最多題', c: '各答各的不用等，先答對 6 題就贏' };
const markSprint = () => { const m = climbing() ? 'c' : sprint ? 's' : 'n'; document.querySelectorAll('#bSprint button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); $('bSprint').querySelector('small').textContent = RULES[m]; };
$('bSprint').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; unlock(); beep(660, .1); sprint = b.dataset.m !== 'n'; climb = b.dataset.m === 'c'; markSprint(); });
$('bBoss').addEventListener('click', pickBoss);
$('bBook').addEventListener('click', () => { unlock(); beep(660, .1); Notebook.open(); });
// 只在自己的電腦上：票卡標題長按 3 秒，打開或關上「全部開放」
if (MY_PC) {
  const h = $('trip').querySelector('h2'); let timer;
  h.addEventListener('pointerdown', () => { clearTimeout(timer); timer = setTimeout(() => { store.openAll = !store.openAll; save(); fanfare(); say(store.openAll ? '全部的地方都打開了！' : '恢復成集滿章才能出發。'); openTrip(); }, 3000); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) h.addEventListener(e, () => clearTimeout(timer));
}
$('bBoat').addEventListener('click', () => { unlock(); beep(660, .1); openTrip(); });
$('bTripClose').addEventListener('click', () => $('trip').hidden = true);
$('bSkip').addEventListener('click', () => TownMap.skip());
$('trip').addEventListener('click', e => { const w = e.target.closest('[data-who]'); if (w) { ding(); return openTrip(tripFresh, w.dataset.who); } const b = e.target.closest('[data-to]'); if (b) { unlock(); goTravel(b.dataset.to); } });
document.querySelectorAll('#menu [data-n]').forEach(b => b.addEventListener('click', () => { unlock(); setup(+b.dataset.n); }));
$('bDemo').addEventListener('click', () => { unlock(); beep(660, .1); wantDemo = !wantDemo; $('bDemo').classList.toggle('on', wantDemo); });
$('bStart').addEventListener('click', start);
$('bAgain').addEventListener('click', () => Party.ended ? Party.open() : start());
$('bToHouse').addEventListener('click', () => { const one = Party.ended ? '' : P[0] && P[0].key; Party.ended = false; $('end').classList.remove('pt'); House.open(one); });
$('bBack').addEventListener('click', () => Party.ended ? Party.open() : setup(players));
$('bHome').addEventListener('click', home);
{
  const by = AUTHOR && `作者：${AUTHOR}　© 2026　保留所有權利`;
  $('about').querySelector('.by').textContent = by;
  if (AUTHOR) $('bAbout').textContent = `ℹ️ ${AUTHOR} 製作`;
  $('bAbout').addEventListener('click', () => { unlock(); beep(660, .1); $('about').hidden = false; });
  $('bAboutClose').addEventListener('click', () => $('about').hidden = true);
}
$('bTv').addEventListener('click', () => $('tv').hidden = false);
$('bTvClose').addEventListener('click', () => $('tv').hidden = true);
document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('load', home); // 等派對的程式也載好
