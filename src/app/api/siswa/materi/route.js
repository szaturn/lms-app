import Materi from "@/models/Materi";
import "@/models/User";
import { siswaRoute, json } from "@/lib/api";
import { getKelasId } from "@/lib/siswa";

export const GET = siswaRoute(async (req, ctx, session) => {
  const kelasId = await getKelasId(session.user.id);
  if (!kelasId) return json({ materi: [], tanpaKelas: true });
  const materi = await Materi.find({ kelas: kelasId }).populate("guru", "nama").sort({ createdAt: -1 }).lean();
  return json({ materi: materi.map(({ kelas, ...m }) => m) });
});
