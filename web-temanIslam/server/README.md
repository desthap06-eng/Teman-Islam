# Teman AI — cara menjalankan (DEMO LOKAL, tanpa Cloudflare)

Untuk demo tugas, cukup jalankan server lokal. Kunci API disimpan di `server/.env` (bukan di JavaScript).

1. Pastikan Python 3 terpasang (https://www.python.org/downloads/ , centang "Add python.exe to PATH").
2. Buka `server/.env`, isi `GEMINI_API_KEY=` dengan kunci dari https://aistudio.google.com/apikey
3. Buka folder `web-temanIslam` di VS Code, buka terminal (Ctrl+`), lalu jalankan `python server\local_server.py` (Mac/Linux: `python3 server/local_server.py`).
4. Buka http://localhost:8000 lalu klik tombol **Tanya AI**.

Jangan buka `index.html` dengan klik dua kali bila ingin memakai chatbot lewat server ini; gunakan alamat localhost di atas.

### Jika chatbot menampilkan error
Pesan error di chat sekarang menyertakan penyebab dari Google. Terminal server juga mencetaknya.
- `API key not valid` / `401` / `ACCESS_TOKEN_TYPE_UNSUPPORTED` : kunci ditolak. Buat kunci baru di AI Studio (pilih project lain / "Create API key in new project"). Kunci berawalan `AQ.` adalah format baru dan sebagian akun melaporkannya ditolak di REST API.
- `429` / quota : batas gratis tercapai, tunggu beberapa menit.
- `404` pada model : ganti nama model lewat variabel lingkungan `GEMINI_MODEL`.

---
# (Opsional) Untuk dipublikasikan: pasang perantara di Cloudflare Workers
Bagian di bawah ini hanya perlu jika web akan online. Untuk demo di laptop, abaikan.


Kunci API **tidak boleh** ditaruh di file web, karena siapa pun bisa melihatnya lewat F12.
Karena itu web memanggil sebuah *perantara* kecil (`server/worker.js`) yang memegang kunci.

## Langkah 1 — Ambil kunci Gemini
1. Buka https://aistudio.google.com/apikey dan masuk dengan akun Google.
2. Klik **Create API key**, salin kuncinya.

## Langkah 2 — Pasang perantara di Cloudflare Workers
1. Daftar/masuk di https://dash.cloudflare.com, lalu menu **Workers & Pages → Create → Worker**.
2. Beri nama, mis. `temanislam-chat`, klik **Deploy**, lalu **Edit code**.
3. Hapus isi bawaan, tempel seluruh isi file `server/worker.js`, klik **Deploy**.
4. Buka **Settings → Variables and Secrets**, tambahkan:
   - `GEMINI_API_KEY` (tipe **Secret**) = kunci dari Langkah 1
   - `ALLOWED_ORIGINS` (opsional tapi disarankan) = alamat web kalian, mis. `https://temanislam.vercel.app`
     (pisahkan dengan koma bila lebih dari satu; kosong = semua asal diizinkan, hanya untuk uji coba)
5. Salin alamat Worker, mis. `https://temanislam-chat.nama-kalian.workers.dev`.

## Langkah 3 — Hubungkan ke web
Buka `js/config.js`, isi:
```js
window.TI_CHAT_CONFIG = { endpoint: 'https://temanislam-chat.nama-kalian.workers.dev', directKey: '' };
```
Selesai. Tombol **Tanya AI** di pojok kanan bawah web siap dipakai.

## Uji cepat tanpa server (hanya lokal!)
Isi `directKey` di `js/config.js` dengan kunci Gemini dan kosongkan `endpoint`.
Kunci akan terlihat di browser, jadi **jangan unggah/publikasikan web dengan kunci terisi**.

## Mengubah materi
Setiap kali isi modul di `index.html` berubah, jalankan ulang:
```
python tools/build_knowledge.py
```
Perintah ini memperbarui `js/knowledge.js` dan `server/worker.js` (lalu tempel ulang worker.js ke Cloudflare).
Aturan perilaku AI (batasan fatwa, gaya jawaban, dll.) ada di `SYSTEM_PROMPT` dalam `tools/build_knowledge.py`.
(Butuh Python 3 dengan paket `beautifulsoup4` dan `lxml`.)

## Catatan
- Model: `gemini-3.5-flash-lite`. Batas gratis dan kebijakan data Google berubah dari waktu ke waktu; cek https://ai.google.dev/gemini-api/docs/pricing.
- Di tier gratis, Google dapat memakai percakapan untuk meningkatkan produknya. Beri tahu pengguna agar tidak menulis data pribadi.
- Worker sudah membatasi 15 permintaan/menit per IP dan panjang pesan 1000 karakter. Untuk perlindungan lebih kuat, tambahkan Rate Limiting di dashboard Cloudflare.
