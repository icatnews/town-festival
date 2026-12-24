/* 備份紀錄：把整份紀錄存成一個檔案。清掉瀏覽器資料、換平板，都能放回來。不經過任何伺服器 */
'use strict';
const Backup = (() => {
  const MARK = '===小鎮慶典紀錄===', EVERY = 150; // 每多 150 顆星提醒一次
  const people = s => Object.entries(s.who || {}).filter(([, w]) => w && w.stars > 0);
  const total = s => people(s).reduce((n, [, w]) => n + w.stars, 0);
  const due = () => total(store) - ((store.bk || {}).stars || 0) >= EVERY;
  const two = n => String(n).padStart(2, '0');
  const day = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
  const text = () => `這是「小鎮慶典」的遊戲紀錄，請不要改裡面的字。\n要放回去：打開遊戲 → 右上角 ℹ️ → 📂 放回紀錄 → 選這個檔案。\n${MARK}\n${JSON.stringify(store)}`;
  const file = () => new File([text()], `小鎮慶典紀錄_${day(Date.now())}.txt`, { type: 'text/plain' });

  // 檔案可能壞掉或被改過：只收看得懂的，<> 一律拿掉
  function clean(v, own) {
    if (typeof v === 'string') return own ? v : v.replace(/[<>]/g, '');
    if (Array.isArray(v)) return v.map(x => clean(x, own));
    if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) if (k !== '__proto__') o[own ? k : k.replace(/[<>]/g, '')] = clean(x, own || k === 'packs'); return o; }
    return v;
  }
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  function read(t) {
    const at = t.indexOf(MARK); if (at < 0 || t.length > 4e6) return null;
    let s; try { s = clean(JSON.parse(t.slice(at + MARK.length))); } catch (e) { return null; }
    if (!isObj(s) || !isObj(s.who) || !isObj(s.town) || !Array.isArray(s.setup) || s.setup.length !== 2 || !s.setup.every(isObj)) return null;
    for (const x of s.setup) { x.doll = Math.max(0, Math.min(Dolls.count - 1, Math.floor(+x.doll) || 0)); x.level = Math.max(0, Math.min(3, Math.floor(+x.level) || 0)); x.name = String(x.name || '').slice(0, 12); }
    for (const [k, w] of Object.entries(s.who)) { if (!isObj(w)) { delete s.who[k]; continue; } w.stars = +w.stars || 0; w.best = +w.best || 0; w.coins = Math.max(0, +w.coins || 0); if (w.buy && !Array.isArray(w.buy)) delete w.buy; if (w.ride) { if (!isObj(w.ride)) delete w.ride; else for (const i in w.ride) w.ride[i] = Math.max(1, Math.min(5, Math.floor(+w.ride[i]) || 1)); } if (w.shop) { if (!isObj(w.shop)) delete w.shop; else for (const i in w.shop) w.shop[i] = +w.shop[i] || 0; } }
    for (const k in s.town) s.town[k] = +s.town[k] || 0;
    return s;
  }

  const el = $('about').querySelector('.keep');
  const list = s => people(s).map(([k, w]) => `${k} ⭐${w.stars}`).join('、') || '還沒有紀錄';
  const ask = (t, buttons) => { el.innerHTML = '<p class="t"></p><div class="row"></div>'; el.firstChild.textContent = t; for (const [label, fn, go] of buttons) { const b = document.createElement('button'); b.textContent = label; if (go) b.className = 'go'; b.addEventListener('click', fn); el.lastChild.appendChild(b); } };
  function marked() { store.bk = { stars: total(store), t: Date.now() }; save(); badge(); }
  function draw(msg) {
    const f = file(), can = !!(navigator.canShare && navigator.canShare({ files: [f] })), b = store.bk;
    const buttons = [['💾 存成檔案', download, true]];
    if (can) buttons.push(['📲 傳到 LINE 或雲端', send, true]);
    buttons.push(['📂 放回紀錄', () => pick.click()]);
    ask(msg || (b ? `上次備份：${day(b.t)}${due() ? '。又多了很多星星，再備份一次吧！' : ''}` : '還沒有備份過。存一份，就不怕紀錄不見。'), buttons);
  }
  function download() {
    const a = document.createElement('a'), url = URL.createObjectURL(file()); a.href = url; a.download = `小鎮慶典紀錄_${day(Date.now())}.txt`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    marked(); ding(); draw('✅ 存好了！檔案在「下載」資料夾，名字是「小鎮慶典紀錄」。');
  }
  async function send() { try { await navigator.share({ files: [file()], title: '小鎮慶典紀錄' }); marked(); ding(); draw('✅ 傳出去了！要用的時候，把檔案下載回來就可以放回去。'); } catch (e) { } }

  const pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.txt,text/plain'; pick.hidden = true; document.body.appendChild(pick);
  pick.addEventListener('change', async () => { const f = pick.files[0]; pick.value = ''; if (f) offer(f.size > 4e6 ? '' : await f.text()); });
  function offer(t) {
    const s = read(t); if (!s) { buzz(); return draw('❌ 這個檔案看不懂。請選名字是「小鎮慶典紀錄」的檔案。'); }
    ask(`檔案裡：${list(s)}。${people(store).length ? `放回去以後，現在的紀錄（${list(store)}）會被換掉喔！` : ''}`, [['✅ 放回去', () => put(s), true], ['先不要', () => draw()]]);
  }
  function put(s) {
    s.bk = { stars: total(s), t: Date.now() };
    try { localStorage.setItem('maiBreakfast', JSON.stringify(s)); } catch (e) { buzz(); return draw('❌ 這台裝置存不進去，可能是空間不夠，或正在用無痕模式。'); }
    location.reload();
  }
  function badge() { $('bAbout').classList.toggle('due', due()); }
  $('bAbout').addEventListener('click', () => draw());
  // 請瀏覽器不要為了省空間自動清掉（自己按清除還是會清，所以才需要備份）
  addEventListener('load', () => { badge(); if (total(store) && navigator.storage && navigator.storage.persist && location.protocol === 'https:') navigator.storage.persist().catch(() => { }); });
  return { badge, read, text, offer, draw, due };
})();
