import Link from "next/link";
import { getServerSession } from "next-auth";
import { FileText, ClipboardList, ListChecks, GraduationCap, School } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { SCHOOL } from "@/lib/config";
import { formatTanggal } from "@/lib/format";
import { hitungNilaiSiswa } from "@/lib/siswa";
import { statusJadwal } from "@/lib/asesmen-siswa";
import User from "@/models/User";
import Materi from "@/models/Materi";
import Tugas from "@/models/Tugas";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import Attempt from "@/models/Attempt";
import "@/models/Kelas";

export const dynamic = "force-dynamic";

export default async function SiswaHome() {
  const session = await getServerSession(authOptions);
  const me = session.user.id;
  await connectDB();

  const u = await User.findById(me).select("kelas").populate("kelas", "nama jurusan tingkat").lean();
  if (!u?.kelas) {
    return (
      <div className="card p-8 text-center text-sm text-slate-600">
        Anda belum terdaftar di kelas mana pun. Hubungi admin sekolah agar dimasukkan ke kelas.
      </div>
    );
  }
  const kelasId = u.kelas._id;
  const now = new Date();

  const [tugasList, asesList, materiCount, nilai] = await Promise.all([
    Tugas.find({ kelas: kelasId }).select("judul mapel deadline").sort({ deadline: 1 }).lean(),
    Asesmen.find({ kelas: kelasId, status: "terbit" }).select("judul mapel jenis mulai selesai").lean(),
    Materi.countDocuments({ kelas: kelasId }),
    hitungNilaiSiswa(me),
  ]);
  const [subs, atts] = await Promise.all([
    Submission.find({ siswa: me, tugas: { $in: tugasList.map((t) => t._id) }, submittedAt: { $ne: null } }).select("tugas").lean(),
    Attempt.find({ siswa: me, asesmen: { $in: asesList.map((a) => a._id) } }).select("asesmen").lean(),
  ]);
  const sudahKumpul = new Set(subs.map((s) => String(s.tugas)));
  const sudahAses = new Set(atts.map((a) => String(a.asesmen)));

  const tugasBelum = tugasList.filter((t) => !sudahKumpul.has(String(t._id)) && (!t.deadline || new Date(t.deadline) >= now));
  const asesBuka = asesList.filter((a) => !sudahAses.has(String(a._id)) && statusJadwal(a, now) !== "ditutup");
  const akhir = nilai.map((m) => m.akhir).filter((x) => x != null);
  const rata = akhir.length ? Math.round((akhir.reduce((a, b) => a + b, 0) / akhir.length) * 10) / 10 : null;

  const stats = [
    { icon: FileText, bg: "bg-brand/10 text-brand", n: materiCount, unit: "materi", title: "Materi", sub: "dari guru Anda", href: "/siswa/materi" },
    { icon: ClipboardList, bg: "bg-[#fde9d2] text-[#c5701b]", n: tugasBelum.length, unit: "belum dikumpul", title: "Tugas & Projek", sub: `${tugasList.length} total`, href: "/siswa/tugas" },
    { icon: ListChecks, bg: "bg-[#e3e7fb] text-[#4a58d6]", n: asesBuka.length, unit: "belum dikerjakan", title: "Asesmen", sub: "kuis & ujian", href: "/siswa/asesmen" },
    { icon: GraduationCap, bg: "bg-[#d9f2df] text-[#2f8f4e]", n: rata ?? "-", unit: "rata-rata nilai akhir", title: "Nilai", sub: `${nilai.length} mata pelajaran`, href: "/siswa/nilai" },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-night p-8 text-white sm:p-10">
        <School size={230} strokeWidth={1} className="absolute -right-6 top-1/2 hidden -translate-y-1/2 text-white/[0.06] md:block" />
        <p className="font-mono text-[11px] uppercase tracking-widest text-white/60">Panel Siswa</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Halo, {session.user.name}</h2>
        <p className="mt-3 text-white/60">Kelas {u.kelas.nama} · {SCHOOL.nama} · Tahun Ajaran {SCHOOL.tahunAjaran}</p>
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

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="card p-7">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold">Tugas yang Perlu Dikumpulkan</h3>
            <Link href="/siswa/tugas" className="text-sm font-medium text-brand hover:underline">Semua</Link>
          </div>
          {tugasBelum.length === 0 ? <p className="text-sm text-slate-500">Tidak ada tugas yang menunggu. 🎉</p> : (
            <ul className="space-y-4">
              {tugasBelum.slice(0, 5).map((t) => (
                <li key={t._id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-slate-400">{t.mapel}</p>
                    <Link href={`/siswa/tugas/${t._id}`} className="block truncate text-sm font-semibold hover:underline">{t.judul}</Link>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-400">{t.deadline ? formatTanggal(t.deadline) : "tanpa tenggat"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-7">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold">Asesmen Mendatang</h3>
            <Link href="/siswa/asesmen" className="text-sm font-medium text-brand hover:underline">Semua</Link>
          </div>
          {asesBuka.length === 0 ? <p className="text-sm text-slate-500">Tidak ada asesmen yang menunggu.</p> : (
            <ul className="space-y-4">
              {asesBuka.slice(0, 5).map((a) => (
                <li key={a._id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-slate-400">{a.jenis === "ujian" ? "Ujian" : "Kuis"} · {a.mapel}</p>
                    <Link href={`/siswa/asesmen/${a._id}`} className="block truncate text-sm font-semibold hover:underline">{a.judul}</Link>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-400">{a.mulai ? formatTanggal(a.mulai) : "kapan saja"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
