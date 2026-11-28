import { siswaRoute, json } from "@/lib/api";
import { hitungNilaiSiswa } from "@/lib/siswa";

export const GET = siswaRoute(async (req, ctx, session) => {
  return json({ mapel: await hitungNilaiSiswa(session.user.id) });
});
