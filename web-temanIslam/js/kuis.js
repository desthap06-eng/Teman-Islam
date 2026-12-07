(function () {
// ============================================================
//  TemanIslam — kuis.js v2
//  Sistem kuis lengkap: 8 soal/kategori, review, peta pemahaman
//  Materi: JavaScript - Array, Object, State Management, DOM
// ============================================================

// ============================================================
//  BANK SOAL — 8 soal per kategori, total 24 soal
// ============================================================
const QUIZ_DATA = {
  akidah: [
    {
      q: "Apa arti dari kalimat syahadat 'La ilaha illallah'?",
      opts: [
        "Muhammad adalah utusan Allah",
        "Tidak ada Tuhan yang berhak disembah selain Allah",
        "Allah Maha Besar dari segalanya",
        "Segala puji hanya milik Allah"
      ],
      correct: 1,
      explain: "La ilaha illallah artinya 'Tidak ada Tuhan yang berhak disembah selain Allah'. Kalimat ini disebut syahadat tauhid dan menjadi pondasi keimanan seorang Muslim. Tanpa meyakininya secara tulus, keislaman seseorang tidak sah.",
      materi: "Mengenal Allah SWT — Tauhid"
    },
    {
      q: "Berapa jumlah Rukun Iman dalam Islam?",
      opts: ["4", "5", "6", "7"],
      correct: 2,
      explain: "Rukun Iman ada 6: (1) Iman kepada Allah, (2) Malaikat-Nya, (3) Kitab-kitab-Nya, (4) Nabi dan Rasul-Nya, (5) Hari Akhir, (6) Qada dan Qadar. Keenam ini wajib diyakini oleh setiap Muslim.",
      materi: "Rukun Iman"
    },
    {
      q: "Siapakah nabi dan rasul terakhir yang diutus oleh Allah SWT?",
      opts: ["Nabi Isa AS", "Nabi Ibrahim AS", "Nabi Musa AS", "Nabi Muhammad SAW"],
      correct: 3,
      explain: "Nabi Muhammad SAW adalah Khatamul Anbiya (penutup para nabi). Beliau diutus untuk seluruh manusia hingga hari kiamat. Risalah beliau menyempurnakan risalah para nabi sebelumnya.",
      materi: "Nabi dan Rasul"
    },
    {
      q: "Apa yang dimaksud dengan Qada dan Qadar?",
      opts: [
        "Perintah wajib dan larangan keras dalam Islam",
        "Ketetapan dan takdir Allah atas segala sesuatu",
        "Pahala kebaikan dan balasan dosa",
        "Pembagian antara surga dan neraka"
      ],
      correct: 1,
      explain: "Qada adalah ketetapan Allah sejak azali (sebelum penciptaan), sedangkan Qadar adalah perwujudan nyata ketetapan itu dalam kehidupan. Beriman kepada keduanya adalah Rukun Iman keenam, mengajarkan kita untuk ikhtiar sambil berserah diri kepada Allah.",
      materi: "Rukun Iman"
    },
    {
      q: "Berapa jumlah malaikat yang wajib diketahui umat Islam?",
      opts: ["8", "10", "12", "25"],
      correct: 1,
      explain: "Ada 10 malaikat yang wajib diketahui: Jibril (pembawa wahyu), Mikail (pembagi rezeki), Israfil (peniup sangkakala), Izrail (pencabut nyawa), Munkar, Nakir, Raqib, Atid, Malik, dan Ridwan. Jumlah malaikat sesungguhnya hanya Allah yang mengetahui.",
      materi: "Rukun Iman"
    },
    {
      q: "Kitab suci apakah yang diturunkan kepada Nabi Musa AS?",
      opts: ["Al-Qur'an", "Injil", "Taurat", "Zabur"],
      correct: 2,
      explain: "Taurat diturunkan kepada Nabi Musa AS. Zabur kepada Nabi Daud AS. Injil kepada Nabi Isa AS. Al-Qur'an kepada Nabi Muhammad SAW sebagai kitab terakhir yang menyempurnakan semuanya dan terjaga keasliannya.",
      materi: "Rukun Iman"
    },
    {
      q: "Apa yang dimaksud dengan Tauhid Uluhiyah?",
      opts: [
        "Meyakini Allah sebagai satu-satunya Pencipta alam",
        "Meyakini Allah sebagai satu-satunya yang berhak disembah",
        "Meyakini nama-nama dan sifat Allah",
        "Meyakini Allah sebagai sumber segala ilmu"
      ],
      correct: 1,
      explain: "Tauhid Uluhiyah adalah keyakinan bahwa hanya Allah yang berhak menerima segala bentuk ibadah: shalat, doa, zakat, haji, dan lainnya. Menyekutukan Allah dalam ibadah disebut syirik, dosa yang paling besar.",
      materi: "Mengenal Allah SWT — Tauhid"
    },
    {
      q: "Sifat apakah yang TIDAK termasuk sifat wajib bagi Rasul?",
      opts: ["Siddiq (Jujur)", "Tabligh (Menyampaikan)", "Fatanah (Cerdas)", "Zuhud (Sederhana)"],
      correct: 3,
      explain: "Empat sifat wajib Rasul adalah: Siddiq (jujur), Amanah (terpercaya), Tabligh (menyampaikan wahyu), dan Fatanah (cerdas). Zuhud adalah sifat mulia tetapi bukan termasuk sifat yang diwajibkan secara teologis bagi Rasul.",
      materi: "Nabi dan Rasul"
    }
  ],

  ibadah: [
    {
      q: "Berapa jumlah Rukun Islam?",
      opts: ["4", "5", "6", "7"],
      correct: 1,
      explain: "Rukun Islam ada 5: (1) Syahadat, (2) Shalat 5 waktu, (3) Puasa Ramadhan, (4) Zakat bagi yang mampu, (5) Haji bagi yang mampu. Kelimanya adalah pilar utama yang menopang keislaman seseorang.",
      materi: "Rukun Islam"
    },
    {
      q: "Berapa rakaat shalat Dhuhur?",
      opts: ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"],
      correct: 2,
      explain: "Shalat Dhuhur terdiri dari 4 rakaat fardhu. Urutan rakaat shalat: Subuh 2, Dhuhur 4, Ashar 4, Maghrib 3, Isya 4. Total dalam sehari ada 17 rakaat fardhu.",
      materi: "Shalat — Tiang Agama"
    },
    {
      q: "Apa syarat sah shalat yang berkaitan dengan kebersihan dari hadas?",
      opts: [
        "Memakai pakaian berwarna putih dan bersih",
        "Suci dari hadas kecil dan hadas besar",
        "Berwudhu dengan air hangat setiap shalat",
        "Mandi besar sebelum setiap waktu shalat"
      ],
      correct: 1,
      explain: "Syarat sah shalat mencakup: suci dari hadas kecil (diatasi dengan wudhu) dan hadas besar (diatasi dengan mandi wajib), suci badan-pakaian-tempat dari najis, menutup aurat, menghadap kiblat, dan masuk waktu shalat.",
      materi: "Shalat — Tiang Agama"
    },
    {
      q: "Kapan waktu yang paling utama (afdhal) untuk membayar zakat fitrah?",
      opts: [
        "Awal bulan Ramadhan",
        "Pertengahan Ramadhan",
        "Malam Idul Fitri hingga sebelum shalat Id",
        "Setelah shalat Idul Fitri selesai"
      ],
      correct: 2,
      explain: "Waktu paling utama (afdhal) membayar zakat fitrah adalah dari malam Idul Fitri hingga sebelum shalat Id dilaksanakan. Jika dibayarkan setelah shalat Id, maka dianggap sebagai sedekah biasa, bukan zakat fitrah.",
      materi: "Zakat & Infaq"
    },
    {
      q: "Hal apa yang membatalkan puasa?",
      opts: [
        "Menelan air liur sendiri tanpa sengaja",
        "Mencium aroma masakan yang harum",
        "Makan dan minum dengan sengaja di siang hari",
        "Tidur di siang hari walau terlalu lama"
      ],
      correct: 2,
      explain: "Yang membatalkan puasa antara lain: makan-minum dengan sengaja, muntah dengan sengaja, berhubungan suami-istri di siang hari, keluarnya haid/nifas, dan murtad. Menelan air liur, mencium aroma, atau tidur tidak membatalkan puasa.",
      materi: "Puasa Ramadhan"
    },
    {
      q: "Apa hukum shalat Jumat bagi laki-laki Muslim yang baligh dan mukallaf?",
      opts: ["Sunnah muakkad", "Fardhu ain", "Fardhu kifayah", "Mubah"],
      correct: 1,
      explain: "Shalat Jumat hukumnya fardhu ain (kewajiban individual) bagi setiap laki-laki Muslim yang baligh, berakal, merdeka, dan mukim (tidak dalam perjalanan jauh). Meninggalkan tiga kali berturut-turut tanpa alasan syar'i adalah dosa besar.",
      materi: "Shalat — Tiang Agama"
    },
    {
      q: "Siapa yang berhak menerima zakat (asnaf zakat)?",
      opts: [
        "Siapa saja yang membutuhkan bantuan",
        "Hanya fakir dan miskin saja",
        "Delapan golongan yang disebutkan dalam Al-Qur'an",
        "Hanya keluarga dan kerabat pemberi zakat"
      ],
      correct: 2,
      explain: "Al-Qur'an menyebutkan 8 golongan penerima zakat (QS. At-Taubah: 60): fakir, miskin, amil zakat, muallaf, orang yang berhutang (gharim), budak (riqab), fisabilillah, dan ibnus sabil (musafir yang terlantar).",
      materi: "Zakat & Infaq"
    },
    {
      q: "Apa yang dimaksud dengan 'niat' dalam ibadah shalat?",
      opts: [
        "Membaca lafal niat dengan keras sebelum takbiratul ihram",
        "Kesengajaan hati untuk melaksanakan shalat karena Allah",
        "Membersihkan diri dari hadas sebelum shalat",
        "Menentukan tempat shalat yang bersih dan suci"
      ],
      correct: 1,
      explain: "Niat adalah kesengajaan hati (qashdul qalb) untuk melakukan ibadah karena Allah. Niat tempatnya di hati, bukan di lisan. Mengucapkan lafal niat hukumnya sunnah menurut sebagian ulama, tapi bukan syarat sah shalat.",
      materi: "Shalat — Tiang Agama"
    }
  ],

  akhlak: [
    {
      q: "Apa arti 'akhlakul karimah'?",
      opts: [
        "Ilmu-ilmu dalam agama Islam",
        "Ibadah wajib sehari-hari seorang Muslim",
        "Budi pekerti yang mulia dan terpuji",
        "Hukum-hukum fiqih dalam kehidupan"
      ],
      correct: 2,
      explain: "Akhlakul karimah artinya budi pekerti yang mulia dan terpuji. Nabi Muhammad SAW bersabda: 'Sesungguhnya aku diutus hanya untuk menyempurnakan kemuliaan akhlak.' (HR. Ahmad). Akhlak yang baik adalah buah dari keimanan yang kuat.",
      materi: "Akhlakul Karimah"
    },
    {
      q: "Bagaimana cara Islam mengajarkan kita memperlakukan tetangga?",
      opts: [
        "Cukup tidak mengganggu dan tidak bermusuhan",
        "Berbuat baik dan tidak menyakiti mereka",
        "Hanya bersikap baik pada tetangga Muslim saja",
        "Tidak perlu peduli selama urusan tidak bersinggungan"
      ],
      correct: 1,
      explain: "Islam sangat menekankan berbuat baik kepada tetangga tanpa memandang agamanya. Rasulullah SAW bersabda: 'Jibril terus-menerus mengingatkanku tentang hak tetangga hingga aku mengira ia akan menetapkan hak waris bagi tetangga.' (HR. Bukhari-Muslim)",
      materi: "Akhlak Sosial"
    },
    {
      q: "Apa hukum berbohong (dusta) dalam Islam?",
      opts: [
        "Makruh, dibenci tapi tidak berdosa",
        "Mubah, dibolehkan jika tidak menyakiti siapapun",
        "Haram dan merupakan salah satu tanda kemunafikan",
        "Hanya haram jika mengakibatkan kerugian materi"
      ],
      correct: 2,
      explain: "Berbohong adalah haram dalam Islam. Rasulullah SAW menyebut dusta sebagai salah satu tanda munafik: 'Tanda orang munafik ada tiga: bila berbicara ia berdusta, bila berjanji ia mengingkari, bila diberi amanah ia berkhianat.' (HR. Bukhari-Muslim). Pengecualian: bohong untuk mendamaikan orang yang bertengkar.",
      materi: "Akhlakul Karimah"
    },
    {
      q: "Sikap apakah yang sebaiknya dimiliki seorang Muslim saat mendapat nikmat dari Allah?",
      opts: ["Sombong dan memamerkannya kepada orang lain", "Bersyukur dan menggunakannya di jalan yang benar", "Menyembunyikannya agar tidak menjadi fitnah", "Acuh tak acuh karena itu sudah menjadi haknya"],
      correct: 1,
      explain: "Syukur atas nikmat adalah kewajiban. Allah berfirman: 'Jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu. Namun jika kamu kufur, sesungguhnya azab-Ku sangat pedih.' (QS. Ibrahim: 7). Syukur diwujudkan dengan hati, lisan, dan perbuatan.",
      materi: "Akhlakul Karimah"
    },
    {
      q: "Apa yang dimaksud dengan 'tawadhu' dalam akhlak Islam?",
      opts: [
        "Keras, tegas, dan tidak mudah goyah dalam pendirian",
        "Rendah hati dan tidak memandang diri lebih tinggi dari orang lain",
        "Selalu mengalah dan tidak berani berpendapat",
        "Diam dan tidak banyak berbicara dalam situasi apapun"
      ],
      correct: 1,
      explain: "Tawadhu adalah rendah hati — tidak merasa lebih baik, lebih tinggi, atau lebih mulia dari orang lain. Rasulullah SAW adalah contoh terbaik tawadhu, meski beliau pemimpin umat. Tawadhu bukan berarti lemah atau tidak berani berpendapat.",
      materi: "Akhlakul Karimah"
    },
    {
      q: "Bagaimana Islam memandang sikap adil dalam kehidupan sehari-hari?",
      opts: [
        "Adil hanya wajib dalam urusan hukum dan pengadilan",
        "Adil adalah kewajiban dalam segala aspek kehidupan",
        "Adil hanya wajib antara sesama Muslim",
        "Adil tidak wajib selama niat hatinya baik"
      ],
      correct: 1,
      explain: "Keadilan adalah perintah mutlak dalam Islam. Allah berfirman: 'Sesungguhnya Allah menyuruh kamu berlaku adil dan berbuat ihsan (kebajikan)...' (QS. An-Nahl: 90). Keadilan mencakup adil dalam menghakimi, dalam membagi, dalam bersikap, dan bahkan dalam perasaan.",
      materi: "Akhlak Sosial"
    },
    {
      q: "Apa yang diajarkan Islam tentang menggunjing (ghibah)?",
      opts: [
        "Dibolehkan selama yang dibicarakan adalah fakta",
        "Makruh tapi tidak sampai berdosa",
        "Haram dan diumpamakan seperti memakan daging saudara sendiri",
        "Hanya haram jika diketahui oleh yang bersangkutan"
      ],
      correct: 2,
      explain: "Ghibah (membicarakan keburukan orang yang tidak hadir meski faktanya benar) adalah haram. Allah berfirman: '...Apakah ada di antara kamu yang suka memakan daging saudaranya yang sudah mati? Tentu kamu merasa jijik.' (QS. Al-Hujurat: 12). Berbeda dengan fitnah yang menambah-nambahi keburukan.",
      materi: "Akhlak Sosial"
    },
    {
      q: "Apa arti 'birrul walidain' dan apa hukumnya dalam Islam?",
      opts: [
        "Mencintai sesama Muslim; hukumnya sunnah",
        "Berbakti kepada orang tua; hukumnya wajib setelah tauhid",
        "Menyayangi anak yatim; hukumnya fardhu kifayah",
        "Menghormati guru; hukumnya fardhu ain"
      ],
      correct: 1,
      explain: "Birrul walidain adalah berbakti kepada orang tua. Hukumnya wajib dan disebutkan langsung setelah perintah beribadah kepada Allah (QS. Al-Isra: 23). Ridha Allah bergantung pada ridha orang tua, terutama ibu yang dinyatakan berhak atas surga (HR. Bukhari-Muslim).",
      materi: "Birrul Walidain"
    }
  ]
};

// ============================================================
//  STATE MANAJEMEN KUIS
// ============================================================
const quizState = {
  category:     'akidah',
  questions:    [],
  currentIdx:   0,
  score:        0,
  answered:     false,
  history:      []     // { q, selectedIdx, correctIdx, isCorrect, explain, materi }
};

// ============================================================
//  ELEMEN DOM
// ============================================================
const EL = {
  // Category buttons
  catBtns:    document.querySelectorAll('.cat-btn[data-category]'),
  // Quiz card & screen
  quizCard:   document.getElementById('quiz-card'),
  resultScreen: document.getElementById('result-screen'),
  // Quiz content
  qNum:       document.getElementById('q-num'),
  qText:      document.getElementById('q-text'),
  qOptions:   document.getElementById('q-options'),
  qFeedback:  document.getElementById('q-feedback'),
  progressFill: document.getElementById('quiz-progress-fill'),
  progressTxt:  document.getElementById('quiz-progress-txt'),
  nextBtn:    document.getElementById('btn-next'),
  // Result
  finalScore: document.getElementById('final-score'),
  scoreMsg:   document.getElementById('score-msg'),
  scoreDetail:document.getElementById('score-detail'),
  resultGrid: document.getElementById('result-grid'),
  reviewList: document.getElementById('review-list'),
  rekomendasi:document.getElementById('rekomendasi-list'),
  restartBtn: document.getElementById('btn-restart'),
  // Map
  mapBars: {
    akidah: document.getElementById('map-bar-akidah'),
    ibadah: document.getElementById('map-bar-ibadah'),
    akhlak: document.getElementById('map-bar-akhlak')
  },
  mapPcts: {
    akidah: document.getElementById('map-pct-akidah'),
    ibadah: document.getElementById('map-pct-ibadah'),
    akhlak: document.getElementById('map-pct-akhlak')
  },
  catScores: {
    akidah: document.getElementById('score-akidah'),
    ibadah: document.getElementById('score-ibadah'),
    akhlak: document.getElementById('score-akhlak')
  },
  mapTotal: document.getElementById('map-total')
};

// ============================================================
//  FUNGSI UTAMA
// ============================================================

// Acak array (Fisher-Yates)
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz(category) {
  quizState.category   = category;
  quizState.questions  = shuffle(QUIZ_DATA[category]);
  quizState.currentIdx = 0;
  quizState.score      = 0;
  quizState.answered   = false;
  quizState.history    = [];

  // Update UI kategori aktif
  EL.catBtns.forEach(b => b.classList.toggle('active', b.dataset.category === category));

  // Sembunyikan result, tampilkan quiz card
  if (EL.resultScreen) { EL.resultScreen.classList.remove('show'); EL.resultScreen.style.display = 'none'; }
  if (EL.quizCard)     { EL.quizCard.style.display = ''; }

  renderQuestion();
}

function renderQuestion() {
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;

  quizState.answered = false;

  // Progress
  const pct = Math.round((quizState.currentIdx / quizState.questions.length) * 100);
  if (EL.progressFill) EL.progressFill.style.width = pct + '%';
  if (EL.progressTxt)  EL.progressTxt.textContent = `${quizState.currentIdx + 1}/${quizState.questions.length}`;
  if (EL.qNum)         EL.qNum.textContent = `Soal ${quizState.currentIdx + 1} dari ${quizState.questions.length}`;

  // Question
  if (EL.qText) EL.qText.textContent = q.q;

  // Feedback — sembunyikan
  if (EL.qFeedback) { EL.qFeedback.className = 'quiz-feedback'; EL.qFeedback.innerHTML = ''; }

  // Next button — sembunyikan
  if (EL.nextBtn) EL.nextBtn.style.display = 'none';

  // Render options
  if (!EL.qOptions) return;
  EL.qOptions.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  q.opts.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.dataset.index = idx;
    btn.innerHTML = `<span class="opt-ltr">${letters[idx]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => handleAnswer(idx));
    EL.qOptions.appendChild(btn);
  });
}

function handleAnswer(selectedIdx) {
  if (quizState.answered) return;
  quizState.answered = true;

  const q         = quizState.questions[quizState.currentIdx];
  const isCorrect = selectedIdx === q.correct;

  if (isCorrect) quizState.score++;

  // Simpan history
  quizState.history.push({
    q: q.q,
    opts: q.opts,
    selectedIdx,
    correctIdx: q.correct,
    isCorrect,
    explain: q.explain,
    materi: q.materi
  });

  // Style semua option
  const opts = EL.qOptions.querySelectorAll('.quiz-opt');
  opts.forEach((btn, idx) => {
    btn.style.pointerEvents = 'none';
    if (idx === q.correct)                 btn.classList.add('correct');
    if (idx === selectedIdx && !isCorrect) btn.classList.add('wrong');
    if (idx === selectedIdx)               btn.classList.add('selected');
  });

  // Feedback
  if (EL.qFeedback) {
    EL.qFeedback.className = `quiz-feedback show ${isCorrect ? 'correct' : 'wrong'}`;
    EL.qFeedback.innerHTML = `
      <strong class="fb-title">${isCorrect ? icon('check-circle') + 'Benar!' : icon('x-circle') + 'Kurang tepat.'}</strong>
      ${q.explain}
    `;
  }

  // Tampilkan next
  if (EL.nextBtn) {
    EL.nextBtn.style.display = 'inline-flex';
    const isLast = quizState.currentIdx === quizState.questions.length - 1;
    EL.nextBtn.innerHTML = isLast ? icon('flag') + ' Lihat Hasil' : 'Soal Berikutnya ' + icon('arrow-right', 'ic-arrow');
  }
}

function nextQuestion() {
  quizState.currentIdx++;
  if (quizState.currentIdx >= quizState.questions.length) {
    showResult();
  } else {
    renderQuestion();
  }
}

function showResult() {
  const total = quizState.questions.length;
  const pct   = Math.round((quizState.score / total) * 100);

  // Progress bar 100%
  if (EL.progressFill) EL.progressFill.style.width = '100%';

  // Sembunyikan soal, tampilkan result
  if (EL.quizCard)      EL.quizCard.style.display = 'none';
  if (EL.resultScreen)  { EL.resultScreen.style.display = ''; EL.resultScreen.classList.add('show'); }

  // Skor
  if (EL.finalScore) EL.finalScore.innerHTML = `<span class="score-num">${quizState.score}/${total}</span><span class="score-lbl">Skor</span>`;

  // Pesan
  let ico, msg;
  if (pct === 100)    { ico = 'trophy';    msg = 'Sempurna! MasyaAllah, luar biasa!'; }
  else if (pct >= 80) { ico = 'star';      msg = 'Alhamdulillah, bagus sekali!'; }
  else if (pct >= 60) { ico = 'thumbs-up'; msg = 'Lumayan! Yuk ulangi yang belum dikuasai.'; }
  else                { ico = 'book-open'; msg = 'Jangan menyerah! Pelajari lagi materinya.'; }

  if (EL.scoreMsg)   EL.scoreMsg.innerHTML  = `<span class="score-msg-inner">${icon(ico, 'ic-lg')}<span>${msg}</span></span>`;
  if (EL.scoreDetail) EL.scoreDetail.textContent = `${quizState.score} jawaban benar dari ${total} soal (${pct}%)`;

  // Grid statistik
  if (EL.resultGrid) {
    EL.resultGrid.innerHTML = `
      <div class="result-item">
        <div class="result-num" style="color:var(--c-success)">${quizState.score}</div>
        <div class="result-lbl">Jawaban Benar</div>
      </div>
      <div class="result-item">
        <div class="result-num" style="color:var(--c-error)">${total - quizState.score}</div>
        <div class="result-lbl">Jawaban Salah</div>
      </div>
    `;
  }

  // Review semua pertanyaan
  renderReview();

  // Rekomendasi materi
  renderRekomendasi();

  // Simpan ke Progress system
  const wrongIndexes = quizState.history
    .map((h, i) => h.isCorrect ? null : i)
    .filter(i => i !== null);

  if (window.Progress) {
    Progress.saveQuizResult(quizState.category, quizState.score, total, wrongIndexes);
  }

  // Update peta pemahaman
  updateUnderstandingMap();

  // Update label skor di sidebar
  updateCatScoreLabel(quizState.category, quizState.score, total);

  // Toast
  showToast(`Kuis selesai! Skor: ${quizState.score}/${total} (${pct}%)`, 'trophy');
}

function renderReview() {
  if (!EL.reviewList) return;
  EL.reviewList.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  quizState.history.forEach((h, i) => {
    const div = document.createElement('div');
    div.className = `review-item ${h.isCorrect ? 'correct' : 'wrong'}`;
    div.innerHTML = `
      <div class="review-header">
        <span class="review-ic">${h.isCorrect ? icon('check-circle') : icon('x-circle')}</span>
        <span>Soal ${i + 1}: ${h.q}</span>
      </div>
      <div class="review-body">
        <p><strong>Jawabanmu:</strong> ${letters[h.selectedIdx]}. ${h.opts[h.selectedIdx]}</p>
        ${!h.isCorrect ? `<p><strong>Jawaban benar:</strong> ${letters[h.correctIdx]}. ${h.opts[h.correctIdx]}</p>` : ''}
        <p><strong>Penjelasan:</strong> ${h.explain}</p>
      </div>
    `;
    EL.reviewList.appendChild(div);
  });
}

function renderRekomendasi() {
  if (!EL.rekomendasi) return;

  // Kumpulkan materi yang salah (unik)
  const wrongMateris = [...new Set(
    quizState.history.filter(h => !h.isCorrect).map(h => h.materi)
  )];

  if (wrongMateris.length === 0) {
    EL.rekomendasi.innerHTML = '<p class="rekom-ok">' + icon('check-circle') + 'Semua soal benar! Lanjutkan ke kategori berikutnya.</p>';
    return;
  }

  EL.rekomendasi.innerHTML = wrongMateris.map(m =>
    `<div class="rekom-item">
      ${icon('book-open')}
      <span>Pelajari ulang: <a href="#/kelas">${m}</a></span>
    </div>`
  ).join('');
}

// ============================================================
//  PETA PEMAHAMAN
// ============================================================
function updateUnderstandingMap() {
  ['akidah', 'ibadah', 'akhlak'].forEach(cat => {
    let pct = 0;
    let label = 'Belum dikerjakan';
    let scoreLabel = `— / ${QUIZ_DATA[cat].length}`;

    if (window.Progress) {
      const best = Progress.getQuizBest(cat);
      if (best) {
        pct = best.pct;
        label = `${best.pct}%`;
        scoreLabel = `${best.score} / ${best.total}`;
      }
    }

    if (EL.mapBars[cat]) EL.mapBars[cat].style.width = pct + '%';
    if (EL.mapPcts[cat]) EL.mapPcts[cat].textContent = label;
    if (EL.catScores[cat]) EL.catScores[cat].textContent = scoreLabel;
  });

  // Total
  if (EL.mapTotal && window.Progress) {
    let totalCorrect = 0, totalQ = 0;
    ['akidah', 'ibadah', 'akhlak'].forEach(cat => {
      const best = Progress.getQuizBest(cat);
      if (best) { totalCorrect += best.score; totalQ += best.total; }
    });
    EL.mapTotal.textContent = `${totalCorrect} / ${totalQ || Object.values(QUIZ_DATA).reduce((s,a)=>s+a.length,0)}`;
  }
}

function updateCatScoreLabel(cat, score, total) {
  if (EL.catScores[cat]) {
    EL.catScores[cat].textContent = `${score} / ${total}`;
  }
}

// ============================================================
//  EVENT LISTENERS
// ============================================================
EL.catBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    startQuiz(btn.dataset.category);
    // Scroll ke quiz card
    if (EL.quizCard) {
      setTimeout(() => EL.quizCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  });
});

if (EL.nextBtn) EL.nextBtn.addEventListener('click', nextQuestion);

if (EL.restartBtn) {
  EL.restartBtn.addEventListener('click', () => {
    if (EL.resultScreen) { EL.resultScreen.classList.remove('show'); EL.resultScreen.style.display = 'none'; }
    if (EL.quizCard)     EL.quizCard.style.display = '';
    startQuiz(quizState.category);
  });
}

// ============================================================
//  INIT
// ============================================================
let kuisStarted = false;
window.TI_kuis = {
  enter: function () {
    updateUnderstandingMap();                 // selalu segarkan peta pemahaman
    if (!kuisStarted) { kuisStarted = true; startQuiz('akidah'); }
  }
};

})();
