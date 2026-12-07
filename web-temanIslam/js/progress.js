// ============================================================
//  TemanIslam — Progress Management System (progress.js)
//  Satu sumber kebenaran untuk seluruh data progres user.
//  Digunakan oleh semua halaman: index, kelas, lab, kuis.
//  Materi: JavaScript - Object, localStorage, Module Pattern
// ============================================================

const Progress = (() => {
  const KEY = 'temanIslam_v2_progress';

  // ---- Skema Data Default ----
  const defaultData = () => ({
    version: 2,
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    lastPage: 'index.html',

    // Modul belajar: key = moduleId (cth: 'akidah-1')
    modules: {},
    // { status: 'not_started'|'in_progress'|'done', startedAt, completedAt, quizScore }

    // Lab Situasi: key = scenarioId (cth: 'scenario-1')
    scenarios: {},
    // { completed: bool, choiceType: 'good'|'mid'|'bad', completedAt }

    // Kuis per kategori
    quizHistory: {
      akidah: [],   // array hasil: { score, total, pct, date, wrongIndexes:[] }
      ibadah: [],
      akhlak: []
    },

    // Best score per kategori (untuk peta pemahaman)
    quizBest: {
      akidah: null,
      ibadah: null,
      akhlak: null
    },

    // Statistik
    stats: {
      totalTimeMinutes: 0,
      loginStreak: 0,
      lastLoginDate: null
    }
  });

  // ---- Load / Save ----
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      // Migrasi jika versi lama
      if (!parsed.version || parsed.version < 2) return defaultData();
      return parsed;
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      data.lastActive = new Date().toISOString();
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('TemanIslam: Gagal menyimpan progres.', e);
    }
  }

  // ---- Module Methods ----

  /**
   * Tandai modul sebagai selesai
   * @param {string} moduleId - mis: 'akidah-1'
   * @param {number} [quizScore] - skor latihan modul (0-100), opsional
   */
  function completeModule(moduleId, quizScore = null) {
    const data = load();
    const existing = data.modules[moduleId] || {};
    data.modules[moduleId] = {
      ...existing,
      status: 'done',
      completedAt: new Date().toISOString(),
      startedAt: existing.startedAt || new Date().toISOString(),
      quizScore: quizScore !== null ? quizScore : (existing.quizScore || null)
    };
    save(data);
    return data;
  }

  /**
   * Tandai modul sebagai sedang dipelajari
   * @param {string} moduleId
   */
  function startModule(moduleId) {
    const data = load();
    if (!data.modules[moduleId]) {
      data.modules[moduleId] = {
        status: 'in_progress',
        startedAt: new Date().toISOString(),
        completedAt: null,
        quizScore: null
      };
      save(data);
    }
    return data;
  }

  /**
   * Ambil status modul
   * @param {string} moduleId
   * @returns {'not_started'|'in_progress'|'done'}
   */
  function getModuleStatus(moduleId) {
    const data = load();
    return data.modules[moduleId]?.status || 'not_started';
  }

  /**
   * Hitung progres kategori (0-100)
   * @param {string} category - 'akidah'|'ibadah'|'akhlak'
   * @param {string[]} moduleIds - semua ID modul di kategori ini
   */
  function getCategoryProgress(category, moduleIds) {
    const data = load();
    const done = moduleIds.filter(id => data.modules[id]?.status === 'done').length;
    return moduleIds.length > 0 ? Math.round((done / moduleIds.length) * 100) : 0;
  }

  // ---- Scenario Methods ----

  /**
   * Simpan hasil scenario Lab Situasi
   * @param {string} scenarioId
   * @param {string} choiceType - 'good'|'mid'|'bad'
   */
  function completeScenario(scenarioId, choiceType) {
    const data = load();
    data.scenarios[scenarioId] = {
      completed: true,
      choiceType,
      completedAt: new Date().toISOString()
    };
    save(data);
  }

  function getScenarioStatus(scenarioId) {
    const data = load();
    return data.scenarios[scenarioId] || { completed: false };
  }

  function countCompletedScenarios() {
    const data = load();
    return Object.values(data.scenarios).filter(s => s.completed).length;
  }

  // ---- Quiz Methods ----

  /**
   * Simpan hasil kuis
   * @param {string} category - 'akidah'|'ibadah'|'akhlak'
   * @param {number} score    - soal benar
   * @param {number} total    - total soal
   * @param {number[]} wrongIndexes - indeks soal yang salah
   */
  function saveQuizResult(category, score, total, wrongIndexes = []) {
    const data = load();
    const pct  = Math.round((score / total) * 100);

    const result = {
      score, total, pct, wrongIndexes,
      date: new Date().toISOString()
    };

    if (!data.quizHistory[category]) data.quizHistory[category] = [];
    data.quizHistory[category].unshift(result); // Terbaru di depan
    if (data.quizHistory[category].length > 10) {
      data.quizHistory[category] = data.quizHistory[category].slice(0, 10);
    }

    // Update best score
    const best = data.quizBest[category];
    if (!best || pct > best.pct) {
      data.quizBest[category] = result;
    }

    save(data);
    return result;
  }

  function getQuizBest(category) {
    const data = load();
    return data.quizBest[category] || null;
  }

  function getQuizHistory(category) {
    const data = load();
    return data.quizHistory[category] || [];
  }

  function getLastQuiz(category) {
    const history = getQuizHistory(category);
    return history.length > 0 ? history[0] : null;
  }

  // ---- Global Stats ----

  function isNewUser() {
    const data = load();
    const totalDone = Object.values(data.modules).filter(m => m.status === 'done').length;
    const totalScenarios = countCompletedScenarios();
    const totalQuizzes = Object.values(data.quizHistory).flat().length;
    return totalDone === 0 && totalScenarios === 0 && totalQuizzes === 0;
  }

  function getOverallProgress(allModuleIds) {
    const data = load();
    const done = allModuleIds.filter(id => data.modules[id]?.status === 'done').length;
    return allModuleIds.length > 0 ? Math.round((done / allModuleIds.length) * 100) : 0;
  }

  function updateLastPage(pageName) {
    const data = load();
    data.lastPage = pageName;
    save(data);
  }

  /**
   * Reset semua progres (dengan konfirmasi)
   */
  function resetAll() {
    const fresh = defaultData();
    save(fresh);
    return fresh;
  }

  /**
   * Ambil semua data mentah (untuk debugging)
   */
  function getRaw() {
    return load();
  }

  // ---- Public API ----
  return {
    load,
    save,
    // Module
    completeModule,
    startModule,
    getModuleStatus,
    getCategoryProgress,
    // Scenario
    completeScenario,
    getScenarioStatus,
    countCompletedScenarios,
    // Quiz
    saveQuizResult,
    getQuizBest,
    getQuizHistory,
    getLastQuiz,
    // Global
    isNewUser,
    getOverallProgress,
    updateLastPage,
    resetAll,
    getRaw
  };
})();

// Ekspor ke window agar bisa diakses dari semua halaman
window.Progress = Progress;

