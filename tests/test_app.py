"""Uji PRAKARSA dengan Playwright (Chromium).

Jalankan dari akar proyek:  python3 tests/test_app.py
Server statis dijalankan otomatis pada port acak.

Uji di perangkat lain (emulasi):
  PRAKARSA_ENGINE=webkit PRAKARSA_DEVICE="iPhone 14" python3 tests/test_app.py
  PRAKARSA_DEVICE="Pixel 7" python3 tests/test_app.py
"""
import functools
import http.server
import json
import os
import sys
import tempfile
import threading
import unittest

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = start_server()
        cls.url = f"http://localhost:{cls.httpd.server_address[1]}/index.html"
        cls.pw = sync_playwright().start()
        cls.browser = getattr(cls.pw, os.environ.get("PRAKARSA_ENGINE", "chromium")).launch()
        device = os.environ.get("PRAKARSA_DEVICE")
        cls.device = dict(cls.pw.devices[device]) if device else {}
        cls.device.pop("default_browser_type", None)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def new_page(self):
        ctx = self.browser.new_context(accept_downloads=True, **self.device)
        page = ctx.new_page()
        self.errors = []
        page.on("pageerror", lambda e: self.errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        page.on("dialog", lambda d: d.accept())
        page.goto(self.url)
        return ctx, page


class CoreLogic(Base):
    def test_core(self):
        ctx, page = self.new_page()
        r = page.evaluate(
            """() => {
          const C = window.Core;
          const segs = C.diffWords('kelas kotor karena piket', 'kelas bersih karena piket adil');
          const before = segs.filter(s => s.op !== 'insert').map(s => s.text).join('');
          const after = segs.filter(s => s.op !== 'delete').map(s => s.text).join('');
          const crit = [
            {id:'a', weight:1, levels:[0,1,2,3,4].map(score=>({score}))},
            {id:'b', weight:3, levels:[0,1,2].map(score=>({score}))},
          ];
          const att = C.attitudeScore(
            [{id:'x',dim:'d1'},{id:'y',dim:'d1'}], [{id:'d1',label:'D'}], {x:4, y:3});
          return {
            before, after, sum: C.summarizeDiff(segs),
            rubric: C.scoreRubric(crit, {a:4, b:1}),
            missing: C.scoreRubric(crit, {a:4}),
            unknown: C.scoreRubric(crit, {a:4, b:3}),
            finalNull: C.finalScore({pbl:80, pjbl:null, kuis:90}, {pbl:.4, pjbl:.4, kuis:.2}),
            final: C.finalScore({pbl:80, pjbl:70, kuis:90}, {pbl:.4, pjbl:.4, kuis:.2}),
            quiz: C.scoreQuiz([{id:'q1',answer:2},{id:'q2',answer:0}], {q1:2, q2:1}),
            quizZero: C.scoreQuiz([{id:'q1',answer:0}], {}),
            att: att.dimensions[0], attIncomplete: C.attitudeScore([{id:'x',dim:'d1'}], [{id:'d1',label:'D'}], {}).complete,
            access: C.stageAccess(3, {1:true}),
            pfBad: C.validatePortfolio({app:'x'}).ok,
            pfNoNim: C.validatePortfolio({app:C.APP_ID, type:'portfolio', data:{profile:{nim:' '}}}).ok,
            fbWrongNim: C.validateFeedback({app:C.APP_ID, type:'feedback', nim:'1'}, '2').ok,
            csv: C.toCSV([['a,b', 'c"d', 'e']]),
            esc: C.esc('<img src=x onerror="a">'),
            gain: C.nGain(40, 70), gainMax: C.nGain(100, 100), gainNeg: C.nGain(60, 40),
            cats: [C.nGainCategory(0.7), C.nGainCategory(0.3), C.nGainCategory(0.29), C.nGainEffectiveness(0.35), C.nGainEffectiveness(0.5), C.nGainEffectiveness(0.8)],
            diff: [C.difficulty(0.8), C.difficulty(0.5), C.difficulty(0.2)],
            pctCat: [C.percentCategory(81), C.percentCategory(75), C.percentCategory(41), C.percentCategory(40)],
            mean: C.mean([80, null, 70]),
          };
        }"""
        )
        self.assertEqual(r["before"], "kelas kotor karena piket")
        self.assertEqual(r["after"], "kelas bersih karena piket adil")
        self.assertEqual((r["sum"]["added"], r["sum"]["removed"]), (2, 1))
        # (100*1 + 50*3) / 4 = 62.5
        self.assertEqual(r["rubric"]["score"], 62.5)
        self.assertFalse(r["missing"]["ok"])
        self.assertFalse(r["unknown"]["ok"])
        self.assertIsNone(r["finalNull"])
        self.assertEqual(r["final"], 78)
        self.assertEqual((r["quiz"]["correct"], r["quiz"]["score"]), (1, 50))
        self.assertEqual(r["quizZero"]["detail"][0]["chosen"], None)
        self.assertEqual(r["att"]["avg"], 3.5)
        self.assertEqual(r["att"]["predicate"]["code"], "SB")
        self.assertFalse(r["attIncomplete"])
        self.assertEqual([a["available"] for a in r["access"]], [True, True, False])
        self.assertFalse(r["pfBad"])
        self.assertFalse(r["pfNoNim"])
        self.assertFalse(r["fbWrongNim"])
        self.assertEqual(r["csv"], '"a,b","c""d",e')
        self.assertNotIn("<", r["esc"])
        self.assertEqual(r["gain"], 0.5)
        self.assertIsNone(r["gainMax"])
        self.assertEqual(r["gainNeg"], -0.5)
        self.assertEqual(r["cats"], ["Tinggi", "Sedang", "Rendah", "Tidak efektif", "Kurang efektif", "Efektif"])
        self.assertEqual(r["diff"], ["Mudah", "Sedang", "Sukar"])
        self.assertEqual(r["pctCat"], ["Sangat baik", "Baik", "Cukup", "Kurang"])
        self.assertEqual(r["mean"], 75)
        self.assertEqual(self.errors, [])
        ctx.close()


class EndToEnd(Base):
    def fill_stage_textareas(self, page, values):
        for name, value in values.items():
            page.fill(f"form[data-handler] textarea[name='{name}']", value)

    def test_full_flow(self):
        ctx, page = self.new_page()
        tmp = tempfile.mkdtemp()

        # Identitas (dengan upaya XSS untuk memastikan escape)
        page.fill("input[name='nama']", "Sari <img src=x onerror=alert(1)>")
        page.fill("input[name='nim']", "2201001")
        page.click("form[data-handler='profile'] button[type='submit']")
        self.assertIn("Selamat datang", page.inner_text("#app"))
        self.assertEqual(page.locator("#app img").count(), 0)

        # ---- PBL: kasus piket ----
        page.goto(self.url + "#/pbl/piket")
        self.assertTrue(page.locator(".stepper button[data-stage='2']").is_disabled())
        rumusan = "Kelas kotor karena dua anggota kelompok piket tidak menjalankan tugas dan teman saling menyalahkan"
        page.fill("textarea[name='rumusan']", "terlalu pendek")
        page.fill("textarea[name='pihak']", "Dimas, Sari, Rina, Bayu")
        page.click("form[data-handler='pbl1'] button[type='submit']")
        self.assertIn("Kirim jawaban awal", page.inner_text("#app"))  # ditolak: < 10 kata
        page.fill("textarea[name='rumusan']", rumusan)
        page.click("form[data-handler='pbl1'] button[type='submit']")
        self.assertIn("Tahap 2 dari 5", page.inner_text("#app"))

        page.check("input[name='sila'][value='2']")
        page.check("input[name='sila'][value='5']")
        self.fill_stage_textareas(page, {"alasan": "Keadilan pembagian tugas", "pertanyaan": "Mengapa Bayu tidak piket?\nBagaimana pembagian yang adil?"})
        page.click("form[data-handler='pbl2'] button[type='submit']")
        self.assertIn("Pertimbangkan juga sila 3", page.inner_text("#app"))
        page.click("button[data-action='pbl-stage'][data-stage='3']:not(.stepper button)")

        self.fill_stage_textareas(page, {"fakta": "Dua anggota terlambat dan bermain bola", "alasan": "Solusi adil dan musyawarah"})
        page.check("input[name='pilihan'][value='a']")
        page.click("form[data-handler='pbl3'] button[type='submit']")
        self.assertIn("belum tepat", page.inner_text("#app"))
        self.assertTrue(page.locator(".stepper button[data-stage='4']").is_disabled())
        page.check("input[name='pilihan'][value='b']")
        page.click("form[data-handler='pbl3'] button[type='submit']")
        self.assertIn("Solusi tepat ditemukan dalam 2 percobaan", page.inner_text("#app"))

        page.click(".stepper button[data-stage='4']")
        self.fill_stage_textareas(page, {"klaim": "Musyawarah piket", "bukti": "Rina capek menyapu sendiri", "penalaran": "Sila 5 keadilan", "rencana": "Membuat jadwal piket adil"})
        page.click("form[data-handler='pbl4'] button[type='submit']")
        self.assertIn("Jadikan proyek PjBL", page.inner_text("#app"))

        page.click(".stepper button[data-stage='5']")
        page.fill("textarea[name='revisi']", rumusan + " sehingga perlu kesepakatan piket yang adil")
        self.assertIn("ins", page.inner_html("#diff-preview"))
        page.fill("form[data-handler='pbl5'] textarea[name='alasan']", "Setelah menyelidiki kami menemukan akar masalahnya")
        page.click("form[data-handler='pbl5'] button[type='submit']")
        self.assertIn("Kasus tuntas", page.inner_text("#app"))
        # Jawaban awal tetap utuh
        stored = page.evaluate("() => JSON.parse(localStorage.getItem('prakarsa.v1')).pbl.piket")
        self.assertEqual(stored["s1"]["rumusan"], rumusan)
        self.assertFalse(stored["s3"]["firstCorrect"])

        # ---- PjBL dari kasus ----
        page.click("button[data-action='to-project']")
        page.wait_for_function("location.hash === '#/pjbl'")
        self.assertIn("Kelas Bersih, Hati Senang", page.inner_text("#app"))
        self.assertIn("Berangkat dari kasus", page.input_value("textarea[name='kaitan']"))
        page.click("form[data-handler='pjbl1'] button[type='submit']")
        page.click("button[data-action='pjbl-stage'][data-stage='2']:not(.stepper button)")
        self.fill_stage_textareas(page, {"tujuan": "Kelas bersih", "anggota": "Sari - Ketua\nBayu - Penyapu"})
        page.click("form[data-handler='pjbl2'] button[type='submit']")
        page.click(".stepper button[data-stage='3']")
        page.click("button[data-action='jadwal-fill']")
        page.fill("#jd-t-0", "2026-01-05")
        page.fill("#jd-t-1", "2026-01-06")
        page.click("form[data-handler='pjbl3'] button[type='submit']")
        self.assertIn("Tersimpan", page.inner_text("#app"))
        page.click(".stepper button[data-stage='4']")
        self.assertTrue(page.locator("button[data-action='pjbl4-done']").is_disabled())
        for t in ["t1", "t2", "t3", "t4"]:
            page.check(f"#cl-{t}")
        page.fill("form[data-handler='pjblJurnal'] textarea[name='kegiatan']", "Kerja bakti hari pertama")
        page.click("form[data-handler='pjblJurnal'] button[type='submit']")
        self.assertIn("Jurnal (1)", page.inner_text("#app"))
        page.click("button[data-action='pjbl4-done']")
        self.assertIn("Tahap 5 dari 6", page.inner_text("#app"))
        page.fill("textarea[name='deskripsi']", "Kelas bersih dan poster terpasang")
        page.fill("input[name='tautan']", "javascript:alert(1)")
        page.click("form[data-handler='pjbl5'] button[type='submit']")
        self.assertNotIn("Tersimpan", page.inner_text("#app"))
        page.fill("input[name='tautan']", "")
        page.click("form[data-handler='pjbl5'] button[type='submit']")
        page.click(".stepper button[data-stage='6']")
        self.fill_stage_textareas(page, {"berhasil": "Kompak", "perbaikan": "Waktu", "nilai": "Gotong royong"})
        page.click("form[data-handler='pjbl6'] button[type='submit']")
        self.assertIn("Proyek tuntas", page.inner_text("#app"))

        # ---- Kuis (jawab semua benar) ----
        page.goto(self.url + "#/kuis")
        page.click("button[data-action='quiz-start'][data-mode='latihan']")
        answers = page.evaluate("() => Object.fromEntries(DATA.QUIZ.map(q => [q.id, q.answer]))")
        for qid, ans in answers.items():
            page.check(f"#q-{qid}-{ans}")
        page.click("form[data-handler='quiz'] button[type='submit']")
        self.assertIn("Tuntas", page.inner_text("#app"))

        # ---- Refleksi & sikap ----
        page.goto(self.url + "#/refleksi")
        page.fill("textarea[name='r1']", "PBL untuk masalah, PjBL untuk aksi")
        page.click("form[data-handler='refleksi'] button[type='submit']")
        page.click("#rtab-sikap")
        for i in range(1, 13):
            page.check(f"#sk-s{i}-4")
        page.click("form[data-handler='sikap'] button[type='submit']")
        self.assertIn("Sangat Baik", page.inner_text("#app"))
        page.click("#rtab-teman")
        page.fill("form[data-handler='peer'] input[name='nama']", "Bayu")
        for a in ["kerjasama", "tanggung", "menghargai", "kontribusi"]:
            page.select_option(f"#peer-{a}", "3")
        page.click("form[data-handler='peer'] button[type='submit']")
        self.assertIn("Bayu", page.inner_text("#ref-panel"))

        # ---- LKPD ----
        page.goto(self.url + "#/lkpd")
        self.assertIn("Piket yang Terlupakan", page.inner_text("#lkpd-preview"))
        page.check("input[data-key='filled']")
        self.assertIn("dua anggota kelompok piket", page.inner_text("#lkpd-preview"))
        page.select_option("#lk-type", "pjbl")
        self.assertIn("Jadwal Kegiatan", page.inner_text("#lkpd-preview"))
        with page.expect_download() as dl:
            page.click("button[data-action='lkpd-doc']")
        self.assertTrue(dl.value.suggested_filename.endswith(".doc"))

        # ---- Ekspor portofolio ----
        page.goto(self.url + "#/portofolio")
        with page.expect_download() as dl:
            page.click("button[data-action='export-portfolio']")
        pf_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(pf_path)
        with open(pf_path, encoding="utf-8") as fh:
            pf = json.load(fh)
        self.assertEqual(pf["type"], "portfolio")
        self.assertNotIn("drafts", pf["data"])

        # ---- Dosen ----
        dctx, dpage = self.new_page()
        dpage.goto(self.url + "#/dosen")
        dpage.set_input_files("input[data-change='dosen-import']", pf_path)
        self.assertIn("2201001", dpage.inner_text("#app"))
        self.assertEqual(dpage.locator("#app img").count(), 0)
        dpage.goto(self.url + "#/dosen/2201001")
        for c in ["p1", "p2", "p3", "p4", "p5"]:
            dpage.check(f"#rb-pbl-{c}-4")
        for c in ["j1", "j2", "j3", "j4", "j5", "j6"]:
            dpage.check(f"#rb-pjbl-{c}-3")
        # PBL 100, PjBL 75, kuis 100 -> 0.4*100 + 0.4*75 + 0.2*100 = 90
        self.assertIn("90", dpage.inner_text("#final-score"))
        dpage.fill("form[data-handler='dosen-catatan'] textarea", "Bagus, pertajam bukti.")
        dpage.click("form[data-handler='dosen-catatan'] button[type='submit']")
        dpage.click("#dtab-pbl")
        self.assertIn("Piket yang Terlupakan", dpage.inner_text("#dosen-panel"))
        dpage.click("#dtab-penilaian")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-feedback']")
        fb_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(fb_path)
        dpage.goto(self.url + "#/dosen")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-csv']")
        csv_path = os.path.join(tmp, "rekap.csv")
        dl.value.save_as(csv_path)
        with open(csv_path, encoding="utf-8-sig") as fh:
            csv_text = fh.read()
        self.assertIn("2201001", csv_text)
        self.assertIn(",90,A,", csv_text)
        dctx.close()

        # ---- Mahasiswa impor umpan balik ----
        page.goto(self.url + "#/portofolio")
        page.set_input_files("input[data-change='import-feedback']", fb_path)
        page.wait_for_selector("text=Umpan balik dosen")
        self.assertIn("Bagus, pertajam bukti.", page.inner_text("#app"))
        self.assertIn("90 (A)", page.inner_text("#app"))

        # ---- Aksesibilitas ----
        page.goto(self.url + "#/pengaturan")
        page.select_option("#set-scale", "1.3")
        page.check("input[data-key='contrast']")
        self.assertTrue(page.evaluate("document.documentElement.classList.contains('contrast')"))
        page.reload()
        self.assertEqual(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--scale').trim()"), "1.3")

        # Halaman lain dirender tanpa galat
        for route in ["beranda", "materi", "pbl", "pjbl", "kuis", "refleksi", "lkpd", "portofolio", "dosen", "tidak-ada"]:
            page.goto(self.url + "#/" + route)
            self.assertTrue(page.inner_text("#app h1"))

        self.assertEqual(self.errors, [])
        ctx.close()


STUB_PROGRESS = """() => {
  const now = new Date().toISOString();
  App.state.pbl.piket = {
    attempts: ['b'],
    s1: {rumusan: 'Kelas kotor karena piket tidak adil dan saling menyalahkan antar teman sekelas', pihak: 'Kelompok piket', at: now},
    s2: {sila: [2, 5], alasan: 'Keadilan', pertanyaan: ['a', 'b'], peran: '', at: now},
    s3: {fakta: 'Fakta', alasan: 'Alasan', pilihan: 'b', firstCorrect: true, at: now},
    s4: {klaim: 'K', bukti: 'B', penalaran: 'P', kontra: '', rencana: 'R', at: now},
    s5: {revisi: 'Revisi', alasan: 'Karena ada fakta baru dari diskusi', cek: [0], at: now},
  };
  App.state.pjbl.active = 'kelas-bersih';
  App.state.pjbl.projects['kelas-bersih'] = {
    checklist: {t1: true}, jurnal: [], jadwal: [],
    s1: {pertanyaan: 'Bagaimana menjaga kelas bersih?', sila: [5], kaitan: 'K', at: now},
    s2: {tujuan: 'T', produk: 'P', alat: '', anggota: [{nama: 'Sari', peran: 'Ketua'}], at: now},
    s3: {jumlah: 2, at: now}, s4: {at: now}, s5: {deskripsi: 'D', tautan: '', indikator: [0], at: now},
    s6: {berhasil: 'B', perbaikan: 'P', nilai: 'N', at: now},
  };
  App.save();
}"""


class NewFeatures(Base):
    def answer_all(self, page, correct):
        answers = page.evaluate("() => Object.fromEntries(DATA.QUIZ.map(q => [q.id, q.answer]))")
        for qid, ans in answers.items():
            page.check(f"#q-{qid}-{ans if correct else (ans + 1) % 4}")
        page.click("form[data-handler='quiz'] button[type='submit']")

    def test_prepost_modul_observasi_analitik_offline(self):
        ctx, page = self.new_page()
        tmp = tempfile.mkdtemp()
        page.fill("input[name='nama']", "Rina")
        page.fill("input[name='nim']", "2201002")
        page.click("form[data-handler='profile'] button[type='submit']")

        # ---- Pretest (semua salah), pembahasan disembunyikan, posttest terkunci ----
        page.goto(self.url + "#/kuis")
        self.assertTrue(page.locator("button[data-action='quiz-start'][data-mode='post']").is_disabled())
        page.click("button[data-action='quiz-start'][data-mode='pre']")
        self.answer_all(page, correct=False)
        self.assertIn("Hasil Pretest", page.inner_text("#app"))
        self.assertNotIn("Pembahasan:", page.inner_text("#app"))
        page.click("button[data-action='quiz-cancel']")
        self.assertEqual(page.locator("button[data-action='quiz-start'][data-mode='pre']").count(), 0)
        self.assertIn("Tuntaskan minimal 1 kasus PBL", page.inner_text("#app"))

        # ---- Posttest setelah kasus & proyek tuntas ----
        page.evaluate(STUB_PROGRESS)
        page.reload()
        page.click("button[data-action='quiz-start'][data-mode='post']")
        self.answer_all(page, correct=True)
        text = page.inner_text("#app")
        self.assertIn("Hasil Posttest", text)
        self.assertIn("1.00", text)
        self.assertIn("Tinggi", text)
        self.assertIn("Pembahasan:", text)
        stored = page.evaluate("() => JSON.parse(localStorage.getItem('prakarsa.v1')).prepost")
        self.assertEqual((stored["pre"]["score"], stored["post"]["score"]), (0, 100))
        self.assertEqual(page.evaluate("JSON.parse(localStorage.getItem('prakarsa.v1')).quiz.attempts.length"), 0)

        # ---- Modul ajar: isi otomatis, draf bertahan, unduh .doc dengan lampiran ----
        page.goto(self.url + "#/modul")
        page.select_option("#md-case", "logat")
        page.select_option("#md-proj", "pojok-kebinekaan")
        page.click("button[data-action='modul-auto']")
        self.assertIn("Logat yang Ditertawakan", page.input_value("textarea[name='pbl1']"))
        self.assertIn("10/10 komponen", page.inner_text("#app"))
        page.fill("textarea[name='pemahaman']", "Pemahaman versi saya")
        page.goto(self.url + "#/beranda")
        page.goto(self.url + "#/modul")
        self.assertEqual(page.input_value("textarea[name='pemahaman']"), "Pemahaman versi saya")
        with page.expect_download() as dl:
            page.click("button[data-action='modul-doc']")
        doc_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(doc_path)
        with open(doc_path, encoding="utf-8-sig") as fh:
            doc = fh.read()
        self.assertIn("MODUL AJAR PENDIDIKAN PANCASILA", doc)
        self.assertIn("Pemahaman versi saya", doc)
        self.assertEqual(doc.count("LEMBAR KERJA PESERTA DIDIK"), 2)

        # ---- Observasi microteaching ----
        page.goto(self.url + "#/observasi")
        page.fill("form[data-handler='observasi'] input[name='praktikan']", "Rina")
        page.fill("form[data-handler='observasi'] input[name='nim']", "2201002")
        page.select_option("#obs-model", "pbl")
        self.assertEqual(page.input_value("form[data-handler='observasi'] input[name='praktikan']"), "Rina")
        self.assertEqual(page.locator("select[name^='o-pjbl-']").count(), 0)
        page.click("form[data-handler='observasi'] button[type='submit']")
        self.assertEqual(page.evaluate("JSON.parse(localStorage.getItem('prakarsa.v1')).observasi.length"), 0)
        for name in page.eval_on_selector_all("select[name^='o-']", "els => els.map(e => e.name)"):
            page.select_option(f"select[name='{name}']", "3")
        page.click("form[data-handler='observasi'] button[type='submit']")
        self.assertIn("75%", page.inner_text("#app"))
        with page.expect_download() as dl:
            page.click("button[data-action='obs-doc']")
        self.assertTrue(dl.value.suggested_filename.endswith(".doc"))

        # ---- Ekspor lalu analitik dosen ----
        page.goto(self.url + "#/portofolio")
        self.assertIn("75%", page.inner_text("#app"))
        with page.expect_download() as dl:
            page.click("button[data-action='export-portfolio']")
        pf_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(pf_path)

        dctx, dpage = self.new_page()
        dpage.goto(self.url + "#/dosen")
        dpage.set_input_files("input[data-change='dosen-import']", pf_path)
        dpage.click("#dview-analitik")
        panel = dpage.inner_text("#dview-panel")
        self.assertIn("Rata-rata N-gain", panel)
        self.assertIn("1.00", panel)
        self.assertEqual(dpage.locator("#dview-panel table").last.locator("tbody tr").count(), 15)
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='item-csv']")
        item_csv = os.path.join(tmp, "butir.csv")
        dl.value.save_as(item_csv)
        with open(item_csv, encoding="utf-8-sig") as fh:
            self.assertEqual(len(fh.read().strip().splitlines()), 16)
        dpage.goto(self.url + "#/dosen/2201002")
        dpage.click("#dtab-modul")
        self.assertIn("MODUL AJAR", dpage.inner_text("#dosen-panel"))
        dpage.click("#dtab-observasi")
        self.assertIn("75%", dpage.inner_text("#dosen-panel"))
        dpage.click("#dtab-kuis")
        self.assertIn("Tinggi", dpage.inner_text("#dosen-panel"))
        dpage.goto(self.url + "#/dosen")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-csv']")
        rekap = os.path.join(tmp, "rekap.csv")
        dl.value.save_as(rekap)
        with open(rekap, encoding="utf-8-sig") as fh:
            lines = fh.read().splitlines()
        self.assertIn("N-gain", lines[0])
        self.assertIn(",0,100,1,Tinggi,10/10,75,", lines[1])
        dctx.close()

        # ---- Mode offline ----
        self.assertTrue(page.evaluate("navigator.serviceWorker.ready.then(() => true)"))
        page.reload()
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        ctx.set_offline(True)
        page.goto(self.url + "#/modul")
        self.assertIn("Penyusun Modul Ajar", page.inner_text("#app h1"))
        ctx.set_offline(False)

        self.assertEqual(self.errors, [])
        ctx.close()


class Motion(Base):
    def test_count_up_and_reduced_motion(self):
        ctx, page = self.new_page()
        page.fill("input[name='nama']", "Dewi")
        page.fill("input[name='nim']", "2201003")
        page.click("form[data-handler='profile'] button[type='submit']")
        page.evaluate(STUB_PROGRESS)
        page.goto(self.url + "#/materi")
        page.goto(self.url + "#/beranda")
        self.assertTrue(page.evaluate("document.getElementById('app').classList.contains('anim-enter')"))
        page.locator(".figures").scroll_into_view_if_needed()
        page.wait_for_function("document.querySelector('[data-count]') && document.querySelector('.figures').classList.contains('in')")
        page.wait_for_timeout(900)
        counts = page.eval_on_selector_all("[data-count]", "els => els.map(e => [e.textContent, e.dataset.count])")
        self.assertTrue(counts)
        for shown, target in counts:
            self.assertEqual(float(shown), float(target))
        ctx.close()

        rctx = self.browser.new_context(reduced_motion="reduce", **self.device)
        rpage = rctx.new_page()
        rpage.goto(self.url + "#/pbl")
        self.assertFalse(rpage.evaluate("document.getElementById('app').classList.contains('anim-enter')"))
        self.assertEqual(rpage.locator(".reveal").count(), 0)
        rctx.close()
        self.assertEqual(self.errors, [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
