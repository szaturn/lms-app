import Link from "next/link";
import {
  ArrowRight, BookOpen, Briefcase, Code2, ConciergeBell, GraduationCap, Landmark, MapPin, Mail, Network, Palette,
  Phone, Clock, Instagram, MessageCircle, Store, UserCog, ClipboardCheck, FileText, ListChecks, Shield,
} from "lucide-react";
import { SCHOOL } from "@/lib/config";
import { warnaJurusan } from "@/lib/jurusan";
import { KONTAK, TENTANG, JURUSAN_INFO, FITUR_PERAN, LANGKAH_MASUK, FAQ } from "@/lib/landing";
import LandingNav from "./LandingNav";

const IKON = { Code2, Briefcase, Network, Palette, Store, ConciergeBell, GraduationCap, BookOpen, Landmark, UserCog };

const GRADIEN = [
  "radial-gradient(62% 46% at 18% 56%, #1a1030 0%, rgba(26,16,48,0) 72%)",
  "radial-gradient(52% 40% at 92% 6%, #a78bfa 0%, rgba(167,139,250,0) 70%)",
  "radial-gradient(58% 36% at 14% 4%, #e6deff 0%, rgba(230,222,255,0) 70%)",
  "radial-gradient(70% 38% at 72% 72%, #cfc6ff 0%, rgba(207,198,255,0) 70%)",
  "linear-gradient(180deg, #6d4cf0 0%, #7c5cfc 55%, #9a82fd 100%)",
].join(",");

const LINKS = [
  { href: "#tentang", label: "Tentang" },
  { href: "#jurusan", label: "Jurusan" },
  { href: "#fitur", label: "Fitur LMS" },
  { href: "#faq", label: "FAQ" },
  { href: "#kontak", label: "Kontak" },
];

function Judul({ kecil, judul, isi }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-brand">{kecil}</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{judul}</h2>
      {isi && <p className="mt-3 text-slate-500">{isi}</p>}
    </div>
  );
}

