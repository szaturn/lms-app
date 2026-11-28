import Asesmen from "@/models/Asesmen";
import Attempt from "@/models/Attempt";
import "@/models/User";
import { siswaRoute, json } from "@/lib/api";
import { getKelasId } from "@/lib/siswa";
import { statusJadwal, batasWaktu, selesaikan } from "@/lib/asesmen-siswa";

// Info asesmen sebelum dikerjakan (tanpa soal & kunci)
export const GET = siswaRoute(async (req, { params }, session) => {
  const me = session.user.id;
  const kelasId = await getKelasId(me);
  const a = await Asesmen.findOne({ _id: params.id, status: "terbit", kelas: kelasId || null }).populate("guru", "nama").lean();
  if (!a) return json({ message: "Asesmen tidak ditemukan" }, 404);

  let att = await Attempt.findOne({ asesmen: a._id, siswa: me });
  if (att && !att.selesaiAt && new Date() > batasWaktu(a, att)) await selesaikan(a, att); // waktu habis -> akhiri otomatis

  return json({
    asesmen: {
      _id: a._id, judul: a.judul, deskripsi: a.deskripsi, jenis: a.jenis, mapel: a.mapel, guru: a.guru?.nama || "-",
      durasiMenit: a.durasiMenit, mulai: a.mulai, selesai: a.selesai, jumlahSoal: a.soal.length, acakSoal: a.acakSoal,
    },
    jadwal: statusJadwal(a),
    attempt: att ? { status: att.selesaiAt ? "selesai" : "mengerjakan", nilai: att.selesaiAt ? att.nilai : null, dinilai: att.dinilai } : null,
  });
});
