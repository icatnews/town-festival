/* 流星小舖：旅行路上撿到的流星（who.coins）可以換別的地方拿不到的東西（who.buy）。每個人的流星各算各的 */
'use strict';
const Coins = (() => {
  const PACK = 6; // 神祕貼紙：可以一直換
  const goods = [...Dolls.COIN.map(([slot, id, name, icon, coin]) => ({ kind: 'wear', slot, id, name, coin })), ...COINFURN.map(([id, name, , coin]) => ({ kind: 'furn', id, name, coin }))].sort((a, b) => a.coin - b.coin);
  const has = (who, x) => (who.buy || []).includes(x.id), money = who => who.coins || 0;
  let box, key = '', sel = '', back = null;
  const seatOf = k => Math.max(0, store.setup.findIndex((s, i) => keyOf(s, i) === k));
  function open(k, done) {
    back = done || null; sel = ''; key = k || nowKeys()[0];
    if (!box) {
      box = document.createElement('div'); box.id = 'coins'; box.className = 'over';
      box.innerHTML = '<div class="box"><div class="top"><h2>🌠 流星小舖</h2><div class="whose"></div><b class="money"></b></div><p class="rule">旅行的路上撿到的星星就是<b>流星</b>。點一樣喜歡的，就可以換回家！</p><div class="goods"></div><div class="foot"><button class="go" data-a="close">回去</button></div></div>';
      document.body.appendChild(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'close') { close(); if (back) back(); return; }
        if (b.dataset.who) { key = b.dataset.who; sel = ''; ding(); return draw(); }
        if (b.dataset.g) pick(b.dataset.g, b);
      });
    }
    box.hidden = false; draw(); say('歡迎來到流星小舖！路上撿到的流星，可以在這裡換禮物！', 'coin_hi');
  }
  // 點一下先選，再點一下才換，不會不小心用掉
  function pick(id, b) {
    const who = record(key), x = goods.find(g => g.id === id), cost = x ? x.coin : PACK;
    if (x && has(who, x)) return ding();
    if (money(who) < cost) { buzz(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return say(`還差 ${cost - money(who)} 顆流星，再去旅行撿一些吧！`, 'coin_no'); }
    if (sel !== id) { sel = id; ding(); return draw(); }
    sel = ''; who.coins = money(who) - cost;
    if (x) {
      (who.buy = who.buy || []).push(id);
      if (x.kind === 'wear') { who.wear = who.wear || {}; if (!who.wear[x.slot]) who.wear[x.slot] = id; } else House.got(who, id);
      Notebook.toast([{ icon: '🎁', text: x.kind === 'wear' ? `「${x.name}」放進衣櫃了！` : `「${x.name}」放進小屋了！` }]);
    } else { const s = Notebook.give(who, townNow()); Notebook.toast([{ icon: s.icon, text: s.isNew ? '新貼紙！' : '重複的貼紙，換成 2 顆星', big: s.page && `集滿「${s.page}」貼紙！` }]); }
    save(); fanfare(); say('換到了！快去看看吧！', 'coin_ok'); draw(); badge();
  }
  function draw() {
    const keys = nowKeys(), who = record(key), seat = store.setup[seatOf(key)], look = (who.wear || {}).look, top = box.querySelector('.goods').scrollTop;
    box.querySelector('.whose').innerHTML = keys.length > 1 && keys.some(k => k !== key && hasPlayed(k)) ? keys.map(k => `<button data-who="${nameTag(k)}" class="${k === key ? 'on' : ''}"><img alt="" src="${Dolls.kid(store.setup[seatOf(k)].doll, wearOf(store.setup[seatOf(k)], seatOf(k)))}">${nameTag(k)}</button>`).join('') : '';
    box.querySelector('.money').textContent = `🌠 ${money(who)} 顆`;
    const tag = (cost, id, own) => own ? '<small class="own">✅ 有了</small>' : sel === id ? `<small class="yes">再點一下，用 🌠${cost} 換</small>` : `<small class="${money(who) >= cost ? 'can' : ''}">🌠 ${cost}</small>`;
    box.querySelector('.goods').innerHTML = `<button data-g="pack" class="${sel === 'pack' ? 'on' : ''}"><div class="pic"><i>🎴</i></div><span>神祕貼紙</span>${tag(PACK, 'pack')}</button>` + goods.map(x => { const own = has(who, x); return `<button data-g="${x.id}" class="${own ? 'mine' : ''} ${sel === x.id ? 'on' : ''}"><em>${x.kind === 'wear' ? '👗' : '🛋️'}</em><div class="pic"><img alt="" src="${x.kind === 'wear' ? Dolls.kid(seat.doll, { [x.slot]: x.id, look }, '', x.slot === 'back' ? Math.PI * .83 : 0) : Furniture.pic(x.id)}"></div><span>${x.name}</span>${tag(x.coin, x.id, own)}</button>`; }).join('');
    box.querySelector('.goods').scrollTop = top;
  }
  // 票卡上的按鈕：看現在是誰的票卡
  const badge = () => { $('bCoin').textContent = `🌠 流星小舖（${money(store.who[tripKey] || {})} 顆）`; };
  const close = () => { if (box) box.hidden = true; };
  $('bCoin').addEventListener('click', () => { unlock(); ding(); open(tripKey); });
  return { open, close, badge, goods, PACK };
})();
