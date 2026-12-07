// ============================================================
//  TemanIslam — konfigurasi chatbot AI
//  PILIH SATU cara:
//
//  A) PRODUKSI (disarankan): isi `endpoint` dengan alamat Worker kalian,
//     mis. 'https://temanislam-chat.NAMA-KALIAN.workers.dev'
//     Kunci Gemini tersimpan di server, aman. (lihat server/README.md)
//
//  B) UJI LOKAL SAJA: isi `directKey` dengan kunci dari Google AI Studio.
//     PERINGATAN: kunci akan terlihat oleh siapa pun yang membuka web.
//     Jangan unggah/publikasikan situs dengan kunci terisi di sini.
// ============================================================
window.TI_CHAT_CONFIG = {
  endpoint: '',
  directKey: '',
  model: 'gemini-3.5-flash-lite'   // dipakai hanya pada mode B
};
