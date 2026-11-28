import Asesmen from "@/models/Asesmen";
import Attempt from "@/models/Attempt";
import "@/models/User";
import { siswaRoute, json } from "@/lib/api";
import { getKelasId } from "@/lib/siswa";
import { statusJadwal } from "@/lib/asesmen-siswa";

export const GET = siswaRoute(async (req, ctx, session) => {
  const kelasId = await getKelasId(session.user.id);
  if (!kelasId) return json({ asesmen: [], tanpaKelas: true });
  const list = await Asesmen.find({ kelas: kelasId, status: "terbit" }).populate("guru", "nama").sort({ createdAt: -1 }).lean();
  const atts = await Attempt.find({ siswa: session.user.id, asesmen: { $in: list.map((a) => a._id) } }).select("asesmen selesaiAt nilai dinilai").lean();
  const map = Object.fromEntries(atts.map((x) => [String(x.asesmen), x]));
  const now = new Date();
  return json({
    asesmen: list.map((a) => {
      const att = map[String(a._id)];
      return {
        _id: a._id, judul: a.judul, jenis: a.jenis, mapel: a.mapel, guru: a.guru?.nama || "-",
        durasiMenit: a.durasiMenit, mulai: a.mulai, selesai: a.selesai, jumlahSoal: a.soal.length,
        jadwal: statusJadwal(a, now),
        attempt: att ? { status: att.selesaiAt ? "selesai" : "mengerjakan", nilai: att.selesaiAt ? att.nilai : null, dinilai: att.dinilai } : null,
      };
    }),
  });
});
