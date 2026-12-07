// ============================================================
//  TemanIslam — chat.js
//  Widget "Teman AI": tanya jawab berbasis materi TemanIslam (Gemini Flash-Lite).
//  Konfigurasi: js/config.js  |  Pengetahuan: js/knowledge.js (dibangun otomatis)
// ============================================================
(function () {
  const CFG = window.TI_CHAT_CONFIG || {};
  const STORE = 'temanIslam_chat_v1';
  const MAX_INPUT = 500, MAX_HISTORY = 20, TIMEOUT_MS = 30000;
  const SUGGESTIONS = [
    'Apa itu Tauhid dan apa saja jenisnya?',
    'Apa saja rukun iman?',
    'Bagaimana tata cara shalat yang benar?',
    'Bagaimana adab kepada orang tua?'
  ];
  const WELCOME = 'Assalamu\'alaikum! Aku Teman AI. Tanyakan apa saja seputar materi Akidah, Ibadah, dan Akhlak di TemanIslam, dan aku bantu jelaskan.';

  let messages = [];           // { role: 'user' | 'assistant', content }
  let busy = false, open = false, localProxy = null;
  try { messages = JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch (e) { messages = []; }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-MAX_HISTORY))); } catch (e) {} };

  // ---------- DOM ----------
  const root = document.createElement('div');
  root.className = 'chat-root';
  root.innerHTML = `
    <button class="chat-fab" type="button" aria-label="Buka Teman AI" aria-expanded="false" aria-controls="chatPanel">
      ${icon('message', 'ic-lg')}<span class="chat-fab-label">Tanya AI</span>
    </button>
    <section class="chat-panel" id="chatPanel" role="dialog" aria-label="Teman AI" aria-hidden="true" inert>
      <header class="chat-head">
        <img src="assets/logo.svg" alt="" width="34" height="34" class="chat-avatar">
        <div class="chat-title"><strong>Teman AI</strong><span>Asisten materi TemanIslam</span></div>
        <button class="chat-icon-btn" type="button" data-act="clear" aria-label="Hapus percakapan" title="Hapus percakapan">${icon('trash')}</button>
        <button class="chat-icon-btn" type="button" data-act="close" aria-label="Tutup chat" title="Tutup">${icon('x')}</button>
      </header>
      <div class="chat-log" id="chatLog" role="log" aria-live="polite"></div>
      <div class="chat-chips" id="chatChips"></div>
      <form class="chat-form" id="chatForm" autocomplete="off">
        <textarea id="chatInput" rows="1" maxlength="${MAX_INPUT}" placeholder="Tulis pertanyaanmu..." aria-label="Pertanyaan"></textarea>
        <button class="chat-send" type="submit" aria-label="Kirim">${icon('send', 'ic-lg')}</button>
      </form>
      <p class="chat-note">Jawaban dibuat oleh AI dari materi TemanIslam dan bisa keliru. Untuk hukum atau fatwa, tanyakan kepada ustaz.</p>
    </section>`;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const fab = $('.chat-fab'), panel = $('#chatPanel'), log = $('#chatLog');
  const form = $('#chatForm'), input = $('#chatInput'), chips = $('#chatChips');

  // ---------- Render ----------
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Judul modul -> id (untuk tautan "(Modul: ...)")
  function moduleIndex() {
    return Array.from(document.querySelectorAll('.module-item')).map(m => ({
      id: m.id, title: (m.querySelector('.module-info h4') || {}).textContent || ''
    }));
  }
  const norm = t => t.toLowerCase().replace(/&amp;/g, '&').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  function format(text) {
    let h = esc(text);
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/\(Modul:\s*([^)]+)\)/g, (m, name) => {
      const n = norm(name);
      const hit = moduleIndex().find(x => { const t = norm(x.title); return t && (t.includes(n) || n.includes(t)); });
      return hit ? `<a class="chat-modlink" href="#/kelas/${hit.id.split('-')[0]}" data-module="${hit.id}">${icon('book-open', 'ic-sm')} ${name.trim()}</a>` : `(${name})`;
    });
    const out = []; let list = null;
    h.split('\n').forEach(line => {
      const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
      if (li) {
        const type = /^\s*\d/.test(line) ? 'ol' : 'ul';
        if (!list || list.type !== type) { if (list) out.push(`</${list.type}>`); out.push(`<${type}>`); list = { type }; }
        out.push(`<li>${li[1]}</li>`);
      } else {
        if (list) { out.push(`</${list.type}>`); list = null; }
        if (line.trim()) out.push(`<p>${line}</p>`);
      }
    });
    if (list) out.push(`</${list.type}>`);
    return out.join('');
  }

  function bubble(role, content, extraClass) {
    const el = document.createElement('div');
    el.className = `chat-msg ${role}${extraClass ? ' ' + extraClass : ''}`;
    el.innerHTML = role === 'assistant' ? format(content) : `<p>${esc(content)}</p>`;
    log.appendChild(el);
    return el;
  }
  const toBottom = () => { log.scrollTop = log.scrollHeight; };

  function renderAll() {
    log.innerHTML = '';
    bubble('assistant', WELCOME);
    messages.forEach(m => bubble(m.role, m.content));
    chips.hidden = messages.length > 0;
    toBottom();
  }

  chips.innerHTML = SUGGESTIONS.map(s => `<button type="button" class="chat-chip">${esc(s)}</button>`).join('');
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chat-chip'); if (b) send(b.textContent);
  });

  // Klik tautan modul: buka halaman Kelas lalu modul terkait
  log.addEventListener('click', e => {
    const a = e.target.closest('.chat-modlink'); if (!a) return;
    const id = a.dataset.module;
    if (window.matchMedia('(max-width: 640px)').matches) setOpen(false);
    setTimeout(() => {
      const item = document.getElementById(id);
      if (!item) return;
      if (!item.classList.contains('open') && window.toggleModule) toggleModule(id);
      item.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 700);
  });

  // ---------- Panggilan API ----------
  function friendly(err) {
    const code = err.code;
    if (code === 'config') return 'Chatbot belum dikonfigurasi. Jalankan server lokal (server/README.md) atau isi directKey di js/config.js.';
    if (code === 'rate') return 'Terlalu banyak pertanyaan atau kuota AI habis. Tunggu sebentar lalu coba lagi.';
    if (code === 'timeout') return 'Jawaban terlalu lama. Coba kirim ulang pertanyaanmu.';
    if (code === 'offline') return 'Tidak ada koneksi ke server AI. Periksa internetmu lalu coba lagi.';
    if (code === 'auth') return 'Kunci API ditolak oleh Google. Buat kunci baru di Google AI Studio lalu perbarui server/.env.';
    return 'Maaf, terjadi gangguan saat menghubungi AI.';
  }
  const httpErr = async (res) => {
    let detail = '';
    try { const j = await res.json(); detail = (j.detail || (j.error && j.error.message) || '') + ''; } catch (e) {}
    const status = res.status;
    const code = status === 429 ? 'rate' : (status === 401 || status === 403 || /api key|ACCESS_TOKEN/i.test(detail)) ? 'auth' : 'upstream';
    console.error('[Teman AI] HTTP', status, detail);
    return Object.assign(new Error('http ' + status), { code, status, detail: detail.slice(0, 220) });
  };

  async function askAI(history) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      let res;
      const post = url => fetch(url, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      const served = location.protocol === 'http:' || location.protocol === 'https:';
      if (CFG.endpoint) {
        res = await post(CFG.endpoint);
      } else if (served && !CFG.noLocalServer && localProxy !== false) {
        // Dibuka lewat server lokal (server/local_server.py)? Pakai /api/chat.
        try { res = await post('/api/chat'); } catch (e) { res = null; }
        if (!res || res.status === 404 || res.status === 405 || res.status === 501) { localProxy = false; res = null; }
        else localProxy = true;
      }
      if (res) {
        // sudah ditangani di atas
      } else if (CFG.directKey) {
        const contents = history.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] }));
        while (contents.length && contents[0].role !== 'user') contents.shift();
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${CFG.model || 'gemini-3.5-flash-lite'}:generateContent`, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': CFG.directKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: window.TI_SYSTEM_PROMPT || '' }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 800 }
          })
        });
      } else {
        throw Object.assign(new Error('config'), { code: 'config' });
      }
      if (!res.ok) throw await httpErr(res);
      const data = await res.json();
      if (typeof data.reply === 'string') return data.reply;                           // via Worker
      const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const text = parts.map(p => p.text || '').join('').trim();                       // langsung ke Gemini
      return text || 'Maaf, aku belum bisa menjawab pertanyaan itu. Coba tanyakan dengan kalimat lain, ya.';
    } catch (err) {
      if (err.name === 'AbortError') throw Object.assign(err, { code: 'timeout' });
      if (err instanceof TypeError) throw Object.assign(err, { code: 'offline' });
      throw err;
    } finally { clearTimeout(timer); }
  }

  async function send(text) {
    text = (text || '').trim().slice(0, MAX_INPUT);
    if (!text || busy) return;
    busy = true; form.classList.add('is-busy'); chips.hidden = true;
    messages.push({ role: 'user', content: text }); save();
    bubble('user', text); input.value = ''; autosize(); toBottom();
    const typing = bubble('assistant', '', 'typing');
    typing.innerHTML = '<span class="dots" aria-label="Teman AI sedang mengetik"><i></i><i></i><i></i></span>';
    toBottom();
    try {
      const reply = await askAI(messages.slice());
      typing.remove();
      messages.push({ role: 'assistant', content: reply }); save();
      bubble('assistant', reply);
    } catch (err) {
      typing.remove();
      messages.pop(); save();                                  // pertanyaan gagal tidak disimpan di riwayat
      const eb = bubble('assistant', friendly(err), 'error');
      if (err.detail) { const d = document.createElement('small'); d.className = 'chat-detail'; d.textContent = 'Detail' + (err.status ? ' (' + err.status + ')' : '') + ': ' + err.detail; eb.appendChild(d); }
      input.value = text; autosize();                          // kembalikan teks agar bisa dikirim ulang
    } finally {
      busy = false; form.classList.remove('is-busy'); toBottom(); input.focus();
    }
  }

  // ---------- Interaksi ----------
  function autosize() {
    input.style.height = 'auto';
    const border = input.offsetHeight - input.clientHeight;          // tinggi border atas+bawah
    const h = Math.min(input.scrollHeight + border, 120);
    input.style.height = h + 'px';
    input.style.overflowY = input.scrollHeight + border > 120 ? 'auto' : 'hidden';
  }
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); });

  function setOpen(v) {
    open = v;
    panel.setAttribute('aria-hidden', String(!v));
    if (v) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
    root.classList.toggle('is-open', v);
    fab.setAttribute('aria-expanded', String(v));
    fab.setAttribute('aria-label', v ? 'Tutup Teman AI' : 'Buka Teman AI');
    if (v) { renderAll(); autosize(); setTimeout(() => input.focus(), 50); } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => setOpen(!open));
  root.querySelector('[data-act="close"]').addEventListener('click', () => setOpen(false));
  root.querySelector('[data-act="clear"]').addEventListener('click', () => { messages = []; save(); renderAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  // Tombol "Tanya AI" di bagian lain halaman: <a data-open-chat>
  document.addEventListener('click', e => { const t = e.target.closest('[data-open-chat]'); if (t) { e.preventDefault(); setOpen(true); } });

  window.TI_chat = { open: () => setOpen(true), close: () => setOpen(false), ask: q => { setOpen(true); send(q); } };
})();
