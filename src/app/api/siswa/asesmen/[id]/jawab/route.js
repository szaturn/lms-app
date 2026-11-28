import Asesmen from "@/models/Asesmen";
import Attempt from "@/models/Attempt";
import { siswaRoute, json } from "@/lib/api";
import { UserError } from "@/lib/errors";
import { getKelasId } from "@/lib/siswa";
import { batasWaktu, bersihkanJawaban, selesaikan, TOLERANSI_MS } from "@/lib/asesmen-siswa";

// Simpan sementara (autosave). Body: { jawaban: [{ soal, pilihan?, teks? }] }
export const PUT = siswaRoute(async (req, { params }, session) => {
  const me = session.user.id;
  const kelasId = await getKelasId(me);
  const a = await Asesmen.findOne({ _id: params.id, status: "terbit", kelas: kelasId || null }).lean();
  if (!a) return json({ message: "Asesmen tidak ditemukan" }, 404);
  const att = await Attempt.findOne({ asesmen: a._id, siswa: me });
  if (!att) throw new UserError("Pengerjaan belum dimulai", 400);
  if (att.selesaiAt) return json({ selesai: true });

  if (Date.now() > batasWaktu(a, att).getTime() + TOLERANSI_MS) {
    await selesaikan(a, att);
    return json({ selesai: true });
  }
  const { jawaban } = await req.json();
  att.jawaban = bersihkanJawaban(a, jawaban);
  await att.save();
  return json({ message: "Tersimpan" });
});
