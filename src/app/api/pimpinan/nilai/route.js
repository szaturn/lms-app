import User from "@/models/User";
import { pimpinanRoute, json } from "@/lib/api";
import { hitungRekap } from "@/lib/rekap";

// GET /api/pimpinan/nilai?guru=<id>&mapel=...&kelas=<id>&bt=30&bk=20&bu=50
export const GET = pimpinanRoute(async (req) => {
  const sp = new URL(req.url).searchParams;
  const guru = sp.get("guru");
  const mapel = sp.get("mapel");
  if (!guru || !mapel) return json({ message: "Pilih mata pelajaran dan guru" }, 400);
  if (!(await User.exists({ _id: guru, role: "guru" }))) return json({ message: "Guru tidak ditemukan" }, 404);

  const num = (k, d) => { const v = Number(sp.get(k) ?? d); return isNaN(v) || v < 0 ? d : v; };
  const bobot = { tugas: num("bt", 30), kuis: num("bk", 20), ujian: num("bu", 50) };
  if (bobot.tugas + bobot.kuis + bobot.ujian <= 0) return json({ message: "Total bobot harus lebih dari 0" }, 400);

  return json(await hitungRekap({ guruId: guru, mapel, kelasId: sp.get("kelas") || null, bobot }));
});
