import { pimpinanRoute, json } from "@/lib/api";
import { getPenugasanSemuaGuru } from "@/lib/penugasan";
import { hitungRekap } from "@/lib/rekap";

// Semua mapel x guru sekaligus: ringkasan per kelas + detail per siswa (untuk unduhan massal)
export const GET = pimpinanRoute(async (req) => {
  const sp = new URL(req.url).searchParams;
  const num = (k, d) => { const v = Number(sp.get(k) ?? d); return isNaN(v) || v < 0 ? d : v; };
  const bobot = { tugas: num("bt", 30), kuis: num("bk", 20), ujian: num("bu", 50) };
  if (bobot.tugas + bobot.kuis + bobot.ujian <= 0) return json({ message: "Total bobot harus lebih dari 0" }, 400);

  const ringkasan = [];
  const siswa = [];
  for (const { guru, penugasan } of await getPenugasanSemuaGuru()) {
    for (const mapel of [...new Set(penugasan.map((p) => p.mapel))]) {
      const r = await hitungRekap({ guruId: guru._id, mapel, bobot });
      for (const k of r.perKelas) ringkasan.push({ guru: guru.nama, mapel, ...k });
      for (const s of r.rows) siswa.push({ guru: guru.nama, mapel, ...s });
    }
  }
  return json({ ringkasan, siswa });
});
