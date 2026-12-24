/* Halaman Beranda, Materi, dan Pengaturan. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  App.profileForm = function (title) {
    const p = App.state.profile;
    return `<form class="card" data-handler="profile" aria-labelledby="profile-title">
      <h2 id="profile-title">${esc(title || "Identitas mahasiswa")}</h2>
      <p class="muted small">Identitas dipakai pada portofolio, LKPD terisi, dan umpan balik dosen.</p>
      <div class="grid grid-2">
        ${App.input("nama", "Nama lengkap", p.nama, { required: true, draft: false, autocomplete: "name" })}
        ${App.input("nim", "NIM", p.nim, { required: true, draft: false })}
        ${App.input("kelas", "Kelas/rombel", p.kelas, { draft: false, placeholder: "mis. PGSD 5A" })}
        ${App.input("prodi", "Program studi", p.prodi, { draft: false })}
      </div>
      <button class="btn" type="submit">Simpan identitas</button>
    </form>`;
  };

  App.forms.profile = function (form, fd) {
    const nama = String(fd.get("nama") || "").trim();
    const nim = String(fd.get("nim") || "").trim();
    if (!nama || !nim) return App.toast("Nama dan NIM wajib diisi.", true);
    Object.assign(App.state.profile, { nama, nim, kelas: String(fd.get("kelas") || "").trim(), prodi: String(fd.get("prodi") || "").trim() });
    App.save();
    App.toast("Identitas tersimpan.");
    App.render();
  };

  App.pages.beranda = function () {
    const s = App.summary(App.state);
    const p = App.state.profile;
    const flow = D.INTEGRATION_FLOW.map((f) => `<div class="flow-step"><strong>${esc(f.label)}</strong><span class="small">${esc(f.detail)}</span></div>`).join("");
    const cards = [
      ["#/materi", "📘 Materi", "Konsep, sintaks, dan alur integrasi PBL–PjBL beserta nilai Pancasila."],
      ["#/pbl", "🧩 Studi Kasus PBL", `${D.CASES.length} kasus konflik kelas dengan pilihan solusi dan umpan balik.`],
      ["#/pjbl", "🤝 Proyek PjBL", "Proyek gotong royong/kebersihan dengan checklist dan jurnal."],
      ["#/kuis", "📝 Kuis & Pre–Post", `${D.QUIZ.length} soal dengan pembahasan, pretest–posttest, dan N-gain.`],
      ["#/refleksi", "💭 Refleksi & Sikap", "Refleksi terstruktur, penilaian diri, dan antarteman."],
      ["#/modul", "🗂️ Modul Ajar", "Susun modul ajar PBL–PjBL dengan isi otomatis, unduh .doc beserta lampiran."],
      ["#/lkpd", "🖨️ LKPD", "Cetak atau unduh LKPD PBL dan PjBL untuk siswa SD."],
      ["#/observasi", "👀 Observasi", "Lembar observasi keterlaksanaan sintaks saat microteaching."],
      ["#/portofolio", "📂 Portofolio", "Ringkasan progres, ekspor untuk dosen, impor umpan balik."],
      ["#/dosen", "🎓 Mode Dosen", "Impor portofolio mahasiswa, nilai dengan rubrik, ekspor rekap."],
    ]
      .map(([href, t, d]) => `<a class="card card-link" href="${href}"><h3>${t}</h3><p class="muted small">${esc(d)}</p></a>`)
      .join("");
    return `
      <section class="hero">
        <p class="small" style="letter-spacing:.08em;text-transform:uppercase;opacity:.9">Untuk mahasiswa PGSD · Mata kuliah Pembelajaran Pendidikan Pancasila SD</p>
        <h1>Laboratorium PBL &amp; PjBL Terpadu</h1>
        <p>Sebagai calon guru SD, Anda mempraktikkan <strong>Problem-Based Learning</strong> untuk melatih berpikir kritis dan pemecahan masalah,
        lalu <strong>Project-Based Learning</strong> untuk menguatkan karakter dan Profil Pelajar Pancasila—sebelum menerapkannya di kelas SD.</p>
        <div class="row">
          <a class="btn btn-secondary" href="#/pbl">Mulai studi kasus</a>
          <a class="btn btn-ghost" style="color:#fff;border-color:#fff" href="#/materi">Pelajari materi</a>
        </div>
      </section>
      ${p.nama && p.nim ? `<p class="alert alert-ok">Selamat datang, <strong>${esc(p.nama)}</strong> (${esc(p.nim)}). <a href="#/pengaturan">Ubah identitas</a></p>` : App.profileForm("Mulai dengan mengisi identitas")}
      <section class="card gold" aria-labelledby="peran-title" style="margin-top:28px">
        <h2 id="peran-title">Cara memakai laboratorium ini</h2>
        <ol>
          <li><strong>Alami sebagai siswa.</strong> Kerjakan kasus dan proyek dari sudut pandang siswa SD agar Anda merasakan setiap sintaks.</li>
          <li><strong>Amati sebagai guru.</strong> Setiap tahap menampilkan peran guru dan aktivitas siswa yang harus Anda fasilitasi kelak.</li>
          <li><strong>Siapkan perangkat ajar.</strong> Susun modul ajar dan LKPD untuk praktik mengajar (microteaching/PPL), lalu minta teman mengisi lembar observasi.</li>
          <li><strong>Refleksi dan dinilai dosen.</strong> Isi refleksi, ekspor portofolio, lalu terima umpan balik dosen.</li>
        </ol>
      </section>
      <section class="stack" aria-labelledby="alur-title">
        <h2 id="alur-title">Alur pembelajaran terpadu</h2>
        <div class="flow">${flow}</div>
      </section>
      <section class="stack" aria-labelledby="progres-title" style="margin-top:28px">
        <h2 id="progres-title">Progres Anda</h2>
        <div class="grid grid-3">
          <div class="card"><p class="muted small">Tahap PBL selesai</p><p class="stat">${s.pblDone}/${s.pblTotal}</p>${App.progressBar(s.pblDone, s.pblTotal, "Progres PBL")}<p class="small muted">${s.casesComplete} kasus tuntas</p></div>
          <div class="card"><p class="muted small">Tahap PjBL selesai</p><p class="stat">${s.pjblDone}/6</p>${App.progressBar(s.pjblDone, 6, "Progres PjBL")}<p class="small muted">${s.pjblProject && s.pjblDone ? esc(s.pjblProject.judul) : "Belum memilih proyek"}</p></div>
          <div class="card"><p class="muted small">Kuis terbaik</p><p class="stat">${s.quizBest === null ? "–" : s.quizBest}</p><p class="small muted">${s.quizCount} percobaan · KKM ${D.QUIZ_KKM}</p></div>
          <div class="card"><p class="muted small">Refleksi & sikap</p><p class="stat">${s.refFilled}/${D.REFLECTION.length}</p><p class="small muted">Penilaian diri: ${s.attitude.complete ? "lengkap" : "belum lengkap"} · ${s.peers} penilaian teman</p></div>
        </div>
      </section>
      <section class="stack" aria-labelledby="fitur-title" style="margin-top:28px">
        <h2 id="fitur-title">Fitur</h2>
        <div class="grid grid-3">${cards}</div>
      </section>`;
  };

  // ---------- Materi ----------
  function syntaxTable(syntax, caption) {
    return `<div class="table-wrap"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr><th>Tahap</th><th>Kegiatan guru</th><th>Kegiatan siswa</th></tr></thead><tbody>${syntax
      .map((s) => `<tr><td><strong>${s.n}. ${esc(s.nama)}</strong></td><td>${esc(s.guru)}</td><td>${esc(s.siswa)}</td></tr>`)
      .join("")}</tbody></table></div>`;
  }

  const MATERI = {
    pbl: {
      label: "Konsep PBL",
      html: () => `
        <h2>Problem-Based Learning (PBL)</h2>
        <p>PBL menghadapkan peserta didik pada <strong>masalah autentik</strong> sebagai titik awal belajar. Peserta didik menyelidiki masalah,
        menimbang alternatif solusi, lalu mempertanggungjawabkan keputusannya. Dalam Pendidikan Pancasila, masalah yang dipakai adalah konflik kecil
        sehari-hari—piket, ejekan, rebutan fasilitas—sehingga nilai Pancasila <em>dipraktikkan</em>, bukan sekadar dihafal.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Masalah autentik, dekat dengan kehidupan siswa, dan terbuka (lebih dari satu solusi).</li><li>Berpusat pada siswa; guru sebagai fasilitator.</li><li>Kolaboratif dalam kelompok kecil.</li><li>Hasil berupa solusi yang beralasan dan dapat dipertanggungjawabkan.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p>Melatih <strong>berpikir kritis</strong> dan <strong>pemecahan masalah</strong>.</p><p class="small muted">Contoh materi: konflik kecil di kelas atau lingkungan sekitar.</p></div>
        </div>
        <h3 style="margin-top:20px">Sintaks PBL (5 tahap)</h3>${syntaxTable(D.PBL_SYNTAX, "Sintaks PBL")}`,
    },
    pjbl: {
      label: "Konsep PjBL",
      html: () => `
        <h2>Project-Based Learning (PjBL)</h2>
        <p>PjBL menjadikan <strong>proyek</strong> sebagai inti kegiatan. Peserta didik merencanakan, melaksanakan, dan mengevaluasi proyek nyata dalam
        kurun waktu tertentu untuk menjawab <strong>pertanyaan mendasar</strong> dan menghasilkan produk.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Diawali pertanyaan mendasar yang menantang.</li><li>Menghasilkan produk atau aksi nyata.</li><li>Ada perencanaan, jadwal, dan monitoring berkala.</li><li>Penilaian autentik terhadap proses dan produk.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p>Penguatan <strong>karakter</strong> dan <strong>Profil Pelajar Pancasila</strong>.</p><p class="small muted">Contoh materi: proyek gotong royong atau kebersihan sekolah.</p></div>
        </div>
        <h3 style="margin-top:20px">Sintaks PjBL (6 tahap)</h3>${syntaxTable(D.PJBL_SYNTAX, "Sintaks PjBL")}`,
    },
    terpadu: {
      label: "Integrasi PBL–PjBL",
      html: () => `
        <h2>Mengapa PBL dan PjBL digabung?</h2>
        <p>PBL kuat dalam menganalisis masalah dan menalar nilai, tetapi sering berhenti pada solusi di atas kertas. PjBL kuat dalam aksi nyata,
        tetapi dapat kehilangan pijakan masalah. Model terpadu menjadikan <strong>masalah sebagai pemicu</strong> dan <strong>proyek sebagai wujud solusi</strong>.</p>
        <div class="flow" style="margin:16px 0">${D.INTEGRATION_FLOW.map((f) => `<div class="flow-step"><strong>${esc(f.label)}</strong><span class="small">${esc(f.detail)}</span></div>`).join("")}</div>
        <h3>Pemetaan sintaks</h3>
        <div class="table-wrap"><table><thead><tr><th>Fase terpadu</th><th>Sintaks PBL</th><th>Sintaks PjBL</th><th>Produk/bukti</th></tr></thead><tbody>
          <tr><td>1. Memahami masalah</td><td>1. Orientasi masalah<br>2. Mengorganisasi belajar</td><td>–</td><td>Rumusan masalah (jawaban awal), sila terkait</td></tr>
          <tr><td>2. Menyelidiki & memutuskan</td><td>3. Membimbing penyelidikan<br>4. Menyajikan hasil</td><td>1. Pertanyaan mendasar</td><td>Solusi terpilih, argumen klaim–bukti–penalaran</td></tr>
          <tr><td>3. Merencanakan aksi</td><td>–</td><td>2. Desain proyek<br>3. Menyusun jadwal</td><td>Rancangan, pembagian peran, jadwal</td></tr>
          <tr><td>4. Melaksanakan aksi</td><td>–</td><td>4. Monitoring<br>5. Menguji hasil</td><td>Checklist, jurnal, produk, indikator</td></tr>
          <tr><td>5. Merefleksikan</td><td>5. Analisis & evaluasi</td><td>6. Evaluasi pengalaman</td><td>Revisi jawaban, refleksi, penilaian sikap</td></tr>
        </tbody></table></div>
        <h3 style="margin-top:20px">Contoh alokasi waktu (1 JP SD = 35 menit)</h3>
        <ul><li><strong>Pertemuan 1 (2 JP):</strong> PBL tahap 1–3.</li><li><strong>Pertemuan 2 (2 JP):</strong> PBL tahap 4–5, PjBL tahap 1–3.</li>
        <li><strong>Minggu 2–3:</strong> PjBL tahap 4 (pelaksanaan dan jurnal, terintegrasi dengan pembiasaan).</li><li><strong>Pertemuan 3 (2 JP):</strong> PjBL tahap 5–6, refleksi, dan penilaian sikap.</li></ul>
        <h3>Asesmen</h3>
        <div class="table-wrap"><table><thead><tr><th>Jenis</th><th>Instrumen di PRAKARSA</th></tr></thead><tbody>
          <tr><td>Diagnostik</td><td>Pertanyaan pemantik pada setiap kasus</td></tr>
          <tr><td>Formatif</td><td>Jawaban awal, umpan balik pilihan solusi, checklist, dan jurnal proyek</td></tr>
          <tr><td>Sumatif</td><td>Rubrik PBL, rubrik PjBL (0–4 berbobot), dan kuis evaluasi</td></tr>
          <tr><td>Sikap</td><td>Penilaian diri dimensi Profil Pelajar Pancasila dan penilaian antarteman</td></tr>
        </tbody></table></div>`,
    },
    pancasila: {
      label: "Sila & CP",
      html: () => `
        <h2>Sila, simbol, dan capaian pembelajaran</h2>
        <div class="grid grid-5">${D.SILA.map((s) => `<div class="card sila-card"><div class="ikon" aria-hidden="true">${s.ikon}</div><h3>Sila ${s.n}</h3><p class="small">${esc(s.nama)}</p><span class="chip gold">${esc(s.simbol)}</span></div>`).join("")}</div>
        <h3 style="margin-top:20px">${esc(D.CP.judul)}</h3>
        <ul>${D.CP.poin.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p class="alert alert-warn small">${esc(D.CP.catatan)}</p>
        <h3>Dimensi Profil Pelajar Pancasila</h3>
        <ol>${D.DIMENSIONS.map((d) => `<li>${esc(d.label)}</li>`).join("")}</ol>`,
    },
  };

  App.pages.materi = function () {
    const tab = MATERI[App.ui.materiTab] ? App.ui.materiTab : "pbl";
    return `<div class="page-head"><h1>Materi</h1><p>Landasan konsep sebelum mempraktikkan studi kasus dan proyek.</p></div>
      <div class="tabs" role="tablist" aria-label="Bagian materi">${Object.entries(MATERI)
        .map(([k, m]) => `<button type="button" role="tab" id="tab-${k}" aria-selected="${k === tab}" aria-controls="materi-panel" data-action="materi-tab" data-tab="${k}">${esc(m.label)}</button>`)
        .join("")}</div>
      <section class="card" id="materi-panel" role="tabpanel" aria-labelledby="tab-${tab}">
        <div class="row" style="justify-content:flex-end">${App.speakBtn("materi-text")}</div>
        <div id="materi-text">${MATERI[tab].html()}</div>
      </section>`;
  };
  App.actions["materi-tab"] = (el) => {
    App.ui.materiTab = el.dataset.tab;
    App.render({ focusSel: "#tab-" + el.dataset.tab });
  };

  // ---------- Pengaturan ----------
  App.pages.pengaturan = function () {
    const s = App.state.settings;
    const kb = (App.storageBytes() / 1024).toFixed(1);
    const opt = (v, cur, label) => `<option value="${v}" ${Number(cur) === v ? "selected" : ""}>${label}</option>`;
    return `<div class="page-head"><h1>Pengaturan</h1><p>Identitas, aksesibilitas, dan penyimpanan.</p></div>
      <div class="grid grid-2">
        ${App.profileForm()}
        <section class="card" aria-labelledby="a11y-title">
          <h2 id="a11y-title">Aksesibilitas</h2>
          <div class="field"><label for="set-scale">Ukuran teks</label><select id="set-scale" data-change="setting" data-key="scale">
            ${opt(1, s.scale, "Normal (100%)")}${opt(1.15, s.scale, "Besar (115%)")}${opt(1.3, s.scale, "Sangat besar (130%)")}</select></div>
          <label class="check"><input type="checkbox" data-change="setting" data-key="contrast" ${s.contrast ? "checked" : ""}><span>Kontras tinggi</span></label>
          <label class="check"><input type="checkbox" data-change="setting" data-key="motion" ${s.motion ? "checked" : ""}><span>Kurangi animasi</span></label>
          <div class="field" style="margin-top:10px"><label for="set-tts">Kecepatan suara bacakan</label><select id="set-tts" data-change="setting" data-key="ttsRate">
            ${opt(0.8, s.ttsRate, "Lambat")}${opt(0.95, s.ttsRate, "Normal")}${opt(1.15, s.ttsRate, "Cepat")}</select>
            <span class="hint">Fitur bacakan memakai suara bawaan browser; tidak ada teks yang dikirim ke server.</span></div>
          <h3>Penyimpanan</h3>
          <p class="small">Data tersimpan di browser ini (± ${kb} KB). Data akan hilang jika riwayat/situs dihapus—cadangkan lewat <a href="#/portofolio">Portofolio</a>.</p>
          <h3>Mode offline</h3>
          <p class="small">Setelah dibuka sekali saat online, website tetap dapat dipakai tanpa internet. Anda juga dapat memasangnya seperti aplikasi di HP/laptop.</p>
          ${App.installPrompt ? `<button type="button" class="btn btn-secondary" data-action="install-app">📲 Pasang aplikasi</button>` : `<p class="small muted">Jika tombol pasang tidak muncul, gunakan menu browser “Instal aplikasi” / “Tambahkan ke layar utama”.</p>`}
        </section>
      </div>`;
  };
  App.actions["install-app"] = async () => {
    const p = App.installPrompt;
    if (!p) return;
    App.installPrompt = null;
    p.prompt();
    await p.userChoice.catch(() => null);
    App.render();
  };

  App.changes.setting = function (el) {
    const key = el.dataset.key;
    App.state.settings[key] = el.type === "checkbox" ? el.checked : Number(el.value);
    App.save();
    App.applySettings();
  };
})();
