// TemanIslam — pages.js: logika tiap halaman (dibungkus agar tidak bentrok nama)

// ================= Beranda =================
(function () {

// ================================================================
// INLINE SCRIPT: Personalisasi Hero & Tampilan Progress
// Dijalankan setelah DOM selesai dimuat
// ================================================================
function enterHome() {

  // Catat bahwa pengguna mengunjungi halaman ini
  Progress.updateLastPage('index.html');

  // Cek apakah pengguna baru (belum pernah belajar) atau lama
  const isNew = Progress.isNewUser();

  // Daftar semua ID modul yang ada di platform
  // Total 12 modul: 4 Akidah + 4 Ibadah + 3 Akhlak (+ 1 bonus)
  const ALL_MODULES = [
    'akidah-1', 'akidah-2', 'akidah-3', 'akidah-4',
    'ibadah-1', 'ibadah-2', 'ibadah-3', 'ibadah-4',
    'akhlak-1', 'akhlak-2', 'akhlak-3'
  ];

  // ID modul per kategori untuk perhitungan progress
  const akidahIds = ['akidah-1', 'akidah-2', 'akidah-3', 'akidah-4'];
  const ibadahIds = ['ibadah-1', 'ibadah-2', 'ibadah-3', 'ibadah-4'];
  const akhlakIds = ['akhlak-1', 'akhlak-2', 'akhlak-3'];

  // Ambil elemen-elemen yang dikendalikan berdasarkan status pengguna
  const progressSection = document.getElementById('progress-section');
  const heroReturning   = document.getElementById('hero-returning');
  const heroNew         = document.getElementById('hero-new');

  // ---- Helper: set lebar progress bar berdasarkan ID ----
  function setPct(id, pct) {
    const el = document.getElementById(id);
    if (el) {
      el.style.width = pct + '%';
      el.setAttribute('data-target', pct); // update data-target juga
    }
  }

  // ---- Helper: set teks label persentase ----
  function setLabel(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // ----------------------------------------------------------------
  // JIKA PENGGUNA LAMA: tampilkan konten personalisasi
  // ----------------------------------------------------------------
  if (!isNew) {

    // Tampilkan seksi progress, sembunyikan hero baru
    if (progressSection) progressSection.style.display = '';
    if (heroReturning)   heroReturning.style.display = '';
    if (heroNew)         heroNew.style.display = 'none';

    // Ambil data mentah progress dari localStorage
    const data = Progress.getRaw();

    // Hitung berapa modul yang sudah selesai
    const totalDone  = ALL_MODULES.filter(id => data.modules[id]?.status === 'done').length;
    const overallPct = Math.round((totalDone / ALL_MODULES.length) * 100);

    // Ambil persentase per kategori via fungsi Progress
    const aPct = Progress.getCategoryProgress('akidah', akidahIds);
    const iPct = Progress.getCategoryProgress('ibadah', ibadahIds);
    const kPct = Progress.getCategoryProgress('akhlak', akhlakIds);

    // Update progress bar di hero visual (kanan atas)
    setPct('hc-bar-akidah', aPct); setLabel('hc-pct-akidah', aPct + '%');
    setPct('hc-bar-ibadah', iPct); setLabel('hc-pct-ibadah', iPct + '%');
    setPct('hc-bar-akhlak', kPct); setLabel('hc-pct-akhlak', kPct + '%');

    // Update progress bar di seksi kategori (tengah halaman)
    setPct('cat-bar-akidah', aPct);
    setPct('cat-bar-ibadah', iPct);
    setPct('cat-bar-akhlak', kPct);

    // Update progress bar di seksi progress (bawah halaman)
    setPct('sec-bar-akidah', aPct); setLabel('sec-pct-akidah', aPct + '% selesai');
    setPct('sec-bar-ibadah', iPct); setLabel('sec-pct-ibadah', iPct + '% selesai');
    setPct('sec-bar-akhlak', kPct); setLabel('sec-pct-akhlak', kPct + '% selesai');

    // Update tampilan persentase keseluruhan
    setLabel('overall-pct', overallPct + '%');
    setLabel('overall-pct-section', overallPct + '%');

    // Format tanggal terakhir aktif dalam bahasa Indonesia
    const lastActive = data.lastActive
      ? new Date(data.lastActive).toLocaleDateString('id-ID', {
          day: 'numeric', month: 'long', year: 'numeric'
        })
      : '—';
    setLabel('last-active', lastActive);
    setLabel('last-active-section', lastActive);

  }
  // ----------------------------------------------------------------
  // JIKA PENGGUNA BARU: semua bar tetap 0, tampilan default
  // ----------------------------------------------------------------
  // Tidak perlu aksi tambahan — tampilan default sudah benar

}
window.TI_home = { enter: enterHome };

})();

// ================= Kelas =================
(function () {

    // ============================================================
    //  JavaScript Khusus Halaman Kelas (kelas.html)
    //  Teknik: DOM Manipulation, Event Listeners, localStorage
    //  API: Progress (dari progress.js), toggleModule & showToast (dari main.js)
    // ============================================================

    // ---- Sistem Tab (Akidah / Ibadah / Akhlak) ----
    // Ambil semua tombol tab dan konten tab
    const tabBtns = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
    const tabContents = document.querySelectorAll('.tab-content[id]');

    function activateTab(btn, focus, silent) {
      tabBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
        b.setAttribute('tabindex', on ? '0' : '-1');
      });
      tabContents.forEach(c => c.classList.toggle('active', c.id === 'tab-' + btn.dataset.tab));
      if (focus) btn.focus();
      if (!silent) { try { history.replaceState(null, '', '#/kelas/' + btn.dataset.tab); } catch (e) {} }
    }

    tabBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => activateTab(btn, false, false));
      // Navigasi keyboard: panah kiri/kanan, Home, End
      btn.addEventListener('keydown', e => {
        const last = tabBtns.length - 1;
        let next = null;
        if (e.key === 'ArrowRight') next = tabBtns[i === last ? 0 : i + 1];
        if (e.key === 'ArrowLeft')  next = tabBtns[i === 0 ? last : i - 1];
        if (e.key === 'Home') next = tabBtns[0];
        if (e.key === 'End')  next = tabBtns[last];
        if (next) { e.preventDefault(); activateTab(next, true); }
      });
    });

    if (tabBtns[0]) activateTab(tabBtns[0], false, true);

    // Ikon status modul (pengganti simbol teks)
    const CHECK_ICON = icon('check', 'ic-sm');
    function setChip(id, state) {
      const chip = document.getElementById('chip-' + id);
      if (!chip) return;
      if (state === 'done') {
        chip.className = 'status-chip status-done';
        chip.innerHTML = CHECK_ICON + ' Selesai';
      } else if (state === 'in_progress') {
        chip.className = 'status-chip status-in-progress';
        chip.textContent = 'Sedang Dipelajari';
      }
    }
    // Dipanggil main.js saat modul dibuka pertama kali
    window.onModuleStart = function (id) {
      if (Progress.getModuleStatus(id) === 'in_progress') setChip(id, 'in_progress');
    };

    // ---- Fungsi: Tandai Modul Selesai ----
    /**
     * Menandai modul sebagai selesai, memperbarui UI, dan menyimpan ke localStorage.
     * @param {string} moduleId - ID modul, mis: 'akidah-1'
     */
    function markDone(moduleId) {
      // Simpan ke Progress API (localStorage)
      Progress.completeModule(moduleId);

      // Perbarui nomor modul (tampilkan centang hijau)
      const numEl = document.querySelector('#' + moduleId + ' .module-num');
      if (numEl) { numEl.classList.add('done'); numEl.innerHTML = icon('check'); }

      // Perbarui status chip
      setChip(moduleId, 'done');

      // Nonaktifkan tombol "Tandai Selesai"
      const doneBtn = document.getElementById('btn-done-' + moduleId);
      if (doneBtn) {
        doneBtn.innerHTML = CHECK_ICON + ' Selesai Dipelajari';
        doneBtn.disabled = true;
      }

      // Perbarui progress bar sidebar
      updateSidebarProgress();

      // Perbarui daftar aktivitas sidebar
      updateActivityList(moduleId);

      // Tampilkan notifikasi toast
      if (typeof showToast === 'function') {
        showToast('Modul selesai! Terus semangat belajar.', 'trophy');
      }
    }

    // ---- Fungsi: Perbarui Progress Bar Sidebar ----
    /**
     * Menghitung progres tiap kategori dari data localStorage
     * dan memperbarui semua elemen progress bar + counter di sidebar.
     */
    function updateSidebarProgress() {
      const akidahIds = ['akidah-1', 'akidah-2', 'akidah-3', 'akidah-4'];
      const ibadahIds = ['ibadah-1', 'ibadah-2', 'ibadah-3', 'ibadah-4'];
      const akhlakIds = ['akhlak-1', 'akhlak-2', 'akhlak-3'];
      const allIds    = [...akidahIds, ...ibadahIds, ...akhlakIds]; // 11 modul total

      // Helper: set lebar progress bar dan label persen
      function setBar(barId, pctId, pct) {
        const bar   = document.getElementById(barId);
        const pctEl = document.getElementById(pctId);
        if (bar)   bar.style.width = pct + '%';
        if (pctEl) pctEl.textContent = pct + '%';
      }

      // Ambil progres per kategori dari Progress API
      const pctAkidah = Progress.getCategoryProgress('akidah', akidahIds);
      const pctIbadah = Progress.getCategoryProgress('ibadah', ibadahIds);
      const pctAkhlak = Progress.getCategoryProgress('akhlak', akhlakIds);

      setBar('sb-bar-akidah', 'sb-pct-akidah', pctAkidah);
      setBar('sb-bar-ibadah', 'sb-pct-ibadah', pctIbadah);
      setBar('sb-bar-akhlak', 'sb-pct-akhlak', pctAkhlak);

      // Perbarui counter total modul selesai
      const totalDone = allIds.filter(id => Progress.getModuleStatus(id) === 'done').length;
      const totalEl   = document.getElementById('sb-total-done');
      if (totalEl) totalEl.textContent = totalDone + '/' + allIds.length;
    }

    // ---- Label nama modul untuk aktivitas sidebar ----
    const moduleLabels = {
      'akidah-1': 'Tauhid & Mengenal Allah',
      'akidah-2': 'Rukun Iman',
      'akidah-3': 'Asmaul Husna',
      'akidah-4': 'Nabi & Rasul',
      'ibadah-1': 'Rukun Islam',
      'ibadah-2': 'Shalat',
      'ibadah-3': 'Puasa Ramadhan',
      'ibadah-4': 'Zakat, Infaq & Sedekah',
      'akhlak-1': 'Akhlakul Karimah',
      'akhlak-2': 'Birrul Walidain',
      'akhlak-3': 'Akhlak Sosial'
    };

    // ---- Fungsi: Tambah Item Aktivitas ke Sidebar ----
    /**
     * Menambahkan entri ke daftar aktivitas terkini di sidebar.
     * @param {string} moduleId - ID modul yang baru diselesaikan
     */
    function updateActivityList(moduleId) {
      const list = document.getElementById('sb-activity-list');
      if (!list) return;

      // Hapus pesan "belum ada" jika masih ada
      const emptyMsg = list.querySelector('.activity-empty');
      if (emptyMsg) emptyMsg.remove();

      // Buat item baru
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <div class="activity-dot" style="background:var(--c-primary)"></div>
        ${icon('check-circle')}<span>Selesai: ${moduleLabels[moduleId] || moduleId}</span>
      `;

      // Tambahkan di atas (terbaru dulu)
      list.prepend(item);

      // Batasi maksimal 5 item aktivitas
      const items = list.querySelectorAll('.activity-item');
      if (items.length > 5) {
        items[items.length - 1].remove();
      }
    }

    // ---- Inisialisasi Halaman (saat DOM siap) ----
    function enterKelas() {
      // Catat halaman terakhir yang dikunjungi
      Progress.updateLastPage('kelas.html');

      const allIds = [
        'akidah-1', 'akidah-2', 'akidah-3', 'akidah-4',
        'ibadah-1', 'ibadah-2', 'ibadah-3', 'ibadah-4',
        'akhlak-1', 'akhlak-2', 'akhlak-3'
      ];

      // Pulihkan status modul yang sudah diselesaikan dari localStorage
      const completedIds = [];
      allIds.forEach(id => {
        const status = Progress.getModuleStatus(id);
        if (status === 'done') {
          completedIds.push(id);

          // Perbarui nomor modul
          const numEl = document.querySelector('#' + id + ' .module-num');
          if (numEl) { numEl.classList.add('done'); numEl.innerHTML = icon('check'); }

          // Perbarui chip status
          setChip(id, 'done');

          // Nonaktifkan tombol selesai
          const doneBtn = document.getElementById('btn-done-' + id);
          if (doneBtn) {
            doneBtn.innerHTML = CHECK_ICON + ' Selesai Dipelajari';
            doneBtn.disabled = true;
          }
        } else if (status === 'in_progress') {
          setChip(id, 'in_progress');
        }
      });

      // Isi sidebar aktivitas dari riwayat yang sudah ada
      if (completedIds.length > 0) {
        const list = document.getElementById('sb-activity-list');
        const emptyMsg = list && list.querySelector('.activity-empty');
        if (emptyMsg) emptyMsg.remove();
        if (list) list.querySelectorAll('.activity-item').forEach(n => n.remove());

        // Tampilkan maksimal 4 modul terakhir yang selesai
        completedIds.slice(0, 4).forEach(id => {
          if (!list) return;
          const item = document.createElement('div');
          item.className = 'activity-item';
          item.innerHTML = `
            <div class="activity-dot" style="background:var(--c-primary)"></div>
            ${icon('check-circle')}<span>Selesai: ${moduleLabels[id] || id}</span>
          `;
          list.appendChild(item);
        });
      }

      // Perbarui semua progress bar di sidebar
      updateSidebarProgress();
    }
  
window.markDone = markDone;
window.TI_kelas = {
  enter: enterKelas,
  showTab: function (name) {
    const b = tabBtns.find(x => x.dataset.tab === name);
    if (b) activateTab(b, false, true);
  }
};
})();

// ================= Lab Situasi =================
(function () {

    // ============================================================
    // JavaScript Lab Situasi — FIXED v2
    // - Progress API terintegrasi
    // - event.currentTarget diperbaiki (pakai parameter eksplisit)
    // - completedScenarios dipulihkan dari localStorage via Progress
    // ============================================================

    // ---- Data Skenario ----
    const scenarios = [
      {
        id: 'scenario-1',
        category: 'Kehidupan Kampus',
        icon: 'graduation',
        title: 'Godaan Menyontek Saat Ujian',
        desc: 'Kamu sedang ujian tengah semester. Soalnya sangat sulit dan kamu tidak yakin dengan jawabanmu. Teman di sebelahmu menawarkan untuk melihat jawabannya karena merasa sudah akrab.',
        question: 'Apa yang kamu lakukan?',
        options: [
          { letter: 'A', text: 'Menolak dengan sopan dan fokus pada jawabanmu sendiri',          detail: 'Meski nilainya tidak sempurna, kamu menjawab dengan jujur', type: 'good' },
          { letter: 'B', text: 'Menerima tawaran temanmu dan menyontek pelan-pelan',              detail: 'Karena tidak ingin nilai jelek dan kasihan menolak teman',   type: 'bad'  },
          { letter: 'C', text: 'Menolak menyontek tapi tidak berkata apa-apa, hanya diam',       detail: 'Menghindari konflik tanpa memberi pengaruh positif',         type: 'mid'  },
          { letter: 'D', text: 'Berbisik mengingatkan temanmu bahwa menyontek itu tidak boleh',  detail: 'Menolak sekaligus mengingatkan teman dengan cara yang baik',  type: 'good' }
        ],
        feedback: {
          good: { icon: 'check-circle', title: 'MasyaAllah, Pilihanmu Mulia!',       main: 'Menolak menyontek adalah bentuk kejujuran (siddiq) yang sangat dianjurkan Islam. Menjaga amanah dalam ujian sama dengan menjaga integritas dirimu sebagai Muslim.',   dalil: 'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا', dalilLatin: '"Sesungguhnya Allah memerintahkan kalian untuk menunaikan amanah kepada yang berhak." (QS. An-Nisa: 58)', extra: 'Mengerjakan soal dengan kemampuan sendiri, meskipun hasilnya tidak sempurna, jauh lebih bernilai di sisi Allah daripada nilai tinggi yang diraih dengan curang.' },
          mid:  { icon: 'info', title: 'Sudah Baik, Tapi Bisa Lebih!',      main: 'Kamu sudah benar dengan tidak menyontek. Namun, diam tanpa mengingatkan teman adalah kesempatan dakwah yang terlewat. Islam mengajarkan kita untuk saling mengingatkan dalam kebaikan.', dalil: 'وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', dalilLatin: '"Dan saling menasihati untuk kebenaran dan saling menasihati untuk kesabaran." (QS. Al-Asr: 3)', extra: 'Mengingatkan teman dengan lembut adalah bentuk amar ma\'ruf (mengajak kebaikan) yang bisa jadi ladang pahala bagimu.' },
          bad:  { icon: 'x-circle', title: 'Ini Kurang Tepat...',                main: 'Menyontek adalah bentuk kecurangan dan tidak amanah. Meski nilainya bagus, ilmu yang diraih dengan curang tidak akan berkah. Ini juga merugikan teman-teman yang belajar dengan jujur.', dalil: 'مَن غَشَّ فَلَيْسَ مِنِّي', dalilLatin: '"Barangsiapa yang berbuat curang, maka bukan termasuk golonganku." (HR. Muslim)', extra: 'Jangan khawatir dengan nilai buruk. Allah menilai usaha dan kejujuranmu. Jadikan ini motivasi untuk belajar lebih giat ke depannya!' }
        }
      },
      {
        id: 'scenario-2',
        category: 'Keluarga',
        icon: 'users',
        title: 'Orang Tua Meminta Tolong Saat Sibuk',
        desc: 'Kamu sedang asik main game online bersama teman-teman online. Di tengah sesi yang seru, ibumu memanggil dan meminta bantuan untuk membawa belanjaan yang berat dari dapur.',
        question: 'Apa yang kamu lakukan?',
        options: [
          { letter: 'A', text: 'Langsung pause game dan segera membantu ibu',                       detail: 'Mendahulukan kebutuhan ibu di atas kesenangan pribadi',           type: 'good' },
          { letter: 'B', text: 'Bilang "sebentar" lalu terus main game hingga sesi selesai',        detail: 'Karena tanggung jawab ke tim online tidak bisa ditinggal',       type: 'bad'  },
          { letter: 'C', text: 'Minta teman online untuk tunggu, lalu bantu ibu dengan cepat',      detail: 'Mencoba menyeimbangkan kedua kewajiban',                         type: 'good' },
          { letter: 'D', text: 'Tidak merespons panggilan ibu karena headphone sedang dipakai',     detail: 'Pura-pura tidak dengar untuk menghindari interrupsi',             type: 'bad'  }
        ],
        feedback: {
          good: { icon: 'heart', title: 'Luar Biasa! Birrul Walidain dalam Aksi!', main: 'Mendahulukan keperluan orang tua adalah bentuk birrul walidain yang nyata. Ridha Allah bergantung pada ridha orang tua, terutama ibu yang telah berjasa besar dalam hidupmu.', dalil: 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا', dalilLatin: '"Dan Tuhanmu telah menetapkan agar kamu tidak menyembah selain Dia dan hendaklah berbuat baik kepada ibu bapakmu." (QS. Al-Isra: 23)', extra: 'Game bisa dilanjutkan kapan saja, tapi waktu bersama dan berbakti kepada orang tua sangatlah berharga dan terbatas!' },
          mid:  { icon: 'info', title: 'Sudah Baik, Tapi Bisa Lebih!',      main: 'Mengutamakan orang tua di atas hal-hal yang bisa ditunda adalah akhlak mulia yang sangat dianjurkan Islam.', dalil: '', dalilLatin: '', extra: 'Sesungguhnya surga ada di bawah telapak kaki ibu. Jangan sampai momen berbakti terlewat hanya karena hiburan.' },
          bad:  { icon: 'alert', title: 'Renungkan Ini...',                   main: 'Menunda atau mengabaikan panggilan orang tua untuk hal hiburan adalah salah satu bentuk kurangnya birrul walidain. Islam menempatkan orang tua—terutama ibu—di posisi yang sangat mulia.', dalil: 'وَوَصَّيْنَا الْإِنسَانَ بِوَالِدَيْهِ حَمَلَتْهُ أُمُّهُ وَهْنًا عَلَىٰ وَهْنٍ', dalilLatin: '"Dan Kami perintahkan kepada manusia agar berbuat baik kepada kedua orang tuanya. Ibunya telah mengandungnya dalam keadaan lemah yang bertambah-tambah." (QS. Luqman: 14)', extra: 'Bayangkan betapa lelahnya ibu membawa belanjaan sendirian. Sesungguhnya surga ada di bawah telapak kaki ibu!' }
        }
      },
      {
        id: 'scenario-3',
        category: 'Media Sosial',
        icon: 'smartphone',
        title: 'Menemukan Berita Sensasional di Grup WA',
        desc: 'Kamu menemukan berita yang sangat mengejutkan di grup WhatsApp keluarga. Berita itu menyebutkan hal besar tentang tokoh terkenal dengan foto yang terlihat meyakinkan. Teman-temanmu sudah mulai forward ke grup lain.',
        question: 'Apa tindakanmu?',
        options: [
          { letter: 'A', text: 'Langsung forward ke semua kontakmu karena informasinya penting',         detail: 'Agar orang-orang tahu dan berita tersebar',                              type: 'bad'  },
          { letter: 'B', text: 'Verifikasi dulu ke sumber terpercaya sebelum menyebarkan',              detail: 'Cek ke media resmi atau situs fact-checking terlebih dahulu',            type: 'good' },
          { letter: 'C', text: 'Diam saja tanpa melakukan apa pun',                                     detail: 'Tidak menyebar, tapi juga tidak membantu meluruskan',                    type: 'mid'  },
          { letter: 'D', text: 'Mengingatkan grup bahwa berita perlu diverifikasi dulu sebelum disebarkan', detail: 'Memperingatkan keluarga/teman untuk berhati-hati',                   type: 'good' }
        ],
        feedback: {
          good: { icon: 'check-circle', title: 'Tabayyun — Teladan Muslim Digital!', main: 'Memverifikasi informasi sebelum menyebarkan disebut tabayyun dalam Islam. Ini adalah perintah langsung dari Al-Qur\'an! Menyebarkan berita hoaks bisa merusak hubungan dan menyebabkan fitnah besar.', dalil: 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا', dalilLatin: '"Wahai orang-orang yang beriman! Jika seseorang yang fasik datang kepadamu membawa berita, maka telitilah kebenarannya." (QS. Al-Hujurat: 6)', extra: 'Di era digital, menjadi Muslim yang cerdas bermedia adalah bentuk amanah. Stop hoaks, mulai dari kamu!' },
          mid:  { icon: 'info', title: 'Baik, Tapi Ada yang Lebih Baik!',   main: 'Tidak menyebarkan hoaks itu sudah benar. Tapi mengingatkan orang lain untuk tabayyun adalah langkah yang lebih afdhal dan bernilai ibadah.', dalil: '', dalilLatin: '', extra: 'Dengan mengingatkan grup, kamu bisa mencegah puluhan orang dari menyebarkan informasi yang salah!' },
          bad:  { icon: 'alert', title: 'Hati-hati! Ini Bisa Berbahaya...',  main: 'Menyebarkan berita tanpa verifikasi termasuk dalam kategori menyebarkan keburukan. Jika ternyata hoaks, kamu ikut bertanggung jawab atas dampaknya, termasuk dampak fitnah kepada orang lain.', dalil: 'وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ', dalilLatin: '"Dan janganlah kamu mengikuti sesuatu yang tidak kamu ketahui." (QS. Al-Isra: 36)', extra: 'Sebelum forward, tanya dirimu: "Apakah aku yakin ini benar? Apakah ini bermanfaat?" Jika ragu, lebih baik diam.' }
        }
      },
      {
        id: 'scenario-4',
        category: 'Pertemanan',
        icon: 'handshake',
        title: 'Teman Butuh Pinjaman Uang',
        desc: 'Temanmu meminjam uang dengan jumlah yang cukup besar. Kamu memiliki uang tabungan itu, tapi kamu juga sedang merencanakan beli keperluan penting. Temanmu berjanji akan mengembalikan bulan depan.',
        question: 'Bagaimana responmu?',
        options: [
          { letter: 'A', text: 'Meminjamkan sesuai kemampuan tanpa berharap kembali lebih',           detail: 'Menolong dengan ikhlas, tanpa bunga atau syarat berlebih',           type: 'good' },
          { letter: 'B', text: 'Menolak karena khawatir uang tidak dikembalikan',                    detail: 'Mengutamakan keamanan finansial sendiri',                           type: 'mid'  },
          { letter: 'C', text: 'Meminjamkan dengan tambahan bunga agar "tidak rugi"',                detail: 'Karena merasa berhak atas kompensasi waktu uang dipinjam',          type: 'bad'  },
          { letter: 'D', text: 'Memberikan sebagian sebagai sedekah (bukan pinjaman) jika mampu',    detail: 'Jika betul-betul tidak sanggup dipinjamkan, memberi sebisanya',     type: 'good' }
        ],
        feedback: {
          good: { icon: 'sparkles', title: 'Dermawan dan Mulia!',          main: 'Menolong teman yang kesulitan adalah akhlak mulia. Islam sangat menganjurkan tolong-menolong dalam kebaikan. Jika mampu meminjamkan tanpa bunga (riba), itu sangat dianjurkan. Jika memberi sebagian sebagai sedekah, pahalanya berlipat ganda!', dalil: 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ', dalilLatin: '"Dan tolong-menolonglah kamu dalam kebajikan dan ketakwaan." (QS. Al-Maidah: 2)', extra: 'Sangat dianjurkan membuat catatan pinjaman tertulis agar tidak terjadi kesalahpahaman di kemudian hari, seperti yang diajarkan Al-Qur\'an (QS. Al-Baqarah: 282).' },
          mid:  { icon: 'info', title: 'Dapat Dimaklumi, Tapi Renungkan...', main: 'Menolak bukan dosa jika memang tidak mampu atau ada kebutuhan mendesak. Namun jika sebetulnya mampu, cobalah untuk membantu sesuai kemampuan. Islam menganjurkan kemurahan hati.', dalil: '', dalilLatin: '', extra: 'Kamu bisa menawarkan bantuan dalam bentuk lain jika tidak bisa pinjam uang — seperti membantu mencari solusi atau alternatif lain.' },
          bad:  { icon: 'ban', title: 'Hati-hati! Ini Riba...',      main: 'Meminjamkan uang dengan tambahan bunga termasuk riba, yang diharamkan secara tegas dalam Islam. Riba adalah salah satu dosa besar yang disebutkan dalam Al-Qur\'an.', dalil: 'وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا', dalilLatin: '"Allah telah menghalalkan jual beli dan mengharamkan riba." (QS. Al-Baqarah: 275)', extra: 'Jika kamu khawatir uang tidak kembali, lebih baik menolak dengan jujur daripada meminjamkan dengan bunga. Atau buat perjanjian tertulis yang jelas tanpa bunga.' }
        }
      }
    ];

    // ---- State Simulasi ----
    // completedScenarios dipulihkan dari Progress API
    let simState = {
      currentIndex: 0,
      answered: false,
      completedScenarioIds: []  // array ID string, persisten via Progress
    };

    // Pulihkan state dari Progress API
    function restoreState() {
      if (!window.Progress) return;
      scenarios.forEach(s => {
        const st = Progress.getScenarioStatus(s.id);
        if (st.completed && !simState.completedScenarioIds.includes(s.id)) {
          simState.completedScenarioIds.push(s.id);
        }
      });
    }

    // Cek apakah skenario dengan indeks ini sudah selesai
    function isCompleted(index) {
      return simState.completedScenarioIds.includes(scenarios[index].id);
    }

    // ---- Fungsi: Render Skenario ----
    function renderScenario(index, shouldScroll = true) {
      const s = scenarios[index];
      if (!s) return;

      simState.currentIndex = index;
      simState.answered     = isCompleted(index); // kalau sudah selesai, disable pilihan

      document.getElementById('sim-category').innerHTML = icon(s.icon, 'ic-t') + s.category;
      document.getElementById('sim-title').textContent    = s.title;
      document.getElementById('sim-desc').textContent     = s.desc;
      document.getElementById('sim-question').textContent = s.question;

      document.getElementById('sim-progress-text').textContent =
        `Skenario ${index + 1} dari ${scenarios.length}`;

      // Sembunyikan feedback
      const feedbackEl = document.getElementById('sim-feedback');
      feedbackEl.className   = 'sim-feedback';
      feedbackEl.style.display = '';

      // Sembunyikan tombol navigasi (akan ditampilkan setelah jawab)
      document.getElementById('prevBtn').style.display   = 'none';
      document.getElementById('nextBtn').style.display   = 'none';
      document.getElementById('finishBtn').style.display = 'none';

      // Jika sudah dijawab sebelumnya, tampilkan tombol navigasi
      if (isCompleted(index)) {
        const isLast = index === scenarios.length - 1;
        if (index > 0)  document.getElementById('prevBtn').style.display   = 'flex';
        if (!isLast)    document.getElementById('nextBtn').style.display   = 'flex';
        if (isLast)     document.getElementById('finishBtn').style.display = 'flex';
      }

      renderDots(index);
      renderSelector(index);

      // Render pilihan
      const optionsEl = document.getElementById('sim-options');
      optionsEl.innerHTML = '';

      s.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sim-option';
        btn.innerHTML = `
          <div class="sim-option-letter" aria-hidden="true">${opt.letter}</div>
          <div class="sim-option-text">
            <strong>${opt.text}</strong>
            <span>${opt.detail}</span>
          </div>
        `;
        // Gunakan parameter eksplisit (perbaikan dari event.currentTarget global)
        btn.addEventListener('click', function() {
          handleSimAnswer(opt.type, s.feedback, s.id, btn);
        });
        optionsEl.appendChild(btn);
      });

      if (shouldScroll) document.querySelector('.sim-scenario-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // ---- Fungsi: Handle Jawaban Simulasi ----
    function handleSimAnswer(type, feedback, scenarioId, clickedBtn) {
      if (simState.answered) return;
      simState.answered = true;

      // Simpan ke Progress API
      if (window.Progress) {
        Progress.completeScenario(scenarioId, type);
      }

      // Tandai sebagai selesai
      if (!simState.completedScenarioIds.includes(scenarioId)) {
        simState.completedScenarioIds.push(scenarioId);
      }

      // Nonaktifkan semua pilihan
      document.querySelectorAll('.sim-option').forEach(btn => {
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.65';
      });

      // Tandai tombol yang diklik
      clickedBtn.style.opacity = '1';
      clickedBtn.classList.add(
        type === 'good' ? 'selected-good' :
        type === 'bad'  ? 'selected-bad'  : 'selected-mid'
      );

      // Tampilkan feedback
      const f           = feedback[type];
      const feedbackEl  = document.getElementById('sim-feedback');
      feedbackEl.className = `sim-feedback show ${type === 'good' ? 'good' : type === 'bad' ? 'bad' : 'mid'}`;

      document.getElementById('feedback-icon').innerHTML    = icon(f.icon, 'ic-lg');
      document.getElementById('feedback-title').textContent = f.title;
      document.getElementById('feedback-main').textContent  = f.main;
      document.getElementById('feedback-extra-text').textContent = f.extra;

      const dalilEl      = document.getElementById('feedback-dalil');
      const dalilLatinEl = document.getElementById('feedback-dalil-latin');
      if (f.dalil) {
        dalilEl.textContent        = f.dalil;
        dalilLatinEl.textContent   = f.dalilLatin;
        dalilEl.style.display      = '';
        dalilLatinEl.style.display = '';
      } else {
        dalilEl.style.display      = 'none';
        dalilLatinEl.style.display = 'none';
      }

      // Gulir lembut agar umpan balik langsung terlihat
      setTimeout(() => feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);

      // Tampilkan tombol navigasi
      const isLast = simState.currentIndex === scenarios.length - 1;
      if (simState.currentIndex > 0) document.getElementById('prevBtn').style.display   = 'flex';
      if (!isLast)                   document.getElementById('nextBtn').style.display   = 'flex';
      if (isLast)                    document.getElementById('finishBtn').style.display = 'flex';

      // Update dots & selector
      renderDots(simState.currentIndex);
      renderSelector(simState.currentIndex);

      // Toast
      const toastMsg =
        type === 'good' ? 'Pilihan terbaik! Terus pertahankan.' :
        type === 'mid'  ? 'Sudah baik, tapi ada yang lebih optimal.' :
                          'Yuk pelajari penjelasannya.';
      const toastIcon = type === 'good' ? 'star' : type === 'mid' ? 'thumbs-up' : 'lightbulb';
      if (window.showToast) showToast(toastMsg, toastIcon);
    }

    // ---- Fungsi: Render Dots Progress ----
    function renderDots(currentIndex) {
      const dotsEl = document.getElementById('simDots');
      dotsEl.innerHTML = '';
      scenarios.forEach((s, i) => {
        const dot = document.createElement('button');
        const isDone    = isCompleted(i);
        const isCurrent = i === currentIndex;
        dot.type = 'button';
        dot.className = `sim-dot${isDone ? ' done' : ''}${isCurrent ? ' current' : ''}`;
        dot.title     = `Skenario ${i + 1}`;
        dot.setAttribute('aria-label', `Skenario ${i + 1}${isDone ? ' (selesai)' : ''}`);
        if (isCurrent) dot.setAttribute('aria-current', 'step');
        dot.addEventListener('click', () => renderScenario(i));
        dotsEl.appendChild(dot);
      });
    }

    // ---- Fungsi: Render Selector Skenario ----
    function renderSelector(currentIndex) {
      const selectorEl = document.getElementById('scenarioSelector');
      selectorEl.innerHTML = '';
      scenarios.forEach((s, i) => {
        const btn = document.createElement('button');
        const done = isCompleted(i);
        btn.type = 'button';
        btn.className = `sim-selector-btn${i === currentIndex ? ' active' : ''}${done ? ' completed' : ''}`;
        if (i === currentIndex) btn.setAttribute('aria-current', 'true');
        btn.innerHTML = `
          <span class="sel-ico">${icon(s.icon)}</span>
          <span class="sel-title">${s.title}</span>
          <span class="sim-num">Skenario ${i + 1}${done ? icon('check-circle', 'ic-sm sel-done') : ''}</span>
        `;
        btn.addEventListener('click', () => renderScenario(i));
        selectorEl.appendChild(btn);
      });
    }

    // ---- Fungsi Navigasi ----
    function nextScenario() {
      if (simState.currentIndex < scenarios.length - 1) {
        renderScenario(simState.currentIndex + 1);
      }
    }
    function prevScenario() {
      if (simState.currentIndex > 0) {
        renderScenario(simState.currentIndex - 1);
      }
    }

    // ---- Finish Lab ----
    function finishLab() {
      const done = simState.completedScenarioIds.length;
      const total = scenarios.length;

      // Tampilkan summary
      const summaryEl = document.getElementById('lab-summary');
      const scoreEl   = document.getElementById('lab-score-display');
      const textEl    = document.getElementById('lab-summary-text');

      if (scoreEl) scoreEl.textContent = `${done}/${total}`;
      if (textEl) {
        textEl.textContent = done === total
          ? `MasyaAllah! Kamu telah menyelesaikan seluruh ${total} skenario Lab Situasi. Semoga bermanfaat untuk kehidupan sehari-harimu!`
          : `Kamu telah menyelesaikan ${done} dari ${total} skenario. Yuk selesaikan yang tersisa!`;
      }
      if (summaryEl) {
        summaryEl.classList.add('show');
        summaryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (window.showToast) {
        showToast(`Lab Situasi selesai! ${done}/${total} skenario dikerjakan`, 'trophy', 4000);
      }
    }

    // ---- Event Listeners untuk tombol navigasi ----
    document.getElementById('prevBtn').addEventListener('click', prevScenario);
    document.getElementById('nextBtn').addEventListener('click', nextScenario);
    document.getElementById('finishBtn').addEventListener('click', finishLab);

    // ---- Inisialisasi ----
    let labStarted = false;
    function enterLab() {
      if (labStarted) return;          // status tetap utuh saat pindah halaman lalu kembali
      labStarted = true;
      restoreState();
      renderScenario(0, false);        // jangan gulir otomatis saat halaman dibuka
    }
    window.TI_lab = { enter: enterLab };
  
})();
