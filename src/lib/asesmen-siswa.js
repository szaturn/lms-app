import { hitungAttempt } from "./asesmen";

export const TOLERANSI_MS = 60 * 1000; // toleransi keterlambatan jaringan saat mengirim jawaban

/** belum_dibuka | dibuka | ditutup */
export function statusJadwal(a, now = new Date()) {
  if (a.mulai && now < new Date(a.mulai)) return "belum_dibuka";
  if (a.selesai && now > new Date(a.selesai)) return "ditutup";
  return "dibuka";
}

/** Batas akhir pengerjaan: mulai + durasi, tetapi tidak melewati waktu ditutup. */
export function batasWaktu(a, attempt) {
  const end = new Date(new Date(attempt.mulaiAt).getTime() + a.durasiMenit * 60000);
  return a.selesai && new Date(a.selesai) < end ? new Date(a.selesai) : end;
}

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Soal untuk siswa: TANPA kunci jawaban. Diacak (konsisten per attempt) jika acakSoal aktif. */
export function soalUntukSiswa(a, attemptId) {
  const soal = a.soal.map((s) => ({ _id: String(s._id), tipe: s.tipe, teks: s.teks, opsi: s.opsi || [], bobot: s.bobot }));
  if (a.acakSoal) {
    const rnd = mulberry32(hash(String(attemptId)));
    for (let i = soal.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [soal[i], soal[j]] = [soal[j], soal[i]];
    }
  }
  return soal;
}

/** Validasi jawaban dari klien: hanya soal yang ada, pilihan dalam rentang, esai dibatasi panjangnya. */
export function bersihkanJawaban(a, input) {
  if (!Array.isArray(input)) return [];
  const map = new Map(a.soal.map((s) => [String(s._id), s]));
  const seen = new Set();
  const out = [];
  for (const j of input) {
    const s = map.get(String(j?.soal));
    if (!s || seen.has(String(s._id))) continue;
    seen.add(String(s._id));
    if (s.tipe === "pilihan_ganda") {
      const p = Number(j.pilihan);
      out.push({ soal: s._id, pilihan: Number.isInteger(p) && p >= 0 && p < (s.opsi || []).length ? p : undefined, teks: "", skor: 0 });
    } else {
      out.push({ soal: s._id, teks: String(j.teks || "").slice(0, 5000), skor: 0 });
    }
  }
  return out;
}

/** Akhiri attempt: hitung nilai pilihan ganda; esai menunggu penilaian guru. */
export async function selesaikan(a, attempt) {
  const hasil = hitungAttempt(a, attempt.jawaban, {});
  attempt.jawaban = hasil.jawaban;
  attempt.nilai = hasil.nilai;
  attempt.selesaiAt = new Date();
  attempt.dinilai = !a.soal.some((s) => s.tipe === "esai");
  await attempt.save();
  return attempt;
}
