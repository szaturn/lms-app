"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const warna = (n) => (n == null ? "text-slate-400" : n >= 75 ? "text-[#2f8f4e]" : n >= 60 ? "text-[#c5701b]" : "text-red-600");
const fmt = (n) => (n == null ? "-" : n);
const LABEL = { dinilai: "Dinilai", terkumpul: "Menunggu nilai", terlewat: "Terlewat (0)", belum: "Belum", menunggu: "Esai belum dinilai", mengerjakan: "Sedang dikerjakan" };

function Baris({ judul, status, nilai, skor, sub }) {
  return (
    <li className="flex items-start justify-between gap-3 py-2.5 text-sm">
      <div className="min-w-0">
        <p className="font-medium">{judul}</p>
        <p className="font-mono text-[11px] text-slate-400">{LABEL[status] || status}</p>
        {sub && <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">{sub}</p>}
      </div>
      <span className={`shrink-0 font-bold ${warna(skor)}`}>{fmt(nilai)}</span>
    </li>
  );
}

export default function SiswaNilai() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/siswa/nilai").then((d) => setData(d.mapel)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-slate-500">Memuat...</p>;
  if (data.length === 0) return <div className="card p-8 text-center text-sm text-slate-500">Belum ada tugas atau asesmen, sehingga belum ada nilai.</div>;

  return (
    <div className="space-y-5">
      <p className="font-mono text-[11px] text-slate-400">
        Nilai akhir = tugas 30% + kuis 20% + ujian 50%. Tugas atau asesmen yang lewat tenggat tanpa dikerjakan dihitung 0.
      </p>
      <div className="grid gap-5 xl:grid-cols-2">
        {data.map((m) => (
          <section key={`${m.guru}|${m.mapel}`} className="card p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{m.mapel}</h3>
                <p className="font-mono text-xs text-slate-400">{m.guru}</p>
              </div>
              <div className="text-right">
                <p className={`text-3xl font-bold ${warna(m.akhir)}`}>{fmt(m.akhir)}</p>
                <p className="font-mono text-[11px] text-slate-400">nilai akhir</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[["Tugas", m.rataTugas], ["Kuis", m.rataKuis], ["Ujian", m.rataUjian]].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-slate-50 py-2.5">
                  <p className={`text-lg font-bold ${warna(v)}`}>{fmt(v)}</p>
                  <p className="font-mono text-[11px] text-slate-400">{l}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {m.tugas.map((t) => <Baris key={t.id} judul={`${t.tipe === "projek" ? "Projek" : "Tugas"}: ${t.judul}`} status={t.status} nilai={t.nilai != null ? `${t.nilai}/${t.nilaiMaks}` : null} skor={t.skor} sub={t.feedback} />)}
              {m.kuis.map((k) => <Baris key={k.id} judul={`Kuis: ${k.judul}`} status={k.status} nilai={k.nilai} skor={k.skor} />)}
              {m.ujian.map((u) => <Baris key={u.id} judul={`Ujian: ${u.judul}`} status={u.status} nilai={u.nilai} skor={u.skor} />)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
