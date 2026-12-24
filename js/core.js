/*
 * Logika murni (tanpa DOM) agar dapat diuji terpisah.
 * Beberapa gagasan diadaptasi dari PINTARA (PT-AI): diff kata per kata,
 * rubrik analitik 0–4 berbobot, dan tahap berurutan yang terkunci.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Core = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const APP_ID = "prakarsa-pancasila";
  const SCHEMA_VERSION = 1;

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function wordCount(text) {
    return (String(text || "").trim().match(/\S+/g) || []).length;
  }

  // ---------- Diff kata per kata (LCS) ----------
  function tokenize(text) {
    return String(text || "").match(/\s+|[^\s]+/g) || [];
  }

  function diffWords(before, after) {
    const a = tokenize(before);
    const b = tokenize(after);
    const table = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i -= 1) {
      for (let j = b.length - 1; j >= 0; j -= 1) {
        table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const segments = [];
    const push = (op, text) => {
      const last = segments[segments.length - 1];
      if (last && last.op === op) last.text += text;
      else segments.push({ op, text });
    };
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        push("equal", a[i]);
        i += 1;
        j += 1;
      } else if (table[i + 1][j] >= table[i][j + 1]) {
        push("delete", a[i]);
        i += 1;
      } else {
        push("insert", b[j]);
        j += 1;
      }
    }
    while (i < a.length) push("delete", a[i++]);
    while (j < b.length) push("insert", b[j++]);
    return segments;
  }

  function summarizeDiff(segments) {
    let added = 0;
    let removed = 0;
    let kept = 0;
    for (const seg of segments) {
      const n = wordCount(seg.text);
      if (seg.op === "insert") added += n;
      else if (seg.op === "delete") removed += n;
      else kept += n;
    }
    const total = added + removed + kept;
    return { added, removed, kept, changeRatio: total === 0 ? 0 : (added + removed) / total };
  }

  // ---------- Rubrik analitik berbobot ----------
  /**
   * Level dinormalisasi terhadap level tertinggi kriterianya sendiri,
   * lalu dirata-rata berbobot menjadi nilai 0–100.
   */
  function scoreRubric(criteria, selections) {
    if (!Array.isArray(criteria) || criteria.length === 0) return { ok: false, reason: "Rubrik kosong." };
    let weighted = 0;
    let totalWeight = 0;
    const perCriterion = [];
    for (const c of criteria) {
      const selected = selections ? selections[c.id] : undefined;
      if (selected === undefined || selected === null || selected === "") {
        return { ok: false, reason: "Semua kriteria harus dipilih levelnya.", missing: c.id };
      }
      const max = Math.max(...c.levels.map((l) => l.score));
      const valid = c.levels.some((l) => l.score === Number(selected));
      if (!valid || max <= 0) return { ok: false, reason: "Level tidak dikenal pada kriteria " + c.id + "." };
      const pct = (Number(selected) / max) * 100;
      perCriterion.push({ id: c.id, score: Math.round(pct * 100) / 100 });
      weighted += pct * c.weight;
      totalWeight += c.weight;
    }
    return { ok: true, score: Math.round((weighted / totalWeight) * 100) / 100, perCriterion };
  }

  function finalScore(parts, weights) {
    let sum = 0;
    let wsum = 0;
    for (const key of Object.keys(weights)) {
      if (typeof parts[key] !== "number" || Number.isNaN(parts[key])) return null;
      sum += parts[key] * weights[key];
      wsum += weights[key];
    }
    return wsum === 0 ? null : Math.round((sum / wsum) * 100) / 100;
  }

  function letterGrade(score) {
    if (score === null || score === undefined) return "-";
    if (score >= 85) return "A";
    if (score >= 75) return "B";
    if (score >= 60) return "C";
    if (score >= 45) return "D";
    return "E";
  }

  // ---------- Kuis ----------
  function scoreQuiz(questions, answers) {
    let correct = 0;
    const detail = questions.map((q) => {
      const chosen = answers ? answers[q.id] : undefined;
      const ok = chosen !== undefined && chosen !== null && Number(chosen) === q.answer;
      if (ok) correct += 1;
      return { id: q.id, chosen: chosen === undefined || chosen === null ? null : Number(chosen), ok };
    });
    const total = questions.length;
    return { correct, total, score: total === 0 ? 0 : Math.round((correct / total) * 10000) / 100, detail };
  }

  function shuffle(list, rng) {
    const random = rng || Math.random;
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const k = Math.floor(random() * (i + 1));
      [copy[i], copy[k]] = [copy[k], copy[i]];
    }
    return copy;
  }

  // ---------- Penilaian sikap (skala 1–4) ----------
  function predicate(avg) {
    if (avg === null) return { code: "-", label: "Belum diisi" };
    if (avg >= 3.5) return { code: "SB", label: "Sangat Baik" };
    if (avg >= 2.5) return { code: "B", label: "Baik" };
    if (avg >= 1.5) return { code: "C", label: "Cukup" };
    return { code: "PB", label: "Perlu Bimbingan" };
  }

  function attitudeScore(statements, dimensions, responses) {
    const result = dimensions.map((d) => {
      const items = statements.filter((s) => s.dim === d.id);
      const values = items.map((s) => Number(responses && responses[s.id])).filter((v) => v >= 1 && v <= 4);
      const avg = values.length === items.length && items.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : null;
      return { id: d.id, label: d.label, avg, score: avg === null ? null : Math.round((avg / 4) * 10000) / 100, predicate: predicate(avg) };
    });
    const complete = result.every((r) => r.avg !== null);
    const overall = complete ? Math.round((result.reduce((a, r) => a + r.score, 0) / result.length) * 100) / 100 : null;
    return { dimensions: result, complete, overall };
  }

  // ---------- Akses tahap berurutan ----------
  function stageAccess(totalStages, doneMap) {
    const list = [];
    for (let n = 1; n <= totalStages; n += 1) {
      const done = Boolean(doneMap && doneMap[n]);
      const prevDone = n === 1 || Boolean(doneMap && doneMap[n - 1]);
      list.push({ n, done, available: done || prevDone });
    }
    return list;
  }

  function countDone(doneMap, total) {
    let n = 0;
    for (let i = 1; i <= total; i += 1) if (doneMap && doneMap[i]) n += 1;
    return n;
  }

  // ---------- Portofolio ----------
  function validatePortfolio(obj) {
    if (!obj || typeof obj !== "object") return { ok: false, reason: "Berkas bukan JSON objek." };
    if (obj.app !== APP_ID) return { ok: false, reason: "Berkas bukan portofolio PRAKARSA." };
    if (obj.type !== "portfolio") return { ok: false, reason: "Jenis berkas bukan portofolio mahasiswa." };
    if (!obj.data || !obj.data.profile || !String(obj.data.profile.nim || "").trim()) {
      return { ok: false, reason: "Portofolio tidak memuat NIM mahasiswa." };
    }
    return { ok: true };
  }

  function validateFeedback(obj, nim) {
    if (!obj || obj.app !== APP_ID || obj.type !== "feedback") return { ok: false, reason: "Berkas bukan umpan balik dosen PRAKARSA." };
    if (nim && String(obj.nim) !== String(nim)) return { ok: false, reason: "Umpan balik ini untuk NIM " + obj.nim + ", bukan NIM Anda." };
    return { ok: true };
  }

  function csvCell(value) {
    const s = String(value ?? "");
    return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function toCSV(rows) {
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  }

  // ---------- Statistik penelitian ----------
  function mean(values) {
    const v = (values || []).filter((x) => typeof x === "number" && !Number.isNaN(x));
    return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null;
  }

  /** N-gain Hake: (post − pre) / (maks − pre). Tidak terdefinisi bila pretest sudah maksimal. */
  function nGain(pre, post, max) {
    const m = max === undefined ? 100 : max;
    if (typeof pre !== "number" || typeof post !== "number" || pre >= m) return null;
    return Math.round(((post - pre) / (m - pre)) * 10000) / 10000;
  }

  function nGainCategory(g) {
    if (g === null || g === undefined) return "-";
    if (g >= 0.7) return "Tinggi";
    if (g >= 0.3) return "Sedang";
    return "Rendah";
  }

  /** Tafsiran efektivitas N-gain persen yang lazim dipakai dalam penelitian pendidikan di Indonesia. */
  function nGainEffectiveness(g) {
    if (g === null || g === undefined) return "-";
    const pct = g * 100;
    if (pct > 76) return "Efektif";
    if (pct >= 56) return "Cukup efektif";
    if (pct >= 40) return "Kurang efektif";
    return "Tidak efektif";
  }

  /** Indeks kesukaran butir p = proporsi jawaban benar. */
  function difficulty(p) {
    if (p === null || p === undefined) return "-";
    if (p > 0.7) return "Mudah";
    if (p >= 0.3) return "Sedang";
    return "Sukar";
  }

  function percentCategory(pct) {
    if (pct === null || pct === undefined) return "-";
    if (pct > 80) return "Sangat baik";
    if (pct > 60) return "Baik";
    if (pct > 40) return "Cukup";
    return "Kurang";
  }

  function formatDate(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  return {
    APP_ID,
    SCHEMA_VERSION,
    esc,
    uid,
    wordCount,
    diffWords,
    summarizeDiff,
    scoreRubric,
    finalScore,
    letterGrade,
    scoreQuiz,
    shuffle,
    predicate,
    attitudeScore,
    stageAccess,
    countDone,
    validatePortfolio,
    validateFeedback,
    toCSV,
    formatDate,
    mean,
    nGain,
    nGainCategory,
    nGainEffectiveness,
    difficulty,
    percentCategory,
  };
});
