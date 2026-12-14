"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, GraduationCap, BookOpen, ClipboardList, Landmark, UserCog } from "lucide-react";
import { SCHOOL } from "@/lib/config";

// Satu portal untuk semua role. Pilihan peran hanya menyesuaikan label isian;
// setelah login, pengguna diarahkan otomatis ke panel sesuai role akunnya.
const PERAN = [
  { k: "siswa", label: "Siswa", id: "NISN", ph: "Masukkan NISN", icon: GraduationCap },
  { k: "guru", label: "Guru", id: "NIP", ph: "Masukkan NIP", icon: BookOpen },
  { k: "kurikulum", label: "Kurikulum", id: "Username", ph: "Masukkan username", icon: ClipboardList },
  { k: "kepsek", label: "Kepala Sekolah", id: "Username", ph: "Masukkan username", icon: Landmark },
  { k: "admin", label: "Admin", id: "Username", ph: "Masukkan username", icon: UserCog },
];

export default function LoginForm() {
  const router = useRouter();
  const [peran, setPeran] = useState("siswa");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const p = PERAN.find((x) => x.k === peran);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { username, password, redirect: false });
    if (!res || res.error) {
      setError(
        res?.error === "CredentialsSignin"
          ? `${p.id} atau password salah`
          : res?.error === "DB_ERROR"
          ? "Tidak bisa terhubung ke database. Cek MONGODB_URI dan pastikan MongoDB berjalan."
          : "Login gagal (" + (res?.error || "error tidak diketahui") + "). Cek terminal npm run dev dan file .env.local."
      );
      setLoading(false);
      return;
    }
    router.push("/dashboard"); // diarahkan sesuai role akun
    router.refresh();
  }

  const isian = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-night outline-none placeholder:text-slate-400 focus:border-plum focus:ring-2 focus:ring-plum/25";

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white p-3 shadow-[0_24px_70px_rgba(61,43,102,0.28)] lg:grid-cols-2">
        {/* Panel kiri (gradien) */}
        <section className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden rounded-[22px] bg-plum p-8 text-white lg:flex">
          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur"><Shield size={22} /></span>
            <span className="text-lg font-bold">{SCHOOL.app}</span>
          </div>
          <div className="relative">
            <p className="text-sm text-white/85">Satu akun, satu portal</p>
            <h2 className="mt-2 text-3xl font-bold leading-tight">Belajar, mengajar, dan memantau dalam satu tempat.</h2>
            <p className="mt-3 font-mono text-xs text-white/70">{SCHOOL.nama} · {SCHOOL.tahunAjaran}</p>
          </div>
        </section>

        {/* Form */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          <form onSubmit={onSubmit} className="w-full max-w-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-plum text-white lg:bg-transparent lg:text-plum"><Shield size={26} /></span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">Masuk ke akun Anda</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Akses materi, tugas, asesmen, dan nilai kapan saja, dari mana saja, dalam satu tempat.
            </p>

            <p className="mb-2 mt-6 text-sm font-semibold">Masuk sebagai</p>
            <div className="flex flex-wrap gap-2">
              {PERAN.map((r) => (
                <button
                  key={r.k}
                  type="button"
                  onClick={() => { setPeran(r.k); setError(""); }}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    peran === r.k ? "bg-night text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <r.icon size={13} /> {r.label}
                </button>
              ))}
            </div>

            {error && <div className="mt-5 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}

            <label className="mb-1.5 mt-5 block text-sm font-semibold" htmlFor="username">{p.id}</label>
            <input id="username" className={isian} placeholder={p.ph} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />

            <label className="mb-1.5 mt-4 block text-sm font-semibold" htmlFor="password">Password</label>
            <div className="relative">
              <input id="password" type={lihat ? "text" : "password"} className={`${isian} pr-11`} placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
              <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}>
                {lihat ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <button className="mt-6 w-full rounded-lg bg-plum py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(61,43,102,0.35)] transition hover:bg-night disabled:opacity-60" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" /> butuh bantuan? <span className="h-px flex-1 bg-slate-200" />
            </div>
            <p className="text-center text-sm text-slate-500">
              Belum punya akun atau lupa password?{" "}
              <span className="font-semibold text-plum">Hubungi admin sekolah</span>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
