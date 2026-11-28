import Asesmen from "@/models/Asesmen";
import Attempt from "@/models/Attempt";
import { siswaRoute, json } from "@/lib/api";
import { UserError } from "@/lib/errors";
import { getKelasId } from "@/lib/siswa";
import { statusJadwal, batasWaktu, soalUntukSiswa, selesaikan } from "@/lib/asesmen-siswa";

// Mulai (atau lanjutkan) pengerjaan. Hanya satu kesempatan per siswa.
export const POST = siswaRoute(async (req, { params }, session) => {
  const me = session.user.id;
  const kelasId = await getKelasId(me);
  const a = await Asesmen.findOne({ _id: params.id, status: "terbit", kelas: kelasId || null }).lean();
  if (!a) return json({ message: "Asesmen tidak ditemukan" }, 404);

  const now = new Date();
  let att = await Attempt.findOne({ asesmen: a._id, siswa: me });
  if (att?.selesaiAt) throw new UserError("Anda sudah menyelesaikan asesmen ini", 409);

  if (!att) {
    const st = statusJadwal(a, now);
    if (st === "belum_dibuka") throw new UserError("Asesmen belum dibuka", 403);
    if (st === "ditutup") throw new UserError("Asesmen sudah ditutup", 403);
    if (a.soal.length === 0) throw new UserError("Asesmen belum memiliki soal", 400);
    att = await Attempt.create({ asesmen: a._id, siswa: me, mulaiAt: now });
  }

  const batas = batasWaktu(a, att);
  if (now > batas) {
    await selesaikan(a, att);
    throw new UserError("Waktu pengerjaan sudah habis", 409);
  }

  return json({
    asesmen: { _id: a._id, judul: a.judul, deskripsi: a.deskripsi, jenis: a.jenis, mapel: a.mapel, durasiMenit: a.durasiMenit },
    soal: soalUntukSiswa(a, att._id), // tanpa kunci jawaban
    jawaban: att.jawaban.map((j) => ({ soal: String(j.soal), pilihan: j.pilihan, teks: j.teks })),
    batas: batas.toISOString(),
    sekarang: now.toISOString(),
  });
});
