/* Studi kasus PBL: lima tahap berurutan dengan jawaban awal permanen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const KAT = { tepat: ["ok", "Tepat"], kurang: ["warn", "Kurang tepat"], tidak: ["", "Tidak tepat"] };

  const findCase = (id) => D.CASES.find((c) => c.id === id);
  const caseState = (id) => (App.state.pbl[id] = App.state.pbl[id] || { attempts: [] });
  const fk = (id, n) => `pbl:${id}:${n}`;

  App.pages.pbl = function (caseId) {
    if (caseId) return casePage(caseId);
    const rows = D.CASES.map((cs, i) => {
      const done = C.countDone(App.caseDone(App.state.pbl[cs.id]), 5);
      return `<li><a class="index-row" href="#/pbl/${cs.id}">
        <span class="index-no">${String(i + 1).padStart(2, "0")}</span>
        <span class="index-body"><strong>${esc(cs.judul)}</strong><span class="muted">${esc(cs.ringkas)}</span>
          <span class="index-tags">${esc(cs.tema)} · ${esc(cs.fase)} · ${App.silaChips(cs.silaKunci)}</span></span>
        <span class="index-status"><span class="segs" role="img" aria-label="${done} dari 5 sintaks">${[1, 2, 3, 4, 5].map((n) => `<i style="--k:${n}" class="${n <= done ? "on" : ""}"></i>`).join("")}</span>
          <span class="small muted">${done === 5 ? "Tuntas" : done + "/5 sintaks"}</span></span></a></li>`;
    }).join("");
    return `<div class="page-head"><h1>Studi Kasus PBL</h1>
      <p>Pilih kasus konflik kecil di kelas. Setiap kasus diselesaikan melalui lima sintaks PBL secara berurutan—tahap berikutnya terbuka setelah tahap sebelumnya selesai.</p></div>
      <p class="note">Kerjakan sebagai siswa SD, sambil memperhatikan kotak “Peran guru” di setiap tahap—itulah yang akan Anda fasilitasi saat mengajar.</p>
      <ol class="index-list">${rows}</ol>`;
  };

  function casePage(id) {
    const cs = findCase(id);
    if (!cs) return App.pages.notfound();
    const st = App.state.pbl[id] || {};
    const access = C.stageAccess(5, App.caseDone(st));
    const cur = App.pickStage(5, access, App.ui.pblStage[id]);
    App.ui.pblStage[id] = cur;
    const panel = [null, stage1, stage2, stage3, stage4, stage5][cur](cs, st);
    return `<p class="breadcrumb"><a href="#/pbl">Studi Kasus PBL</a> / ${esc(cs.judul)}</p>
      <div class="page-head"><h1>${esc(cs.judul)}</h1><p class="row"><span class="chip info">${esc(cs.fase)}</span><span class="chip">${esc(cs.tema)}</span></p></div>
      <div class="desk">
        <aside class="desk-side">
          <section class="case-reader" aria-labelledby="case-title">
            <div class="row-between"><h2 id="case-title" class="panel-title">Kasus</h2>${App.speakBtn("case-text")}</div>
            <div id="case-text">${cs.narasi.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          </section>
          <details><summary>Tokoh & pertanyaan pemantik</summary>
            <p><strong>Tokoh:</strong> ${cs.tokoh.map(esc).join(", ")}</p>
            <ul>${cs.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>
        </aside>
        <div class="desk-main">
          ${App.stepper(D.PBL_SYNTAX, access, cur, "pbl-stage", id)}
          <section class="card accent" aria-labelledby="stage-title">${App.stageIntro(D.PBL_SYNTAX, cur, 5, "PBL")}${panel}</section>
        </div>
      </div>`;
  }

  function nextBtn(cs, n) {
    return n < 5 ? `<button type="button" class="btn" data-action="pbl-stage" data-id="${cs.id}" data-stage="${n + 1}">Lanjut ke tahap ${n + 1} →</button>` : "";
  }

  function stage1(cs, st) {
    if (st.s1) {
      return `<div class="alert alert-ok"><p><strong>Jawaban awal terkunci</strong> (${C.formatDate(st.s1.at)}). Jejak berpikir awal dipertahankan; perbaikan dilakukan di tahap 5.</p></div>
        <h3>Rumusan masalah</h3><div class="locked-answer">${esc(st.s1.rumusan)}</div>
        <h3 style="margin-top:12px">Pihak terlibat & perasaannya</h3><div class="locked-answer">${esc(st.s1.pihak)}</div>
        <p style="margin-top:14px">${nextBtn(cs, 1)}</p>`;
    }
    const k = fk(cs.id, 1);
    return `<form data-handler="pbl1" data-form="${k}" data-id="${cs.id}">
      ${App.textarea("rumusan", "Rumuskan masalah utama dalam kasus ini dengan kalimat Anda sendiri", App.val(k, "rumusan"), { required: true, hint: "Minimal 10 kata. Jawaban awal akan dikunci permanen setelah dikirim." })}
      ${App.textarea("pihak", "Siapa saja yang terlibat dan bagaimana perasaan mereka?", App.val(k, "pihak"), { required: true, rows: 3 })}
      <button class="btn" type="submit">Kirim jawaban awal</button></form>`;
  }

  function stage2(cs, st) {
    const k = fk(cs.id, 2);
    const s = st.s2 || {};
    let feedback = "";
    if (st.s2) {
      const chosen = new Set(s.sila);
      const kunci = new Set(cs.silaKunci);
      const hit = cs.silaKunci.filter((n) => chosen.has(n));
      const miss = cs.silaKunci.filter((n) => !chosen.has(n));
      const extra = s.sila.filter((n) => !kunci.has(n));
      feedback = `<div class="alert ${miss.length ? "alert-warn" : "alert-ok"}" style="margin-top:14px">
        <p><strong>Umpan balik:</strong> ${hit.length}/${cs.silaKunci.length} sila kunci teridentifikasi.
        ${miss.length ? `Pertimbangkan juga sila ${miss.join(", ")}.` : ""} ${extra.length ? `Sila ${extra.join(", ")} bisa relevan jika alasannya kuat.` : ""}</p>
        <p class="small">${esc(cs.penjelasanSila)}</p></div><p>${nextBtn(cs, 2)}</p>`;
    }
    return `<form data-handler="pbl2" data-form="${k}" data-id="${cs.id}">
      ${App.silaChecks("sila", s.sila, "Sila Pancasila yang berkaitan dengan masalah ini")}
      ${App.textarea("alasan", "Mengapa sila tersebut berkaitan?", App.val(k, "alasan", s.alasan), { required: true, rows: 3 })}
      ${App.textarea("pertanyaan", "Pertanyaan penyelidikan kelompok (satu per baris)", App.val(k, "pertanyaan", s.pertanyaan && s.pertanyaan.join("\n")), { required: true, hint: "Minimal 2 pertanyaan, mis. “Mengapa Bayu tidak mau piket?”" })}
      ${App.textarea("peran", "Pembagian peran dalam kelompok (opsional)", App.val(k, "peran", s.peran), { rows: 2, placeholder: "Ketua, pencatat, penyaji, pencari informasi" })}
      <button class="btn" type="submit">${st.s2 ? "Perbarui" : "Simpan & lihat umpan balik"}</button></form>${feedback}`;
  }

  function stage3(cs, st) {
    const k = fk(cs.id, 3);
    const s = st.s3 || {};
    const attempts = st.attempts || [];
    const last = attempts[attempts.length - 1];
    const tried = new Set(attempts);
    const options = cs.opsi
      .map((o) => {
        let cls = "";
        if (st.s3 && o.kategori === "tepat") cls = "correct";
        else if (tried.has(o.id) && o.kategori !== "tepat") cls = "wrong";
        const fb =
          tried.has(o.id) || st.s3
            ? `<div class="small" style="margin-top:6px"><span class="chip ${KAT[o.kategori][0]}">${KAT[o.kategori][1]}</span> ${esc(o.umpanBalik)}</div>`
            : "";
        return `<label class="option ${cls}"><input type="radio" name="pilihan" value="${o.id}" ${(s.pilihan || last) === o.id ? "checked" : ""} required>
          <span><strong>${o.id.toUpperCase()}.</strong> ${esc(o.teks)}${fb}</span></label>`;
      })
      .join("");
    const status = st.s3
      ? `<div class="alert alert-ok"><p>Solusi tepat ditemukan dalam ${attempts.length} percobaan${s.firstCorrect ? " (langsung tepat pada percobaan pertama)" : ""}.</p></div><p>${nextBtn(cs, 3)}</p>`
      : attempts.length
        ? `<div class="alert alert-warn" role="status"><p>Pilihan terakhir belum tepat. Baca umpan baliknya, tinjau kembali fakta kasus, lalu coba lagi.</p></div>`
        : "";
    return `${status}<form data-handler="pbl3" data-form="${k}" data-id="${cs.id}">
      ${App.textarea("fakta", "Fakta penting dari kasus yang menjadi bahan pertimbangan", App.val(k, "fakta", s.fakta), { required: true, rows: 3 })}
      <fieldset><legend>Pilih alternatif solusi yang paling sesuai nilai Pancasila</legend>${options}</fieldset>
      ${App.textarea("alasan", "Alasan memilih solusi tersebut", App.val(k, "alasan", s.alasan), { required: true, rows: 3 })}
      <button class="btn" type="submit">${st.s3 ? "Perbarui alasan" : "Periksa pilihan"}</button></form>`;
  }

  function stage4(cs, st) {
    const k = fk(cs.id, 4);
    const s = st.s4 || {};
    const proj = D.PROJECTS.find((p) => p.id === cs.proyek);
    const cta = st.s4
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Solusi tersaji.</strong> Wujudkan solusi ini sebagai aksi nyata melalui proyek PjBL
          “${esc(proj.judul)}”.</p><div class="row">${nextBtn(cs, 4)}<button type="button" class="btn btn-secondary" data-action="to-project" data-id="${cs.id}">Jadikan proyek PjBL →</button></div></div>`
      : "";
    return `<p class="small muted">Susun argumen dengan struktur Klaim–Bukti–Penalaran (CER). Kontraargumen tidak wajib, tetapi menguatkan argumen.</p>
      <form data-handler="pbl4" data-form="${k}" data-id="${cs.id}">
      ${App.textarea("klaim", "Klaim — solusi yang kelompok usulkan", App.val(k, "klaim", s.klaim), { required: true, rows: 2 })}
      ${App.textarea("bukti", "Bukti — fakta dari kasus yang mendukung", App.val(k, "bukti", s.bukti), { required: true, rows: 3 })}
      ${App.textarea("penalaran", "Penalaran — kaitan solusi dengan nilai Pancasila", App.val(k, "penalaran", s.penalaran), { required: true, rows: 3 })}
      ${App.textarea("kontra", "Kontraargumen & tanggapan (opsional)", App.val(k, "kontra", s.kontra), { rows: 2 })}
      ${App.textarea("rencana", "Rencana aksi nyata", App.val(k, "rencana", s.rencana), { required: true, rows: 3, hint: "Rencana ini dapat dilanjutkan menjadi proyek PjBL." })}
      <button class="btn" type="submit">${st.s4 ? "Perbarui" : "Sajikan solusi"}</button></form>${cta}`;
  }

  App.renderDiff = function (before, after) {
    const segs = C.diffWords(before, after);
    const sum = C.summarizeDiff(segs);
    const html = segs.map((s) => (s.op === "insert" ? `<ins>${esc(s.text)}</ins>` : s.op === "delete" ? `<del>${esc(s.text)}</del>` : esc(s.text))).join("");
    return `<div class="diff" aria-label="Perbandingan jawaban awal dan revisi">${html || "<span class='muted'>(kosong)</span>"}</div>
      <p class="small muted">+${sum.added} kata ditambahkan · −${sum.removed} kata dihapus · ${Math.round(sum.changeRatio * 100)}% berubah</p>`;
  };

  const CEK = ["Saya meninjau ulang fakta kasus sebelum merevisi", "Saya mempertimbangkan umpan balik pilihan solusi", "Saya mengaitkan revisi dengan nilai Pancasila", "Saya mendengarkan pendapat anggota kelompok"];

  function stage5(cs, st) {
    const k = fk(cs.id, 5);
    const s = st.s5 || {};
    const awal = st.s1 ? st.s1.rumusan : "";
    const revisi = App.val(k, "revisi", s.revisi, awal);
    const done = st.s5
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Kasus tuntas!</strong> Lanjutkan ke proyek atau refleksi akhir.</p>
          <div class="row"><button type="button" class="btn btn-secondary" data-action="to-project" data-id="${cs.id}">Ke proyek PjBL</button><a class="btn btn-ghost" href="#/refleksi">Isi refleksi</a></div></div>`
      : "";
    const cek = new Set(s.cek || []);
    return `<h3>Jawaban awal (terkunci)</h3><div class="locked-answer">${esc(awal)}</div>
      <form data-handler="pbl5" data-form="${k}" data-id="${cs.id}" style="margin-top:14px">
      ${App.textarea("revisi", "Revisi rumusan masalah & solusi setelah penyelidikan", revisi, { required: true, rows: 4, hint: "Revisi disimpan sebagai versi baru; jawaban awal tetap utuh." })}
      <h3>Perbedaan dengan jawaban awal</h3><div id="diff-preview">${App.renderDiff(awal, revisi)}</div>
      ${App.textarea("alasan", "Mengapa Anda mengubah (atau tidak mengubah) jawaban?", App.val(k, "alasan", s.alasan), { required: true, rows: 3, hint: "Minimal 5 kata." })}
      <fieldset><legend>Periksa proses pemecahan masalah</legend>${CEK.map((c, i) => `<label class="check"><input type="checkbox" name="cek" value="${i}" ${cek.has(i) ? "checked" : ""}><span>${esc(c)}</span></label>`).join("")}</fieldset>
      <button class="btn" type="submit">${st.s5 ? "Perbarui evaluasi" : "Simpan evaluasi"}</button></form>${done}`;
  }
  App.PBL_CHECKS = CEK;

  // ---------- Handler ----------
  function str(fd, name) {
    return String(fd.get(name) || "").trim();
  }
  function goStage(id, n) {
    App.ui.pblStage[id] = n;
    App.render({ focusSel: "#stage-title", swap: ".desk-main > .card" });
  }

  App.actions["pbl-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));

  App.forms.pbl1 = function (form, fd) {
    const id = form.dataset.id;
    const st = caseState(id);
    if (st.s1) return App.toast("Jawaban awal sudah terkunci.", true);
    const rumusan = str(fd, "rumusan");
    const pihak = str(fd, "pihak");
    if (C.wordCount(rumusan) < 10) return App.toast("Rumusan masalah minimal 10 kata.", true);
    if (!pihak) return App.toast("Isi pihak yang terlibat.", true);
    if (!window.confirm("Jawaban awal akan dikunci permanen dan tidak dapat diubah. Kirim sekarang?")) return;
    st.s1 = { rumusan, pihak, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Jawaban awal tersimpan dan dikunci.");
    goStage(id, 2);
  };

  App.forms.pbl2 = function (form, fd) {
    const id = form.dataset.id;
    const sila = fd.getAll("sila").map(Number);
    const alasan = str(fd, "alasan");
    const pertanyaan = App.lines(fd.get("pertanyaan"));
    if (!sila.length) return App.toast("Pilih minimal satu sila.", true);
    if (!alasan) return App.toast("Jelaskan alasan keterkaitan sila.", true);
    if (pertanyaan.length < 2) return App.toast("Tulis minimal 2 pertanyaan penyelidikan (satu per baris).", true);
    caseState(id).s2 = { sila, alasan, pertanyaan, peran: str(fd, "peran"), at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Tersimpan. Baca umpan baliknya.");
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.pbl3 = function (form, fd) {
    const id = form.dataset.id;
    const cs = findCase(id);
    const st = caseState(id);
    const pilihan = str(fd, "pilihan");
    const fakta = str(fd, "fakta");
    const alasan = str(fd, "alasan");
    if (!fakta || !alasan) return App.toast("Isi fakta dan alasan terlebih dahulu.", true);
    const opt = cs.opsi.find((o) => o.id === pilihan);
    if (!opt) return App.toast("Pilih salah satu solusi.", true);
    if (st.s3) {
      Object.assign(st.s3, { fakta, alasan });
    } else {
      st.attempts = st.attempts || [];
      st.attempts.push(pilihan);
      if (opt.kategori === "tepat") {
        st.s3 = { fakta, alasan, pilihan, firstCorrect: st.attempts.length === 1, at: App.now() };
        App.clearDraft(form.dataset.form);
        App.toast("Tepat! Solusi tersimpan.");
      } else {
        App.toast(opt.kategori === "kurang" ? "Kurang tepat. Baca umpan baliknya." : "Belum tepat. Baca umpan baliknya.", true);
      }
    }
    App.save();
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.pbl4 = function (form, fd) {
    const id = form.dataset.id;
    const data = { klaim: str(fd, "klaim"), bukti: str(fd, "bukti"), penalaran: str(fd, "penalaran"), kontra: str(fd, "kontra"), rencana: str(fd, "rencana") };
    if (!data.klaim || !data.bukti || !data.penalaran || !data.rencana) return App.toast("Klaim, bukti, penalaran, dan rencana aksi wajib diisi.", true);
    caseState(id).s4 = Object.assign(data, { at: App.now() });
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Solusi tersaji.");
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.pbl5 = function (form, fd) {
    const id = form.dataset.id;
    const st = caseState(id);
    const revisi = str(fd, "revisi");
    const alasan = str(fd, "alasan");
    if (!revisi) return App.toast("Revisi tidak boleh kosong.", true);
    if (C.wordCount(alasan) < 5) return App.toast("Alasan perubahan minimal 5 kata.", true);
    const sum = C.summarizeDiff(C.diffWords(st.s1.rumusan, revisi));
    st.s5 = { revisi, alasan, cek: fd.getAll("cek").map(Number), diff: sum, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Evaluasi tersimpan. Kasus tuntas!");
    App.render({ focusSel: "#stage-title" });
  };

  App.actions["to-project"] = function (el) {
    const cs = findCase(el.dataset.id);
    const pj = App.state.pjbl;
    pj.active = cs.proyek;
    const p = (pj.projects[cs.proyek] = pj.projects[cs.proyek] || { checklist: {}, jurnal: [], jadwal: [] });
    if (!p.sourceCase) p.sourceCase = cs.id;
    App.save();
    location.hash = "#/pjbl";
  };

  // Pratinjau diff langsung saat mengetik revisi.
  App.onDraftInput = function (el) {
    const form = el.closest("form");
    if (form && form.dataset.handler === "pbl5" && el.name === "revisi") {
      const st = App.state.pbl[form.dataset.id];
      const box = document.getElementById("diff-preview");
      if (st && st.s1 && box) box.innerHTML = App.renderDiff(st.s1.rumusan, el.value);
    }
  };
})();
