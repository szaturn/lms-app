import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SCHOOL } from "@/lib/config";
import Landing from "@/components/Landing";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${SCHOOL.nama} — Portal LMS`,
  description: `${SCHOOL.tagline}. Portal pembelajaran digital ${SCHOOL.nama} untuk siswa, guru, dan pimpinan sekolah.`,
};

/** Statistik publik (hanya jumlah). Jika database lambat/tidak terjangkau, bagian ini disembunyikan
 *  agar halaman utama tetap cepat terbuka. */
async function ambilStatistik() {
  try {
    const hitung = (async () => {
      const { connectDB } = await import("@/lib/mongodb");
      const { default: User } = await import("@/models/User");
      const { default: Kelas } = await import("@/models/Kelas");
      await connectDB();
      const [siswa, guru, kelas] = await Promise.all([
        User.countDocuments({ role: "siswa", aktif: true }),
        User.countDocuments({ role: "guru", aktif: true }),
        Kelas.countDocuments(),
      ]);
      return { siswa, guru, kelas };
    })();
    const batas = new Promise((_, tolak) => setTimeout(() => tolak(new Error("timeout")), 3000));
    return await Promise.race([hitung, batas]);
  } catch {
    return null;
  }
}

export default async function Home() {
  const [session, stats] = await Promise.all([getServerSession(authOptions), ambilStatistik()]);
  return <Landing stats={stats} sudahLogin={!!session} />;
}
