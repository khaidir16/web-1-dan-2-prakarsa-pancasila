/* Proyek PjBL: enam tahap dengan jadwal, checklist, dan jurnal kegiatan. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const findProject = (id) => D.PROJECTS.find((p) => p.id === id);
  const projState = (id) => {
    const all = App.state.pjbl.projects;
    const p = (all[id] = all[id] || {});
    p.checklist = p.checklist || {};
    p.jurnal = p.jurnal || [];
    p.jadwal = p.jadwal || [];
    return p;
  };
  const fk = (id, n) => `pjbl:${id}:${n}`;
  const str = (fd, n) => String(fd.get(n) || "").trim();
  App.monitorReady = (proj, p) => {
    const checked = proj.tugas.filter((t) => p.checklist[t.id]).length;
    return { checked, total: proj.tugas.length, ok: checked >= Math.ceil(proj.tugas.length / 2) && p.jurnal.length >= 1 };
  };

  App.pages.pjbl = function () {
    const active = findProject(App.state.pjbl.active);
    if (!active) return chooser();
    const p = projState(active.id);
    const access = C.stageAccess(6, App.projDone(p));
    const cur = App.pickStage(6, access, App.ui.pjblStage[active.id]);
    App.ui.pjblStage[active.id] = cur;
    const src = p.sourceCase && D.CASES.find((c) => c.id === p.sourceCase);
    const panel = [null, s1, s2, s3, s4, s5, s6][cur](active, p);
    const done = C.countDone(App.projDone(p), 6);
    return `<p class="breadcrumb"><a href="#/pjbl" data-action="pjbl-change">Proyek PjBL</a> / ${esc(active.judul)}</p>
      <div class="page-head"><h1>${esc(active.judul)}</h1><p>${esc(active.ringkas)}</p></div>
      <div class="desk desk-narrow-side">
        <aside class="desk-side">
          <section class="panel">
            <dl class="facts">
              <div><dt>Produk</dt><dd>${esc(active.produk)}</dd></div>
              <div><dt>Nilai Pancasila</dt><dd>${App.silaChips(active.sila)}</dd></div>
              ${src ? `<div><dt>Berangkat dari kasus</dt><dd><a href="#/pbl/${src.id}">${esc(src.judul)}</a></dd></div>` : ""}
              <div><dt>Progres</dt><dd>${done} dari 6 sintaks</dd></div>
            </dl>
            ${App.stepper(D.PJBL_SYNTAX, access, cur, "pjbl-stage", active.id)}
            <button type="button" class="btn btn-ghost btn-sm" data-action="pjbl-change">Ganti proyek</button>
          </section>
        </aside>
        <div class="desk-main">
          <section class="card gold" aria-labelledby="stage-title">${App.stageIntro(D.PJBL_SYNTAX, cur, 6, "PjBL")}${panel}</section>
        </div>
      </div>`;
  };

  function chooser() {
    const rows = D.PROJECTS.map((pr, i) => {
      const done = C.countDone(App.projDone(App.state.pjbl.projects[pr.id]), 6);
      return `<li><div class="index-row">
        <span class="index-no">${String(i + 1).padStart(2, "0")}</span>
        <span class="index-body"><strong>${esc(pr.judul)}</strong><span class="muted">${esc(pr.ringkas)}</span>
          <span class="index-tags">Produk: ${esc(pr.produk)} · ${App.silaChips(pr.sila)}</span></span>
        <span class="index-status"><span class="segs" role="img" aria-label="${done} dari 6 sintaks">${[1, 2, 3, 4, 5, 6].map((n) => `<i style="--k:${n}" class="${n <= done ? "on" : ""}"></i>`).join("")}</span>
          <button type="button" class="btn btn-sm ${done ? "" : "btn-ghost"}" data-action="pjbl-pick" data-id="${pr.id}">${done ? "Lanjutkan" : "Pilih proyek"}</button></span></div></li>`;
    }).join("");
    return `<div class="page-head"><h1>Proyek PjBL</h1><p>Pilih proyek gotong royong. Proyek idealnya berangkat dari solusi kasus PBL—gunakan tombol “Jadikan proyek PjBL” pada tahap 4 studi kasus.</p></div>
      <p class="note">Jalankan proyek bersama kelompok sebagai simulasi kelas SD; isi jurnal seperti yang akan dilakukan siswa, lalu gunakan LKPD PjBL saat praktik mengajar.</p>
      <ol class="index-list">${rows}</ol>`;
  }

  function nextBtn(id, n) {
    return n < 6 ? `<button type="button" class="btn" data-action="pjbl-stage" data-id="${id}" data-stage="${n + 1}">Lanjut ke tahap ${n + 1} →</button>` : "";
  }
  const savedNote = (x, id, n) => (x ? `<div class="alert alert-ok" style="margin-top:14px"><p>Tersimpan ${C.formatDate(x.at)}.</p>${nextBtn(id, n)}</div>` : "");

  function s1(pr, p) {
    const k = fk(pr.id, 1);
    const x = p.s1 || {};
    const src = p.sourceCase && D.CASES.find((c) => c.id === p.sourceCase);
    const srcState = src && App.state.pbl[src.id];
    const kaitanDefault = src ? `Berangkat dari kasus “${src.judul}”. ${srcState && srcState.s4 ? "Rencana aksi: " + srcState.s4.rencana : ""}`.trim() : "";
    return `<form data-handler="pjbl1" data-form="${k}" data-id="${pr.id}">
      ${App.textarea("pertanyaan", "Pertanyaan mendasar (driving question)", App.val(k, "pertanyaan", x.pertanyaan, pr.pertanyaan), { required: true, rows: 2, hint: "Terbuka, menantang, dan menuntut aksi nyata bersama." })}
      ${App.silaChecks("sila", x.sila || pr.sila, "Nilai Pancasila yang akan dipraktikkan")}
      ${App.textarea("kaitan", "Kaitan proyek dengan masalah nyata di kelas/sekolah", App.val(k, "kaitan", x.kaitan, kaitanDefault), { required: true, rows: 3 })}
      <button class="btn" type="submit">${p.s1 ? "Perbarui" : "Simpan pertanyaan mendasar"}</button></form>${savedNote(p.s1, pr.id, 1)}`;
  }

  function s2(pr, p) {
    const k = fk(pr.id, 2);
    const x = p.s2 || {};
    return `<form data-handler="pjbl2" data-form="${k}" data-id="${pr.id}">
      ${App.textarea("tujuan", "Tujuan proyek", App.val(k, "tujuan", x.tujuan), { required: true, rows: 2 })}
      ${App.textarea("produk", "Produk/hasil yang akan dibuat", App.val(k, "produk", x.produk, pr.produk), { required: true, rows: 2 })}
      ${App.textarea("alat", "Alat dan bahan", App.val(k, "alat", x.alat), { rows: 2 })}
      ${App.textarea("anggota", "Anggota dan peran (satu per baris: Nama - Peran)", App.val(k, "anggota", x.anggota && x.anggota.map((a) => a.nama + " - " + a.peran).join("\n")), { required: true, rows: 4, hint: "Bagi peran secara adil; setiap anggota mendapat tugas." })}
      <button class="btn" type="submit">${p.s2 ? "Perbarui" : "Simpan rancangan"}</button></form>${savedNote(p.s2, pr.id, 2)}`;
  }

  function s3(pr, p) {
    const rows = p.jadwal
      .map(
        (r, i) => `<tr>
        <td><label class="sr-only" for="jd-k-${i}">Kegiatan ${i + 1}</label><input id="jd-k-${i}" type="text" value="${esc(r.kegiatan)}" data-jadwal-idx="${i}" data-key="kegiatan" data-change="jadwal" placeholder="Kegiatan"></td>
        <td><label class="sr-only" for="jd-t-${i}">Tanggal ${i + 1}</label><input id="jd-t-${i}" type="date" value="${esc(r.tanggal)}" data-jadwal-idx="${i}" data-key="tanggal" data-change="jadwal"></td>
        <td><label class="sr-only" for="jd-p-${i}">Penanggung jawab ${i + 1}</label><input id="jd-p-${i}" type="text" value="${esc(r.pj)}" data-jadwal-idx="${i}" data-key="pj" data-change="jadwal" placeholder="Penanggung jawab"></td>
        <td><button type="button" class="btn btn-danger btn-sm" data-action="jadwal-del" data-id="${pr.id}" data-idx="${i}" aria-label="Hapus baris ${i + 1}">✕</button></td></tr>`
      )
      .join("");
    return `<form data-handler="pjbl3" data-id="${pr.id}">
      <div class="table-wrap"><table class="jadwal-table"><thead><tr><th>Kegiatan</th><th>Tanggal</th><th>Penanggung jawab</th><th><span class="sr-only">Aksi</span></th></tr></thead>
      <tbody>${rows || `<tr><td colspan="4" class="muted">Belum ada kegiatan. Tambahkan baris atau isi dari daftar tugas.</td></tr>`}</tbody></table></div>
      <div class="row" style="margin:12px 0"><button type="button" class="btn btn-secondary btn-sm" data-action="jadwal-add" data-id="${pr.id}">+ Tambah baris</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="jadwal-fill" data-id="${pr.id}">Isi dari daftar tugas proyek</button></div>
      <button class="btn" type="submit">${p.s3 ? "Perbarui jadwal" : "Simpan jadwal"}</button></form>${savedNote(p.s3, pr.id, 3)}`;
  }

  function s4(pr, p) {
    const k = fk(pr.id, "jurnal");
    const m = App.monitorReady(pr, p);
    const list = pr.tugas
      .map(
        (t) => `<label class="check"><input type="checkbox" data-change="checklist" data-id="${pr.id}" data-task="${t.id}" id="cl-${t.id}" ${p.checklist[t.id] ? "checked" : ""}>
        <span>${esc(t.teks)} <span class="chip">Tahap ${t.tahap}</span></span></label>`
      )
      .join("");
    const jurnal = p.jurnal.length
      ? `<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Kegiatan</th><th>Nilai Pancasila</th><th>Kendala & solusi</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${p.jurnal
          .map(
            (j) => `<tr><td>${esc(j.tanggal)}</td><td class="pre">${esc(j.kegiatan)}</td><td>${App.silaChips(j.sila)}</td><td class="pre">${esc(j.kendala || "-")}${j.solusi ? "\n→ " + esc(j.solusi) : ""}</td>
          <td><button type="button" class="btn btn-danger btn-sm" data-action="jurnal-del" data-id="${pr.id}" data-jid="${j.id}" aria-label="Hapus jurnal ${esc(j.tanggal)}">✕</button></td></tr>`
          )
          .join("")}</tbody></table></div>`
      : `<p class="muted">Belum ada entri jurnal.</p>`;
    return `<div class="grid grid-2">
      <div><h3>Checklist kegiatan</h3><p class="small muted">${m.checked}/${m.total} selesai</p>${App.progressBar(m.checked, m.total, "Checklist proyek")}<div style="margin-top:10px">${list}</div></div>
      <form data-handler="pjblJurnal" data-form="${k}" data-id="${pr.id}"><h3>Tambah jurnal kegiatan</h3>
        ${App.input("tanggal", "Tanggal", App.val(k, "tanggal", null, App.today()), { type: "date", required: true })}
        ${App.textarea("kegiatan", "Kegiatan yang dilakukan", App.val(k, "kegiatan"), { required: true, rows: 2 })}
        ${App.silaChecks("sila", [], "Nilai Pancasila yang dipraktikkan")}
        ${App.textarea("kendala", "Kendala", App.val(k, "kendala"), { rows: 2 })}
        ${App.textarea("solusi", "Solusi", App.val(k, "solusi"), { rows: 2 })}
        <button class="btn btn-secondary" type="submit">Tambah ke jurnal</button></form></div>
      <h3 style="margin-top:18px">Jurnal (${p.jurnal.length})</h3>${jurnal}
      <div class="alert ${m.ok ? "alert-ok" : "alert-info"}" style="margin-top:14px"><p>Tahap monitoring dapat ditandai selesai setelah minimal separuh checklist tercentang dan ada minimal 1 entri jurnal.</p>
      <div class="row"><button type="button" class="btn" data-action="pjbl4-done" data-id="${pr.id}" ${m.ok ? "" : "disabled"}>${p.s4 ? "Monitoring selesai ✓" : "Tandai monitoring selesai"}</button>${p.s4 ? nextBtn(pr.id, 4) : ""}</div></div>`;
  }

  function s5(pr, p) {
    const k = fk(pr.id, 5);
    const x = p.s5 || {};
    const ind = new Set(x.indikator || []);
    return `<form data-handler="pjbl5" data-form="${k}" data-id="${pr.id}">
      ${App.textarea("deskripsi", "Deskripsi produk/hasil proyek", App.val(k, "deskripsi", x.deskripsi), { required: true, rows: 3 })}
      <fieldset><legend>Indikator keberhasilan yang tercapai</legend>${pr.indikator
        .map((t, i) => `<label class="check"><input type="checkbox" name="indikator" value="${i}" ${ind.has(i) ? "checked" : ""}><span>${esc(t)}</span></label>`)
        .join("")}</fieldset>
      ${App.input("tautan", "Tautan dokumentasi (opsional)", App.val(k, "tautan", x.tautan), { type: "url", placeholder: "https://…", hint: "Mis. folder foto sebelum–sesudah." })}
      <button class="btn" type="submit">${p.s5 ? "Perbarui" : "Simpan hasil uji"}</button></form>${savedNote(p.s5, pr.id, 5)}`;
  }

  function s6(pr, p) {
    const k = fk(pr.id, 6);
    const x = p.s6 || {};
    const done = p.s6
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Proyek tuntas!</strong> Lengkapi refleksi akhir dan penilaian sikap, lalu ekspor portofolio untuk dosen.</p>
        <div class="row"><a class="btn" href="#/refleksi">Refleksi & sikap</a><a class="btn btn-secondary" href="#/portofolio">Portofolio</a></div></div>`
      : "";
    return `<form data-handler="pjbl6" data-form="${k}" data-id="${pr.id}">
      ${App.textarea("berhasil", "Apa yang berjalan baik dalam proyek?", App.val(k, "berhasil", x.berhasil), { required: true, rows: 3 })}
      ${App.textarea("perbaikan", "Apa yang perlu diperbaiki jika proyek diulang?", App.val(k, "perbaikan", x.perbaikan), { required: true, rows: 3 })}
      ${App.textarea("nilai", "Nilai Pancasila apa yang paling dirasakan selama proyek?", App.val(k, "nilai", x.nilai), { required: true, rows: 3 })}
      <button class="btn" type="submit">${p.s6 ? "Perbarui" : "Simpan evaluasi"}</button></form>${done}`;
  }

  // ---------- Aksi & handler ----------
  function goStage(id, n) {
    App.ui.pjblStage[id] = n;
    App.render({ focusSel: "#stage-title", swap: ".desk-main > .card" });
  }
  function finish(form, key, data, msg) {
    const p = projState(form.dataset.id);
    p[key] = Object.assign(data, { at: App.now() });
    if (form.dataset.form) App.clearDraft(form.dataset.form);
    App.save();
    App.toast(msg || "Tersimpan.");
    App.render({ focusSel: "#stage-title" });
  }

  App.actions["pjbl-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));
  App.actions["pjbl-pick"] = (el) => {
    App.state.pjbl.active = el.dataset.id;
    projState(el.dataset.id);
    App.save();
    App.render({ focus: true });
  };
  App.actions["pjbl-change"] = (el, ev) => {
    ev.preventDefault();
    App.state.pjbl.active = null;
    App.save();
    App.render({ focus: true });
  };

  App.forms.pjbl1 = function (form, fd) {
    const pertanyaan = str(fd, "pertanyaan");
    const kaitan = str(fd, "kaitan");
    const sila = fd.getAll("sila").map(Number);
    if (C.wordCount(pertanyaan) < 5) return App.toast("Pertanyaan mendasar minimal 5 kata.", true);
    if (!sila.length) return App.toast("Pilih minimal satu sila.", true);
    if (!kaitan) return App.toast("Jelaskan kaitan proyek dengan masalah nyata.", true);
    finish(form, "s1", { pertanyaan, sila, kaitan });
  };

  App.forms.pjbl2 = function (form, fd) {
    const anggota = App.lines(fd.get("anggota")).map((line) => {
      const [nama, ...rest] = line.split(/\s+[-–:]\s+|\s*[-–:]\s+/);
      return { nama: nama.trim(), peran: rest.join(" - ").trim() || "-" };
    });
    const data = { tujuan: str(fd, "tujuan"), produk: str(fd, "produk"), alat: str(fd, "alat"), anggota };
    if (!data.tujuan || !data.produk) return App.toast("Tujuan dan produk wajib diisi.", true);
    if (!anggota.length) return App.toast("Tuliskan minimal satu anggota beserta perannya.", true);
    finish(form, "s2", data, "Rancangan tersimpan.");
  };

  function syncJadwal(form) {
    const p = projState(form.dataset.id);
    form.querySelectorAll("[data-jadwal-idx]").forEach((inp) => {
      const row = p.jadwal[Number(inp.dataset.jadwalIdx)];
      if (row) row[inp.dataset.key] = inp.value.trim();
    });
    return p;
  }
  App.changes.jadwal = function (el) {
    const form = el.closest("form");
    if (form) syncJadwal(form);
    App.save();
  };
  App.actions["jadwal-add"] = (el) => {
    const form = el.closest("form");
    const p = form ? syncJadwal(form) : projState(el.dataset.id);
    p.jadwal.push({ kegiatan: "", tanggal: "", pj: "" });
    App.save();
    App.render({ focusSel: `#jd-k-${p.jadwal.length - 1}` });
  };
  App.actions["jadwal-del"] = (el) => {
    const form = el.closest("form");
    const p = form ? syncJadwal(form) : projState(el.dataset.id);
    p.jadwal.splice(Number(el.dataset.idx), 1);
    App.save();
    App.render();
  };
  App.actions["jadwal-fill"] = (el) => {
    const form = el.closest("form");
    const p = form ? syncJadwal(form) : projState(el.dataset.id);
    const pr = findProject(el.dataset.id);
    const existing = new Set(p.jadwal.map((r) => r.kegiatan));
    pr.tugas.forEach((t) => {
      if (!existing.has(t.teks)) p.jadwal.push({ kegiatan: t.teks, tanggal: "", pj: "" });
    });
    App.save();
    App.toast("Daftar tugas ditambahkan. Lengkapi tanggal dan penanggung jawab.");
    App.render();
  };
  App.forms.pjbl3 = function (form) {
    const p = syncJadwal(form);
    const complete = p.jadwal.filter((r) => r.kegiatan && r.tanggal);
    if (complete.length < 2) return App.toast("Isi minimal 2 kegiatan lengkap dengan tanggalnya.", true);
    finish(form, "s3", { jumlah: complete.length }, "Jadwal tersimpan.");
  };

  App.changes.checklist = function (el) {
    const p = projState(el.dataset.id);
    p.checklist[el.dataset.task] = el.checked;
    App.save();
    App.render();
  };
  App.forms.pjblJurnal = function (form, fd) {
    const tanggal = str(fd, "tanggal");
    const kegiatan = str(fd, "kegiatan");
    if (!tanggal || !kegiatan) return App.toast("Tanggal dan kegiatan wajib diisi.", true);
    const p = projState(form.dataset.id);
    p.jurnal.push({ id: C.uid("j"), tanggal, kegiatan, sila: fd.getAll("sila").map(Number), kendala: str(fd, "kendala"), solusi: str(fd, "solusi") });
    p.jurnal.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Jurnal ditambahkan.");
    App.render();
  };
  App.actions["jurnal-del"] = (el) => {
    if (!window.confirm("Hapus entri jurnal ini?")) return;
    const p = projState(el.dataset.id);
    p.jurnal = p.jurnal.filter((j) => j.id !== el.dataset.jid);
    App.save();
    App.render();
  };
  App.actions["pjbl4-done"] = (el) => {
    const pr = findProject(el.dataset.id);
    const p = projState(pr.id);
    const m = App.monitorReady(pr, p);
    if (!m.ok) return App.toast("Lengkapi minimal separuh checklist dan 1 entri jurnal.", true);
    p.s4 = { checked: m.checked, jurnal: p.jurnal.length, at: App.now() };
    App.save();
    App.toast("Monitoring ditandai selesai.");
    goStage(pr.id, 5);
  };

  App.forms.pjbl5 = function (form, fd) {
    const deskripsi = str(fd, "deskripsi");
    const tautan = str(fd, "tautan");
    if (!deskripsi) return App.toast("Deskripsikan produk/hasil proyek.", true);
    if (tautan && !/^https?:\/\//i.test(tautan)) return App.toast("Tautan harus diawali http:// atau https://", true);
    finish(form, "s5", { deskripsi, tautan, indikator: fd.getAll("indikator").map(Number) }, "Hasil uji tersimpan.");
  };

  App.forms.pjbl6 = function (form, fd) {
    const data = { berhasil: str(fd, "berhasil"), perbaikan: str(fd, "perbaikan"), nilai: str(fd, "nilai") };
    if (!data.berhasil || !data.perbaikan || !data.nilai) return App.toast("Semua isian evaluasi wajib diisi.", true);
    finish(form, "s6", data, "Evaluasi proyek tersimpan. Proyek tuntas!");
  };
})();
