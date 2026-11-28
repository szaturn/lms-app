// Semua isi teks landing page ada di sini. Data kontak di bawah adalah CONTOH: ganti dengan data asli sekolah.

export const KONTAK = {
  alamat: "Jl. Raya Citra Negara No. 12, Kota Bandung, Jawa Barat 40123",
  telepon: "(022) 555-1234",
  whatsapp: "+62 812-3456-7890",
  email: "info@smkcitranegara.sch.id",
  jam: "Senin – Jumat, 07.00 – 16.00 WIB",
  instagram: "@smkcitranegara",
};

export const TENTANG = {
  paragraf:
    "SMK Citra Negara membekali peserta didik dengan keterampilan siap kerja, sikap profesional, dan karakter yang kuat. Melalui enam program keahlian dan pembelajaran digital yang terhubung dalam satu platform, kami menyiapkan lulusan yang kompeten, mandiri, dan berdaya saing.",
  visi: "Menjadi SMK unggul yang menghasilkan lulusan kompeten, berkarakter, dan berdaya saing.",
  misi: [
    "Menyelenggarakan pembelajaran berbasis kompetensi dan dunia kerja.",
    "Menumbuhkan karakter, disiplin, dan etos kerja yang profesional.",
    "Memanfaatkan teknologi digital dalam proses belajar dan administrasi.",
    "Menjalin kemitraan dengan dunia usaha dan dunia industri.",
  ],
};

// kunci = singkatan di sistem (harus sama dengan src/lib/jurusan.js)
export const JURUSAN_INFO = [
  { kode: "PPLG", nama: "Pengembangan Perangkat Lunak dan Gim", ikon: "Code2", deskripsi: "Belajar membuat aplikasi, situs web, dan gim, dari logika pemrograman sampai produk jadi." },
  { kode: "MPLB", nama: "Manajemen Perkantoran dan Layanan Bisnis", ikon: "Briefcase", deskripsi: "Menguasai administrasi perkantoran, kearsipan, dan pelayanan bisnis yang profesional." },
  { kode: "TJKT", nama: "Teknik Jaringan Komputer dan Telekomunikasi", ikon: "Network", deskripsi: "Merancang, memasang, dan merawat jaringan komputer serta infrastruktur telekomunikasi." },
  { kode: "DKV", nama: "Desain Komunikasi Visual", ikon: "Palette", deskripsi: "Mengolah ide menjadi karya visual: desain grafis, ilustrasi, fotografi, dan multimedia." },
  { kode: "BDR", nama: "Bisnis Digital dan Ritel", ikon: "Store", deskripsi: "Mempelajari pemasaran digital, toko daring, dan pengelolaan usaha ritel modern." },
  { kode: "PERHOTELAN", nama: "Perhotelan", ikon: "ConciergeBell", deskripsi: "Melatih keramahan dan keterampilan layanan hotel, tata graha, dan kuliner." },
];

export const FITUR_PERAN = [
  { peran: "Siswa", ikon: "GraduationCap", poin: ["Akses materi PDF dan tautan dari guru", "Kumpulkan tugas dan projek lewat upload", "Kerjakan kuis dan ujian online dengan timer", "Pantau nilai dan umpan balik guru"] },
  { peran: "Guru", ikon: "BookOpen", poin: ["Unggah materi untuk satu atau beberapa kelas", "Buat tugas dan projek, lalu beri nilai", "Susun kuis dan ujian pilihan ganda atau esai", "Rekap nilai per mapel, kelas, dan jurusan"] },
  { peran: "Kurikulum & Kepala Sekolah", ikon: "Landmark", poin: ["Pantau kegiatan mengajar setiap guru", "Lihat siapa yang memberi tugas dan ujian", "Unduh nilai per mata pelajaran dan guru"] },
  { peran: "Admin", ikon: "UserCog", poin: ["Kelola data kelas, siswa, dan guru", "Atur mata pelajaran dan guru pengampu", "Kelola akun kurikulum dan kepala sekolah"] },
];

export const LANGKAH_MASUK = [
  { judul: "Dapatkan akun", isi: "Akun dibuat oleh admin sekolah. Informasi login diberikan oleh sekolah." },
  { judul: "Masuk ke portal", isi: "Pilih peran Anda lalu masuk memakai NISN, NIP, atau username." },
  { judul: "Mulai beraktivitas", isi: "Buka materi, kumpulkan tugas, kerjakan kuis, dan lihat nilai Anda." },
];

export const FAQ = [
  { t: "Bagaimana cara mendapatkan akun?", j: "Akun dibuat oleh admin sekolah. Siswa masuk dengan NISN dan guru dengan NIP. Hubungi sekolah untuk informasi akun Anda." },
  { t: "Saya lupa password, apa yang harus dilakukan?", j: "Hubungi admin sekolah. Admin dapat mengatur ulang password Anda." },
  { t: "Apakah bisa dibuka lewat HP?", j: "Bisa. Tampilan menyesuaikan ukuran layar, dan disarankan memakai browser versi terbaru." },
  { t: "File apa yang bisa diunggah saat mengumpulkan tugas?", j: "File PDF dengan ukuran maksimal 10 MB, atau tautan (misalnya Google Drive atau GitHub) bila guru mengizinkan." },
  { t: "Berapa kali kuis atau ujian bisa dikerjakan?", j: "Satu kali. Waktu berjalan sejak tombol Mulai ditekan, jawaban tersimpan otomatis, dan terkirim sendiri saat waktu habis." },
];
