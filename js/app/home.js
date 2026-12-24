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

  App.secHead = (eyebrow, title, id, lead) =>
    `<div class="sec-head"><span class="eyebrow">${esc(eyebrow)}</span><h2 id="${id}">${esc(title)}</h2>${lead ? `<p class="muted">${esc(lead)}</p>` : ""}</div>`;
  App.ring = (value, total, label, color) => {
    const pct = total ? Math.round((value / total) * 100) : 0;
    return `<div class="ring ${color || ""}" style="--p:${pct}" role="img" aria-label="${esc(label)}: ${pct}%"><span>${pct}%</span></div>`;
  };

  /** Langkah berikutnya yang paling masuk akal berdasarkan progres mahasiswa. */
  function nextStep(st, s) {
    const open = D.CASES.find((c) => C.countDone(App.caseDone(st.pbl[c.id]), 5) < 5) || D.CASES[0];
    if (!st.prepost.pre) return ["#/kuis", "Kerjakan pretest", "Ukur pemahaman awal sebelum mulai."];
    if (s.casesComplete < 1) return ["#/pbl/" + open.id, "Lanjutkan studi kasus", `“${open.judul}” menunggu Anda.`];
    if (s.pjblDone < 6) return ["#/pjbl", "Lanjutkan proyek PjBL", `${s.pjblDone}/6 tahap proyek selesai.`];
    if (!st.prepost.post) return ["#/kuis", "Kerjakan posttest", "Lihat peningkatan Anda dengan N-gain."];
    if (!st.modul.savedAt) return ["#/modul", "Susun modul ajar", "Siapkan perangkat untuk praktik mengajar."];
    if (s.refFilled < D.REFLECTION.length) return ["#/refleksi", "Lengkapi refleksi", `${s.refFilled}/${D.REFLECTION.length} pertanyaan terisi.`];
    return ["#/portofolio", "Ekspor portofolio", "Kirim hasil kerja Anda ke dosen."];
  }

  const FEATURES = [
    ["#/materi", "📘", "c1", "Materi", "Konsep, sintaks, dan integrasi PBL–PjBL beserta nilai Pancasila."],
    ["#/pbl", "🧩", "c2", "Studi Kasus PBL", `${D.CASES.length} kasus konflik kelas dengan umpan balik setiap pilihan solusi.`],
    ["#/pjbl", "🤝", "c3", "Proyek PjBL", "Proyek gotong royong dengan jadwal, checklist, dan jurnal."],
    ["#/kuis", "📝", "c4", "Kuis & Pre–Post", `${D.QUIZ.length} soal berpembahasan, pretest–posttest, dan N-gain.`],
    ["#/refleksi", "💭", "c5", "Refleksi & Sikap", "Refleksi terstruktur, penilaian diri, dan antarteman."],
    ["#/modul", "🗂️", "c1", "Modul Ajar", "Isi otomatis, unduh .doc lengkap dengan lampiran."],
    ["#/lkpd", "🖨️", "c2", "LKPD", "LKPD PBL dan PjBL siap cetak untuk siswa SD."],
    ["#/observasi", "👀", "c3", "Observasi", "Lembar keterlaksanaan sintaks saat microteaching."],
    ["#/portofolio", "📂", "c4", "Portofolio", "Ringkasan progres, ekspor ke dosen, impor umpan balik."],
    ["#/dosen", "🎓", "c5", "Mode Dosen", "Rubrik berbobot, analitik kelas, dan rekap CSV."],
  ];

  const STEPS = [
    ["🧒", "Alami sebagai siswa", "Kerjakan kasus dan proyek dari sudut pandang siswa SD agar Anda merasakan setiap sintaks."],
    ["🧑‍🏫", "Amati sebagai guru", "Setiap tahap menampilkan peran guru dan aktivitas siswa yang kelak Anda fasilitasi."],
    ["🗂️", "Siapkan perangkat ajar", "Susun modul ajar dan LKPD untuk microteaching/PPL, lalu minta teman mengisi lembar observasi."],
    ["🎓", "Refleksi & dinilai dosen", "Isi refleksi, ekspor portofolio, lalu terima umpan balik dosen."],
  ];

  App.pages.beranda = function () {
    const st = App.state;
    const s = App.summary(st);
    const p = st.profile;
    const orbit = D.SILA.map((x, i) => `<span class="orbit-item o${i + 1}" title="Sila ${x.n}: ${esc(x.simbol)}"><span aria-hidden="true">${x.ikon}</span><small>Sila ${x.n}</small></span>`).join("");
    const [href, label, hint] = nextStep(st, s);
    const welcome =
      p.nama && p.nim
        ? `<section class="welcome card"><div class="avatar" aria-hidden="true">${esc(p.nama.trim().charAt(0).toUpperCase())}</div>
            <div class="welcome-text"><p class="muted small">Selamat datang kembali</p><p>Selamat datang, <strong>${esc(p.nama)}</strong> <span class="muted">(${esc(p.nim)})</span></p></div>
            <div class="welcome-next"><span class="small muted">${esc(hint)}</span><a class="btn" href="${href}">${esc(label)} →</a></div></section>`
        : App.profileForm("Mulai dengan mengisi identitas");
    return `
      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <span class="pill">🇮🇩 Untuk mahasiswa PGSD · Pembelajaran Pendidikan Pancasila SD</span>
            <h1>Laboratorium <span class="hl">PBL &amp; PjBL</span> Terpadu</h1>
            <p class="lead">Praktikkan <strong>Problem-Based Learning</strong> untuk melatih berpikir kritis, lalu wujudkan solusinya lewat
            <strong>Project-Based Learning</strong> yang menguatkan karakter dan Profil Pelajar Pancasila—sebelum Anda menerapkannya di kelas SD.</p>
            <div class="row"><a class="btn btn-light" href="#/pbl">Mulai studi kasus</a><a class="btn btn-outline-light" href="#/materi">Pelajari materi</a></div>
            <ul class="hero-stats">
              <li><strong>${D.CASES.length}</strong><span>kasus PBL</span></li><li><strong>${D.PROJECTS.length}</strong><span>proyek PjBL</span></li>
              <li><strong>${D.PBL_SYNTAX.length + D.PJBL_SYNTAX.length}</strong><span>sintaks</span></li><li><strong>${D.QUIZ.length}</strong><span>soal kuis</span></li>
            </ul>
          </div>
          <div class="hero-art" aria-hidden="true"><div class="orbit-ring"></div><div class="emblem"><svg viewBox="0 0 64 64" width="84" height="84"><path d="M32 6l6.6 13.4 14.8 2.1-10.7 10.4 2.5 14.7L32 39.7l-13.2 6.9 2.5-14.7L10.6 21.5l14.8-2.1z" fill="#f2c94c"/><rect x="14" y="50" width="36" height="6" rx="3" fill="#fff"/></svg><span>Pancasila</span></div>${orbit}</div>
        </div>
      </section>
      ${welcome}
      <section aria-labelledby="peran-title" class="section">
        ${App.secHead("Panduan", "Cara memakai laboratorium ini", "peran-title")}
        <ol class="steps">${STEPS.map(([ic, t, d], i) => `<li class="step-card"><span class="step-num">${i + 1}</span><span class="step-icon" aria-hidden="true">${ic}</span><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p></li>`).join("")}</ol>
      </section>
      <section aria-labelledby="alur-title" class="section">
        ${App.secHead("Model terpadu", "Alur pembelajaran terpadu", "alur-title", "Masalah memicu penyelidikan, solusinya diwujudkan menjadi proyek, lalu semuanya direfleksikan.")}
        <ol class="timeline">${D.INTEGRATION_FLOW.map((f, i) => `<li><span class="dot">${i + 1}</span><strong>${esc(f.label)}</strong><span class="small muted">${esc(f.detail)}</span></li>`).join("")}</ol>
      </section>
      <section aria-labelledby="progres-title" class="section">
        ${App.secHead("Pantau", "Progres Anda", "progres-title")}
        <div class="grid grid-4">
          <div class="card stat-card">${App.ring(s.pblDone, s.pblTotal, "Progres PBL")}<div><p class="muted small">Tahap PBL</p><p class="stat">${s.pblDone}/${s.pblTotal}</p><p class="small muted">${s.casesComplete} kasus tuntas</p></div></div>
          <div class="card stat-card">${App.ring(s.pjblDone, 6, "Progres PjBL", "gold")}<div><p class="muted small">Tahap PjBL</p><p class="stat">${s.pjblDone}/6</p><p class="small muted">${s.pjblProject && s.pjblDone ? esc(s.pjblProject.judul) : "Belum memilih proyek"}</p></div></div>
          <div class="card stat-card">${App.ring(s.quizBest || 0, 100, "Kuis terbaik", "blue")}<div><p class="muted small">Kuis terbaik</p><p class="stat">${s.quizBest === null ? "–" : s.quizBest}</p><p class="small muted">${s.quizCount} percobaan · KKM ${D.QUIZ_KKM}</p></div></div>
          <div class="card stat-card">${App.ring(s.refFilled, D.REFLECTION.length, "Refleksi", "green")}<div><p class="muted small">Refleksi</p><p class="stat">${s.refFilled}/${D.REFLECTION.length}</p><p class="small muted">Penilaian diri ${s.attitude.complete ? "lengkap" : "belum lengkap"}</p></div></div>
        </div>
      </section>
      <section aria-labelledby="fitur-title" class="section">
        ${App.secHead("Jelajahi", "Semua fitur", "fitur-title")}
        <div class="grid grid-feature">${FEATURES.map(([h, ic, c, t, d]) => `<a class="card card-link feature" href="${h}"><span class="icon-badge ${c}" aria-hidden="true">${ic}</span><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p><span class="go" aria-hidden="true">→</span></a>`).join("")}</div>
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
