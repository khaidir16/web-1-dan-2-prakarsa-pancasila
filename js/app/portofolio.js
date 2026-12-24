/* Portofolio mahasiswa: ringkasan, rincian, ekspor/impor, dan umpan balik dosen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const block = (label, text) => `<p class="small muted" style="margin:8px 0 2px">${esc(label)}</p><div class="locked-answer">${esc(text || "-")}</div>`;

  // ---------- Tampilan baca-saja (mahasiswa & dosen) ----------
  App.viewPbl = function (s) {
    const parts = D.CASES.filter((cs) => s.pbl[cs.id] && s.pbl[cs.id].s1).map((cs) => {
      const st = s.pbl[cs.id];
      const n = C.countDone(App.caseDone(st), 5);
      const opt = st.s3 && cs.opsi.find((o) => o.id === st.s3.pilihan);
      return `<details><summary>${esc(cs.judul)} — ${n}/5 tahap</summary>
        <h4>1. Orientasi masalah <span class="muted small">(${C.formatDate(st.s1.at)})</span></h4>${block("Rumusan masalah (jawaban awal)", st.s1.rumusan)}${block("Pihak terlibat", st.s1.pihak)}
        ${st.s2 ? `<h4>2. Mengorganisasi belajar</h4><p>Sila dipilih: ${App.silaChips(st.s2.sila)} · Sila kunci: ${App.silaChips(cs.silaKunci)}</p>${block("Alasan", st.s2.alasan)}${block("Pertanyaan penyelidikan", st.s2.pertanyaan.join("\n"))}${st.s2.peran ? block("Peran", st.s2.peran) : ""}` : ""}
        ${st.s3 ? `<h4>3. Penyelidikan</h4><p class="small">Percobaan: ${(st.attempts || []).length} · ${st.s3.firstCorrect ? '<span class="chip ok">Tepat pada percobaan pertama</span>' : '<span class="chip warn">Tepat setelah beberapa percobaan</span>'}</p>${block("Fakta", st.s3.fakta)}${block("Solusi dipilih", opt ? opt.teks : st.s3.pilihan)}${block("Alasan", st.s3.alasan)}` : ""}
        ${st.s4 ? `<h4>4. Menyajikan hasil (CER)</h4>${block("Klaim", st.s4.klaim)}${block("Bukti", st.s4.bukti)}${block("Penalaran", st.s4.penalaran)}${st.s4.kontra ? block("Kontraargumen", st.s4.kontra) : ""}${block("Rencana aksi", st.s4.rencana)}` : ""}
        ${st.s5 ? `<h4>5. Evaluasi</h4><p class="small muted">Revisi dibandingkan jawaban awal:</p>${App.renderDiff(st.s1.rumusan, st.s5.revisi)}${block("Alasan perubahan", st.s5.alasan)}<p class="small">Cek proses: ${(st.s5.cek || []).length}/${App.PBL_CHECKS.length}</p>` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada studi kasus yang dikerjakan.</p>`;
  };

  App.viewPjbl = function (s) {
    const parts = D.PROJECTS.filter((pr) => {
      const p = s.pjbl.projects[pr.id];
      return p && (p.s1 || (p.jurnal && p.jurnal.length));
    }).map((pr) => {
      const p = s.pjbl.projects[pr.id];
      const n = C.countDone(App.projDone(p), 6);
      const m = App.monitorReady(pr, Object.assign({ checklist: {}, jurnal: [] }, p));
      return `<details><summary>${esc(pr.judul)} — ${n}/6 tahap</summary>
        ${p.s1 ? `<h4>1. Pertanyaan mendasar</h4>${block("Pertanyaan", p.s1.pertanyaan)}<p>${App.silaChips(p.s1.sila)}</p>${block("Kaitan dengan masalah", p.s1.kaitan)}` : ""}
        ${p.s2 ? `<h4>2. Desain proyek</h4>${block("Tujuan", p.s2.tujuan)}${block("Produk", p.s2.produk)}${block("Alat & bahan", p.s2.alat)}${block("Anggota & peran", p.s2.anggota.map((a) => a.nama + " — " + a.peran).join("\n"))}` : ""}
        ${(p.jadwal || []).length ? `<h4>3. Jadwal</h4><div class="table-wrap"><table><thead><tr><th>Kegiatan</th><th>Tanggal</th><th>PJ</th></tr></thead><tbody>${p.jadwal.map((r) => `<tr><td>${esc(r.kegiatan)}</td><td>${esc(r.tanggal)}</td><td>${esc(r.pj)}</td></tr>`).join("")}</tbody></table></div>` : ""}
        <h4>4. Monitoring</h4><p class="small">Checklist ${m.checked}/${m.total} · Jurnal ${(p.jurnal || []).length} entri</p>
        ${(p.jurnal || []).length ? `<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Kegiatan</th><th>Sila</th><th>Kendala → solusi</th></tr></thead><tbody>${p.jurnal.map((j) => `<tr><td>${esc(j.tanggal)}</td><td class="pre">${esc(j.kegiatan)}</td><td>${App.silaChips(j.sila)}</td><td class="pre">${esc(j.kendala || "-")}${j.solusi ? " → " + esc(j.solusi) : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}
        ${p.s5 ? `<h4>5. Uji hasil</h4>${block("Deskripsi produk", p.s5.deskripsi)}<ul class="small">${pr.indikator.map((t, i) => `<li><span class="tick ${(p.s5.indikator || []).includes(i) ? "on" : ""}" aria-hidden="true"></span> ${esc(t)}</li>`).join("")}</ul>${p.s5.tautan && /^https?:\/\//i.test(p.s5.tautan) ? `<p class="small"><a href="${esc(p.s5.tautan)}" target="_blank" rel="noopener noreferrer">Buka dokumentasi ↗</a></p>` : ""}` : ""}
        ${p.s6 ? `<h4>6. Evaluasi pengalaman</h4>${block("Yang berjalan baik", p.s6.berhasil)}${block("Perlu diperbaiki", p.s6.perbaikan)}${block("Nilai Pancasila yang dirasakan", p.s6.nilai)}` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada proyek yang dikerjakan.</p>`;
  };

  App.viewQuiz = function (s) {
    const a = s.quiz.attempts || [];
    if (!a.length) return `<p class="muted">Belum ada percobaan kuis.</p>`;
    return `<div class="table-wrap"><table><thead><tr><th>#</th><th>Waktu</th><th>Benar</th><th>Nilai</th></tr></thead><tbody>${a
      .map((x, i) => `<tr><td>${i + 1}</td><td>${C.formatDate(x.at)}</td><td>${x.correct}/${x.total}</td><td>${x.score}</td></tr>`)
      .join("")}</tbody></table></div>`;
  };

  App.viewRefleksi = function (s) {
    const ans = s.refleksi.answers || {};
    const ref = D.REFLECTION.map((r) => block(r.label, ans[r.id])).join("");
    return `<h3>Refleksi</h3>${ref}<h3 style="margin-top:16px">Penilaian diri</h3>${App.attitudeResult(s.sikap.self) || '<p class="muted">Belum lengkap.</p>'}
      <h3 style="margin-top:16px">Penilaian antarteman (diberikan)</h3>${App.peerTable(s.sikap.peers || [], false)}`;
  };

  // ---------- Halaman portofolio ----------
  App.pages.portofolio = function () {
    const s = App.state;
    const sum = App.summary(s);
    const p = s.profile;
    const fb = s.feedback;
    const fbHtml = fb
      ? `<section class="card accent"><h2>Umpan balik dosen</h2><p class="small muted">Diterima ${C.formatDate(fb.at)}</p>
        <div class="grid grid-3"><div><p class="muted small">Nilai PBL</p><p class="stat">${fb.pbl && fb.pbl.score !== null ? fb.pbl.score : "–"}</p></div>
        <div><p class="muted small">Nilai PjBL</p><p class="stat">${fb.pjbl && fb.pjbl.score !== null ? fb.pjbl.score : "–"}</p></div>
        <div><p class="muted small">Nilai akhir</p><p class="stat">${fb.nilaiAkhir !== null && fb.nilaiAkhir !== undefined ? fb.nilaiAkhir + " (" + esc(fb.huruf) + ")" : "–"}</p></div></div>
        ${fb.catatan ? block("Catatan dosen", fb.catatan) : ""}</section>`
      : "";
    return `<div class="page-head"><h1>Portofolio</h1><p>Ringkasan seluruh kegiatan. Ekspor berkas portofolio (.json) untuk dikirim ke dosen, lalu impor berkas umpan balik dari dosen.</p></div>
      <div class="grid grid-2">
        <section class="card"><h2>Identitas</h2>${
          p.nama && p.nim
            ? `<p><strong>${esc(p.nama)}</strong><br>NIM ${esc(p.nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""}</p>`
            : `<p class="alert alert-warn">Identitas belum diisi. Lengkapi di <a href="#/pengaturan">Pengaturan</a> sebelum mengekspor.</p>`
        }
          <div class="row"><button type="button" class="btn" data-action="export-portfolio">Ekspor portofolio</button>
          <label class="btn btn-secondary">Impor umpan balik dosen<input type="file" accept=".json,application/json" data-change="import-feedback" class="sr-only"></label></div>
          <details style="margin-top:14px"><summary>Cadangan & pemulihan</summary>
            <p class="small">Berkas portofolio juga berfungsi sebagai cadangan. Impor untuk memulihkan data di perangkat lain.</p>
            <div class="row"><label class="btn btn-ghost btn-sm">Pulihkan dari berkas<input type="file" accept=".json,application/json" data-change="import-portfolio" class="sr-only"></label>
            <button type="button" class="btn btn-danger btn-sm" data-action="reset-all">Hapus semua data saya</button></div></details>
        </section>
        <section class="card"><h2>Ringkasan</h2>
          <p>PBL: <strong>${sum.pblDone}/${sum.pblTotal}</strong> tahap · ${sum.casesComplete} kasus tuntas</p>${App.progressBar(sum.pblDone, sum.pblTotal, "PBL")}
          <p style="margin-top:10px">PjBL: <strong>${sum.pjblDone}/6</strong> tahap${sum.pjblProject && sum.pjblDone ? " · " + esc(sum.pjblProject.judul) : ""}</p>${App.progressBar(sum.pjblDone, 6, "PjBL")}
          <p style="margin-top:10px">Kuis terbaik: <strong>${sum.quizBest === null ? "–" : sum.quizBest}</strong> (${sum.quizCount} percobaan) · Pretest <strong>${sum.pre === null ? "–" : sum.pre}</strong> · Posttest <strong>${sum.post === null ? "–" : sum.post}</strong> · N-gain <strong>${sum.gain === null ? "–" : sum.gain.toFixed(2)}</strong></p>
          <p>Refleksi: <strong>${sum.refFilled}/${D.REFLECTION.length}</strong> · Penilaian diri: <strong>${sum.attitude.complete ? sum.attitude.overall : "belum lengkap"}</strong> · Antarteman: <strong>${sum.peers}</strong></p>
        </section>
      </div>
      ${fbHtml ? `<div style="margin-top:16px">${fbHtml}</div>` : ""}
      <h2 style="margin-top:24px">Rincian</h2>
      <section class="card stack"><h3>Studi kasus PBL</h3>${App.viewPbl(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Proyek PjBL</h3>${App.viewPjbl(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Kuis</h3>${App.viewPrePost(s)}<h4>Kuis latihan</h4>${App.viewQuiz(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Modul ajar</h3>${App.viewModul(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Observasi microteaching untuk saya</h3><p class="small muted">Termasuk observasi yang dicatat di perangkat ini dengan NIM Anda.</p>${App.viewObservasi((s.observasi || []).filter((o) => String(o.nim) === String(s.profile.nim)))}</section>
      <section class="card stack" style="margin-top:16px">${App.viewRefleksi(s)}</section>`;
  };

  App.actions["export-portfolio"] = function () {
    const s = App.state;
    if (!s.profile.nama || !s.profile.nim) {
      App.toast("Isi nama dan NIM terlebih dahulu.", true);
      location.hash = "#/pengaturan";
      return;
    }
    const data = JSON.parse(JSON.stringify(s));
    delete data.drafts;
    delete data.settings;
    const out = { app: C.APP_ID, type: "portfolio", version: C.SCHEMA_VERSION, exportedAt: App.now(), data };
    App.download(`portofolio-${App.slug(s.profile.nim)}-${App.slug(s.profile.nama)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Portofolio diekspor. Kirim berkas ini ke dosen.");
  };

  async function readJSONFile(el) {
    const file = el.files && el.files[0];
    el.value = "";
    if (!file) return null;
    try {
      return JSON.parse(await App.readFile(file));
    } catch {
      App.toast("Berkas tidak dapat dibaca sebagai JSON.", true);
      return null;
    }
  }

  App.changes["import-feedback"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validateFeedback(obj, App.state.profile.nim);
    if (!v.ok) return App.toast(v.reason, true);
    App.state.feedback = obj;
    App.save();
    App.toast("Umpan balik dosen diterima.");
    App.render();
  };

  App.changes["import-portfolio"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validatePortfolio(obj);
    if (!v.ok) return App.toast(v.reason, true);
    if (!window.confirm(`Pulihkan portofolio milik ${obj.data.profile.nama || obj.data.profile.nim}? Data di perangkat ini akan diganti.`)) return;
    const settings = App.state.settings;
    App.state = App.mergeState(obj.data);
    App.state.settings = settings;
    App.save();
    App.toast("Portofolio dipulihkan.");
    App.render();
  };

  App.actions["reset-all"] = function () {
    if (!window.confirm("Hapus semua data belajar Anda di perangkat ini? Tindakan ini tidak dapat dibatalkan.")) return;
    App.resetState();
    App.ui.pblStage = {};
    App.ui.pjblStage = {};
    App.ui.quiz = null;
    App.toast("Semua data dihapus.");
    App.render();
  };
})();
