/* Lembar observasi microteaching: keterlaksanaan sintaks PBL–PjBL oleh praktikan. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const FK = "obs-new";
  const MODELS = { terpadu: "PBL–PjBL terpadu", pbl: "PBL saja", pjbl: "PjBL saja" };

  const sectionsFor = (model) => D.OBS_SECTIONS.filter((s) => !((model === "pbl" && s.id === "pjbl") || (model === "pjbl" && s.id === "pbl")));
  const keyOf = (sec, i) => `o-${sec.id}-${i}`;

  /** Persentase keterlaksanaan = jumlah skor / (4 × jumlah butir) × 100. */
  App.obsScore = function (o) {
    const secs = sectionsFor(o.model).map((sec) => {
      const vals = sec.items.map((_, i) => Number(o.skor[keyOf(sec, i)]) || 0);
      const pct = Math.round((vals.reduce((a, b) => a + b, 0) / (4 * vals.length)) * 10000) / 100;
      const done = vals.filter((x) => x > 0).length;
      return { id: sec.id, judul: sec.judul, pct, done, total: vals.length };
    });
    const all = sectionsFor(o.model).flatMap((sec) => sec.items.map((_, i) => Number(o.skor[keyOf(sec, i)]) || 0));
    const pct = Math.round((all.reduce((a, b) => a + b, 0) / (4 * all.length)) * 10000) / 100;
    return { secs, pct, kategori: C.percentCategory(pct), terlaksana: all.filter((x) => x > 0).length, total: all.length };
  };

  App.pages.observasi = function () {
    const d = (n) => App.draft(FK, n);
    const model = MODELS[d("model")] ? d("model") : "terpadu";
    const sel = (name, cur) => `<select id="${name}" name="${name}" data-draft required aria-label="Skor"><option value="">–</option>${D.OBS_SCALE.map(
      (l, i) => `<option value="${i}" ${String(cur) === String(i) ? "selected" : ""}>${i} — ${esc(l)}</option>`
    ).join("")}</select>`;
    const sections = sectionsFor(model)
      .map(
        (sec) => `<h3 style="margin-top:16px">${esc(sec.judul)}</h3><div class="table-wrap"><table><thead><tr><th>Aspek yang diamati</th><th style="width:200px">Skor (0–4)</th></tr></thead><tbody>${sec.items
          .map((it, i) => `<tr><td><label for="${keyOf(sec, i)}">${esc(it)}</label></td><td>${sel(keyOf(sec, i), d(keyOf(sec, i)))}</td></tr>`)
          .join("")}</tbody></table></div>`
      )
      .join("");
    const list = App.state.observasi
      .slice()
      .reverse()
      .map((o) => {
        const s = App.obsScore(o);
        return `<tr><td>${esc(o.tanggal)}</td><td>${esc(o.praktikan)}<br><span class="small muted">${esc(o.nim)}</span></td><td>${esc(MODELS[o.model])}</td><td><strong>${s.pct}%</strong></td><td><span class="chip ${s.pct > 60 ? "ok" : "warn"}">${s.kategori}</span></td>
          <td><div class="row"><button type="button" class="btn btn-sm" data-action="obs-print" data-oid="${o.id}">Cetak</button><button type="button" class="btn btn-secondary btn-sm" data-action="obs-doc" data-oid="${o.id}">.doc</button><button type="button" class="btn btn-danger btn-sm" data-action="obs-del" data-oid="${o.id}" aria-label="Hapus observasi ${esc(o.praktikan)}">✕</button></div></td></tr>`;
      })
      .join("");
    return `<div class="page-head"><h1>Observasi Microteaching</h1>
      <p>Lembar observasi keterlaksanaan sintaks untuk praktik mengajar. Diisi oleh teman sejawat atau dosen saat praktikan mengajar. Skor 0 berarti tidak terlaksana.</p></div>
      <h2>Riwayat observasi (${App.state.observasi.length})</h2>
      ${list ? `<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Praktikan</th><th>Model</th><th>Keterlaksanaan</th><th>Kategori</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${list}</tbody></table></div>` : `<p class="muted">Belum ada observasi.</p>`}
      <form class="card" data-handler="observasi" data-form="${FK}" style="margin-top:20px"><h2>Observasi baru</h2>
        <div class="grid grid-2">
          ${App.input("praktikan", "Nama praktikan", d("praktikan"), { required: true })}
          ${App.input("nim", "NIM praktikan", d("nim"), { required: true, hint: "Dipakai untuk mengaitkan observasi dengan portofolio praktikan di mode dosen." })}
          ${App.input("observer", "Nama observer", d("observer") || App.state.profile.nama, { required: true })}
          ${App.input("tanggal", "Tanggal", d("tanggal") || App.today(), { type: "date", required: true })}
          ${App.input("kelas", "Kelas/materi yang diajarkan", d("kelas"), { placeholder: "mis. Kelas 4 · Piket yang Terlupakan" })}
          <div class="field"><label for="obs-model">Model yang diobservasi</label><select id="obs-model" name="model" data-draft data-change="obs-model">${Object.entries(MODELS)
            .map(([k, l]) => `<option value="${k}" ${k === model ? "selected" : ""}>${esc(l)}</option>`)
            .join("")}</select></div>
        </div>
        <p class="small muted">Skala: ${D.OBS_SCALE.map((l, i) => i + " = " + esc(l)).join(" · ")}</p>
        ${sections}
        ${App.textarea("catatan", "Catatan dan saran untuk praktikan", d("catatan"), { rows: 3 })}
        <button class="btn" type="submit">Simpan observasi</button>
      </form>`;
  };

  App.changes["obs-model"] = (el) => {
    App.setDraft(FK, "model", el.value);
    App.render({ focusSel: "#obs-model" });
  };

  App.forms.observasi = function (form, fd) {
    const str = (n) => String(fd.get(n) || "").trim();
    const model = MODELS[str("model")] ? str("model") : "terpadu";
    const o = { id: C.uid("o"), praktikan: str("praktikan"), nim: str("nim"), observer: str("observer"), tanggal: str("tanggal"), kelas: str("kelas"), model, catatan: str("catatan"), skor: {}, at: App.now() };
    if (!o.praktikan || !o.nim || !o.observer || !o.tanggal) return App.toast("Lengkapi identitas praktikan, observer, dan tanggal.", true);
    for (const sec of sectionsFor(model)) {
      for (let i = 0; i < sec.items.length; i += 1) {
        const raw = fd.get(keyOf(sec, i));
        if (raw === null || raw === "") return App.toast("Beri skor untuk semua aspek yang diamati.", true);
        o.skor[keyOf(sec, i)] = Number(raw);
      }
    }
    App.state.observasi.push(o);
    App.clearDraft(FK);
    App.save();
    const s = App.obsScore(o);
    App.toast(`Observasi tersimpan: keterlaksanaan ${s.pct}% (${s.kategori}).`);
    App.render({ focus: true });
    window.scrollTo(0, 0);
  };

  App.obsHTML = function (o) {
    const s = App.obsScore(o);
    const body = sectionsFor(o.model)
      .map(
        (sec) => `<tr><th colspan="2" style="text-align:left">${esc(sec.judul)}</th></tr>${sec.items
          .map((it, i) => {
            const v = Number(o.skor[keyOf(sec, i)]) || 0;
            return `<tr><td>${esc(it)}</td><td style="text-align:center">${v} (${esc(D.OBS_SCALE[v])})</td></tr>`;
          })
          .join("")}`
      )
      .join("");
    return `<div class="lkpd"><h1>LEMBAR OBSERVASI MICROTEACHING</h1><p class="sub">Keterlaksanaan Sintaks ${esc(MODELS[o.model])} · Pendidikan Pancasila SD</p>
      <table class="ident"><tr><td>Praktikan</td><td>: ${esc(o.praktikan)} (${esc(o.nim)})</td></tr><tr><td>Observer</td><td>: ${esc(o.observer)}</td></tr>
      <tr><td>Tanggal</td><td>: ${esc(o.tanggal)}</td></tr><tr><td>Kelas/materi</td><td>: ${esc(o.kelas || "-")}</td></tr></table>
      <table><thead><tr><th>Aspek yang diamati</th><th style="width:28%">Skor</th></tr></thead><tbody>${body}</tbody></table>
      <table><tbody>${s.secs.map((x) => `<tr><td>${esc(x.judul)}</td><td>${x.pct}%</td></tr>`).join("")}
      <tr><th style="text-align:left">Keterlaksanaan keseluruhan</th><th>${s.pct}% (${esc(s.kategori)})</th></tr></tbody></table>
      <p><strong>Catatan dan saran:</strong></p><div class="answer">${esc(o.catatan || "-")}</div>
      <p class="small">Kategori: &gt;80% sangat baik; 61–80% baik; 41–60% cukup; ≤40% kurang.</p>
      <table class="ident" style="margin-top:24px;width:100%"><tr><td style="width:50%">Praktikan,<br><br><br>${esc(o.praktikan)}</td><td>Observer,<br><br><br>${esc(o.observer)}</td></tr></table></div>`;
  };

  /** Semua observasi untuk satu NIM: milik perangkat ini dan yang termuat dalam portofolio mahasiswa lain yang diimpor dosen. */
  App.observationsFor = function (nim) {
    const mine = App.state.observasi || [];
    const fromPeers = Object.values(App.dosen.students).flatMap((stu) => stu.data.observasi || []);
    const seen = new Set();
    return [...mine, ...fromPeers].filter((o) => String(o.nim) === String(nim) && !seen.has(o.id) && seen.add(o.id));
  };

  App.viewObservasi = function (list) {
    if (!list.length) return `<p class="muted">Belum ada observasi untuk mahasiswa ini.</p>`;
    const scores = list.map((o) => App.obsScore(o).pct);
    const avg = C.mean(scores);
    return `<p>Rata-rata keterlaksanaan: <strong>${avg}%</strong> (${C.percentCategory(avg)}) dari ${list.length} observasi.</p>
      <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Observer</th><th>Model</th><th>Keterlaksanaan</th><th>Catatan</th></tr></thead><tbody>${list
        .map((o, i) => `<tr><td>${esc(o.tanggal)}</td><td>${esc(o.observer)}</td><td>${esc(MODELS[o.model] || o.model)}</td><td>${scores[i]}% (${C.percentCategory(scores[i])})</td><td class="pre small">${esc(o.catatan || "-")}</td></tr>`)
        .join("")}</tbody></table></div>`;
  };

  const findObs = (id) => App.state.observasi.find((o) => o.id === id);
  App.actions["obs-print"] = (el) => {
    const o = findObs(el.dataset.oid);
    if (o) App.printHTML(App.obsHTML(o));
  };
  App.actions["obs-doc"] = (el) => {
    const o = findObs(el.dataset.oid);
    if (!o) return;
    App.downloadDoc(`Observasi-${App.slug(o.praktikan)}-${o.tanggal}`, App.obsHTML(o));
    App.toast("Lembar observasi diunduh.");
  };
  App.actions["obs-del"] = (el) => {
    if (!window.confirm("Hapus observasi ini?")) return;
    App.state.observasi = App.state.observasi.filter((o) => o.id !== el.dataset.oid);
    App.save();
    App.render();
  };
})();
