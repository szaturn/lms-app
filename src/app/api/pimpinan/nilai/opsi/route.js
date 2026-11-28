import { pimpinanRoute, json } from "@/lib/api";
import { getPenugasanSemuaGuru } from "@/lib/penugasan";

// Daftar kombinasi guru + mapel (+ kelasnya) yang bisa diunduh nilainya
export const GET = pimpinanRoute(async () => {
  const semua = await getPenugasanSemuaGuru();
  const opsi = [];
  for (const { guru, penugasan } of semua) {
    const perMapel = new Map();
    for (const p of penugasan) {
      if (!perMapel.has(p.mapel)) perMapel.set(p.mapel, []);
      perMapel.get(p.mapel).push({ id: p.kelasId, nama: p.kelasNama, jurusan: p.jurusan });
    }
    for (const [mapel, kelas] of perMapel) opsi.push({ guruId: String(guru._id), guru: guru.nama, mapel, kelas });
  }
  return json({ opsi });
});
