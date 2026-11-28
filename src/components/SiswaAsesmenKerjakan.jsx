"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { api } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { ErrorBox } from "./ui";

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function SiswaAsesmenKerjakan({ id }) {
  const [info, setInfo] = useState(null); // meta + status sebelum mulai
  const [sesi, setSesi] = useState(null); // data saat mengerjakan
  const [jawab, setJawab] = useState({}); // { [soalId]: { pilihan, teks } }
  const [sisa, setSisa] = useState(0);
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const offset = useRef(0); // selisih jam server - jam perangkat
  const batas = useRef(0);
  const kotor = useRef(false);
  const selesaiRef = useRef(false);
  const jawabRef = useRef({});
  jawabRef.current = jawab;

  const muatInfo = useCallback(async () => {
    try {
      const d = await api(`/api/siswa/asesmen/${id}`);
      setInfo(d);
      if (d.attempt?.status === "selesai") setHasil({ nilai: d.attempt.nilai, menungguEsai: !d.attempt.dinilai });
    } catch (e) {
      setError(e.message);
    }
  }, [id]);
  useEffect(() => { muatInfo(); }, [muatInfo]);

  const payload = () => Object.entries(jawabRef.current).map(([soal, v]) => ({ soal, ...v }));

  const akhiri = useCallback(async () => {
    if (selesaiRef.current) return;
    selesaiRef.current = true;
    setBusy(true);
    try {
      const r = await api(`/api/siswa/asesmen/${id}/selesai`, { method: "POST", body: { jawaban: payload() } });
      setHasil({ nilai: r.nilai, menungguEsai: r.menungguEsai });
      setSesi(null);
    } catch (e) {
      selesaiRef.current = false;
      setError(e.message);
    }
    setBusy(false);
  }, [id]);

  async function mulai() {
    setBusy(true);
    setError("");
    try {
      const d = await api(`/api/siswa/asesmen/${id}/mulai`, { method: "POST" });
      offset.current = new Date(d.sekarang).getTime() - Date.now();
      batas.current = new Date(d.batas).getTime();
      setJawab(Object.fromEntries(d.jawaban.map((j) => [j.soal, { pilihan: j.pilihan, teks: j.teks }])));
      setSesi(d);
      setSisa(Math.max(0, Math.floor((batas.current - (Date.now() + offset.current)) / 1000)));
    } catch (e) {
      setError(e.message);
      muatInfo();
    }
    setBusy(false);
  }

  // timer + autosave
  useEffect(() => {
    if (!sesi) return;
    const tick = setInterval(() => {
      const s = Math.max(0, Math.floor((batas.current - (Date.now() + offset.current)) / 1000));
      setSisa(s);
      if (s <= 0) akhiri();
    }, 1000);
    const save = setInterval(async () => {
      if (!kotor.current || selesaiRef.current) return;
      kotor.current = false;
      try { await api(`/api/siswa/asesmen/${id}/jawab`, { method: "PUT", body: { jawaban: payload() } }); }
      catch { kotor.current = true; }
    }, 15000);
    const warn = (e) => { if (!selesaiRef.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => { clearInterval(tick); clearInterval(save); window.removeEventListener("beforeunload", warn); };
  }, [sesi, id, akhiri]);

  const set = (soalId, patch) => { kotor.current = true; setJawab((j) => ({ ...j, [soalId]: { ...j[soalId], ...patch } })); };

  const kembali = (
    <Link href="/siswa/asesmen" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
      <ArrowLeft size={16} /> Kembali ke daftar asesmen
    </Link>
  );

  if (!info) return <div className="space-y-4">{kembali}<p className="text-sm text-slate-500">{error || "Memuat..."}</p></div>;
  const a = info.asesmen;

  // ---- hasil ----
  if (hasil) {
    return (
      <div className="space-y-5">
        {kembali}
        <section className="card space-y-3 p-8 text-center">
          <p className="font-mono text-xs text-slate-400">{a.jenis === "ujian" ? "Ujian" : "Kuis"} · {a.mapel}</p>
          <h2 className="text-2xl font-bold">{a.judul}</h2>
          <p className="text-sm text-slate-500">Pengerjaan Anda sudah tersimpan.</p>
          <p className="text-5xl font-bold text-brand">{hasil.nilai ?? "-"}</p>
          {hasil.menungguEsai && <p className="text-sm text-[#c5701b]">Nilai sementara (pilihan ganda). Soal esai masih menunggu penilaian guru.</p>}
        </section>
      </div>
    );
  }

  // ---- sedang mengerjakan ----
  if (sesi) {
    const terjawab = sesi.soal.filter((s) => (s.tipe === "esai" ? (jawab[s._id]?.teks || "").trim() : jawab[s._id]?.pilihan != null)).length;
    return (
      <div className="space-y-5">
        <div className="sticky top-0 z-20 -mx-1 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-night px-5 py-3 text-white shadow-lg">
          <div className="min-w-0">
            <p className="truncate font-semibold">{sesi.asesmen.judul}</p>
            <p className="font-mono text-[11px] text-white/60">{terjawab}/{sesi.soal.length} terjawab</p>
          </div>
          <div className={`flex items-center gap-2 font-mono text-xl font-bold ${sisa <= 60 ? "text-red-400" : ""}`}><Clock size={18} /> {mmss(sisa)}</div>
        </div>
        <ErrorBox>{error}</ErrorBox>

        {sesi.soal.map((s, i) => (
          <section key={s._id} className="card space-y-3 p-6">
            <p className="font-mono text-xs font-semibold text-slate-500">SOAL {i + 1} · BOBOT {s.bobot}</p>
            <p className="whitespace-pre-line font-medium">{s.teks}</p>
            {s.tipe === "pilihan_ganda" ? (
              <div className="space-y-2">
                {s.opsi.map((o, j) => (
                  <label key={j} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${jawab[s._id]?.pilihan === j ? "border-brand bg-brand/5" : "border-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" className="h-4 w-4 accent-brand" name={`s-${s._id}`} checked={jawab[s._id]?.pilihan === j} onChange={() => set(s._id, { pilihan: j })} />
                    <span className="font-mono text-xs text-slate-400">{String.fromCharCode(65 + j)}.</span> {o}
                  </label>
                ))}
              </div>
            ) : (
              <textarea className="input" rows={5} placeholder="Tulis jawaban Anda..." value={jawab[s._id]?.teks || ""} onChange={(e) => set(s._id, { teks: e.target.value })} />
            )}
          </section>
        ))}

        <div className="flex justify-end">
          <button className="btn btn-dark !px-8" disabled={busy}
            onClick={() => { if (confirm(`Kirim jawaban sekarang? ${sesi.soal.length - terjawab > 0 ? `${sesi.soal.length - terjawab} soal belum dijawab. ` : ""}Anda tidak bisa mengubahnya lagi.`)) akhiri(); }}>
            {busy ? "Mengirim..." : "Kirim Jawaban"}
          </button>
        </div>
      </div>
    );
  }

  // ---- layar awal ----
  const dibuka = info.jadwal === "dibuka" || info.attempt?.status === "mengerjakan";
  return (
    <div className="space-y-5">
      {kembali}
      <ErrorBox>{error}</ErrorBox>
      <section className="card space-y-4 p-7">
        <p className="font-mono text-xs text-slate-400">{a.jenis === "ujian" ? "Ujian" : "Kuis"} · {a.mapel} · {a.guru}</p>
        <h2 className="text-2xl font-bold">{a.judul}</h2>
        {a.deskripsi && <p className="whitespace-pre-line text-sm text-slate-600">{a.deskripsi}</p>}
        <ul className="space-y-1 font-mono text-xs text-slate-500">
          <li>· {a.jumlahSoal} soal</li>
          <li>· Durasi {a.durasiMenit} menit (waktu berjalan sejak Anda menekan Mulai)</li>
          {a.mulai && <li>· Dibuka {formatTanggal(a.mulai)}</li>}
          {a.selesai && <li>· Ditutup {formatTanggal(a.selesai)}</li>}
          <li>· Hanya satu kesempatan. Jawaban tersimpan otomatis dan dikirim saat waktu habis.</li>
        </ul>
        {info.jadwal === "belum_dibuka" && !info.attempt && <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">Asesmen ini belum dibuka.</p>}
        {info.jadwal === "ditutup" && !info.attempt && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Asesmen ini sudah ditutup.</p>}
        <button className="btn btn-dark !px-8" disabled={!dibuka || busy} onClick={mulai}>
          {busy ? "Memuat..." : info.attempt?.status === "mengerjakan" ? "Lanjutkan Mengerjakan" : "Mulai Mengerjakan"}
        </button>
      </section>
    </div>
  );
}
