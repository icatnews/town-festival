/* 衣櫃：配件清單、解鎖規則、換裝畫面。每個名字有自己的衣櫃（存在這台平板） */
'use strict';
const Wardrobe = (() => {
  const SLOT_IDS = ['head', 'face', 'back', 'body', 'pet'];
  const TABS = [['look', '🎨 捏娃娃'], ['set', '🎀 套裝']];
  const SLOTS = [['head', '🎩 頭上'], ['face', '👓 臉上'], ['back', '🪽 背後'], ['body', '👗 衣服'], ['pet', '🐣 跟班']];
  // 星星解鎖（照這個順序，一件一件拿）
  const BY_STARS = `
    head party 派對帽 🥳|pet chick 小雞 🐤|face sticker 星星貼紙 ⭐|body overalls 吊帶褲 👖|head catEars 貓耳朵 🐱
    back backpack 小書包 🎒|face hearts 愛心眼鏡 😍|head flowers 花圈 💐|body apron 小圍裙 🧁|pet puppy 小狗 🐶
    head bunny 兔耳朵 🐰|back balloon 氣球 🎈|face mustache 大鬍子 🥸|body sailor 水手服 ⚓|head strawberry 草莓帽 🍓
    pet kitten 小貓 🐈|back cape 紅披風 🦸|face starry 星星眼鏡 🤩|body dress 公主裙 👗|head chef 廚師帽 👨‍🍳
    pet frog 青蛙 🐸|back angel 天使翅膀 👼|face mask 英雄面罩 🦹|body hero 超人裝 💪|head propeller 螺旋槳帽 🚁
    body dino 恐龍裝 🦖|back butterfly 蝴蝶翅膀 🦋|face clown 紅鼻子 🔴|head halo 天使光環 😇|pet dragon 小飛龍 🐲
    body space 太空裝 👨‍🚀|back jetpack 噴射背包 🚀|pet unicorn 獨角獸 🦄|head crown 皇冠 👑|back rainbowWings 彩虹翅膀 🌈`
    .split(/[|\n]/).map(x => x.trim()).filter(Boolean)
    .map((line, i) => { const [slot, id, name, icon] = line.split(' '); return { slot, id, name, icon, at: 10 + i * 15 }; });
  // 累積答對題數解鎖：一套一套的服裝（和星星分開算）
  const solved = who => Object.values(who.wins || {}).reduce((a, b) => a + b, 0);
  const BY_SOLVED = `
    face whiskers 貓鬍鬚 🐱|head beeAntenna 蜜蜂觸角 🐝|body beeSuit 蜜蜂裝 🐝|back beeWings 蜜蜂翅膀 🐝|head sweatband 運動頭帶 🏃
    body jersey 足球衣 ⚽|pet soccerball 足球 ⚽|face sunglasses 太陽眼鏡 😎|head pandaHat 熊貓帽 🐼|body pandaSuit 熊貓裝 🐼
    pet babyPanda 小熊貓 🐼|face snorkel 潛水鏡 🤿|head fireHelm 消防帽 🚒|body fireCoat 消防衣 🚒|back oxyTank 氧氣瓶 🚒
    head santaHat 聖誕帽 🎅|body santaSuit 聖誕裝 🎅|back giftSack 禮物袋 🎁|pet reindeer 小麋鹿 🦌|head ninjaBand 忍者頭巾 🥷
    body ninjaSuit 忍者裝 🥷|back scroll 忍者卷軸 📜|pet hedgehog 小刺蝟 🦔|head iceCrown 冰雪冠 ❄️|body iceDress 冰雪裙 ❄️
    back iceWings 冰晶翅膀 ❄️|pet penguin 小企鵝 🐧|head knightHelm 騎士頭盔 🛡️|body armor 騎士鎧甲 🛡️|back shieldBack 騎士盾牌 🛡️`
    .split(/[|\n]/).map(x => x.trim()).filter(Boolean)
    .map((line, i) => { const [slot, id, name, icon] = line.split(' '); return { slot, id, name, icon, solved: 10 + i * 12 }; });
  // 整套服裝：全部穿在身上就有稱號和亮晶晶
  const SETS = [
    ['小貓咪', '🐱', { head: 'catEars', face: 'whiskers', pet: 'kitten' }], ['小蜜蜂', '🐝', { head: 'beeAntenna', body: 'beeSuit', back: 'beeWings' }],
    ['足球明星', '⚽', { head: 'sweatband', face: 'sunglasses', body: 'jersey', pet: 'soccerball' }], ['熊貓寶寶', '🐼', { head: 'pandaHat', body: 'pandaSuit', pet: 'babyPanda' }],
    ['消防英雄', '🚒', { head: 'fireHelm', body: 'fireCoat', back: 'oxyTank' }], ['聖誕老人', '🎅', { head: 'santaHat', body: 'santaSuit', back: 'giftSack', pet: 'reindeer' }],
    ['神祕忍者', '🥷', { head: 'ninjaBand', body: 'ninjaSuit', back: 'scroll', pet: 'hedgehog' }], ['冰雪王國', '❄️', { head: 'iceCrown', body: 'iceDress', back: 'iceWings', pet: 'penguin' }],
    ['勇敢騎士', '🛡️', { head: 'knightHelm', body: 'armor', back: 'shieldBack' }], ['超級英雄', '🦸', { face: 'mask', body: 'hero', back: 'cape' }],
    ['恐龍王', '🦖', { body: 'dino', pet: 'dragon' }], ['大魔法師', '🧙', { head: 'wizard', body: 'robe' }],
    ['太空人', '🚀', { head: 'galaxy', body: 'space', back: 'jetpack', pet: 'ufo' }], ['海底公主', '🧜', { head: 'pearlCrown', face: 'snorkel', body: 'mermaid', pet: 'seahorse' }],
    ['馬戲團長', '🎪', { head: 'circusHat', body: 'ringmaster', pet: 'coasterCar' }], ['恐龍探險家', '🦕', { head: 'skullHat', body: 'dino', back: 'leafCape', pet: 'babyDino' }], ['超級機器人', '🤖', { head: 'antenna', face: 'goggles', body: 'robotSuit', back: 'gearBack', pet: 'robo' }],
    ['雪地小精靈', '⛄', { head: 'beanie', back: 'skiBack', pet: 'snowPet' }], ['舞龍舞獅', '🏮', { head: 'lionHat', body: 'tang', back: 'fanBack', pet: 'bunPet' }], ['小小科學家', '🔬', { face: 'goggles', body: 'labCoat', back: 'magnetBack', pet: 'parrot' }],
    ['銀河守護者', '🌌', { head: 'auroraCrown', body: 'meteorSuit', back: 'galaxyWings', pet: 'starDragon' }], ['外星朋友', '👽', { head: 'ufoHat', face: 'starGlasses', body: 'galaxyRobe', pet: 'alienPet' }],
    ['流星旅人', '🌠', { head: 'cometCrown', back: 'cometBack', pet: 'starPet' }],
    ['夢幻公主', '👸', { head: 'crown', body: 'dress', back: 'rainbowWings', pet: 'unicorn' }],
  ].map(([name, icon, parts]) => ({ name, icon, parts }));
  const setOn = wear => wear && SETS.find(s => Object.entries(s.parts).every(([k, v]) => wear[k] === v));
  const title = wear => { const s = setOn(wear); return s ? `${s.icon} ${s.name}` : ''; };
  // 稀有寶物：在指定的店累積答對 20 題（大人小孩一樣公平）
  const RARE_WINS = 20;
  const winsOf = (who, id) => (who.wins && who.wins[id]) || 0;
  const RARE = [
    { slot: 'head', id: 'croissant', name: '可頌帽', icon: '🥐', shop: 'bread' },
    { slot: 'head', id: 'shark', name: '鯊魚帽', icon: '🦈', shop: 'fish' },
    { slot: 'head', id: 'sunflower', name: '向日葵髮夾', icon: '🌻', shop: 'flower' },
    { slot: 'head', id: 'apple', name: '蘋果帽', icon: '🍎', shop: 'grocery' },
    { slot: 'head', id: 'wizard', name: '魔法帽', icon: '🧙', shop: 'book' },
    { slot: 'pet', id: 'fishbowl', name: '漂浮魚缸', icon: '🐠', shop: 'fish' },
    { slot: 'body', id: 'robe', name: '魔法袍', icon: '🔮', shop: 'book' },
    { slot: 'head', id: 'giftbox', name: '禮物盒帽', icon: '🎁', lab: 2 },
    { slot: 'pet', id: 'cloudlet', name: '彩虹雲朵', icon: '🌈', lab: 5 },
    { slot: 'head', id: 'octoHat', name: '章魚帽', icon: '🐙', shop: 'octo' },
    { slot: 'head', id: 'pearlCrown', name: '珍珠貝殼冠', icon: '🐚', shop: 'shell' },
    { slot: 'head', id: 'pirate', name: '海盜帽', icon: '🏴‍☠️', shop: 'wreck' },
    { slot: 'back', id: 'turtleShell', name: '海龜殼', icon: '🐢', shop: 'maze' },
    { slot: 'head', id: 'detective', name: '偵探帽', icon: '🕵️', shop: 'shark' },
    { slot: 'head', id: 'carrot', name: '紅蘿蔔帽', icon: '🥕', area: 2 },
    { slot: 'back', id: 'sunBack', name: '太陽花背飾', icon: '🌻', area: 6 },
    { slot: 'body', id: 'patchwork', name: '拼布裝', icon: '🧵', shop: 'patch' },
    { slot: 'pet', id: 'lamb', name: '小綿羊', icon: '🐑', shop: 'fence' },
    { slot: 'back', id: 'kiteBack', name: '風箏背飾', icon: '🪁', shop: 'kite' },
    { slot: 'head', id: 'cowHorns', name: '乳牛帽', icon: '🐮', shop: 'barn' },
    { slot: 'head', id: 'antenna', name: '機器人天線', icon: '🤖', shop: 'code' },
    { slot: 'head', id: 'rocketHat', name: '火箭帽', icon: '🚀', shop: 'fuel' },
    { slot: 'pet', id: 'ufo', name: '小飛碟', icon: '🛸', shop: 'hanoi' },
    { slot: 'head', id: 'galaxy', name: '銀河帽', icon: '✨', shop: 'line' },
    { slot: 'head', id: 'lantern', name: '燈籠帽', icon: '🏮', page: 'home' },
    { slot: 'pet', id: 'whale', name: '小鯨魚', icon: '🐳', page: 'sea' },
    { slot: 'head', id: 'rainbowHat', name: '彩虹帽', icon: '🌈', page: 'sky' },
    { slot: 'body', id: 'mermaid', name: '美人魚裝', icon: '🧜', page: 'deep' },
    { slot: 'pet', id: 'hen', name: '咕咕雞', icon: '🐔', page: 'farm' },
    { slot: 'pet', id: 'robo', name: '小機器人', icon: '🤖', page: 'space' },
    { slot: 'head', id: 'circusHat', name: '馬戲團禮帽', icon: '🎩', page: 'park' },
    { slot: 'body', id: 'ringmaster', name: '團長外套', icon: '🎪', shop: 'dress' },
    { slot: 'head', id: 'popcornHat', name: '爆米花帽', icon: '🍿', shop: 'popcorn' },
    { slot: 'pet', id: 'coasterCar', name: '小飛車', icon: '🎢', shop: 'coaster' },
    { slot: 'pet', id: 'babyDino', name: '恐龍寶寶', icon: '🦕', page: 'dino' },
    { slot: 'head', id: 'skullHat', name: '化石帽', icon: '🦴', shop: 'fossil' },
    { slot: 'pet', id: 'dinoEgg', name: '蛋蛋寶寶', icon: '🥚', shop: 'eggs' },
    { slot: 'back', id: 'leafCape', name: '樹葉披風', icon: '🍃', shop: 'ratio' },
    { slot: 'back', id: 'gearBack', name: '齒輪背飾', icon: '⚙️', page: 'factory' },
    { slot: 'body', id: 'robotSuit', name: '機器人裝', icon: '🤖', shop: 'cmd' },
    { slot: 'pet', id: 'ladybug', name: '小瓢蟲', icon: '🐞', shop: 'bug' },
    { slot: 'face', id: 'goggles', name: '工程師護目鏡', icon: '🥽', shop: 'sorter' },
    { slot: 'pet', id: 'snowPet', name: '小雪人', icon: '⛄', page: 'snow' },
    { slot: 'head', id: 'beanie', name: '雪花毛帽', icon: '🧶', shop: 'skate' },
    { slot: 'head', id: 'cocoaHat', name: '熱可可帽', icon: '☕', shop: 'cocoa' },
    { slot: 'back', id: 'skiBack', name: '滑雪板背飾', icon: '🎿', shop: 'flag' },
    { slot: 'head', id: 'lionHat', name: '舞獅帽', icon: '🦁', page: 'lantern' },
    { slot: 'body', id: 'tang', name: '紅色唐裝', icon: '🧧', shop: 'idiom' },
    { slot: 'pet', id: 'bunPet', name: '包子寶寶', icon: '🥟', shop: 'unit' },
    { slot: 'back', id: 'fanBack', name: '大扇子背飾', icon: '🪭', shop: 'order' },
    { slot: 'head', id: 'hibisHat', name: '扶桑花髮飾', icon: '🌺', page: 'isle' },
    { slot: 'body', id: 'labCoat', name: '科學家白袍', icon: '🥼', shop: 'circuit' },
    { slot: 'body', id: 'swimRing', name: '小鴨泳圈', icon: '🛟', shop: 'float' },
    { slot: 'back', id: 'magnetBack', name: '磁鐵背飾', icon: '🧲', shop: 'magnet' },
    { slot: 'pet', id: 'parrot', name: '小鸚鵡', icon: '🦜', shop: 'food' },
    { slot: 'pet', id: 'seahorse', name: '小海馬', icon: '🌊', kraken: 1 },
    { slot: 'pet', id: 'jellypet', name: '發光水母', icon: '🪼', kraken: 3 },
    { slot: 'back', id: 'goldWings', name: '黃金翅膀', icon: '🏆', boss: 4 },
    { slot: 'head', id: 'laurel', name: '冠軍桂冠', icon: '🌿', boss: 6 },
    ...Dolls.COIN.map(([slot, id, name, icon, coin]) => ({ slot, id, name, icon, coin })), // 流星小舖換的
  ];
  const ALL = [...BY_STARS, ...BY_SOLVED, ...RARE];
  const owns = (who, item) => item.coin ? (who.buy || []).includes(item.id) : item.solved ? solved(who) >= item.solved : item.area ? (who.area || 0) >= item.area : item.page ? Notebook.pageDone(who, item.page) : item.kraken ? (who.kraken || 0) >= item.kraken : item.lab ? (who.lab || 0) >= item.lab : item.boss ? ((who.bests && who.bests.boss) || 0) >= item.boss : item.shop ? winsOf(who, item.shop) >= RARE_WINS : who.stars >= item.at;
  const owned = who => ALL.filter(x => owns(who, x));
  const hint = (who, item) => item.coin ? `流星小舖 ${item.coin} 🌠` : item.solved ? `再答對 ${item.solved - solved(who)} 題` : item.area ? `菜園第${item.area}關` : item.page ? `集滿${Notebook.PAGES[item.page][0].split(' ')[1]}貼紙` : item.kraken ? `打敗海怪${item.kraken}次` : item.lab ? `禮物店第${item.lab}關` : item.boss ? `魔王答對${item.boss}題` : item.shop ? `${SHOPGAMES[item.shop].short}再對${RARE_WINS - winsOf(who, item.shop)}題` : `再 ${item.at - who.stars} ⭐`;
  // 進度條：離拿到還有多遠（0–1）
  const progress = (who, x) => Math.min(1, x.coin ? (who.coins || 0) / x.coin : x.solved ? solved(who) / x.solved : x.area ? (who.area || 0) / x.area : x.page ? Notebook.icons(x.page).filter((_, i) => (who.stk || {})[x.page + i]).length / 10 : x.kraken ? (who.kraken || 0) / x.kraken : x.lab ? (who.lab || 0) / x.lab : x.boss ? ((who.bests || {}).boss || 0) / x.boss : x.shop ? winsOf(who, x.shop) / RARE_WINS : who.stars / x.at);
  // 三種等級：一般、稀有、傳說
  const LEGEND = ['crown', 'rainbowWings', 'unicorn', 'goldWings', 'laurel', 'jellypet', 'cloudlet', 'sunBack', 'galaxyWings', 'starDragon', 'auroraCrown'];
  const tier = x => LEGEND.includes(x.id) ? 'legend' : x.at === undefined && !x.solved ? 'rare' : 'plain';
  const BADGE = { plain: '', rare: '💎 稀有', legend: '👑 傳說' };
  const STEP = Math.PI / 12; // 轉玩偶：一格 15 度
  const nextItem = who => BY_STARS.find(x => who.stars < x.at);

  // 打開某個人的衣櫃
  let box, state;
  function open(name, who, doll, done) {
    who.wear = who.wear || {};
    state = { name, who, doll, done, turn: 0, slot: state ? state.slot : 'look', look: state ? state.look : '' };
    if (!box) {
      box = document.createElement('div'); box.id = 'wardrobe';
      box.innerHTML = `<div class="box"><div class="left"><b></b><div class="podium"><img alt="玩偶" draggable="false"></div><em>👈 左右滑，轉一圈看看 👉</em><small></small><button class="go">穿好了！</button></div><div class="right"><div class="tabs"></div><div class="items"></div></div></div>`;
      document.body.appendChild(box);
      const pod = box.querySelector('.podium'), items = box.querySelector('.items'); let from = null;
      pod.addEventListener('pointerdown', e => { from = { x: e.clientX, turn: state.turn }; try { pod.setPointerCapture(e.pointerId); } catch (err) { } });
      pod.addEventListener('pointermove', e => { if (!from) return; const t = from.turn + Math.round((e.clientX - from.x) / 14); if (t !== state.turn) { state.turn = t; look(); } });
      for (const k of ['pointerup', 'pointercancel']) pod.addEventListener(k, () => from = null);
      // 卡片跟著手指傾斜、反光
      const flat = () => items.querySelectorAll('.tilt').forEach(c => { c.classList.remove('tilt'); c.removeAttribute('style'); });
      items.addEventListener('pointermove', e => {
        const c = e.target.closest('button'); if (!c || !c.classList.contains('tilt')) flat(); if (!c) return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('tilt'); c.style.setProperty('--rx', `${(.5 - y) * 18}deg`); c.style.setProperty('--ry', `${(x - .5) * 22}deg`); c.style.setProperty('--gx', `${x * 100}%`); c.style.setProperty('--gy', `${y * 100}%`);
      });
      for (const k of ['pointerleave', 'pointerup', 'pointercancel']) items.addEventListener(k, flat);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const { who } = state;
        if (b.classList.contains('go')) { box.hidden = true; save(); return state.done(); }
        if (b.dataset.look) state.look = b.dataset.look;
        if (b.dataset.v !== undefined) {
          const all = who.wear.look = who.wear.look || {}, mine = all[state.doll] = all[state.doll] || {}, opt = optOf();
          mine[opt.key] = opt.colors ? +b.dataset.v : b.dataset.v; ding(); save();
        }
        if (b.dataset.act === 'back') { if (who.wear.look) delete who.wear.look[state.doll]; ding(); save(); }
        if (b.dataset.act === 'dice') {
          const all = who.wear.look = who.wear.look || {}, mine = all[state.doll] = {};
          for (const o of Dolls.looks(state.doll)) if (!o.own) mine[o.key] = pickOne(o.colors || o.list.map(x => x[0]));
          ding(); save();
        }
        if (b.dataset.set) {
          const s = SETS[+b.dataset.set], mine = Object.entries(s.parts).filter(([k, v]) => owns(who, itemOf(k, v)));
          if (!mine.length) { buzz(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
          const same = SLOTS.every(([k]) => who.wear[k] === (mine.find(x => x[0] === k) || [])[1]);
          for (const [k] of SLOTS) if (SLOT_IDS.includes(k)) delete who.wear[k];
          if (!same) for (const [k, v] of mine) who.wear[k] = v;
          state.turn = 0; save(); if (setOn(who.wear)) fanfare(); else ding();
        }
        if (b.dataset.slot) { state.slot = b.dataset.slot; state.turn = state.slot === 'back' ? 10 : 0; box.querySelector('.items').scrollTop = 0; }
        if (b.dataset.id) {
          const item = ALL.find(x => x.id === b.dataset.id && x.slot === state.slot);
          if (!owns(who, item)) { buzz(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
          if (who.wear[item.slot] === item.id) delete who.wear[item.slot]; else who.wear[item.slot] = item.id;
          ding(); save();
        }
        draw();
      });
    }
    box.hidden = false; draw();
  }
  const itemOf = (slot, id) => ALL.find(x => x.slot === slot && x.id === id);
  const optOf = () => { const list = Dolls.looks(state.doll); return list.find(x => x.key === state.look) || list[0]; };
  const css = c => '#' + c.toString(16).padStart(6, '0');
  const look = () => {
    const t = ((state.turn % 24) + 24) % 24, { doll, who } = state, w = JSON.parse(JSON.stringify(who.wear));
    Dolls.live(box.querySelector('.podium img'), Dolls.big(doll, w, t * STEP), () => Dolls.big(doll, w, t * STEP, 'blink'));
    box.querySelector('.podium').classList.toggle('shine', !!setOn(who.wear));
  };
  // 圖片一張一張慢慢畫，換分頁才不會卡住
  let job = 0;
  function paint() {
    const mine = ++job, todo = [...box.querySelectorAll('.items img')];
    const step = () => { if (mine !== job || box.hidden) return; const t = performance.now(); while (todo.length && performance.now() - t < 24) { const i = todo.shift(); i.src = i._pic(); } if (todo.length) setTimeout(step, 0); };
    step();
  }
  function drawLook() {
    const { doll, who } = state, opts = Dolls.looks(doll), opt = optOf(), all = who.wear.look || {}, mine = all[doll] || {}, base = Dolls.base(doll);
    const now = mine[opt.key] !== undefined ? mine[opt.key] : base[opt.key] !== undefined ? base[opt.key] : opt.key === 'iris' ? opt.colors[0] : '';
    const el = box.querySelector('.items'); el.className = 'items make';
    el.innerHTML = `<div class="parts">${opts.map(o => `<button data-look="${o.key}" class="${o === opt ? 'on' : ''}">${o.name}</button>`).join('')}</div>
      <div class="${opt.colors ? 'inks' : 'faces'}">${opt.colors ? opt.colors.map(c => `<button data-v="${c}" class="${c === now ? 'on' : ''}" style="--k:${css(c)}" aria-label="${opt.name}"></button>`).join('')
        : opt.list.map(([id, label]) => `<button data-v="${id}" class="k-${opt.key} ${id === now ? 'on' : ''}"><div class="pic"><img alt="" draggable="false"></div><span>${label}</span></button>`).join('')}</div>
      <div class="acts"><button data-act="dice">🎲 隨便變一個</button><button data-act="back">↩️ 變回原樣</button></div>`;
    if (!opt.colors) el.querySelectorAll('.faces img').forEach((im, i) => im._pic = () => Dolls.kid(doll, { look: { [doll]: Object.assign({}, mine, { [opt.key]: opt.list[i][0] }) } }));
  }
  function drawSets() {
    const { doll, who } = state, on = setOn(who.wear), el = box.querySelector('.items'); el.className = 'items sets';
    el.innerHTML = SETS.map((s, i) => {
      const parts = Object.entries(s.parts).map(([k, v]) => itemOf(k, v)), has = parts.filter(x => owns(who, x)).length, miss = parts.find(x => !owns(who, x));
      return `<button data-set="${i}" class="${miss ? 'locked' : ''} ${on === s ? 'on' : ''} ${miss ? 'plain' : 'legend'}">${on === s ? '<strong>穿著</strong>' : ''}<div class="pic"><img alt="" draggable="false"></div><span>${s.icon} ${s.name}</span><div class="bits">${parts.map(x => `<i class="${owns(who, x) ? 'got' : ''}">${x.icon}</i>`).join('')}</div><small>${miss ? `${miss.name}：${hint(who, miss)}` : '✨ 整套收集完成！'}</small></button>`;
    }).join('');
    el.querySelectorAll('img').forEach((im, i) => im._pic = () => Dolls.kid(doll, Object.assign({ look: who.wear.look }, SETS[i].parts)));
  }
  function draw() {
    const { name, who, doll, slot } = state, next = nextItem(who);
    box.querySelector('.left b').textContent = title(who.wear) || name + ' 的衣櫃';
    look();
    box.querySelector('small').innerHTML = `⭐ ${who.stars} 顆　收集 ${owned(who).length} / ${ALL.length}<br>${next ? `再 ${next.at - who.stars} 顆拿「${next.name}」` : '星星寶物全部收集完了！'}`;
    box.querySelector('.tabs').innerHTML = [...TABS, ...SLOTS].map(([id, label]) => `<button data-slot="${id}" class="${id === slot ? 'on' : ''}">${label}</button>`).join('');
    if (slot === 'look') { drawLook(); return paint(); }
    if (slot === 'set') { drawSets(); return paint(); }
    const list = ALL.filter(x => x.slot === slot), el = box.querySelector('.items'); el.className = 'items';
    el.innerHTML = list.map(x => {
      const has = owns(who, x);
      return `<button data-id="${x.id}" class="${has ? '' : 'locked'} ${who.wear[slot] === x.id ? 'on' : ''} ${tier(x)} s-${slot}">${BADGE[tier(x)] ? `<em>${BADGE[tier(x)]}</em>` : ''}${who.wear[slot] === x.id ? '<strong>穿著</strong>' : has ? '' : '<strong class="lock">🔒</strong>'}<div class="pic"><img alt="" draggable="false"></div><span>${x.name}</span>${has ? '' : `<u><b style="width:${progress(who, x) * 100}%"></b></u><small>${hint(who, x)}</small>`}</button>`;
    }).join('');
    el.querySelectorAll('img').forEach((im, i) => im._pic = () => Dolls.kid(doll, { [slot]: list[i].id, look: who.wear.look }, '', slot === 'back' ? STEP * 10 : 0));
    paint();
  }
  const close = () => { if (box) box.hidden = true; };
  return { open, close, owned, nextItem, ALL, SETS, title, solved };
})();
