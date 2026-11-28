import Tugas from "@/models/Tugas";
import Submission from "@/models/Submission";
import "@/models/User";
import { siswaRoute, json } from "@/lib/api";
import { getKelasId } from "@/lib/siswa";

export const GET = siswaRoute(async (req, ctx, session) => {
  const kelasId = await getKelasId(session.user.id);
  if (!kelasId) return json({ tugas: [], tanpaKelas: true });
  const list = await Tugas.find({ kelas: kelasId }).select("-links -deskripsi").populate("guru", "nama").sort({ createdAt: -1 }).lean();
  const subs = await Submission.find({ siswa: session.user.id, tugas: { $in: list.map((t) => t._id) } })
    .select("tugas submittedAt nilai").lean();
  const map = Object.fromEntries(subs.map((s) => [String(s.tugas), s]));
  return json({
    tugas: list.map(({ kelas, ...t }) => ({ ...t, submission: map[String(t._id)] || null })),
  });
});
