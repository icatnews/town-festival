/* 邀請碼：把小屋或題目變成一串字，傳給別台平板。不經過任何伺服器，內容就在那串字裡 */
'use strict';
const Share = (() => {
  const KINDS = ['home', 'note', 'quiz'], MAX = 60000;
  const box = document.createElement('div'); box.id = 'share'; box.hidden = true; box.innerHTML = '<div class="box"></div>'; document.body.appendChild(box);
  const inner = box.firstChild, open = html => { inner.innerHTML = html; box.hidden = false; }, close = () => { box.hidden = true; };
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pipe(u, stream, max = 400000) {
    const rd = new Blob([u]).stream().pipeThrough(stream).getReader(), out = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > max) throw new Error('太大'); out.push(value); }
    const all = new Uint8Array(n); let at = 0; for (const c of out) { all.set(c, at); at += c.length; } return all;
  }
  async function pack(o) {
    const u = new TextEncoder().encode(JSON.stringify(o));
    try { if (window.CompressionStream) return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch (e) { }
    return 'p' + b64(u);
  }
  async function unpack(t) {
    if (!t || t.length > MAX) throw new Error('長度不對'); let u = unb64(t.slice(1));
    if (t[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw')); else if (t[0] !== 'p') throw new Error('看不懂');
    return JSON.parse(new TextDecoder().decode(u));
  }
  const online = () => location.protocol === 'https:';
  async function send(kind, o, title, words) {
    const code = kind + '=' + await pack(o), url = online() ? location.origin + location.pathname + '#' + code : code, msg = online() ? words + '\n' + url : url;
    open(`<h2>📤 ${online() ? '傳給朋友' : '邀請碼做好了'}</h2><p class="t"></p><textarea readonly></textarea><div class="row">${navigator.share && online() ? '<button data-a="share" class="go">📲 傳出去</button>' : ''}<button data-a="copy" class="go">📋 複製</button><button data-a="shut">關起來</button></div>
      <small>${online() ? '貼到 LINE 傳給朋友，他點一下就會打開。' : '把這串字整段傳給朋友。他打開遊戲，按「📥 我收到邀請碼」貼上就可以了。'}</small>`);
    inner.querySelector('.t').textContent = title; const t = inner.querySelector('textarea'); t.value = msg;
    inner.onclick = async e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'shut') return close();
      if (a === 'share') { try { await navigator.share({ title: '小鎮慶典', text: words, url }); } catch (x) { } return; }
      t.focus(); t.select(); let ok = false; try { await navigator.clipboard.writeText(msg); ok = true; } catch (x) { ok = document.execCommand('copy'); }
      e.target.closest('button').textContent = ok ? '✅ 複製好了' : '請長按上面的字來複製'; if (ok) ding();
    };
  }
  function ask() {
    open('<h2>📥 貼上邀請碼</h2><p>把朋友傳來的字，整段貼在這裡。</p><textarea placeholder="長按這裡，選「貼上」"></textarea><p class="err"></p><div class="row"><button data-a="go" class="go">打開！</button><button data-a="shut">關起來</button></div>');
    inner.onclick = async e => { const a = e.target.closest('button')?.dataset.a; if (a === 'shut') return close(); if (a === 'go') { const r = await take(inner.querySelector('textarea').value); if (r !== true) { buzz(); inner.querySelector('.err').textContent = r; } } };
  }
  // 收到一串字：成功回 true，不行就回一句說明
  async function take(t) {
    const m = new RegExp(`(${KINDS.join('|')})=([zp][A-Za-z0-9_-]+)`).exec(String(t).replace(/\s+/g, '')), bad = '這串字看不懂，請朋友再整段複製一次。'; if (!m) return bad;
    try { const o = await unpack(m[2]), r = m[1] === 'quiz' ? Maker.receive(o) : House.receive(m[1], o); if (r === true) { close(); return true; } return r || bad; } catch (e) { return bad; }
  }
  // 從連結打開：先問一下再進去
  function fromLink() {
    const t = location.hash.slice(1); if (!KINDS.some(k => t.startsWith(k + '='))) return; history.replaceState(null, '', location.pathname + location.search);
    const k = t.split('=')[0];
    open(`<h2>${{ home: '💌 有朋友請你去作客！', note: '💖 有人送你一張貼紙！', quiz: '✏️ 有人出題目考你！' }[k]}</h2><p class="err"></p><div class="row"><button data-a="go" class="go">打開看看！</button><button data-a="shut">先不要</button></div>`);
    inner.onclick = async e => { const a = e.target.closest('button')?.dataset.a; if (a === 'shut') return close(); if (a === 'go') { unlock(); const r = await take(t); if (r !== true) { buzz(); inner.querySelector('.err').textContent = r; } } };
  }
  addEventListener('load', () => setTimeout(fromLink, 400)); addEventListener('hashchange', fromLink);
  return { send, ask, take, pack, unpack, close };
})();
