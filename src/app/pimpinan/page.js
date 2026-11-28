import Link from "next/link";
import { getServerSession } from "next-auth";
import { Users, ClipboardList, ListChecks, FileText, School } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { SCHOOL } from "@/lib/config";
import { timeAgo } from "@/lib/format";
import { ringkasanGuru } from "@/lib/pimpinan";
import Materi from "@/models/Materi";
import Tugas from "@/models/Tugas";
import Asesmen from "@/models/Asesmen";
import "@/models/User";

export const dynamic = "force-dynamic";

export default async function PimpinanHome() {
  const session = await getServerSession(authOptions);
  await connectDB();

  const [guru, recMateri, recTugas, recAses] = await Promise.all([
    ringkasanGuru(),
    Materi.find().sort({ createdAt: -1 }).limit(6).populate("guru", "nama").select("judul guru createdAt").lean(),
    Tugas.find().sort({ createdAt: -1 }).limit(6).populate("guru", "nama").select("judul guru createdAt tipe").lean(),
    Asesmen.find().sort({ createdAt: -1 }).limit(6).populate("guru", "nama").select("judul guru createdAt jenis").lean(),
  ]);

  const guruAktif = guru.filter((g) => g.aktif);
  const sum = (k) => guru.reduce((a, g) => a + g[k], 0);
  const tanpaKegiatan = guruAktif.filter((g) => g.materi + g.tugas + g.kuis + g.ujian + g.draft === 0);
  const perluNilai = guru.filter((g) => g.belumDinilai > 0).sort((a, b) => b.belumDinilai - a.belumDinilai).slice(0, 5);

  const aktivitas = [
    ...recMateri.map((x) => ({ at: x.createdAt, judul: "Materi diunggah", isi: `${x.guru?.nama || "-"} – ${x.judul}` })),
    ...recTugas.map((x) => ({ at: x.createdAt, judul: x.tipe === "projek" ? "Projek dibuat" : "Tugas dibuat", isi: `${x.guru?.nama || "-"} – ${x.judul}` })),
    ...recAses.map((x) => ({ at: x.createdAt, judul: x.jenis === "ujian" ? "Ujian dibuat" : "Kuis dibuat", isi: `${x.guru?.nama || "-"} – ${x.judul}` })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8);

  const stats = [
    { icon: Users, bg: "bg-slate-100 text-slate-600", n: guruAktif.length, unit: "guru aktif", title: "Guru", sub: `${tanpaKegiatan.length} belum ada kegiatan`, href: "/pimpinan/guru" },
    { icon: ClipboardList, bg: "bg-[#fde9d2] text-[#c5701b]", n: sum("tugas"), unit: "tugas & projek", title: "Tugas", sub: `${sum("belumDinilai")} pengumpulan belum dinilai`, href: "/pimpinan/aktivitas" },
    { icon: ListChecks, bg: "bg-[#e3e7fb] text-[#4a58d6]", n: sum("kuis") + sum("ujian"), unit: "asesmen terbit", title: "Kuis & Ujian", sub: `${sum("kuis")} kuis · ${sum("ujian")} ujian`, href: "/pimpinan/aktivitas" },
    { icon: FileText, bg: "bg-brand/10 text-brand", n: sum("materi"), unit: "materi", title: "Materi", sub: "PDF & tautan", href: "/pimpinan/aktivitas" },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-night p-8 text-white sm:p-10">
        <School size={230} strokeWidth={1} className="absolute -right-6 top-1/2 hidden -translate-y-1/2 text-white/[0.06] md:block" />
        <p className="font-mono text-[11px] uppercase tracking-widest text-white/60">{session.user.role === "kepsek" ? "Panel Kepala Sekolah" : "Panel Kurikulum"}</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Selamat Datang, {session.user.name}</h2>
        <p className="mt-3 text-white/60">{SCHOOL.nama} · Tahun Ajaran {SCHOOL.tahunAjaran}</p>
        <p className="mt-1 font-mono text-xs text-white/40">Akses hanya-baca: memantau kegiatan guru dan mengunduh nilai.</p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.title} href={s.href} className="card block p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full ${s.bg}`}><s.icon size={17} /></span>
            <p className="mt-3 text-3xl font-bold">{s.n}</p>
            <p className="text-xs text-[#b7864a]">{s.unit}</p>
            <p className="mt-3 text-sm font-bold">{s.title}</p>
            <p className="font-mono text-[11px] text-[#2f9e5a]">{s.sub}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <div className="card p-7">
          <h3 className="mb-5 text-lg font-bold">Aktivitas Terbaru</h3>
          {aktivitas.length === 0 ? <p className="text-sm text-slate-500">Belum ada aktivitas guru.</p> : (
            <ul className="space-y-4">
              {aktivitas.map((a, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-slate-400">{a.judul}</p>
                    <p className="truncate text-sm font-semibold">{a.isi}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-400">{timeAgo(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-5">
          <div className="card p-7">
            <h3 className="mb-4 text-lg font-bold">Perlu Perhatian</h3>
            <p className="mb-2 font-mono text-xs text-slate-400">Pengumpulan belum dinilai terbanyak</p>
            {perluNilai.length === 0 ? <p className="text-sm text-slate-500">Tidak ada tunggakan penilaian.</p> : (
              <ul className="divide-y divide-slate-100">
                {perluNilai.map((g) => (
                  <li key={g.id}><Link href={`/pimpinan/guru/${g.id}`} className="flex items-center justify-between py-2.5 text-sm hover:opacity-80">
                    <span className="font-semibold">{g.nama}</span><span className="font-bold text-ember">{g.belumDinilai}</span>
                  </Link></li>
                ))}
              </ul>
            )}
            <p className="mb-2 mt-5 font-mono text-xs text-slate-400">Guru aktif yang belum membuat kegiatan apa pun</p>
            {tanpaKegiatan.length === 0 ? <p className="text-sm text-slate-500">Semua guru sudah beraktivitas.</p> : (
              <ul className="divide-y divide-slate-100">
                {tanpaKegiatan.slice(0, 5).map((g) => (
                  <li key={g.id}><Link href={`/pimpinan/guru/${g.id}`} className="block py-2.5 text-sm font-semibold hover:opacity-80">{g.nama}</Link></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
