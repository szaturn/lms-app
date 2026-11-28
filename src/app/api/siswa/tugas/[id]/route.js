import Tugas from "@/models/Tugas";
import Submission from "@/models/Submission";
import "@/models/User";
import { siswaRoute, json } from "@/lib/api";
import { getKelasId } from "@/lib/siswa";

export const GET = siswaRoute(async (req, { params }, session) => {
  const kelasId = await getKelasId(session.user.id);
  const tugas = await Tugas.findOne({ _id: params.id, kelas: kelasId || null }).populate("guru", "nama").lean();
  if (!tugas) return json({ message: "Tugas tidak ditemukan" }, 404);
  const submission = await Submission.findOne({ tugas: tugas._id, siswa: session.user.id }).lean();
  const { kelas, ...t } = tugas;
  return json({ tugas: t, submission });
});
