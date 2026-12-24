/* Analitik kelas untuk dosen: distribusi nilai, rubrik per kriteria, N-gain, dan analisis butir. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const fmt = (v, digits) => (v === null || v === undefined ? "–" : digits ? Number(v).toFixed(digits) : v);

  App.viewPrePost = function (s) {
    const sum = App.summary(s);
    if (sum.pre === null) return `<p class="muted">Belum mengerjakan pretest.</p>`;
    return `<div class="grid grid-3"><div class="card"><p class="muted small">Pretest</p><p class="stat">${sum.pre}</p></div>
      <div class="card"><p class="muted small">Posttest</p><p class="stat">${fmt(sum.post)}</p></div>
      <div class="card"><p class="muted small">N-gain</p><p class="stat">${fmt(sum.gain, 2)}</p><p class="small">${C.nGainCategory(sum.gain)} · ${C.nGainEffectiveness(sum.gain)}</p></div></div>`;
  };

  App.viewModul = function (s) {
    const m = s.modul || {};
    const comp = App.modulCompleteness(m);
    if (!m.caseId) return `<p class="muted">Mahasiswa belum menyusun modul ajar.</p>`;
    return `<p>Kelengkapan komponen: <strong>${comp.done}/${comp.total}</strong>${comp.checks.some((c) => !c.ok) ? ` · belum lengkap: ${comp.checks.filter((c) => !c.ok).map((c) => esc(c.label)).join(", ")}` : ""}</p>
      <div class="lkpd-preview">${App.modulHTML(m, false)}</div>`;
  };

  const bar = (label, value, max, extra) => {
    const pct = value === null ? 0 : Math.round((value / max) * 100);
    return `<div style="margin-bottom:10px"><div class="row-between small"><span>${esc(label)}</span><span><strong>${value === null ? "–" : value}</strong>${extra ? " " + extra : ""}</span></div>${App.progressBar(pct, 100, label)}</div>`;
  };

  /** Proporsi jawaban benar per butir untuk satu jenis tes. */
  function itemStats(states, pick) {
    return D.QUIZ.map((q) => {
      const answers = states.map(pick).filter(Boolean);
      const n = answers.length;
      const correct = answers.filter((a) => a[q.id] !== undefined && Number(a[q.id]) === q.answer).length;
      return { id: q.id, n, p: n ? Math.round((correct / n) * 100) / 100 : null };
    });
  }

  function itemAnalysis(states) {
    const pre = itemStats(states, (s) => s.prepost.pre && s.prepost.pre.answers);
    const post = itemStats(states, (s) => s.prepost.post && s.prepost.post.answers);
    const lat = itemStats(states, (s) => {
      const a = s.quiz.attempts;
      return a.length ? a[a.length - 1].answers : null;
    });
    return D.QUIZ.map((q, i) => {
      const ref = post[i].p !== null ? post[i].p : lat[i].p;
      return { no: i + 1, q, pre: pre[i].p, post: post[i].p, lat: lat[i].p, tingkat: C.difficulty(ref) };
    });
  }
  App.itemAnalysis = itemAnalysis;

  App.analytics = function (list) {
    if (!list.length) return `<p class="muted">Impor portofolio mahasiswa untuk melihat analitik kelas.</p>`;
    const rows = list.map(([nim, stu]) => ({ nim, stu, s: App.mergeState(stu.data), r: App.scoresFor(nim), g: App.dosen.grades[nim] || { pbl: {}, pjbl: {} } }));
    const graded = rows.filter((x) => x.r.akhir !== null);
    const dist = ["A", "B", "C", "D", "E"].map((h) => ({ h, n: graded.filter((x) => x.r.huruf === h).length }));
    const crit = (rubric, kind) =>
      rubric
        .map((c) => {
          const lv = rows.map((x) => x.g[kind][c.id]).filter((v) => typeof v === "number");
          const avg = C.mean(lv);
          return bar(c.judul, avg, 4, `/4 <span class="muted">(n=${lv.length})</span>`);
        })
        .join("");
    const pp = rows.filter((x) => x.r.sum.pre !== null && x.r.sum.post !== null);
    const meanPre = C.mean(pp.map((x) => x.r.sum.pre));
    const meanPost = C.mean(pp.map((x) => x.r.sum.post));
    const meanGain = C.mean(pp.map((x) => x.r.sum.gain).filter((g) => g !== null));
    const items = itemAnalysis(rows.map((x) => x.s));
    const sukar = items.filter((it) => it.tingkat === "Sukar");
    const obs = rows.map((x) => C.mean(App.observationsFor(x.nim).map((o) => App.obsScore(o).pct))).filter((v) => v !== null);
    const pct = (v) => (v === null ? "–" : Math.round(v * 100) + "%");
    return `<div class="grid grid-3">
        <div class="card"><p class="muted small">Mahasiswa</p><p class="stat">${rows.length}</p><p class="small muted">${graded.length} sudah dinilai lengkap</p></div>
        <div class="card"><p class="muted small">Rata-rata nilai akhir</p><p class="stat">${fmt(C.mean(graded.map((x) => x.r.akhir)))}</p><p class="small muted">PBL ${fmt(C.mean(rows.map((x) => x.r.parts.pbl)))} · PjBL ${fmt(C.mean(rows.map((x) => x.r.parts.pjbl)))} · Kuis ${fmt(C.mean(rows.map((x) => x.r.sum.quizBest)))}</p></div>
        <div class="card"><p class="muted small">Ketuntasan kuis (≥ ${D.QUIZ_KKM})</p><p class="stat">${rows.filter((x) => x.r.sum.quizBest !== null && x.r.sum.quizBest >= D.QUIZ_KKM).length}/${rows.length}</p></div>
      </div>
      <div class="grid grid-2" style="margin-top:16px">
        <section class="card"><h3>Distribusi nilai huruf</h3>${graded.length ? dist.map((d) => bar(d.h, d.n, Math.max(1, graded.length), "mahasiswa")).join("") : '<p class="muted small">Belum ada mahasiswa yang dinilai lengkap.</p>'}</section>
        <section class="card"><h3>Keterlaksanaan proses</h3>
          ${bar("Rata-rata tahap PBL", C.mean(rows.map((x) => x.r.sum.pblDone)), D.CASES.length * 5, "/" + D.CASES.length * 5)}
          ${bar("Rata-rata tahap PjBL", C.mean(rows.map((x) => x.r.sum.pjblDone)), 6, "/6")}
          ${bar("Kelengkapan modul ajar", C.mean(rows.map((x) => App.modulCompleteness(x.s.modul).done)), App.modulCompleteness({}).total, "/" + App.modulCompleteness({}).total)}
          ${bar("Keterlaksanaan microteaching (%)", C.mean(obs), 100, `<span class="muted">(n=${obs.length})</span>`)}</section>
        <section class="card"><h3>Rata-rata rubrik PBL</h3>${crit(D.RUBRIC_PBL, "pbl")}</section>
        <section class="card"><h3>Rata-rata rubrik PjBL</h3>${crit(D.RUBRIC_PJBL, "pjbl")}</section>
      </div>
      <section class="card" style="margin-top:16px"><h3>Pretest–posttest kelas</h3>
        ${pp.length ? `<div class="grid grid-3"><div><p class="muted small">Rata-rata pretest</p><p class="stat">${meanPre}</p></div><div><p class="muted small">Rata-rata posttest</p><p class="stat">${meanPost}</p></div>
          <div><p class="muted small">Rata-rata N-gain</p><p class="stat">${fmt(meanGain, 2)}</p><p class="small">${C.nGainCategory(meanGain)} · ${meanGain === null ? "-" : Math.round(meanGain * 100) + "%"} (${C.nGainEffectiveness(meanGain)})</p></div></div>
          <p class="small muted">n = ${pp.length} mahasiswa dengan data lengkap. N-gain dihitung per mahasiswa lalu dirata-rata; kategori Hake: ≥0,7 tinggi; 0,3–0,7 sedang; &lt;0,3 rendah.</p>
          <div class="table-wrap"><table><thead><tr><th>Nama</th><th>Pretest</th><th>Posttest</th><th>N-gain</th><th>Kategori</th></tr></thead><tbody>${pp
            .map((x) => `<tr><td>${esc(x.s.profile.nama)}</td><td>${x.r.sum.pre}</td><td>${x.r.sum.post}</td><td>${fmt(x.r.sum.gain, 2)}</td><td>${C.nGainCategory(x.r.sum.gain)}</td></tr>`)
            .join("")}</tbody></table></div>` : '<p class="muted small">Belum ada mahasiswa dengan pretest dan posttest lengkap.</p>'}
      </section>
      <section class="card" style="margin-top:16px"><div class="row-between"><h3>Analisis butir kuis</h3><button type="button" class="btn btn-secondary btn-sm" data-action="item-csv">⬇️ Ekspor analisis butir (CSV)</button></div>
        <p class="small muted">p = proporsi jawaban benar (pretest, posttest, dan percobaan latihan terakhir). Tingkat kesukaran memakai p posttest bila ada: &gt;0,70 mudah; 0,30–0,70 sedang; &lt;0,30 sukar.${sukar.length ? ` <strong>${sukar.length} butir sukar</strong> perlu dibahas ulang.` : ""}</p>
        <div class="table-wrap"><table><thead><tr><th>No</th><th>Soal</th><th>p pretest</th><th>p posttest</th><th>p latihan</th><th>Tingkat</th></tr></thead><tbody>${items
          .map((it) => `<tr><td>${it.no}</td><td class="small">${esc(it.q.soal)}</td><td>${pct(it.pre)}</td><td>${pct(it.post)}</td><td>${pct(it.lat)}</td><td><span class="chip ${it.tingkat === "Sukar" ? "warn" : it.tingkat === "Mudah" ? "ok" : "info"}">${it.tingkat}</span></td></tr>`)
          .join("")}</tbody></table></div></section>`;
  };

  App.actions["item-csv"] = () => {
    const states = Object.values(App.dosen.students).map((stu) => App.mergeState(stu.data));
    const items = itemAnalysis(states);
    const v = (x) => (x === null ? "" : x);
    const rows = [["No", "Soal", "p pretest", "p posttest", "p latihan", "Tingkat kesukaran"], ...items.map((it) => [it.no, it.q.soal, v(it.pre), v(it.post), v(it.lat), it.tingkat])];
    App.download(`analisis-butir-prakarsa-${App.today()}.csv`, "\ufeff" + C.toCSV(rows), "text/csv;charset=utf-8");
    App.toast("Analisis butir diekspor.");
  };
})();
