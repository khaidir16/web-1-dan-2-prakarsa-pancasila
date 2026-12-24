/* Penyusun Modul Ajar PBL–PjBL terpadu: isi otomatis, kelengkapan, cetak, dan unduh .doc. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;
  const FK = "modul";

  const TEXT_FIELDS = ["penyusun", "sekolah", "alokasi", "tujuan", "pemahaman", "pemantik", "sarana", "pendahuluan", "penutup", "asesmenDiagnostik", "asesmenFormatif", "asesmenSumatif", "pengayaan", "remedial"];
  const PBL_KEYS = D.PBL_SYNTAX.map((s) => "pbl" + s.n);
  const PJBL_KEYS = D.PJBL_SYNTAX.map((s) => "pjbl" + s.n);

  const faseOf = (kelas) => (Number(kelas) <= 2 ? "A" : Number(kelas) <= 4 ? "B" : "C");
  const cpOf = (kelas) => D.CP.poin[{ A: 0, B: 1, C: 2 }[faseOf(kelas)]];

  /** Draf (belum disimpan) diutamakan agar ketikan tidak hilang saat halaman dirender ulang. */
  function v(name) {
    const d = App.draft(FK, name);
    if (d !== undefined) return d;
    const m = App.state.modul[name];
    return m === undefined || m === null ? "" : m;
  }

  App.modulCompleteness = function (m) {
    const checks = [
      ["Identitas (penyusun & kelas)", m.penyusun && m.kelas],
      ["Kasus & proyek", m.caseId && m.projectId],
      ["Tujuan pembelajaran", App.lines(m.tujuan).length > 0],
      ["Pertanyaan pemantik", App.lines(m.pemantik).length > 0],
      ["Kegiatan pendahuluan", String(m.pendahuluan || "").trim()],
      ["Langkah PBL (5 sintaks)", PBL_KEYS.every((k) => String(m[k] || "").trim())],
      ["Langkah PjBL (6 sintaks)", PJBL_KEYS.every((k) => String(m[k] || "").trim())],
      ["Kegiatan penutup", String(m.penutup || "").trim()],
      ["Asesmen (diagnostik, formatif, sumatif)", m.asesmenDiagnostik && m.asesmenFormatif && m.asesmenSumatif],
      ["Pengayaan & remedial", m.pengayaan && m.remedial],
    ].map(([label, ok]) => ({ label, ok: Boolean(ok) }));
    return { checks, done: checks.filter((c) => c.ok).length, total: checks.length };
  };

  App.pages.modul = function () {
    const m = App.state.modul;
    const caseId = v("caseId") || D.CASES[0].id;
    const cs = D.CASES.find((c) => c.id === caseId) || D.CASES[0];
    const projectId = v("projectId") || cs.proyek;
    const kelas = v("kelas") || "4";
    const profil = new Set(Array.isArray(m.profil) ? m.profil : []);
    const comp = App.modulCompleteness(m);
    const ta = (name, label, opts) => App.textarea(name, label, v(name), Object.assign({ rows: 3 }, opts || {}));
    const opt = (val, cur, label) => `<option value="${esc(val)}" ${String(val) === String(cur) ? "selected" : ""}>${esc(label)}</option>`;
    return `<div class="page-head"><h1>Penyusun Modul Ajar</h1>
      <p>Rancang modul ajar Pendidikan Pancasila dengan model PBL–PjBL terpadu. Gunakan “Isi otomatis” sebagai titik awal, lalu sesuaikan dengan kelas tempat Anda praktik mengajar.</p></div>
      <div class="grid grid-2">
        <section class="card"><h2>Kelengkapan komponen</h2><p class="small muted">${comp.done}/${comp.total} komponen${m.savedAt ? " · disimpan " + App.C.formatDate(m.savedAt) : " · belum disimpan"}</p>
          ${App.progressBar(comp.done, comp.total, "Kelengkapan modul")}
          <ul class="small" style="list-style:none;padding-left:0;margin-top:10px">${comp.checks.map((c) => `<li><span class="tick ${c.ok ? "on" : ""}" aria-hidden="true"></span><span class="sr-only">${c.ok ? "Lengkap:" : "Belum:"}</span> ${esc(c.label)}</li>`).join("")}</ul></section>
        <section class="card"><h2>Ekspor</h2><p class="small muted">Dokumen memuat modul ajar lengkap beserta lampiran LKPD PBL, LKPD PjBL, dan rubrik penilaian proyek. Isian disimpan otomatis sebelum diekspor.</p>
          <div class="row"><button type="button" class="btn" data-action="modul-doc">Unduh .doc (Word)</button><button type="button" class="btn btn-secondary" data-action="modul-print">Cetak / PDF</button></div></section>
      </div>
      <form class="card" data-handler="modul" data-form="${FK}" id="modul-form" style="margin-top:16px">
        <h2>A. Informasi umum</h2>
        <div class="grid grid-2">
          ${App.input("penyusun", "Nama penyusun", v("penyusun") || App.state.profile.nama, { required: true })}
          ${App.input("sekolah", "Satuan pendidikan (sekolah tempat praktik)", v("sekolah"), { placeholder: "mis. SD Negeri 1 …" })}
          <div class="field"><label for="md-kelas">Kelas</label><select id="md-kelas" name="kelas" data-draft>${[1, 2, 3, 4, 5, 6].map((k) => opt(k, kelas, "Kelas " + k + " (Fase " + faseOf(k) + ")")).join("")}</select></div>
          <div class="field"><label for="md-sem">Semester</label><select id="md-sem" name="semester" data-draft>${opt(1, v("semester") || 1, "Ganjil")}${opt(2, v("semester"), "Genap")}</select></div>
          <div class="field"><label for="md-case">Kasus PBL</label><select id="md-case" name="caseId" data-draft>${D.CASES.map((c) => opt(c.id, caseId, c.judul)).join("")}</select></div>
          <div class="field"><label for="md-proj">Proyek PjBL</label><select id="md-proj" name="projectId" data-draft>${D.PROJECTS.map((p) => opt(p.id, projectId, p.judul)).join("")}</select></div>
        </div>
        ${ta("alokasi", "Alokasi waktu", { rows: 2 })}
        <fieldset><legend>Dimensi Profil Pelajar Pancasila yang dikembangkan</legend>${D.DIMENSIONS.map((d) => `<label class="check"><input type="checkbox" name="profil" value="${d.id}" ${profil.has(d.id) ? "checked" : ""}><span>${esc(d.label)}</span></label>`).join("")}</fieldset>
        ${ta("sarana", "Sarana dan prasarana", { rows: 2 })}
        <div class="row" style="margin-bottom:14px"><button type="button" class="btn btn-secondary" data-action="modul-auto">Isi otomatis dari kasus & proyek terpilih</button></div>
        <h2>B. Komponen inti</h2>
        <p class="small"><strong>Capaian pembelajaran (Fase ${faseOf(kelas)}):</strong> ${esc(cpOf(kelas))}</p>
        ${ta("tujuan", "Tujuan pembelajaran (satu per baris)", { required: true, rows: 4 })}
        ${ta("pemahaman", "Pemahaman bermakna", { rows: 2 })}
        ${ta("pemantik", "Pertanyaan pemantik (satu per baris)", { rows: 3 })}
        <h3>Kegiatan pembelajaran</h3>
        ${ta("pendahuluan", "Pendahuluan")}
        <fieldset><legend>Inti — sintaks PBL</legend>${D.PBL_SYNTAX.map((s) => ta("pbl" + s.n, s.n + ". " + s.nama)).join("")}</fieldset>
        <fieldset><legend>Inti — sintaks PjBL</legend>${D.PJBL_SYNTAX.map((s) => ta("pjbl" + s.n, s.n + ". " + s.nama)).join("")}</fieldset>
        ${ta("penutup", "Penutup")}
        <h3>Asesmen</h3>
        ${ta("asesmenDiagnostik", "Asesmen diagnostik", { rows: 2 })}${ta("asesmenFormatif", "Asesmen formatif", { rows: 2 })}${ta("asesmenSumatif", "Asesmen sumatif", { rows: 2 })}
        <div class="grid grid-2">${ta("pengayaan", "Pengayaan", { rows: 2 })}${ta("remedial", "Remedial", { rows: 2 })}</div>
        <button class="btn" type="submit">Simpan modul ajar</button>
      </form>`;
  };

  function collect(form) {
    const fd = new FormData(form);
    const out = {};
    for (const k of [...TEXT_FIELDS, ...PBL_KEYS, ...PJBL_KEYS]) out[k] = String(fd.get(k) || "").trim();
    out.kelas = String(fd.get("kelas") || "4");
    out.semester = String(fd.get("semester") || "1");
    out.caseId = String(fd.get("caseId") || "");
    out.projectId = String(fd.get("projectId") || "");
    out.profil = fd.getAll("profil");
    return out;
  }

  function persist(form) {
    App.state.modul = Object.assign(collect(form), { savedAt: App.now() });
    App.clearDraft(FK);
    App.save();
  }

  App.forms.modul = function (form) {
    const data = collect(form);
    if (!data.penyusun) return App.toast("Nama penyusun wajib diisi.", true);
    if (!App.lines(data.tujuan).length) return App.toast("Tuliskan minimal satu tujuan pembelajaran.", true);
    persist(form);
    App.toast("Modul ajar tersimpan.");
    App.render();
  };

  function autoContent(cs, pr) {
    const sila = cs.silaKunci.map((n) => "ke-" + n).join(", ");
    const tahap4 = pr.tugas.filter((t) => t.tahap === 4).map((t) => t.teks.toLowerCase());
    const profil = ["gotong", "kritis"];
    if (cs.silaKunci.includes(3) || pr.sila.includes(3)) profil.push("bineka");
    if (cs.silaKunci.includes(1) || pr.sila.includes(1)) profil.push("iman");
    return Object.assign({}, D.MODUL_DEFAULT, {
      profil,
      tujuan: [
        `Melalui pengamatan kasus “${cs.judul}”, peserta didik dapat merumuskan masalah dengan kalimat sendiri.`,
        `Melalui diskusi kelompok, peserta didik dapat mengaitkan masalah dengan nilai Pancasila sila ${sila}.`,
        `Melalui penyelidikan, peserta didik dapat memilih dan menyajikan solusi yang sesuai nilai Pancasila beserta alasannya.`,
        `Melalui proyek “${pr.judul}”, peserta didik dapat bergotong royong mewujudkan solusi menjadi aksi nyata.`,
      ].join("\n"),
      pemahaman: "Nilai-nilai Pancasila menjadi pedoman untuk menyelesaikan masalah sehari-hari secara adil dan bermusyawarah, lalu diwujudkan melalui aksi gotong royong.",
      pemantik: cs.pemantik.join("\n"),
      pendahuluan: "Guru membuka dengan salam dan doa, memeriksa kehadiran, melakukan apersepsi tentang pengalaman siswa di kelas, menyampaikan tujuan pembelajaran, dan mengajukan pertanyaan pemantik.",
      pbl1: `Guru menyajikan kasus “${cs.judul}” (dibacakan/ditayangkan). Siswa mengamati dan merumuskan masalah: ${cs.ringkas}`,
      pbl2: `Guru membentuk kelompok 4–5 siswa dan membagikan LKPD PBL. Siswa mengaitkan masalah dengan sila ${sila} serta menyusun pertanyaan penyelidikan.`,
      pbl3: `Guru membimbing kelompok mengumpulkan fakta dari kasus dan menimbang ${cs.opsi.length} alternatif solusi tanpa memberikan jawaban secara langsung.`,
      pbl4: "Setiap kelompok menyajikan solusi dengan pola pendapat–bukti–alasan beserta rencana aksi; kelompok lain menanggapi dengan santun.",
      pbl5: `Guru dan siswa merefleksikan proses pemecahan masalah, siswa memperbaiki jawaban awal, dan guru menguatkan nilai sila ${sila}.`,
      pjbl1: `Guru mengajukan pertanyaan mendasar: “${pr.pertanyaan}”`,
      pjbl2: `Siswa merancang proyek: tujuan, produk (${pr.produk.replace(/\.$/, "")}), alat dan bahan, serta pembagian peran secara adil.`,
      pjbl3: `Siswa menyusun jadwal ${pr.tugas.length} kegiatan beserta penanggung jawabnya.`,
      pjbl4: `Guru memantau pelaksanaan melalui checklist dan jurnal harian. Kegiatan utama: ${tahap4.join("; ")}.`,
      pjbl5: `Kelompok memamerkan hasil dan memeriksa indikator keberhasilan: ${pr.indikator.join("; ")}.`,
      pjbl6: "Siswa merefleksikan pengalaman proyek, kendala yang dihadapi, dan nilai Pancasila yang paling dirasakan.",
      penutup: "Guru bersama siswa menyimpulkan pembelajaran, melakukan refleksi, memberikan umpan balik, dan menyampaikan tindak lanjut.",
    });
  }

  App.actions["modul-auto"] = function () {
    const form = document.getElementById("modul-form");
    const cur = collect(form);
    const filled = [...PBL_KEYS, ...PJBL_KEYS, "tujuan"].some((k) => cur[k]);
    if (filled && !window.confirm("Isian tujuan, pemantik, langkah, dan asesmen akan diganti dengan isi otomatis. Lanjutkan?")) return;
    const cs = D.CASES.find((c) => c.id === cur.caseId) || D.CASES[0];
    const pr = D.PROJECTS.find((p) => p.id === cur.projectId) || D.PROJECTS[0];
    App.state.modul = Object.assign(cur, autoContent(cs, pr), { penyusun: cur.penyusun || App.state.profile.nama, sekolah: cur.sekolah, kelas: cur.kelas, semester: cur.semester, savedAt: App.now() });
    App.clearDraft(FK);
    App.save();
    App.toast("Modul terisi otomatis. Sesuaikan dengan kelas Anda.");
    App.render();
  };

  const row = (label, value) => `<tr><th style="width:30%;text-align:left">${esc(label)}</th><td>${esc(value || "-")}</td></tr>`;
  const list = (text) => {
    const items = App.lines(text);
    return items.length ? `<ol>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : "<p>-</p>";
  };

  /** HTML modul ajar lengkap (dipakai untuk .doc, cetak, dan tampilan dosen). */
  App.modulHTML = function (m, withAttachments) {
    const cs = D.CASES.find((c) => c.id === m.caseId) || D.CASES[0];
    const pr = D.PROJECTS.find((p) => p.id === m.projectId) || D.PROJECTS[0];
    const profil = D.DIMENSIONS.filter((d) => (m.profil || []).includes(d.id)).map((d) => d.label).join("; ");
    const steps = [
      ["Pendahuluan", m.pendahuluan],
      ...D.PBL_SYNTAX.map((s) => ["PBL " + s.n + ". " + s.nama, m["pbl" + s.n]]),
      ...D.PJBL_SYNTAX.map((s) => ["PjBL " + s.n + ". " + s.nama, m["pjbl" + s.n]]),
      ["Penutup", m.penutup],
    ];
    const rubrik = `<table><thead><tr><th>Kriteria</th>${D.RUBRIC_PJBL[0].levels.map((l) => `<th>${l.score}</th>`).join("")}</tr></thead><tbody>${D.RUBRIC_PJBL.map(
      (c) => `<tr><td><strong>${esc(c.judul)}</strong></td>${c.levels.map((l) => `<td>${esc(l.descriptor)}</td>`).join("")}</tr>`
    ).join("")}</tbody></table>`;
    const brk = '<div style="page-break-before:always"></div>';
    return `<div class="lkpd">
      <h1>MODUL AJAR PENDIDIKAN PANCASILA</h1>
      <p class="sub">Model Problem-Based Learning–Project-Based Learning Terpadu<br><strong>${esc(cs.judul)} · ${esc(pr.judul)}</strong></p>
      <h2>A. Informasi Umum</h2>
      <table><tbody>${row("Penyusun", m.penyusun)}${row("Satuan pendidikan", m.sekolah)}${row("Kelas / fase", m.kelas ? "Kelas " + m.kelas + " / Fase " + faseOf(m.kelas) : "")}
      ${row("Semester", m.semester === "2" ? "Genap" : "Ganjil")}${row("Alokasi waktu", m.alokasi)}${row("Model pembelajaran", "PBL (5 sintaks) terpadu dengan PjBL (6 sintaks)")}
      ${row("Profil Pelajar Pancasila", profil)}${row("Sarana dan prasarana", m.sarana)}</tbody></table>
      <h2>B. Komponen Inti</h2>
      <p><strong>Capaian pembelajaran:</strong> ${esc(cpOf(m.kelas || 4))}</p>
      <p><strong>Tujuan pembelajaran:</strong></p>${list(m.tujuan)}
      <p><strong>Pemahaman bermakna:</strong> ${esc(m.pemahaman || "-")}</p>
      <p><strong>Pertanyaan pemantik:</strong></p>${list(m.pemantik)}
      <p><strong>Kegiatan pembelajaran:</strong></p>
      <table><thead><tr><th style="width:32%">Tahap</th><th>Kegiatan</th></tr></thead><tbody>${steps.map(([t, k]) => `<tr><td>${esc(t)}</td><td>${esc(k || "-")}</td></tr>`).join("")}</tbody></table>
      <p><strong>Asesmen:</strong></p>
      <table><tbody>${row("Diagnostik", m.asesmenDiagnostik)}${row("Formatif", m.asesmenFormatif)}${row("Sumatif", m.asesmenSumatif)}</tbody></table>
      <p><strong>Pengayaan:</strong> ${esc(m.pengayaan || "-")}</p>
      <p><strong>Remedial:</strong> ${esc(m.remedial || "-")}</p>
      ${withAttachments ? `${brk}<h2>Lampiran 1. Rubrik Penilaian Proyek (skala 0–4)</h2>${rubrik}</div>${brk}${App.lkpdFor("pbl", cs.id, false)}${brk}${App.lkpdFor("pjbl", pr.id, false)}` : "</div>"}`;
  };

  function exportReady() {
    const form = document.getElementById("modul-form");
    if (form) persist(form);
    const m = App.state.modul;
    if (!m.caseId) {
      App.toast("Lengkapi dan simpan modul terlebih dahulu.", true);
      return null;
    }
    return m;
  }

  App.actions["modul-doc"] = () => {
    const m = exportReady();
    if (!m) return;
    App.downloadDoc("Modul-Ajar-PBL-PjBL-" + App.slug(m.penyusun || App.state.profile.nama), App.modulHTML(m, true));
    App.toast("Modul ajar diunduh.");
    App.render();
  };
  App.actions["modul-print"] = () => {
    const m = exportReady();
    if (m) App.printHTML(App.modulHTML(m, true));
  };
})();
