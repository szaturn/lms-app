import Materi from "@/models/Materi";
import Tugas from "@/models/Tugas";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import Attempt from "@/models/Attempt";
import "@/models/User";
import "@/models/Kelas";
import { pimpinanRoute, json } from "@/lib/api";

const LIMIT = 1000;
const baris = (d, extra) => ({
  id: String(d._id), judul: d.judul, guruId: d.guru ? String(d.guru._id) : "", guru: d.guru?.nama || "(guru dihapus)",
  mapel: d.mapel, kelas: (d.kelas || []).map((k) => k.nama).join(", "), dibuat: d.createdAt, ...extra,
});

// GET /api/pimpinan/aktivitas?jenis=materi|tugas|kuis|ujian  (hanya-baca)
export const GET = pimpinanRoute(async (req) => {
  const jenis = new URL(req.url).searchParams.get("jenis") || "tugas";

  if (jenis === "materi") {
    const list = await Materi.find().populate("guru", "nama").populate("kelas", "nama").sort({ createdAt: -1 }).limit(LIMIT).lean();
    return json({ jenis, rows: list.map((m) => baris(m, { pdf: !!m.file, tautan: (m.links || []).length })) });
  }

  if (jenis === "tugas") {
    const list = await Tugas.find().populate("guru", "nama").populate("kelas", "nama").sort({ createdAt: -1 }).limit(LIMIT).lean();
    const subs = await Submission.find({ tugas: { $in: list.map((t) => t._id) } }).select("tugas submittedAt nilai").lean();
    return json({
      jenis,
      rows: list.map((t) => {
        const s = subs.filter((x) => String(x.tugas) === String(t._id));
        return baris(t, {
          tipe: t.tipe, deadline: t.deadline,
          terkumpul: s.filter((x) => x.submittedAt).length, dinilai: s.filter((x) => x.nilai != null).length,
        });
      }),
    });
  }

  if (jenis === "kuis" || jenis === "ujian") {
    const list = await Asesmen.find({ jenis }).populate("guru", "nama").populate("kelas", "nama").sort({ createdAt: -1 }).limit(LIMIT).lean();
    const atts = await Attempt.find({ asesmen: { $in: list.map((a) => a._id) }, selesaiAt: { $ne: null } }).select("asesmen").lean();
    return json({
      jenis,
      rows: list.map((a) =>
        baris(a, {
          status: a.status, jumlahSoal: a.soal.length, durasi: a.durasiMenit, mulai: a.mulai, selesai: a.selesai,
          dikerjakan: atts.filter((x) => String(x.asesmen) === String(a._id)).length,
        })
      ),
    });
  }
  return json({ message: "Jenis tidak valid" }, 400);
});
