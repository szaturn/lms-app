"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { api, apiForm } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { statusTugas } from "@/lib/status-tugas";
import { Field, ErrorBox } from "./ui";
import { LampiranList } from "./LampiranFields";

export default function SiswaTugasDetail({ id }) {
  const [data, setData] = useState(null);
  const [file, setFile] = useState(null);
  const [link, setLink] = useState("");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api(`/api/siswa/tugas/${id}`);
      setData(d);
      setLink(d.submission?.link || "");
      setCatatan(d.submission?.catatan || "");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function kumpul(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMsg("");
    const fd = new FormData();
    if (file) fd.set("file", file);
    fd.set("link", link);
    fd.set("catatan", catatan);
    try {
      const r = await apiForm(`/api/siswa/tugas/${id}/kumpul`, "POST", fd);
      setMsg(r.message);
      setFile(null);
      e.target.reset?.();
      await load();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  if (!data) return <p className="text-sm text-slate-500">{error || "Memuat..."}</p>;
  const { tugas, submission: sub } = data;
  const st = statusTugas(tugas, sub);
  const dinilai = sub?.nilai != null;
  const lewat = tugas.deadline && new Date(tugas.deadline) < new Date();

  return (
    <div className="space-y-5">
      <Link href="/siswa/tugas" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
        <ArrowLeft size={16} /> Kembali ke daftar tugas
      </Link>
      <ErrorBox>{error}</ErrorBox>
      {msg && <div className="rounded-xl bg-[#d9f2df] px-4 py-3 text-sm text-[#2f8f4e]">{msg}</div>}

      <section className="card p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-slate-400">{tugas.tipe === "projek" ? "Projek" : "Tugas"} · {tugas.mapel} · {tugas.guru?.nama || "-"}</p>
            <h2 className="mt-1 text-2xl font-bold">{tugas.judul}</h2>
            <p className={`mt-1 font-mono text-xs ${lewat && !sub?.submittedAt ? "text-red-500" : "text-slate-400"}`}>
              Tenggat · {tugas.deadline ? formatTanggal(tugas.deadline) : "tanpa tenggat"} · Nilai maks. {tugas.nilaiMaks}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.kelas}`}>{st.label}</span>
        </div>
        {tugas.deskripsi && <p className="mt-4 whitespace-pre-line text-sm text-slate-600">{tugas.deskripsi}</p>}
        <div className="mt-4"><LampiranList file={tugas.file} fileNama={tugas.fileNama} links={tugas.links} /></div>
      </section>

      {dinilai && (
        <section className="card p-7">
          <h3 className="text-lg font-bold">Nilai & Umpan Balik</h3>
          <p className="mt-2 text-3xl font-bold text-brand">{sub.nilai}<span className="text-base font-medium text-slate-400"> / {tugas.nilaiMaks}</span></p>
          {sub.feedback && <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm">{sub.feedback}</p>}
        </section>
      )}

      {sub?.submittedAt && (
        <section className="card space-y-2 p-7">
          <h3 className="text-lg font-bold">Pengumpulan Anda</h3>
          <p className="font-mono text-xs text-slate-400">Dikumpulkan {formatTanggal(sub.submittedAt)}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {sub.file && <a className="rounded-lg bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand" href={`/api/files/${sub.file}`} target="_blank" rel="noopener noreferrer">PDF · {sub.fileNama}</a>}
            {sub.link && /^https?:\/\//i.test(sub.link) && <a className="rounded-lg bg-sand px-3 py-1.5 text-xs font-semibold" href={sub.link} target="_blank" rel="noopener noreferrer">{sub.link}</a>}
          </div>
          {sub.catatan && <p className="pt-1 text-sm text-slate-600">Catatan: {sub.catatan}</p>}
        </section>
      )}

      {!dinilai && (
        <form onSubmit={kumpul} className="card space-y-4 p-7">
          <h3 className="text-lg font-bold">{sub?.submittedAt ? "Kumpulkan Ulang" : "Kumpulkan Tugas"}</h3>
          {lewat && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Tenggat sudah lewat. Pengumpulan akan ditandai terlambat.</p>}
          <Field label={sub?.file ? "Ganti File PDF (maks. 10 MB)" : "File PDF (maks. 10 MB)"}>
            <input type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input file:mr-3 file:rounded-lg file:border-0 file:bg-night file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white" />
          </Field>
          <Field label="Atau tautan (Google Drive, GitHub, dll.)">
            <input className="input" type="url" placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} />
          </Field>
          <Field label="Catatan untuk guru (opsional)">
            <textarea className="input" rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </Field>
          <button className="btn btn-dark" disabled={saving}>{saving ? "Mengunggah..." : sub?.submittedAt ? "Kumpulkan Ulang" : "Kumpulkan"}</button>
        </form>
      )}
    </div>
  );
}
