import User from "@/models/User";
import Materi from "@/models/Materi";
import Tugas from "@/models/Tugas";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import Attempt from "@/models/Attempt";
import "@/models/Kelas";
import { getPenugasan, getPenugasanSemuaGuru } from "./penugasan";

/** Ringkasan aktivitas setiap guru (untuk kurikulum/kepsek). Semua nilai JSON-safe. */
export async function ringkasanGuru() {
  const [semua, materi, tugas, ases, tugasIds, pending] = await Promise.all([
    getPenugasanSemuaGuru(),
    Materi.aggregate([{ $group: { _id: "$guru", n: { $sum: 1 }, last: { $max: "$createdAt" } } }]),
    Tugas.aggregate([{ $group: { _id: "$guru", n: { $sum: 1 }, last: { $max: "$createdAt" } } }]),
    Asesmen.aggregate([{ $group: { _id: { guru: "$guru", jenis: "$jenis", status: "$status" }, n: { $sum: 1 }, last: { $max: "$createdAt" } } }]),
    Tugas.find().select("guru").lean(),
    Submission.aggregate([{ $match: { submittedAt: { $ne: null }, nilai: null } }, { $group: { _id: "$tugas", n: { $sum: 1 } } }]),
  ]);
  const mMap = new Map(materi.map((x) => [String(x._id), x]));
  const tMap = new Map(tugas.map((x) => [String(x._id), x]));
  const tugasGuru = new Map(tugasIds.map((t) => [String(t._id), String(t.guru)]));
  const pendMap = new Map();
  for (const p of pending) {
    const g = tugasGuru.get(String(p._id));
    if (g) pendMap.set(g, (pendMap.get(g) || 0) + p.n);
  }
  const aMap = new Map();
  for (const a of ases) {
    const g = String(a._id.guru);
    const o = aMap.get(g) || { kuis: 0, ujian: 0, draft: 0, last: null };
    if (a._id.status === "terbit") o[a._id.jenis] += a.n;
    else o.draft += a.n;
    if (!o.last || a.last > o.last) o.last = a.last;
    aMap.set(g, o);
  }

  return semua
    .map(({ guru, penugasan }) => {
      const g = String(guru._id);
      const m = mMap.get(g), t = tMap.get(g);
      const a = aMap.get(g) || { kuis: 0, ujian: 0, draft: 0, last: null };
      const lasts = [m?.last, t?.last, a.last].filter(Boolean).map((d) => new Date(d).getTime());
      return {
        id: g, nama: guru.nama, nip: guru.username, aktif: guru.aktif, mapelUtama: guru.mapelUtama || "",
        jumlahKelas: new Set(penugasan.map((p) => p.kelasId)).size,
        jumlahMapel: new Set(penugasan.map((p) => p.mapel.toLowerCase())).size,
        materi: m?.n || 0, tugas: t?.n || 0, kuis: a.kuis, ujian: a.ujian, draft: a.draft,
        belumDinilai: pendMap.get(g) || 0,
        terakhir: lasts.length ? new Date(Math.max(...lasts)).toISOString() : null,
      };
    })
    .sort((x, y) => x.nama.localeCompare(y.nama));
}

/** Detail kegiatan seorang guru. */
export async function detailGuru(id) {
  const guru = await User.findOne({ _id: id, role: "guru" }).select("nama username aktif mapelUtama jabatan email").lean();
  if (!guru) return null;
  const [penugasan, materi, tugas, ases] = await Promise.all([
    getPenugasan(id),
    Materi.find({ guru: id }).populate("kelas", "nama").sort({ createdAt: -1 }).lean(),
    Tugas.find({ guru: id }).populate("kelas", "nama").sort({ createdAt: -1 }).lean(),
    Asesmen.find({ guru: id }).populate("kelas", "nama").sort({ createdAt: -1 }).lean(),
  ]);
  const [subs, atts] = await Promise.all([
    Submission.find({ tugas: { $in: tugas.map((t) => t._id) } }).select("tugas submittedAt nilai").lean(),
    Attempt.find({ asesmen: { $in: ases.map((a) => a._id) }, selesaiAt: { $ne: null } }).select("asesmen").lean(),
  ]);
  return {
    guru, penugasan, materi,
    tugas: tugas.map((t) => {
      const s = subs.filter((x) => String(x.tugas) === String(t._id));
      return { ...t, terkumpul: s.filter((x) => x.submittedAt).length, dinilai: s.filter((x) => x.nilai != null).length };
    }),
    asesmen: ases.map(({ soal, ...a }) => ({
      ...a, jumlahSoal: soal.length, dikerjakan: atts.filter((x) => String(x.asesmen) === String(a._id)).length,
    })),
  };
}
