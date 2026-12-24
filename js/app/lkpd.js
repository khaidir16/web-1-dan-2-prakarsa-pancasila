/* Generator LKPD PBL dan PjBL: pratinjau, cetak (window.print), dan unduh .doc. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;

  const LKPD_CSS = `body{font-family:"Times New Roman",serif;font-size:12pt;color:#000;line-height:1.5}
h1{text-align:center;font-size:16pt;margin:0 0 4px}h2{font-size:13pt;margin:16px 0 6px;border-bottom:1px solid #000}
.sub{text-align:center;margin-bottom:12px}table{border-collapse:collapse;width:100%;margin-bottom:8px}
th,td{border:1px solid #000;padding:6px 8px;vertical-align:top}.ident{width:auto}.ident td{border:none;padding:2px 6px}
.answer{border:1px solid #000;min-height:60px;padding:6px 8px;white-space:pre-wrap}.box{border:1px solid #000;padding:8px 10px;margin-bottom:8px}
.lines{border-bottom:1px dotted #000;height:26px}`;

  const ans = (filled, text, rows) => {
    if (filled && text) return `<div class="answer">${esc(text)}</div>`;
    return `<div>${'<div class="lines"></div>'.repeat(rows || 3)}</div>`;
  };
  const box = (b) => (b ? "☑" : "☐");
  const emptyRows = (n, cols) => `<tr>${"<td>&nbsp;</td>".repeat(cols)}</tr>`.repeat(n);

  function identity(filled, model) {
    const p = App.state.profile;
    const v = (x) => (filled && x ? esc(x) : "....................................................");
    return `<table class="ident"><tr><td>Nama kelompok</td><td>: ${v("")}</td></tr>
      <tr><td>Anggota</td><td>: ${filled && p.nama ? esc(p.nama) : v("")}</td></tr>
      <tr><td>Kelas</td><td>: ${v("")}</td></tr><tr><td>Hari/tanggal</td><td>: ${v("")}</td></tr>
      <tr><td>Model</td><td>: ${esc(model)}</td></tr></table>`;
  }

  function lkpdPBL(cs, filled) {
    const st = (filled && App.state.pbl[cs.id]) || {};
    const s2 = st.s2 || {};
    const s3 = st.s3 || {};
    const s4 = st.s4 || {};
    const s5 = st.s5 || {};
    const chosen = new Set(s2.sila || []);
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · ${esc(cs.fase)}<br><strong>${esc(cs.judul)}</strong></p>
      ${identity(filled, "Problem-Based Learning (PBL)")}
      <h2>Tujuan Pembelajaran</h2>
      <p>Melalui diskusi kasus, peserta didik dapat:</p>
      <ol><li>merumuskan masalah dalam kasus dengan kalimat sendiri;</li><li>mengaitkan masalah dengan sila Pancasila yang relevan;</li>
      <li>memilih solusi yang sesuai nilai Pancasila berdasarkan fakta;</li><li>menyajikan solusi dengan alasan yang jelas; dan</li><li>merefleksikan proses pemecahan masalah.</li></ol>
      <h2>Petunjuk</h2>
      <ol><li>Bacalah kasus dengan saksama bersama kelompokmu.</li><li>Kerjakan setiap langkah secara berurutan.</li><li>Hargai pendapat setiap anggota kelompok.</li><li>Tanyakan kepada guru jika ada yang kurang jelas.</li></ol>
      <h2>Kasus: ${esc(cs.judul)}</h2>
      <div class="box">${cs.narasi.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <h2>Langkah 1 — Memahami Masalah</h2>
      <p>a. Apa masalah utama dalam cerita tersebut?</p>${ans(filled, st.s1 && st.s1.rumusan)}
      <p>b. Siapa saja yang terlibat? Bagaimana perasaan mereka?</p>${ans(filled, st.s1 && st.s1.pihak)}
      <h2>Langkah 2 — Mengaitkan dengan Pancasila</h2>
      <p>Beri tanda centang pada sila yang berkaitan, lalu tuliskan alasannya.</p>
      <table><thead><tr><th style="width:8%">✓</th><th style="width:42%">Sila</th><th>Alasan</th></tr></thead><tbody>
      ${D.SILA.map((s) => `<tr><td style="text-align:center">${box(chosen.has(s.n))}</td><td>${s.n}. ${esc(s.nama)}</td><td>&nbsp;</td></tr>`).join("")}</tbody></table>
      ${filled && s2.alasan ? `<p>Alasan kelompok:</p>${ans(true, s2.alasan)}` : ""}
      <p>Pertanyaan yang ingin kami selidiki:</p>${ans(filled, s2.pertanyaan && s2.pertanyaan.map((q, i) => i + 1 + ". " + q).join("\n"), 2)}
      <h2>Langkah 3 — Menyelidiki dan Memilih Solusi</h2>
      <p>Fakta penting dari kasus:</p>${ans(filled, s3.fakta, 2)}
      <table><thead><tr><th style="width:6%">No</th><th>Alternatif solusi</th><th style="width:26%">Akibatnya</th><th style="width:10%">Pilihan</th></tr></thead><tbody>
      ${cs.opsi.map((o, i) => `<tr><td>${i + 1}</td><td>${esc(o.teks)}</td><td>&nbsp;</td><td style="text-align:center">${box(filled && s3.pilihan === o.id)}</td></tr>`).join("")}</tbody></table>
      <p>Alasan kami memilih solusi tersebut:</p>${ans(filled, s3.alasan, 2)}
      <h2>Langkah 4 — Menyajikan Solusi</h2>
      <table><tbody><tr><th style="width:28%">Pendapat kami (klaim)</th><td>${filled && s4.klaim ? esc(s4.klaim) : "&nbsp;<br>&nbsp;"}</td></tr>
      <tr><th>Buktinya</th><td>${filled && s4.bukti ? esc(s4.bukti) : "&nbsp;<br>&nbsp;"}</td></tr>
      <tr><th>Alasannya (kaitan dengan Pancasila)</th><td>${filled && s4.penalaran ? esc(s4.penalaran) : "&nbsp;<br>&nbsp;"}</td></tr>
      <tr><th>Aksi nyata yang akan kami lakukan</th><td>${filled && s4.rencana ? esc(s4.rencana) : "&nbsp;<br>&nbsp;"}</td></tr></tbody></table>
      <h2>Langkah 5 — Refleksi</h2>
      <p>a. Apakah jawaban kelompokmu berubah setelah berdiskusi? Tuliskan jawaban barumu.</p>${ans(filled, s5.revisi)}
      <p>b. Mengapa jawabanmu berubah atau tetap?</p>${ans(filled, s5.alasan, 2)}
      <p>c. Periksa dirimu:</p>
      <ul style="list-style:none;padding-left:0">${App.PBL_CHECKS.map((c, i) => `<li>${box(filled && (s5.cek || []).includes(i))} ${esc(c)}</li>`).join("")}</ul>
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru:</td></tr></table>
    </div>`;
  }

  function lkpdPjBL(pr, filled) {
    const p = (filled && App.state.pjbl.projects[pr.id]) || {};
    const s1 = p.s1 || {};
    const s2 = p.s2 || {};
    const s5 = p.s5 || {};
    const s6 = p.s6 || {};
    const anggota = filled && s2.anggota ? s2.anggota : [];
    const jadwal = filled && p.jadwal ? p.jadwal.filter((r) => r.kegiatan) : [];
    const jurnal = filled && p.jurnal ? p.jurnal : [];
    const ind = new Set(s5.indikator || []);
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · Proyek Gotong Royong<br><strong>${esc(pr.judul)}</strong></p>
      ${identity(filled, "Project-Based Learning (PjBL)")}
      <h2>Tujuan Pembelajaran</h2>
      <ol><li>Peserta didik dapat merencanakan dan melaksanakan proyek secara bergotong royong.</li><li>Peserta didik dapat menerapkan nilai Pancasila (${pr.sila.map((n) => "sila " + n).join(", ")}) dalam kegiatan nyata.</li><li>Peserta didik dapat mengevaluasi hasil dan pengalaman proyek.</li></ol>
      <h2>Tahap 1 — Pertanyaan Mendasar</h2>
      <div class="box"><strong>${esc(filled && s1.pertanyaan ? s1.pertanyaan : pr.pertanyaan)}</strong></div>
      <p>Mengapa proyek ini penting bagi kelas/sekolah kita?</p>${ans(filled, s1.kaitan, 2)}
      <h2>Tahap 2 — Rencana Proyek</h2>
      <table><tbody><tr><th style="width:28%">Tujuan</th><td>${filled && s2.tujuan ? esc(s2.tujuan) : "&nbsp;<br>&nbsp;"}</td></tr>
      <tr><th>Produk/hasil</th><td>${esc(filled && s2.produk ? s2.produk : pr.produk)}</td></tr>
      <tr><th>Alat dan bahan</th><td>${filled && s2.alat ? esc(s2.alat) : "&nbsp;<br>&nbsp;"}</td></tr></tbody></table>
      <p>Pembagian tugas:</p>
      <table><thead><tr><th style="width:6%">No</th><th>Nama</th><th>Tugas/peran</th></tr></thead><tbody>
      ${anggota.length ? anggota.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(a.nama)}</td><td>${esc(a.peran)}</td></tr>`).join("") : [1, 2, 3, 4, 5].map((i) => `<tr><td>${i}</td><td>&nbsp;</td><td>&nbsp;</td></tr>`).join("")}</tbody></table>
      <h2>Tahap 3 — Jadwal Kegiatan</h2>
      <table><thead><tr><th style="width:6%">No</th><th>Kegiatan</th><th style="width:20%">Tanggal</th><th style="width:24%">Penanggung jawab</th></tr></thead><tbody>
      ${jadwal.length ? jadwal.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.kegiatan)}</td><td>${esc(r.tanggal)}</td><td>${esc(r.pj)}</td></tr>`).join("") : emptyRows(6, 4)}</tbody></table>
      <h2>Tahap 4 — Pelaksanaan dan Pemantauan</h2>
      <table><thead><tr><th>Kegiatan</th><th style="width:16%">Sudah?</th></tr></thead><tbody>
      ${pr.tugas.map((t) => `<tr><td>${esc(t.teks)}</td><td style="text-align:center">${box(filled && p.checklist && p.checklist[t.id])}</td></tr>`).join("")}</tbody></table>
      <p>Jurnal kegiatan:</p>
      <table><thead><tr><th style="width:16%">Tanggal</th><th>Kegiatan</th><th style="width:20%">Nilai Pancasila</th><th style="width:26%">Kendala &amp; solusi</th></tr></thead><tbody>
      ${jurnal.length ? jurnal.map((j) => `<tr><td>${esc(j.tanggal)}</td><td>${esc(j.kegiatan)}</td><td>${(j.sila || []).map((n) => "Sila " + n).join(", ")}</td><td>${esc(j.kendala || "")}${j.solusi ? " → " + esc(j.solusi) : ""}</td></tr>`).join("") : emptyRows(5, 4)}</tbody></table>
      <h2>Tahap 5 — Menguji Hasil</h2>
      <p>Deskripsi hasil proyek:</p>${ans(filled, s5.deskripsi, 2)}
      <table><thead><tr><th>Indikator keberhasilan</th><th style="width:16%">Tercapai</th></tr></thead><tbody>
      ${pr.indikator.map((t, i) => `<tr><td>${esc(t)}</td><td style="text-align:center">${box(filled && ind.has(i))}</td></tr>`).join("")}</tbody></table>
      <h2>Tahap 6 — Refleksi Proyek</h2>
      <p>a. Apa yang berjalan baik?</p>${ans(filled, s6.berhasil, 2)}
      <p>b. Apa yang perlu diperbaiki?</p>${ans(filled, s6.perbaikan, 2)}
      <p>c. Nilai Pancasila apa yang paling kamu rasakan?</p>${ans(filled, s6.nilai, 2)}
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru:</td></tr></table>
    </div>`;
  }

  function current() {
    const l = App.ui.lkpd;
    if (l.type === "pjbl") {
      const pr = D.PROJECTS.find((p) => p.id === l.projectId) || D.PROJECTS[0];
      return { html: lkpdPjBL(pr, l.filled), name: "LKPD-PjBL-" + pr.id };
    }
    const cs = D.CASES.find((c) => c.id === l.caseId) || D.CASES[0];
    return { html: lkpdPBL(cs, l.filled), name: "LKPD-PBL-" + cs.id };
  }
  App.lkpdHTML = () => current().html;
  App.lkpdFor = function (type, id, filled) {
    if (type === "pjbl") return lkpdPjBL(D.PROJECTS.find((p) => p.id === id) || D.PROJECTS[0], filled);
    return lkpdPBL(D.CASES.find((c) => c.id === id) || D.CASES[0], filled);
  };
  /** Membungkus HTML menjadi dokumen Word (.doc) yang dapat dibuka Microsoft Word/LibreOffice. */
  App.downloadDoc = function (name, html) {
    const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(name)}</title><style>@page{size:21cm 29.7cm;margin:2cm}${LKPD_CSS}</style></head><body>${html}</body></html>`;
    App.download(name + ".doc", "\ufeff" + doc, "application/msword");
  };

  App.pages.lkpd = function () {
    const l = App.ui.lkpd;
    const sel =
      l.type === "pjbl"
        ? `<div class="field"><label for="lk-item">Proyek</label><select id="lk-item" data-change="lkpd" data-key="projectId">${D.PROJECTS.map((p) => `<option value="${p.id}" ${p.id === l.projectId ? "selected" : ""}>${esc(p.judul)}</option>`).join("")}</select></div>`
        : `<div class="field"><label for="lk-item">Kasus</label><select id="lk-item" data-change="lkpd" data-key="caseId">${D.CASES.map((c) => `<option value="${c.id}" ${c.id === l.caseId ? "selected" : ""}>${esc(c.judul)}</option>`).join("")}</select></div>`;
    return `<div class="page-head"><h1>LKPD</h1><p>Lembar Kerja Peserta Didik siap cetak untuk siswa SD. Pilih versi kosong (untuk dibagikan) atau terisi jawaban Anda (contoh/portofolio).</p></div>
      <div class="card"><div class="grid grid-3">
        <div class="field"><label for="lk-type">Jenis LKPD</label><select id="lk-type" data-change="lkpd" data-key="type">
          <option value="pbl" ${l.type === "pbl" ? "selected" : ""}>PBL — Studi kasus</option><option value="pjbl" ${l.type === "pjbl" ? "selected" : ""}>PjBL — Proyek</option></select></div>
        ${sel}
        <div class="field"><span style="font-weight:600">Isi</span><label class="check"><input type="checkbox" data-change="lkpd" data-key="filled" ${l.filled ? "checked" : ""}><span>Isi dengan jawaban saya</span></label></div>
      </div>
      <div class="row"><button type="button" class="btn" data-action="lkpd-print">Cetak / simpan PDF</button><button type="button" class="btn btn-secondary" data-action="lkpd-doc">Unduh .doc (Word)</button></div></div>
      <h2 style="margin-top:20px">Pratinjau</h2><div class="lkpd-preview" id="lkpd-preview">${App.lkpdHTML()}</div>`;
  };

  App.changes.lkpd = (el) => {
    App.ui.lkpd[el.dataset.key] = el.type === "checkbox" ? el.checked : el.value;
    App.render({ focusSel: "#" + el.id });
  };

  App.printHTML = function (html) {
    // Safari iOS tidak menyediakan cetak saat website dibuka sebagai aplikasi layar utama.
    if (window.navigator.standalone === true) {
      App.toast("Cetak tidak tersedia di mode aplikasi iPhone/iPad. Gunakan Unduh .doc, atau buka lewat Safari.", true);
      return;
    }
    const area = document.getElementById("print-area");
    area.innerHTML = html;
    const cleanup = () => {
      area.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };
  App.actions["lkpd-print"] = () => App.printHTML(App.lkpdHTML());
  App.actions["lkpd-doc"] = () => {
    const c = current();
    App.downloadDoc(c.name + (App.ui.lkpd.filled ? "-terisi" : ""), c.html);
    App.toast("LKPD diunduh.");
  };
})();
