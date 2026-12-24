/* Konten pembelajaran PRAKARSA: PBL + PjBL terpadu untuk Pendidikan Pancasila SD. */
(function (root) {
  "use strict";

  const SILA = [
    { n: 1, nama: "Ketuhanan Yang Maha Esa", simbol: "Bintang", ikon: "★" },
    { n: 2, nama: "Kemanusiaan yang Adil dan Beradab", simbol: "Rantai", ikon: "⛓" },
    { n: 3, nama: "Persatuan Indonesia", simbol: "Pohon Beringin", ikon: "🌳" },
    { n: 4, nama: "Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan", simbol: "Kepala Banteng", ikon: "🐂" },
    { n: 5, nama: "Keadilan Sosial bagi Seluruh Rakyat Indonesia", simbol: "Padi dan Kapas", ikon: "🌾" },
  ];

  const PBL_SYNTAX = [
    {
      n: 1,
      nama: "Orientasi peserta didik pada masalah",
      pendek: "Orientasi masalah",
      guru: "Menyajikan masalah autentik yang dekat dengan kehidupan siswa dan memotivasi siswa terlibat.",
      siswa: "Mengamati masalah, mengenali pihak yang terlibat, dan merumuskan masalah dengan kalimat sendiri.",
    },
    {
      n: 2,
      nama: "Mengorganisasi peserta didik untuk belajar",
      pendek: "Organisasi belajar",
      guru: "Membentuk kelompok, membagi peran, dan membantu siswa menyusun pertanyaan penyelidikan.",
      siswa: "Mengaitkan masalah dengan nilai Pancasila dan menyusun pertanyaan yang perlu dijawab.",
    },
    {
      n: 3,
      nama: "Membimbing penyelidikan individu maupun kelompok",
      pendek: "Penyelidikan",
      guru: "Memfasilitasi pengumpulan informasi tanpa langsung memberikan jawaban.",
      siswa: "Mengumpulkan fakta, menimbang beberapa alternatif solusi, dan memilih yang paling sesuai nilai Pancasila.",
    },
    {
      n: 4,
      nama: "Mengembangkan dan menyajikan hasil karya",
      pendek: "Penyajian hasil",
      guru: "Membimbing siswa menyusun argumen dan menyajikan solusi.",
      siswa: "Menyajikan solusi dengan klaim, bukti, dan penalaran yang jelas serta rencana aksi.",
    },
    {
      n: 5,
      nama: "Menganalisis dan mengevaluasi proses pemecahan masalah",
      pendek: "Evaluasi proses",
      guru: "Memandu refleksi terhadap proses dan hasil penyelidikan.",
      siswa: "Merevisi jawaban awal dengan alasan dan merefleksikan proses berpikirnya.",
    },
  ];

  const PJBL_SYNTAX = [
    { n: 1, nama: "Penentuan pertanyaan mendasar", pendek: "Pertanyaan mendasar", guru: "Memantik pertanyaan esensial yang menuntut aksi nyata.", siswa: "Merumuskan pertanyaan pemandu proyek dan mengaitkannya dengan nilai Pancasila." },
    { n: 2, nama: "Mendesain perencanaan proyek", pendek: "Desain proyek", guru: "Membimbing penetapan tujuan, produk, alat-bahan, dan pembagian peran.", siswa: "Menyusun rancangan proyek dan membagi tugas secara adil." },
    { n: 3, nama: "Menyusun jadwal", pendek: "Jadwal", guru: "Membantu menyusun linimasa yang realistis.", siswa: "Membuat jadwal kegiatan beserta penanggung jawabnya." },
    { n: 4, nama: "Memonitor peserta didik dan kemajuan proyek", pendek: "Monitoring", guru: "Memantau keaktifan dan kemajuan melalui checklist dan jurnal.", siswa: "Melaksanakan kegiatan, mencentang checklist, dan mengisi jurnal harian." },
    { n: 5, nama: "Menguji hasil", pendek: "Uji hasil", guru: "Menilai produk dan ketercapaian indikator.", siswa: "Mendeskripsikan produk dan memeriksa indikator keberhasilan." },
    { n: 6, nama: "Mengevaluasi pengalaman", pendek: "Evaluasi", guru: "Memfasilitasi refleksi kelompok dan individu.", siswa: "Merefleksikan proses, kendala, dan nilai Pancasila yang dipraktikkan." },
  ];

  const INTEGRATION_FLOW = [
    { label: "Masalah nyata", detail: "Konflik kecil di kelas/lingkungan (PBL tahap 1–2)" },
    { label: "Penyelidikan & solusi", detail: "Menimbang alternatif berbasis nilai Pancasila (PBL tahap 3–4)" },
    { label: "Proyek aksi", detail: "Solusi diwujudkan menjadi proyek gotong royong (PjBL tahap 1–5)" },
    { label: "Refleksi terpadu", detail: "Evaluasi proses PBL dan pengalaman proyek (PBL 5 + PjBL 6)" },
  ];

  const CASES = [
    {
      id: "piket",
      judul: "Piket yang Terlupakan",
      fase: "Fase B (Kelas 3–4)",
      tema: "Tanggung jawab & keadilan",
      silaKunci: [2, 3, 5],
      proyek: "kelas-bersih",
      ringkas: "Kelas kotor karena beberapa siswa tidak piket, lalu murid saling menyalahkan.",
      narasi: [
        "Senin pagi, kelas 4B terlihat kotor. Sampah kertas berserakan di bawah meja dan papan tulis belum dihapus. Menurut jadwal, kelompok piket hari Senin adalah Dimas, Sari, Rina, dan Bayu.",
        "Sari dan Rina datang lebih awal dan mulai menyapu. Dimas dan Bayu datang terlambat lalu langsung bermain bola di halaman. \"Kami sudah capek menyapu sendiri!\" kata Rina. Bayu menjawab, \"Kan kalian sudah datang duluan, ya kalian saja.\"",
        "Teman-teman lain ikut menyalahkan kelompok piket karena kelas tidak nyaman dipakai belajar. Suasana menjadi tegang, dan Sari berkata ia tidak mau satu kelompok lagi dengan Bayu.",
      ],
      tokoh: ["Dimas", "Sari", "Rina", "Bayu", "Teman sekelas", "Wali kelas"],
      pemantik: ["Mengapa pembagian tugas piket harus adil?", "Apa akibatnya jika satu orang tidak menjalankan kewajibannya?", "Bagaimana cara menegur teman tanpa menyakiti perasaannya?"],
      penjelasanSila: "Sila ke-5 (keadilan: hak dan kewajiban dijalankan seimbang), sila ke-2 (menegur dengan santun dan tidak menyakiti), dan sila ke-3 (menjaga kerukunan kelas agar tidak terpecah).",
      opsi: [
        { id: "a", teks: "Wali kelas langsung menghukum Dimas dan Bayu membersihkan kelas sendirian selama seminggu.", kategori: "kurang", sila: [5], umpanBalik: "Ada unsur keadilan, tetapi hukuman tanpa dialog tidak membuat siswa memahami alasannya dan bisa menimbulkan dendam. Dalam PBL, siswa diajak menemukan solusi sendiri." },
        { id: "b", teks: "Kelompok piket bermusyawarah bersama wali kelas: Dimas dan Bayu meminta maaf, lalu kelompok membuat kesepakatan pembagian tugas piket yang jelas dan saling mengingatkan.", kategori: "tepat", sila: [2, 3, 4, 5], umpanBalik: "Tepat. Solusi ini menjalankan keadilan (sila 5), menghargai perasaan teman (sila 2), menjaga persatuan kelas (sila 3), dan diputuskan lewat musyawarah (sila 4)." },
        { id: "c", teks: "Sari dan Rina dipindahkan ke kelompok lain agar tidak bertengkar lagi dengan Bayu.", kategori: "tidak", sila: [], umpanBalik: "Kurang tepat. Masalah tidak terselesaikan, hanya dipindahkan. Siswa tidak belajar bertanggung jawab dan menyelesaikan konflik." },
        { id: "d", teks: "Piket dihapus dan kebersihan kelas diserahkan kepada petugas sekolah.", kategori: "tidak", sila: [], umpanBalik: "Tidak tepat. Siswa kehilangan kesempatan belajar tanggung jawab dan gotong royong untuk lingkungannya sendiri." },
      ],
    },
    {
      id: "logat",
      judul: "Logat yang Ditertawakan",
      fase: "Fase B (Kelas 3–4)",
      tema: "Keberagaman & persatuan",
      silaKunci: [2, 3],
      proyek: "pojok-kebinekaan",
      ringkas: "Siswa pindahan dari daerah lain ditertawakan karena logatnya sehingga ia menarik diri.",
      narasi: [
        "Andi baru pindah dari Makassar ke sebuah SD di Yogyakarta. Saat diminta membaca puisi di depan kelas, beberapa teman menirukan logatnya sambil tertawa keras.",
        "Sejak hari itu, Andi lebih banyak diam, tidak mau maju ke depan kelas, dan makan sendirian saat istirahat. Ketika ditanya guru, Andi hanya menjawab, \"Saya malu, Bu.\"",
        "Sebagian teman merasa itu hanya bercanda. Namun Nadia, teman sebangku Andi, merasa kasihan dan bingung harus berbuat apa.",
      ],
      tokoh: ["Andi", "Teman yang menertawakan", "Nadia", "Guru kelas"],
      pemantik: ["Apakah menirukan logat teman termasuk bercanda atau mengejek?", "Bagaimana perasaan Andi?", "Apa makna Bhinneka Tunggal Ika dalam kejadian ini?"],
      penjelasanSila: "Sila ke-3 (persatuan dalam keberagaman, Bhinneka Tunggal Ika) dan sila ke-2 (menghormati martabat dan perasaan orang lain).",
      opsi: [
        { id: "a", teks: "Guru mengajak kelas berdiskusi tentang keberagaman bahasa daerah, teman yang menertawakan meminta maaf, dan Andi diajak mengenalkan beberapa kata bahasa daerahnya.", kategori: "tepat", sila: [2, 3], umpanBalik: "Tepat. Perbedaan dijadikan kekayaan bersama (sila 3), dan perasaan Andi dipulihkan melalui permintaan maaf (sila 2)." },
        { id: "b", teks: "Andi disarankan berlatih agar logatnya sama seperti teman-teman lain.", kategori: "tidak", sila: [], umpanBalik: "Tidak tepat. Solusi ini menganggap perbedaan sebagai kesalahan, bertentangan dengan semangat Bhinneka Tunggal Ika." },
        { id: "c", teks: "Nadia menemani Andi saat istirahat, tetapi tidak ada yang membahas kejadian itu di kelas.", kategori: "kurang", sila: [2], umpanBalik: "Ada kepedulian (sila 2), tetapi akar masalah—sikap mengejek perbedaan—belum diselesaikan bersama." },
        { id: "d", teks: "Siswa yang menertawakan dilaporkan ke kepala sekolah agar diberi sanksi tertulis.", kategori: "kurang", sila: [5], umpanBalik: "Sanksi mungkin diperlukan, tetapi tanpa pemahaman nilai, perilaku mengejek bisa terulang di tempat lain." },
      ],
    },
    {
      id: "lapangan",
      judul: "Rebutan Lapangan Saat Istirahat",
      fase: "Fase B–C (Kelas 4–5)",
      tema: "Musyawarah & demokrasi",
      silaKunci: [4, 5],
      proyek: "taman-sekolah",
      ringkas: "Siswa kelas 4 dan 5 berebut lapangan saat istirahat hingga terjadi pertengkaran.",
      narasi: [
        "Lapangan sekolah hanya satu. Setiap jam istirahat, siswa kelas 5 selalu memakainya untuk bermain sepak bola. Siswa kelas 4 yang ingin bermain bentengan tidak pernah mendapat tempat.",
        "Suatu hari, kelas 4 datang lebih dulu dan menguasai lapangan. Kelas 5 marah dan menendang bola ke arah mereka. Terjadilah saling dorong, dan seorang siswa kelas 4 terjatuh hingga lututnya luka.",
        "Kedua kelas saling menyalahkan. Kelas 5 merasa lebih berhak karena lebih tua, sedangkan kelas 4 merasa diperlakukan tidak adil.",
      ],
      tokoh: ["Siswa kelas 4", "Siswa kelas 5", "Ketua kelas 4 dan 5", "Guru piket"],
      pemantik: ["Apakah yang lebih tua otomatis lebih berhak?", "Bagaimana cara mengambil keputusan yang adil untuk dua kelompok?", "Siapa yang sebaiknya terlibat dalam musyawarah?"],
      penjelasanSila: "Sila ke-4 (keputusan bersama melalui musyawarah mufakat) dan sila ke-5 (pembagian fasilitas yang adil bagi semua).",
      opsi: [
        { id: "a", teks: "Lapangan diberikan kepada kelas 5 karena mereka kakak kelas.", kategori: "tidak", sila: [], umpanBalik: "Tidak tepat. Keputusan berdasarkan senioritas mengabaikan hak kelas 4 dan bertentangan dengan keadilan sosial." },
        { id: "b", teks: "Ketua kelas 4 dan 5 bermusyawarah dipandu guru, lalu menyepakati jadwal bergiliran penggunaan lapangan dan menuliskannya di papan pengumuman.", kategori: "tepat", sila: [4, 5], umpanBalik: "Tepat. Musyawarah perwakilan (sila 4) menghasilkan pembagian yang adil (sila 5) dan disepakati kedua pihak." },
        { id: "c", teks: "Guru melarang semua siswa bermain di lapangan saat istirahat.", kategori: "kurang", sila: [5], umpanBalik: "Sama rata, tetapi semua siswa kehilangan haknya bermain dan tidak belajar bermusyawarah." },
        { id: "d", teks: "Siapa yang datang lebih dulu, dialah yang memakai lapangan.", kategori: "kurang", sila: [], umpanBalik: "Tampak adil, tetapi memicu persaingan dan pertengkaran baru, bukan kesepakatan bersama." },
      ],
    },
    {
      id: "toleransi",
      judul: "Kue Lebaran untuk Siapa?",
      fase: "Fase B (Kelas 3–4)",
      tema: "Toleransi beragama",
      silaKunci: [1, 3],
      proyek: "pojok-kebinekaan",
      ringkas: "Siswa yang berbeda agama tidak diajak dalam acara berbagi kue di kelas.",
      narasi: [
        "Menjelang Lebaran, kelas 3A berencana mengadakan acara berbagi kue. Beberapa siswa berkata, \"Ini kan acara Lebaran, jadi yang ikut yang merayakan saja.\"",
        "Yohanes dan Ketut, yang beragama Kristen dan Hindu, mendengar hal itu. Mereka sebenarnya ingin ikut membawa kue dan mengucapkan selamat kepada teman-temannya.",
        "Sebagian teman setuju mereka ikut, sebagian lagi ragu karena takut melanggar aturan agama. Ketua kelas bingung mengambil keputusan.",
      ],
      tokoh: ["Yohanes", "Ketut", "Ketua kelas", "Teman-teman muslim", "Guru kelas"],
      pemantik: ["Bagaimana cara menghormati hari raya agama lain?", "Apakah ikut berbagi kue berarti ikut beribadah?", "Bagaimana menjaga kerukunan kelas yang beragam agama?"],
      penjelasanSila: "Sila ke-1 (menghormati kebebasan beragama dan perayaan agama lain) dan sila ke-3 (kerukunan dan persatuan dalam keberagaman).",
      opsi: [
        { id: "a", teks: "Acara dibatalkan agar tidak ada yang tersinggung.", kategori: "tidak", sila: [], umpanBalik: "Tidak tepat. Menghindari perbedaan bukan cara menumbuhkan toleransi." },
        { id: "b", teks: "Kelas bermusyawarah bersama guru: acara berbagi kue dibuka untuk semua sebagai kegiatan silaturahmi, sementara ibadah tetap dilakukan oleh yang merayakan.", kategori: "tepat", sila: [1, 3, 4], umpanBalik: "Tepat. Siswa membedakan kegiatan sosial dan ibadah (sila 1), mempererat persatuan (sila 3), dan memutuskan lewat musyawarah (sila 4)." },
        { id: "c", teks: "Yohanes dan Ketut diminta menunggu di perpustakaan selama acara.", kategori: "tidak", sila: [], umpanBalik: "Tidak tepat. Ini bentuk pengucilan yang melukai perasaan dan memecah kelas." },
        { id: "d", teks: "Ketua kelas memutuskan sendiri bahwa semua boleh ikut tanpa bertanya kepada teman-teman.", kategori: "kurang", sila: [3], umpanBalik: "Hasilnya inklusif, tetapi keputusan sepihak tanpa musyawarah dapat menimbulkan ketidakpuasan." },
      ],
    },
  ];

  const PROJECTS = [
    {
      id: "kelas-bersih",
      judul: "Kelas Bersih, Hati Senang",
      ringkas: "Proyek gotong royong merawat kebersihan kelas dengan sistem piket yang adil.",
      pertanyaan: "Bagaimana cara kita bersama-sama menjaga kelas tetap bersih dan nyaman setiap hari secara adil?",
      produk: "Jadwal piket kesepakatan kelas, poster ajakan kebersihan, dan kelas yang bersih.",
      sila: [2, 3, 5],
      tugas: [
        { id: "t1", tahap: 2, teks: "Mendata area kelas yang sering kotor" },
        { id: "t2", tahap: 2, teks: "Menyepakati pembagian piket secara adil melalui musyawarah" },
        { id: "t3", tahap: 3, teks: "Menyusun jadwal piket dan kerja bakti mingguan" },
        { id: "t4", tahap: 4, teks: "Membuat poster ajakan menjaga kebersihan" },
        { id: "t5", tahap: 4, teks: "Melaksanakan kerja bakti bersama" },
        { id: "t6", tahap: 4, teks: "Mengisi jurnal piket selama satu minggu" },
        { id: "t7", tahap: 5, teks: "Memotret kondisi kelas sebelum dan sesudah" },
      ],
      indikator: ["Semua anggota kelas mendapat tugas piket yang seimbang", "Kelas bersih minimal 5 hari berturut-turut", "Poster terpasang dan dibaca warga kelas", "Tidak ada lagi saling menyalahkan soal piket"],
    },
    {
      id: "taman-sekolah",
      judul: "Gotong Royong Taman Sekolah",
      ringkas: "Merawat dan menata taman/lapangan sekolah sebagai ruang bersama yang adil.",
      pertanyaan: "Bagaimana kita bergotong royong menata ruang bermain dan taman sekolah agar dapat dinikmati semua kelas secara adil?",
      produk: "Taman yang tertata, papan jadwal penggunaan lapangan, dan tanaman yang dirawat bergiliran.",
      sila: [3, 4, 5],
      tugas: [
        { id: "t1", tahap: 2, teks: "Mengamati kondisi taman/lapangan dan mencatat masalahnya" },
        { id: "t2", tahap: 2, teks: "Musyawarah perwakilan kelas untuk aturan penggunaan" },
        { id: "t3", tahap: 3, teks: "Menyusun jadwal kerja bakti dan perawatan tanaman" },
        { id: "t4", tahap: 4, teks: "Kerja bakti membersihkan dan menata taman" },
        { id: "t5", tahap: 4, teks: "Membuat papan jadwal penggunaan lapangan" },
        { id: "t6", tahap: 4, teks: "Merawat tanaman bergiliran dan mencatat di jurnal" },
        { id: "t7", tahap: 5, teks: "Mempresentasikan hasil kepada warga sekolah" },
      ],
      indikator: ["Ada jadwal penggunaan lapangan yang disepakati", "Taman bersih dan tanaman tumbuh terawat", "Setiap kelas terlibat dalam kerja bakti", "Pertengkaran soal lapangan berkurang"],
    },
    {
      id: "bank-sampah",
      judul: "Bank Sampah Mini Kelas",
      ringkas: "Memilah sampah dan mengelola bank sampah sederhana secara bersama.",
      pertanyaan: "Bagaimana kita dapat mengurangi sampah di sekolah dengan memilah dan mengelolanya secara gotong royong?",
      produk: "Tempat sampah terpilah, buku tabungan sampah, dan laporan jumlah sampah terkumpul.",
      sila: [2, 3, 5],
      tugas: [
        { id: "t1", tahap: 2, teks: "Mengidentifikasi jenis sampah di sekolah" },
        { id: "t2", tahap: 2, teks: "Membagi peran: pencatat, penimbang, penyuluh" },
        { id: "t3", tahap: 3, teks: "Menyusun jadwal setor sampah" },
        { id: "t4", tahap: 4, teks: "Membuat tempat sampah terpilah dari barang bekas" },
        { id: "t5", tahap: 4, teks: "Mencatat setoran sampah di buku tabungan" },
        { id: "t6", tahap: 4, teks: "Menyosialisasikan pemilahan sampah ke kelas lain" },
        { id: "t7", tahap: 5, teks: "Menghitung dan melaporkan sampah yang terkumpul" },
      ],
      indikator: ["Sampah organik dan anorganik terpilah", "Pencatatan setoran rutin", "Ada kelas lain yang ikut memilah", "Hasil dimanfaatkan bersama secara adil"],
    },
    {
      id: "pojok-kebinekaan",
      judul: "Pojok Kebinekaan Kelas",
      ringkas: "Membuat pojok kelas yang menampilkan keragaman suku, bahasa, dan agama teman sekelas.",
      pertanyaan: "Bagaimana kita mengenalkan dan merayakan keberagaman teman sekelas agar semua merasa dihargai?",
      produk: "Pojok kebinekaan berisi peta asal daerah, kosakata bahasa daerah, dan ucapan hari raya.",
      sila: [1, 2, 3],
      tugas: [
        { id: "t1", tahap: 2, teks: "Mewawancarai teman tentang asal daerah, bahasa, dan tradisinya" },
        { id: "t2", tahap: 2, teks: "Membagi tugas: peta, kosakata daerah, kalender hari raya" },
        { id: "t3", tahap: 3, teks: "Menyusun jadwal pembuatan dan pemasangan" },
        { id: "t4", tahap: 4, teks: "Membuat peta asal daerah teman sekelas" },
        { id: "t5", tahap: 4, teks: "Membuat kartu kosakata bahasa daerah" },
        { id: "t6", tahap: 4, teks: "Membuat kalender hari raya semua agama" },
        { id: "t7", tahap: 5, teks: "Memamerkan pojok kebinekaan kepada kelas lain" },
      ],
      indikator: ["Semua teman terwakili di pojok kebinekaan", "Setiap siswa dapat menyebut minimal 3 keragaman teman", "Tidak ada lagi ejekan karena perbedaan", "Pojok dirawat bersama"],
    },
  ];

  const QUIZ = [
    { id: "q1", soal: "Urutan sintaks PBL (Arends) yang tepat adalah …", opsi: ["Orientasi masalah → mengorganisasi belajar → membimbing penyelidikan → menyajikan hasil → evaluasi proses", "Membimbing penyelidikan → orientasi masalah → menyajikan hasil → evaluasi → mengorganisasi", "Menentukan pertanyaan mendasar → desain proyek → jadwal → monitoring → uji hasil", "Orientasi masalah → menyajikan hasil → membimbing penyelidikan → evaluasi proses → mengorganisasi"], answer: 0, bahas: "Lima sintaks PBL dimulai dari orientasi masalah dan diakhiri analisis-evaluasi proses pemecahan masalah. Opsi ketiga adalah sintaks PjBL." },
    { id: "q2", soal: "Tahap pertama dalam PjBL adalah …", opsi: ["Menguji hasil", "Penentuan pertanyaan mendasar", "Menyusun jadwal", "Mengevaluasi pengalaman"], answer: 1, bahas: "PjBL diawali pertanyaan mendasar (driving question) yang memandu seluruh proyek." },
    { id: "q3", soal: "Perbedaan utama PBL dan PjBL adalah …", opsi: ["PBL tidak memerlukan kerja kelompok", "PjBL tidak berhubungan dengan masalah nyata", "PBL berfokus pada pemecahan masalah, sedangkan PjBL menghasilkan produk/karya nyata", "PBL hanya untuk kelas tinggi, PjBL untuk kelas rendah"], answer: 2, bahas: "Keduanya berpusat pada siswa; PBL menekankan proses memecahkan masalah, PjBL menekankan produk atau aksi nyata." },
    { id: "q4", soal: "Dalam pembelajaran terpadu PBL–PjBL, proyek berperan sebagai …", opsi: ["Pengganti tahap orientasi masalah", "Aksi nyata untuk mewujudkan solusi dari masalah yang telah diselidiki", "Hukuman bagi siswa yang tidak aktif", "Kegiatan terpisah yang tidak berkaitan dengan masalah"], answer: 1, bahas: "Masalah dipecahkan melalui PBL, lalu solusinya diwujudkan sebagai proyek gotong royong melalui PjBL." },
    { id: "q5", soal: "Siswa pindahan ditertawakan karena logat daerahnya. Nilai sila yang paling relevan untuk menumbuhkan sikap menerima perbedaan adalah …", opsi: ["Sila ke-1", "Sila ke-3", "Sila ke-4", "Sila ke-5"], answer: 1, bahas: "Sila ke-3 (Persatuan Indonesia) menekankan persatuan dalam keberagaman, sejalan dengan Bhinneka Tunggal Ika." },
    { id: "q6", soal: "Dua kelas berebut lapangan. Penyelesaian yang paling mencerminkan sila ke-4 adalah …", opsi: ["Kepala sekolah memutuskan tanpa bertanya", "Kelas yang lebih tua lebih berhak", "Perwakilan kedua kelas bermusyawarah menyusun jadwal bergiliran", "Lapangan ditutup untuk semua"], answer: 2, bahas: "Sila ke-4 menekankan musyawarah untuk mufakat, termasuk melalui perwakilan." },
    { id: "q7", soal: "Peran guru pada tahap 'membimbing penyelidikan' adalah …", opsi: ["Memberi jawaban benar secepatnya", "Memfasilitasi siswa mengumpulkan informasi dan menimbang alternatif solusi", "Menilai produk akhir proyek", "Membacakan materi dari buku"], answer: 1, bahas: "Guru berperan sebagai fasilitator; jawaban ditemukan siswa melalui penyelidikan." },
    { id: "q8", soal: "Contoh pertanyaan mendasar PjBL yang baik untuk proyek kebersihan kelas adalah …", opsi: ["Apa arti kata bersih?", "Siapa yang tidak piket hari ini?", "Bagaimana cara kita bersama-sama menjaga kelas tetap bersih setiap hari?", "Berapa jumlah sapu di kelas?"], answer: 2, bahas: "Pertanyaan mendasar bersifat terbuka, menantang, dan menuntut aksi nyata bersama." },
    { id: "q9", soal: "Instrumen yang tepat untuk memonitor kemajuan proyek adalah …", opsi: ["Checklist kegiatan dan jurnal harian", "Soal pilihan ganda", "Daftar hadir saja", "Nilai rapor semester lalu"], answer: 0, bahas: "Checklist dan jurnal mencatat proses secara berkala sehingga guru dapat memberi umpan balik tepat waktu." },
    { id: "q10", soal: "Asesmen yang paling sesuai untuk menilai produk proyek adalah …", opsi: ["Tes lisan hafalan sila", "Rubrik kinerja/produk dengan kriteria yang jelas", "Menghitung jumlah anggota kelompok", "Membandingkan dengan kelas lain"], answer: 1, bahas: "Rubrik analitik membuat penilaian produk dan proses transparan serta dapat dipertanggungjawabkan." },
    { id: "q11", soal: "Dimensi Profil Pelajar Pancasila yang paling dilatih melalui kerja bakti kelas adalah …", opsi: ["Bergotong royong", "Berkebinekaan global", "Kreatif", "Beriman dan bertakwa"], answer: 0, bahas: "Kerja bakti menuntut kolaborasi, kepedulian, dan berbagi peran—inti dimensi bergotong royong." },
    { id: "q12", soal: "Lambang sila ke-5 Pancasila adalah …", opsi: ["Bintang", "Rantai", "Pohon beringin", "Padi dan kapas"], answer: 3, bahas: "Padi dan kapas melambangkan kebutuhan pangan dan sandang—simbol keadilan sosial." },
    { id: "q13", soal: "Sikap yang mencerminkan sila ke-2 ketika melihat teman diejek adalah …", opsi: ["Ikut tertawa agar tidak dijauhi", "Diam saja karena bukan urusan kita", "Membela teman dan mengajak pelaku meminta maaf dengan santun", "Mengejek balik pelaku"], answer: 2, bahas: "Sila ke-2 menekankan menghormati martabat manusia dan berani membela kebenaran secara beradab." },
    { id: "q14", soal: "Tahap kelima PBL 'menganalisis dan mengevaluasi proses' bertujuan agar siswa …", opsi: ["Menghafal jawaban guru", "Merefleksikan dan memperbaiki proses serta hasil pemecahan masalah", "Membuat produk baru", "Mengulang tahap orientasi"], answer: 1, bahas: "Refleksi dan revisi membuat siswa sadar akan proses berpikirnya (metakognisi)." },
    { id: "q15", soal: "Ciri masalah yang baik untuk PBL di SD adalah …", opsi: ["Hanya memiliki satu jawaban pasti", "Autentik, dekat dengan kehidupan siswa, dan memungkinkan beberapa solusi", "Diambil dari kasus orang dewasa yang rumit", "Tidak berhubungan dengan nilai Pancasila"], answer: 1, bahas: "Masalah PBL bersifat autentik dan terbuka (ill-structured) agar siswa bernalar kritis." },
  ];
  const QUIZ_KKM = 75;

  const LEVELS = ["Tidak terlihat", "Sangat terbatas", "Berkembang", "Baik", "Sangat baik"];
  const mk = (id, judul, fokus, weight, d) => ({ id, judul, fokus, weight, levels: d.map((descriptor, score) => ({ score, label: LEVELS[score], descriptor })) });

  const RUBRIC_PBL = [
    mk("p1", "Orientasi & rumusan masalah", "Memahami masalah, pihak terlibat, dan merumuskannya dengan jelas.", 1, [
      "Tidak merumuskan masalah.", "Rumusan masalah keliru atau hanya menyalin kasus.", "Masalah utama dikenali, pihak terlibat belum lengkap.", "Rumusan masalah jelas dengan pihak terlibat yang tepat.", "Rumusan tajam, lengkap, dan menunjukkan pemahaman konteks serta perasaan pihak terlibat."]),
    mk("p2", "Identifikasi nilai Pancasila", "Mengaitkan masalah dengan sila yang relevan disertai alasan.", 1, [
      "Tidak mengaitkan dengan sila.", "Sila dipilih tanpa alasan atau tidak relevan.", "Sebagian sila relevan dengan alasan sederhana.", "Sila relevan dengan alasan yang tepat.", "Keterkaitan sila dijelaskan mendalam dan saling terhubung."]),
    mk("p3", "Penyelidikan & pemilihan solusi", "Mengumpulkan fakta dan menimbang alternatif sebelum memilih solusi.", 1.5, [
      "Tidak menunjukkan penyelidikan.", "Memilih solusi tanpa menimbang fakta.", "Menimbang sebagian alternatif dengan fakta terbatas.", "Memilih solusi tepat berdasarkan fakta dan perbandingan alternatif.", "Penyelidikan sistematis, alternatif ditimbang kritis, solusi sangat tepat."]),
    mk("p4", "Argumentasi solusi (CER)", "Klaim, bukti, dan penalaran yang runtut serta rencana aksi.", 1.5, [
      "Tidak ada argumen.", "Klaim tanpa bukti atau penalaran.", "Klaim dan bukti ada, penalaran belum runtut.", "Klaim, bukti, dan penalaran runtut dengan rencana aksi.", "Argumen koheren, mempertimbangkan kontraargumen, rencana aksi konkret."]),
    mk("p5", "Evaluasi, revisi & refleksi", "Memperbaiki jawaban awal dengan alasan dan merefleksikan proses.", 1, [
      "Tidak ada revisi/refleksi.", "Revisi tanpa alasan yang jelas.", "Revisi dengan alasan sederhana.", "Revisi substantif dengan alasan berbasis penyelidikan.", "Refleksi kritis atas proses berpikir dan revisi yang meningkatkan mutu penalaran."]),
  ];

  const RUBRIC_PJBL = [
    mk("j1", "Pertanyaan mendasar", "Pertanyaan terbuka, menantang, dan menuntut aksi nyata.", 1, [
      "Tidak ada pertanyaan.", "Pertanyaan tertutup/tidak relevan.", "Pertanyaan relevan tetapi kurang menantang.", "Pertanyaan terbuka dan mengarah ke aksi nyata.", "Pertanyaan sangat kuat, terkait nilai Pancasila dan kebutuhan nyata."]),
    mk("j2", "Perencanaan & jadwal", "Tujuan, produk, peran, dan jadwal yang realistis.", 1, [
      "Tidak ada rencana.", "Rencana sangat minim.", "Rencana ada, peran/jadwal belum lengkap.", "Rencana lengkap dengan pembagian peran dan jadwal jelas.", "Rencana rinci, adil, realistis, dan mengantisipasi kendala."]),
    mk("j3", "Pelaksanaan & monitoring", "Checklist dan jurnal menunjukkan proses berkelanjutan.", 1.5, [
      "Tidak ada bukti pelaksanaan.", "Bukti pelaksanaan sangat sedikit.", "Sebagian kegiatan terlaksana, jurnal tidak rutin.", "Kegiatan terlaksana dengan jurnal yang rutin.", "Pelaksanaan konsisten, jurnal reflektif, kendala ditangani."]),
    mk("j4", "Produk/hasil proyek", "Kualitas produk dan ketercapaian indikator.", 1.5, [
      "Tidak ada produk.", "Produk belum sesuai tujuan.", "Produk sebagian memenuhi indikator.", "Produk memenuhi sebagian besar indikator.", "Produk berkualitas dan semua indikator tercapai."]),
    mk("j5", "Evaluasi pengalaman", "Refleksi proses, kendala, dan perbaikan.", 1, [
      "Tidak ada evaluasi.", "Evaluasi sangat umum.", "Evaluasi menyebut kendala tanpa perbaikan.", "Evaluasi jelas dengan rencana perbaikan.", "Evaluasi mendalam, jujur, dan memberi rekomendasi konkret."]),
    mk("j6", "Penerapan nilai Pancasila", "Gotong royong, keadilan, dan toleransi tampak dalam proyek.", 1, [
      "Nilai tidak tampak.", "Nilai disebut tanpa bukti.", "Nilai tampak dalam sebagian kegiatan.", "Nilai tampak konsisten dalam kegiatan dan jurnal.", "Nilai menjadi budaya kelompok dan berdampak pada lingkungan."]),
  ];

  const FINAL_WEIGHTS = { pbl: 0.4, pjbl: 0.4, kuis: 0.2 };

  const DIMENSIONS = [
    { id: "iman", label: "Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia" },
    { id: "bineka", label: "Berkebinekaan global" },
    { id: "gotong", label: "Bergotong royong" },
    { id: "mandiri", label: "Mandiri" },
    { id: "kritis", label: "Bernalar kritis" },
    { id: "kreatif", label: "Kreatif" },
  ];

  const ATTITUDE = [
    { id: "s1", dim: "iman", teks: "Saya menghormati teman yang berbeda agama atau keyakinan." },
    { id: "s2", dim: "iman", teks: "Saya berkata jujur dalam menyampaikan hasil kerja." },
    { id: "s3", dim: "bineka", teks: "Saya menghargai pendapat teman yang berbeda latar belakang budaya." },
    { id: "s4", dim: "bineka", teks: "Saya tidak mengejek perbedaan logat, suku, atau kebiasaan teman." },
    { id: "s5", dim: "gotong", teks: "Saya aktif dalam kerja kelompok sampai tugas selesai." },
    { id: "s6", dim: "gotong", teks: "Saya membantu anggota kelompok yang mengalami kesulitan." },
    { id: "s7", dim: "mandiri", teks: "Saya menyelesaikan bagian tugas saya tepat waktu tanpa harus diingatkan." },
    { id: "s8", dim: "mandiri", teks: "Saya memantau kemajuan belajar saya sendiri." },
    { id: "s9", dim: "kritis", teks: "Saya mencari informasi atau bukti sebelum mengambil kesimpulan." },
    { id: "s10", dim: "kritis", teks: "Saya mempertimbangkan beberapa alternatif solusi sebelum memilih." },
    { id: "s11", dim: "kreatif", teks: "Saya mengusulkan ide baru untuk menyelesaikan masalah." },
    { id: "s12", dim: "kreatif", teks: "Saya mencoba cara lain ketika rencana awal tidak berjalan." },
  ];
  const SCALE = ["Tidak pernah", "Kadang-kadang", "Sering", "Selalu"];
  const PEER_ASPECTS = [
    { id: "kerjasama", label: "Kerja sama" },
    { id: "tanggung", label: "Tanggung jawab" },
    { id: "menghargai", label: "Menghargai pendapat" },
    { id: "kontribusi", label: "Kontribusi ide" },
  ];

  const REFLECTION = [
    { id: "r1", label: "Apa yang saya pahami tentang PBL dan PjBL setelah kegiatan ini?" },
    { id: "r2", label: "Tahap mana yang paling menantang, dan mengapa?" },
    { id: "r3", label: "Bagaimana jawaban awal saya berubah setelah penyelidikan?" },
    { id: "r4", label: "Nilai Pancasila apa yang paling terlihat dalam kasus dan proyek?" },
    { id: "r5", label: "Bagaimana kontribusi saya dalam kelompok?" },
    { id: "r6", label: "Kendala apa yang saya hadapi dan bagaimana mengatasinya?" },
    { id: "r7", label: "Bagaimana saya akan menerapkan model PBL–PjBL saat mengajar di SD?" },
    { id: "r8", label: "Apa strategi belajar saya berikutnya?" },
  ];

  const CP = {
    judul: "Capaian Pembelajaran Pendidikan Pancasila (ringkasan)",
    poin: [
      "Fase A (Kelas 1–2): mengenal simbol dan sila Pancasila, menerapkan aturan di keluarga dan sekolah, serta menghargai keberagaman di sekitar.",
      "Fase B (Kelas 3–4): mengaitkan simbol dengan sila, menyajikan hasil identifikasi hak dan kewajiban, menunjukkan sikap menghargai keberagaman, dan bergotong royong menjaga lingkungan.",
      "Fase C (Kelas 5–6): menganalisis penerapan nilai Pancasila, memahami musyawarah dan aturan, serta berperan aktif menjaga persatuan dalam keberagaman.",
    ],
    catatan: "Ringkasan disusun untuk keperluan perkuliahan; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar. Kurikulum 2025 juga memperkenalkan 8 Dimensi Profil Lulusan sebagai pengembangan Profil Pelajar Pancasila.",
  };

  const OBS_SCALE = ["Tidak terlaksana", "Kurang", "Cukup", "Baik", "Sangat baik"];
  const OBS_SECTIONS = [
    {
      id: "buka",
      judul: "Kegiatan pendahuluan",
      items: ["Membuka pelajaran dengan salam dan doa", "Melakukan apersepsi yang mengaitkan pengalaman siswa", "Menyampaikan tujuan pembelajaran", "Mengajukan pertanyaan pemantik"],
    },
    { id: "pbl", judul: "Sintaks PBL", items: PBL_SYNTAX.map((s) => s.nama + ": " + s.guru) },
    { id: "pjbl", judul: "Sintaks PjBL", items: PJBL_SYNTAX.map((s) => s.nama + ": " + s.guru) },
    {
      id: "kelola",
      judul: "Pengelolaan kelas & nilai Pancasila",
      items: ["Memfasilitasi diskusi tanpa langsung memberi jawaban", "Menguatkan nilai Pancasila yang muncul dalam diskusi/proyek", "Melibatkan seluruh siswa secara adil", "Mengelola waktu sesuai alokasi"],
    },
    {
      id: "tutup",
      judul: "Kegiatan penutup",
      items: ["Membimbing siswa menyimpulkan pembelajaran", "Melakukan refleksi bersama siswa", "Memberi umpan balik dan tindak lanjut"],
    },
  ];

  const MODUL_DEFAULT = {
    satuan: "SD",
    alokasi: "6 JP (3 × pertemuan @ 2 × 35 menit) + pelaksanaan proyek 2 minggu",
    sarana: "Teks kasus, LKPD PBL dan PjBL, alat kebersihan/bahan proyek, kartu sila Pancasila",
    asesmenDiagnostik: "Pertanyaan pemantik lisan untuk mengetahui pengalaman siswa terkait masalah",
    asesmenFormatif: "Observasi diskusi, LKPD PBL, checklist dan jurnal proyek",
    asesmenSumatif: "Rubrik produk/proyek dan presentasi solusi",
    pengayaan: "Siswa yang sudah tuntas membuat poster ajakan menerapkan nilai Pancasila untuk kelas lain",
    remedial: "Bimbingan kelompok kecil dengan kasus yang lebih sederhana dan contoh konkret",
  };

  root.DATA = {
    SILA,
    PBL_SYNTAX,
    PJBL_SYNTAX,
    INTEGRATION_FLOW,
    CASES,
    PROJECTS,
    QUIZ,
    QUIZ_KKM,
    RUBRIC_PBL,
    RUBRIC_PJBL,
    FINAL_WEIGHTS,
    DIMENSIONS,
    ATTITUDE,
    SCALE,
    PEER_ASPECTS,
    REFLECTION,
    CP,
    OBS_SCALE,
    OBS_SECTIONS,
    MODUL_DEFAULT,
  };
})(typeof self !== "undefined" ? self : this);
