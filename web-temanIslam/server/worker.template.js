// ============================================================
//  TemanIslam — Perantara chatbot (Cloudflare Worker)
//  Menyimpan kunci Gemini di server sehingga TIDAK terlihat di browser.
//  Panduan pemasangan: server/README.md
//  File worker.js dibangun dari template ini oleh tools/build_knowledge.py
// ============================================================
const SYSTEM_PROMPT = "__SYSTEM_PROMPT__";
const MODEL = 'gemini-3.5-flash-lite';
const MAX_MESSAGES = 12;        // riwayat yang dikirim ke model
const MAX_CHARS = 1000;         // panjang maksimum per pesan
const RATE_PER_MIN = 15;        // batas per IP per menit (per instance Worker)
const hits = new Map();

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim());
  const ok = allowed.includes('*') || allowed.includes(origin);
  return {
    ok,
    headers: {
      'Access-Control-Allow-Origin': ok ? (allowed.includes('*') ? '*' : origin) : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    }
  };
}
const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...headers } });

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const c = cors(origin, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: c.headers });
    if (request.method !== 'POST') return json({ error: 'method' }, 405, c.headers);
    if (!c.ok) return json({ error: 'origin' }, 403, c.headers);
    if (!env.GEMINI_API_KEY) return json({ error: 'config' }, 500, c.headers);

    // Pembatas sederhana per IP
    const ip = request.headers.get('CF-Connecting-IP') || 'x';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= RATE_PER_MIN) return json({ error: 'rate' }, 429, c.headers);
    recent.push(now); hits.set(ip, recent);

    // Validasi masukan
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400, c.headers); }
    const msgs = Array.isArray(body.messages) ? body.messages : [];
    const clean = msgs.slice(-MAX_MESSAGES)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content.slice(0, MAX_CHARS) }] }));
    if (!clean.length || clean[clean.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400, c.headers);
    while (clean.length && clean[0].role !== 'user') clean.shift();   // Gemini: giliran pertama harus user

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: clean,
          generationConfig: { temperature: 0.4, maxOutputTokens: 800 }
        })
      }
    );
    if (!res.ok) {
      let detail = ''; try { detail = (await res.json()).error?.message || ''; } catch {}
      return json({ error: res.status === 429 ? 'rate' : 'upstream', status: res.status, detail }, res.status === 429 ? 429 : 502, c.headers);
    }

    const data = await res.json();
    const reply = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!reply) return json({ reply: 'Maaf, aku belum bisa menjawab pertanyaan itu. Coba tanyakan dengan kalimat lain, ya.' }, 200, c.headers);
    return json({ reply }, 200, c.headers);
  }
};
