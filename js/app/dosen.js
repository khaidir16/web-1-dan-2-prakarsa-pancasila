/* Mode dosen: impor portofolio, penilaian rubrik berbobot, rekap CSV, dan umpan balik. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const gradeOf = (nim) => (App.dosen.grades[nim] = App.dosen.grades[nim] || { pbl: {}, pjbl: {}, catatan: "" });

  App.scoresFor = function (nim) {
    const stu = App.dosen.students[nim];
    const g = App.dosen.grades[nim] || { pbl: {}, pjbl: {} };
    const pbl = C.scoreRubric(D.RUBRIC_PBL, g.pbl);
    const pjbl = C.scoreRubric(D.RUBRIC_PJBL, g.pjbl);
    const sum = App.summary(App.mergeState(stu.data));
    const parts = { pbl: pbl.ok ? pbl.score : null, pjbl: pjbl.ok ? pjbl.score : null, kuis: sum.quizBest };
    const akhir = C.finalScore(parts, D.FINAL_WEIGHTS);
    return { parts, akhir, huruf: C.letterGrade(akhir), sum };
  };

  App.pages.dosen = function (nim) {
    if (nim) return detail(nim);
    const list = Object.entries(App.dosen.students).sort((a, b) => String(a[1].data.profile.nama).localeCompare(String(b[1].data.profile.nama)));
    const fmt = (v) => (v === null || v === undefined ? "–" : v);
    const rows = list
      .map(([id, stu]) => {
        const p = stu.data.profile;
        const r = App.scoresFor(id);
        return `<tr><td><a href="#/dosen/${encodeURIComponent(id)}">${esc(p.nama || "(tanpa nama)")}</a></td><td>${esc(id)}</td><td>${esc(p.kelas || "-")}</td>
          <td>${r.sum.pblDone}/${r.sum.pblTotal}</td><td>${r.sum.pjblDone}/6</td><td>${fmt(r.sum.quizBest)}</td><td>${fmt(r.parts.pbl)}</td><td>${fmt(r.parts.pjbl)}</td>
          <td><strong>${fmt(r.akhir)}</strong> ${r.akhir !== null ? `<span class="chip ok">${r.huruf}</span>` : ""}</td>
          <td><div class="row"><a class="btn btn-sm" href="#/dosen/${encodeURIComponent(id)}">Nilai</a><button type="button" class="btn btn-danger btn-sm" data-action="dosen-del" data-nim="${esc(id)}" aria-label="Hapus ${esc(p.nama)}">✕</button></div></td></tr>`;
      })
      .join("");
    const w = D.FINAL_WEIGHTS;
    return `<div class="page-head"><h1>Mode Dosen</h1>
      <p>Impor berkas portofolio (.json) dari mahasiswa, nilai dengan rubrik analitik 0–4 berbobot, lalu ekspor rekap dan umpan balik.</p></div>
      <p class="alert alert-warn small">Mode ini tidak memakai akun/login: data impor dan nilai tersimpan hanya di browser perangkat ini. Gunakan perangkat pribadi dosen dan ekspor rekap secara berkala.</p>
      <div class="card"><div class="row-between"><div class="row">
        <label class="btn">Impor portofolio mahasiswa<input type="file" accept=".json,application/json" multiple data-change="dosen-import" class="sr-only"></label>
        <button type="button" class="btn btn-secondary" data-action="dosen-csv" ${list.length ? "" : "disabled"}>Ekspor rekap (CSV)</button></div>
        <span class="small muted">Nilai akhir = ${w.pbl * 100}% PBL + ${w.pjbl * 100}% PjBL + ${w.kuis * 100}% kuis terbaik</span></div></div>
      <div class="tabs" role="tablist" aria-label="Tampilan dosen" style="margin-top:20px">${[["mahasiswa", "Mahasiswa (" + list.length + ")"], ["analitik", "Analitik kelas"]]
        .map(([k, l]) => `<button type="button" role="tab" id="dview-${k}" aria-selected="${App.ui.dosenView === k}" aria-controls="dview-panel" data-action="dosen-view" data-view="${k}">${l}</button>`)
        .join("")}</div>
      <section id="dview-panel" role="tabpanel" aria-labelledby="dview-${App.ui.dosenView}">${App.ui.dosenView === "analitik" ? App.analytics(list) : list.length ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>NIM</th><th>Kelas</th><th>PBL</th><th>PjBL</th><th>Kuis</th><th>Nilai PBL</th><th>Nilai PjBL</th><th>Akhir</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted">Belum ada portofolio yang diimpor.</p>`}</section>`;
  };
  App.ui.dosenView = "mahasiswa";
  App.actions["dosen-view"] = (el) => {
    App.ui.dosenView = el.dataset.view;
    App.render({ focusSel: "#dview-" + el.dataset.view });
  };

  function rubricTable(kind, rubric, selected, nim) {
    return `<div class="rubric">${rubric
      .map(
        (c) => `<fieldset class="rubric-item"><legend><strong>${esc(c.judul)}</strong> <span class="chip">bobot ×${c.weight}</span></legend>
        <p class="small muted">${esc(c.fokus)}</p>
        <div class="levels">${c.levels
          .map((l) => {
            const id = `rb-${kind}-${c.id}-${l.score}`;
            const sel = selected[c.id] !== undefined && Number(selected[c.id]) === l.score;
            return `<label for="${id}" class="level ${sel ? "sel" : ""}"><span class="level-head"><input type="radio" id="${id}" name="${kind}-${c.id}" value="${l.score}" ${sel ? "checked" : ""} data-change="rubric" data-kind="${kind}" data-crit="${c.id}" data-nim="${esc(nim)}"> <strong>${l.score}</strong> ${esc(l.label)}</span><span class="small">${esc(l.descriptor)}</span></label>`;
          })
          .join("")}</div></fieldset>`
      )
      .join("")}</div>`;
  }

  const TABS = { penilaian: "Penilaian", pbl: "Jawaban PBL", pjbl: "Proyek PjBL", modul: "Modul ajar", kuis: "Kuis & pre–post", observasi: "Observasi", refleksi: "Refleksi & sikap" };

  function detail(nim) {
    const stu = App.dosen.students[nim];
    if (!stu) return `<p class="alert alert-warn">Mahasiswa dengan NIM ${esc(nim)} belum diimpor. <a href="#/dosen">Kembali</a></p>`;
    const s = App.mergeState(stu.data);
    const p = s.profile;
    const g = gradeOf(nim);
    const r = App.scoresFor(nim);
    const tab = TABS[App.ui.dosenTab] ? App.ui.dosenTab : "penilaian";
    const fmt = (v) => (v === null ? "–" : v);
    let body;
    const pblCheck = C.scoreRubric(D.RUBRIC_PBL, g.pbl);
    const pjblCheck = C.scoreRubric(D.RUBRIC_PJBL, g.pjbl);
    const side = `<dl class="figures figures-1">
          <div><dt>Nilai PBL</dt><dd>${fmt(r.parts.pbl)}</dd><span class="small muted">${pblCheck.ok ? "Rubrik lengkap" : Object.keys(g.pbl).length + "/" + D.RUBRIC_PBL.length + " kriteria"}</span></div>
          <div><dt>Nilai PjBL</dt><dd>${fmt(r.parts.pjbl)}</dd><span class="small muted">${pjblCheck.ok ? "Rubrik lengkap" : Object.keys(g.pjbl).length + "/" + D.RUBRIC_PJBL.length + " kriteria"}</span></div>
        </dl>`;
    if (tab === "penilaian") {
      body = `<p class="small muted">Sistem hanya mencatat kelengkapan proses; mutu dinilai dosen melalui rubrik. Pilih satu level pada setiap kriteria—nilai di panel kiri diperbarui otomatis.</p>
        <h3 style="margin-top:16px">Rubrik PBL</h3>${rubricTable("pbl", D.RUBRIC_PBL, g.pbl, nim)}
        <h3 style="margin-top:16px">Rubrik PjBL</h3>${rubricTable("pjbl", D.RUBRIC_PJBL, g.pjbl, nim)}
        <form data-handler="dosen-catatan" data-nim="${esc(nim)}" style="margin-top:16px">${App.textarea("catatan", "Catatan/umpan balik untuk mahasiswa", g.catatan, { rows: 4, readonly: false })}
        <div class="row"><button class="btn" type="submit">Simpan catatan</button><button type="button" class="btn btn-secondary" data-action="dosen-feedback" data-nim="${esc(nim)}">Ekspor umpan balik (.json)</button></div></form>`;
    } else if (tab === "pbl") body = App.viewPbl(s);
    else if (tab === "pjbl") body = App.viewPjbl(s);
    else if (tab === "kuis") body = App.viewPrePost(s) + `<h3 style="margin-top:16px">Kuis latihan</h3>` + App.viewQuiz(s);
    else if (tab === "modul") body = App.viewModul(s);
    else if (tab === "observasi") body = App.viewObservasi(App.observationsFor(nim));
    else body = App.viewRefleksi(s);
    return `<p class="breadcrumb"><a href="#/dosen">Mode Dosen</a> / ${esc(p.nama)}</p>
      <div class="page-head"><h1>${esc(p.nama || "(tanpa nama)")}</h1><p>NIM ${esc(nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""} · Diekspor ${C.formatDate(stu.exportedAt)} · Diimpor ${C.formatDate(stu.importedAt)}</p></div>
      <div class="desk desk-narrow-side">
        <aside class="desk-side"><section class="panel" aria-label="Ringkasan nilai">
          <p class="kicker">Nilai akhir</p>
          <p class="big-score" id="final-score">${r.akhir === null ? "–" : `<span data-count="${r.akhir}" data-digits="${Number.isInteger(r.akhir) ? 0 : 2}">${r.akhir}</span>`}${r.akhir !== null ? ` <span class="grade">${r.huruf}</span>` : ""}</p>
          <p class="small muted">${D.FINAL_WEIGHTS.pbl * 100}% PBL + ${D.FINAL_WEIGHTS.pjbl * 100}% PjBL + ${D.FINAL_WEIGHTS.kuis * 100}% kuis terbaik</p>
          ${side}
          <dl class="facts">
            <div><dt>Kuis terbaik</dt><dd>${fmt(r.sum.quizBest)}</dd></div>
            <div><dt>Pre → post</dt><dd>${fmt(r.sum.pre)} → ${fmt(r.sum.post)}${r.sum.gain !== null ? ` · N-gain ${r.sum.gain.toFixed(2)}` : ""}</dd></div>
            <div><dt>Sintaks PBL</dt><dd>${r.sum.pblDone}/${r.sum.pblTotal} · ${r.sum.casesComplete} kasus tuntas</dd></div>
            <div><dt>Sintaks PjBL</dt><dd>${r.sum.pjblDone}/6</dd></div>
          </dl>
        </section></aside>
        <div class="desk-main">
          <div class="tabs" role="tablist" aria-label="Bagian penilaian">${Object.entries(TABS)
            .map(([k, l]) => `<button type="button" role="tab" id="dtab-${k}" aria-selected="${k === tab}" aria-controls="dosen-panel" data-action="dosen-tab" data-tab="${k}">${l}</button>`)
            .join("")}</div>
          <section class="card stack" id="dosen-panel" role="tabpanel" aria-labelledby="dtab-${tab}">${body}</section>
        </div>
      </div>`;
  }

  App.actions["dosen-tab"] = (el) => {
    App.ui.dosenTab = el.dataset.tab;
    App.render({ focusSel: "#dtab-" + el.dataset.tab });
  };

  App.changes.rubric = (el) => {
    const g = gradeOf(el.dataset.nim);
    g[el.dataset.kind][el.dataset.crit] = Number(el.value);
    g.savedAt = App.now();
    App.saveDosen();
    App.render();
  };

  App.forms["dosen-catatan"] = (form, fd) => {
    const g = gradeOf(form.dataset.nim);
    g.catatan = String(fd.get("catatan") || "").trim();
    g.savedAt = App.now();
    App.saveDosen();
    App.toast("Catatan tersimpan.");
  };

  App.changes["dosen-import"] = async function (el) {
    const files = Array.from(el.files || []);
    el.value = "";
    let ok = 0;
    const errors = [];
    for (const f of files) {
      try {
        const obj = JSON.parse(await App.readFile(f));
        const v = C.validatePortfolio(obj);
        if (!v.ok) {
          errors.push(f.name + ": " + v.reason);
          continue;
        }
        const nim = String(obj.data.profile.nim).trim();
        App.dosen.students[nim] = { data: obj.data, exportedAt: obj.exportedAt, importedAt: App.now() };
        ok += 1;
      } catch {
        errors.push(f.name + ": bukan JSON yang valid");
      }
    }
    App.saveDosen();
    App.toast(`${ok} portofolio diimpor${errors.length ? `, ${errors.length} gagal (${errors[0]})` : ""}.`, errors.length > 0 && ok === 0);
    App.render();
  };

  App.actions["dosen-del"] = (el) => {
    const nim = el.dataset.nim;
    if (!window.confirm(`Hapus data mahasiswa NIM ${nim} beserta nilainya dari perangkat ini?`)) return;
    delete App.dosen.students[nim];
    delete App.dosen.grades[nim];
    App.saveDosen();
    App.render();
  };

  App.actions["dosen-csv"] = () => {
    const header = ["NIM", "Nama", "Kelas", "Prodi", "Tahap PBL", "Kasus tuntas", "Tahap PjBL", "Kuis terbaik", "Nilai PBL", "Nilai PjBL", "Nilai akhir", "Huruf", "Sikap (penilaian diri)", "Pretest", "Posttest", "N-gain", "Kategori N-gain", "Kelengkapan modul", "Observasi (%)", "Catatan"];
    const rows = Object.entries(App.dosen.students).map(([nim, stu]) => {
      const p = stu.data.profile;
      const r = App.scoresFor(nim);
      const g = App.dosen.grades[nim] || {};
      const v = (x) => (x === null || x === undefined ? "" : x);
      return [nim, p.nama, p.kelas, p.prodi, `${r.sum.pblDone}/${r.sum.pblTotal}`, r.sum.casesComplete, `${r.sum.pjblDone}/6`, v(r.sum.quizBest), v(r.parts.pbl), v(r.parts.pjbl), v(r.akhir), r.akhir === null ? "" : r.huruf, v(r.sum.attitude.overall), v(r.sum.pre), v(r.sum.post), v(r.sum.gain), r.sum.gain === null ? "" : C.nGainCategory(r.sum.gain), App.modulCompleteness(App.mergeState(stu.data).modul).done + "/" + App.modulCompleteness({}).total, v(C.mean(App.observationsFor(nim).map((o) => App.obsScore(o).pct))), g.catatan || ""];
    });
    App.download(`rekap-nilai-prakarsa-${App.today()}.csv`, "\ufeff" + C.toCSV([header, ...rows]), "text/csv;charset=utf-8");
    App.toast("Rekap diekspor.");
  };

  App.actions["dosen-feedback"] = (el) => {
    const nim = el.dataset.nim;
    const stu = App.dosen.students[nim];
    const g = gradeOf(nim);
    const r = App.scoresFor(nim);
    const out = {
      app: C.APP_ID,
      type: "feedback",
      version: C.SCHEMA_VERSION,
      at: App.now(),
      nim,
      nama: stu.data.profile.nama,
      pbl: { levels: g.pbl, score: r.parts.pbl },
      pjbl: { levels: g.pjbl, score: r.parts.pjbl },
      kuis: r.sum.quizBest,
      nilaiAkhir: r.akhir,
      huruf: r.akhir === null ? "-" : r.huruf,
      catatan: g.catatan || "",
    };
    App.download(`umpan-balik-${App.slug(nim)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Umpan balik diekspor. Kirim berkas ini ke mahasiswa.");
  };
})();