export default function Landing({ stats, sudahLogin }) {
  const cta = sudahLogin ? { href: "/dashboard", label: "Buka Dashboard" } : { href: "/login", label: "Masuk ke LMS" };
  const tahun = new Date().getFullYear();

  return (
    <div id="atas" className="bg-white text-night">
      <LandingNav nama={SCHOOL.nama} sudahLogin={sudahLogin} links={LINKS} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-canvas">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 font-mono text-xs font-semibold text-brand shadow-sm">
              <Shield size={13} /> Portal LMS {SCHOOL.nama}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
              <span className="bg-gradient-to-r from-plum via-brand to-[#a78bfa] bg-clip-text text-transparent">{SCHOOL.tagline}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Belajar, mengajar, dan memantau perkembangan sekolah dalam satu tempat. Materi, tugas, kuis, dan nilai kini terhubung untuk siswa, guru, dan pimpinan sekolah.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={cta.href} className="btn btn-primary !px-7 !py-3.5 text-base shadow-[0_10px_24px_rgba(124,92,252,0.35)]">
                {cta.label} <ArrowRight size={18} />
              </Link>
              <a href="#jurusan" className="btn btn-outline !px-7 !py-3.5 text-base">Lihat Jurusan</a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-square overflow-hidden rounded-[32px] shadow-[0_30px_80px_rgba(124,92,252,0.3)]" style={{ background: GRADIEN }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-[68%] w-[68%] items-center justify-center rounded-full bg-white p-5 shadow-2xl">
                  <img src="/logo.png" alt={`Logo ${SCHOOL.nama}`} className="h-full w-full object-contain" />
                </div>
              </div>
            </div>
            {[
              { t: "Materi & Tugas", ikon: FileText, pos: "-left-3 top-10" },
              { t: "Kuis & Ujian Online", ikon: ListChecks, pos: "-right-3 top-1/2" },
              { t: "Nilai Transparan", ikon: ClipboardCheck, pos: "left-6 -bottom-4" },
            ].map((c) => (
              <div key={c.t} className={`absolute ${c.pos} hidden items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold shadow-lg sm:flex`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 text-brand"><c.ikon size={15} /></span> {c.t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATISTIK (dari database; disembunyikan jika database tidak terjangkau) */}
      {stats && (
        <section className="border-y border-slate-100 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 text-center md:grid-cols-4">
            {[
              [stats.siswa, "Siswa aktif"], [stats.guru, "Guru & pengajar"], [stats.kelas, "Rombongan belajar"], [JURUSAN_INFO.length, "Program keahlian"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="text-4xl font-extrabold text-brand">{n}</p>
                <p className="mt-1 font-mono text-xs uppercase tracking-wider text-slate-500">{l}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TENTANG */}
      <section id="tentang" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brand">Tentang Sekolah</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{SCHOOL.nama}</h2>
            <p className="mt-4 leading-relaxed text-slate-600">{TENTANG.paragraf}</p>
            <div className="mt-6 rounded-2xl bg-canvas p-5">
              <p className="font-mono text-xs uppercase tracking-wider text-brand">Visi</p>
              <p className="mt-1.5 font-semibold">{TENTANG.visi}</p>
            </div>
          </div>
          <div className="card border border-slate-100 p-7">
            <p className="font-mono text-xs uppercase tracking-wider text-brand">Misi</p>
            <ul className="mt-4 space-y-3">
              {TENTANG.misi.map((m, i) => (
                <li key={i} className="flex gap-3 text-slate-700">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* JURUSAN */}
      <section id="jurusan" className="scroll-mt-20 bg-canvas py-20">
        <div className="mx-auto max-w-6xl px-5">
          <Judul kecil="Program Keahlian" judul="Pilih jalurmu, siapkan masa depan" isi="Enam program keahlian dengan pembelajaran berbasis praktik dan dunia kerja." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {JURUSAN_INFO.map((j) => {
              const w = warnaJurusan(j.kode);
              const Ikon = IKON[j.ikon] || Code2;
              return (
                <div key={j.kode} className="card p-6 transition hover:-translate-y-1 hover:shadow-lg">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: w.bg, color: w.fg }}><Ikon size={24} /></span>
                  <p className="mt-4 font-mono text-xs font-bold" style={{ color: w.fg }}>{j.kode}</p>
                  <h3 className="mt-1 text-lg font-bold leading-snug">{j.nama}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{j.deskripsi}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FITUR LMS */}
      <section id="fitur" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-20">
        <Judul kecil="Fitur LMS" judul="Satu platform untuk semua peran" isi="Setiap pengguna mendapat tampilan dan fitur yang sesuai dengan perannya." />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {FITUR_PERAN.map((f) => {
            const Ikon = IKON[f.ikon] || BookOpen;
            return (
              <div key={f.peran} className="card border border-slate-100 p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white"><Ikon size={22} /></span>
                  <h3 className="text-xl font-bold">{f.peran}</h3>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {f.poin.map((p) => (
                    <li key={p} className="flex gap-3 text-sm text-slate-700">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {LANGKAH_MASUK.map((l, i) => (
            <div key={l.judul} className="rounded-2xl bg-canvas p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-night text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-bold">{l.judul}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{l.isi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] p-10 text-center text-white sm:p-14" style={{ background: GRADIEN }}>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum/70 to-transparent" />
          <div className="relative">
            <h2 className="text-3xl font-bold sm:text-4xl">Siap mulai belajar?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/85">Masuk dengan akun dari sekolah dan lanjutkan aktivitas belajar Anda.</p>
            <Link href={cta.href} className="btn mt-7 bg-white !px-8 !py-3.5 text-base text-night hover:bg-slate-100">{cta.label} <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-5 py-20">
        <Judul kecil="FAQ" judul="Pertanyaan yang sering diajukan" />
        <div className="mt-10 space-y-3">
          {FAQ.map((f) => (
            <details key={f.t} className="group rounded-2xl border border-slate-200 bg-white px-6 py-4 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.t}
                <span className="text-xl text-brand transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.j}</p>
            </details>
          ))}
        </div>
      </section>

      {/* KONTAK */}
      <section id="kontak" className="scroll-mt-20 bg-canvas py-20">
        <div className="mx-auto max-w-6xl px-5">
          <Judul kecil="Kontak" judul="Hubungi kami" isi="Ada pertanyaan tentang sekolah atau akun LMS? Silakan hubungi kami." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [MapPin, "Alamat", KONTAK.alamat], [Phone, "Telepon", KONTAK.telepon], [MessageCircle, "WhatsApp", KONTAK.whatsapp],
              [Mail, "Email", KONTAK.email], [Clock, "Jam layanan", KONTAK.jam], [Instagram, "Instagram", KONTAK.instagram],
            ].map(([Ikon, label, isi]) => (
              <div key={label} className="card flex gap-4 p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand"><Ikon size={20} /></span>
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-400">{label}</p>
                  <p className="mt-0.5 break-words font-semibold">{isi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-sidebar text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 py-10 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white p-1.5"><img src="/logo.png" alt="" className="h-full w-full object-contain" /></span>
            <div>
              <p className="font-bold">{SCHOOL.nama}</p>
              <p className="text-sm text-white/60">{SCHOOL.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70">
            {LINKS.map((l) => <a key={l.href} href={l.href} className="hover:text-white">{l.label}</a>)}
            <Link href={cta.href} className="font-semibold text-white">{sudahLogin ? "Dashboard" : "Masuk"}</Link>
          </div>
        </div>
        <p className="border-t border-white/10 py-4 text-center font-mono text-xs text-white/40">© {tahun} {SCHOOL.nama}. Didukung {SCHOOL.app}.</p>
      </footer>
    </div>
  );
}
