import User from "@/models/User";
import Tugas from "@/models/Tugas";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import Attempt from "@/models/Attempt";
import "@/models/Kelas";

export const BOBOT = { tugas: 30, kuis: 20, ujian: 50 };
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const r1 = (n) => (n == null ? null : Math.round(n * 10) / 10);

export async function getKelasId(userId) {
  const u = await User.findById(userId).select("kelas").lean();
  return u?.kelas || null;
}

/**
 * Nilai seorang siswa per mata pelajaran (dikelompokkan per guru + mapel).
 * Aturan sama dengan rekap guru: lewat tenggat tanpa nilai = 0; belum jatuh tempo = tidak dihitung.
 */
export async function hitungNilaiSiswa(siswaId) {
  const kelasId = await getKelasId(siswaId);
  if (!kelasId) return [];
  const now = new Date();

  const [tugasList, asesList] = await Promise.all([
    Tugas.find({ kelas: kelasId }).select("guru mapel judul tipe deadline nilaiMaks").populate("guru", "nama").sort({ createdAt: 1 }).lean(),
    Asesmen.find({ kelas: kelasId, status: "terbit" }).select("guru mapel judul jenis selesai").populate("guru", "nama").sort({ createdAt: 1 }).lean(),
  ]);
  const [subs, atts] = await Promise.all([
    Submission.find({ siswa: siswaId, tugas: { $in: tugasList.map((t) => t._id) } }).lean(),
    Attempt.find({ siswa: siswaId, asesmen: { $in: asesList.map((a) => a._id) } }).lean(),
  ]);
  const subMap = new Map(subs.map((s) => [String(s.tugas), s]));
  const attMap = new Map(atts.map((a) => [String(a.asesmen), a]));

  const groups = new Map();
  const grp = (guru, mapel) => {
    const key = `${guru?._id}|${mapel.toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, { mapel, guru: guru?.nama || "-", tugas: [], kuis: [], ujian: [] });
    return groups.get(key);
  };

  for (const t of tugasList) {
    const sub = subMap.get(String(t._id));
    const lewat = t.deadline && new Date(t.deadline) < now;
    let skor = null; // 0-100 untuk perhitungan
    let status = "belum";
    if (sub?.nilai != null) { skor = (sub.nilai / (t.nilaiMaks || 100)) * 100; status = "dinilai"; }
    else if (sub?.submittedAt) status = "terkumpul";
    else if (lewat) { skor = 0; status = "terlewat"; }
    grp(t.guru, t.mapel).tugas.push({
      id: String(t._id), judul: t.judul, tipe: t.tipe, status, nilai: sub?.nilai ?? null, nilaiMaks: t.nilaiMaks, feedback: sub?.feedback || "", skor,
    });
  }
  for (const a of asesList) {
    const att = attMap.get(String(a._id));
    const lewat = a.selesai && new Date(a.selesai) < now;
    let skor = null;
    let status = "belum";
    if (att?.selesaiAt) { skor = att.nilai; status = att.dinilai ? "dinilai" : "menunggu"; }
    else if (att) status = "mengerjakan";
    else if (lewat) { skor = 0; status = "terlewat"; }
    grp(a.guru, a.mapel)[a.jenis === "kuis" ? "kuis" : "ujian"].push({
      id: String(a._id), judul: a.judul, status, nilai: att?.selesaiAt ? att.nilai : null, skor,
    });
  }

  return [...groups.values()]
    .map((g) => {
      const v = (arr) => arr.map((x) => x.skor).filter((x) => x != null);
      const rt = avg(v(g.tugas)), rk = avg(v(g.kuis)), ru = avg(v(g.ujian));
      const komp = [[rt, BOBOT.tugas], [rk, BOBOT.kuis], [ru, BOBOT.ujian]].filter(([x]) => x != null);
      const sumB = komp.reduce((s, [, b]) => s + b, 0);
      const akhir = sumB ? komp.reduce((s, [x, b]) => s + x * b, 0) / sumB : null;
      return { ...g, rataTugas: r1(rt), rataKuis: r1(rk), rataUjian: r1(ru), akhir: r1(akhir) };
    })
    .sort((a, b) => a.mapel.localeCompare(b.mapel));
}
