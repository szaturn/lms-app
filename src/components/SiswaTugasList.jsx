"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { statusTugas } from "@/lib/status-tugas";
import { Pills } from "./ui";

const FILTER = [
  { value: "", label: "Semua" }, { value: "belum", label: "Belum dikumpul" },
  { value: "terkumpul", label: "Terkumpul" }, { value: "dinilai", label: "Dinilai" },
];

export default function SiswaTugasList() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/siswa/tugas").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-slate-500">Memuat...</p>;
  if (data.tanpaKelas) return <div className="card p-8 text-center text-sm text-slate-500">Anda belum terdaftar di kelas mana pun.</div>;

  const now = new Date();
  const items = data.tugas.map((t) => ({ t, st: statusTugas(t, t.submission, now) }));
  const shown = items.filter(({ st }) => !filter || st.kode === filter || (filter === "belum" && st.kode === "terlewat"));

  return (
    <div className="space-y-5">
      <Pills items={FILTER} value={filter} onChange={setFilter} />
      {shown.length === 0 && <div className="card p-8 text-center text-sm text-slate-500">Tidak ada tugas.</div>}
      <div className="space-y-4">
        {shown.map(({ t, st }) => (
          <Link key={t._id} href={`/siswa/tugas/${t._id}`} className="card flex flex-wrap items-center gap-4 p-5 transition hover:shadow-md">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${t.tipe === "projek" ? "bg-[#fde9d2] text-[#c5701b]" : "bg-[#e3e7fb] text-[#4a58d6]"}`}>
                  {t.tipe === "projek" ? "Projek" : "Tugas"}
                </span>
                <span className="font-mono text-xs text-slate-400">{t.mapel} · {t.guru?.nama || "-"}</span>
              </div>
              <p className="mt-1 text-lg font-bold">{t.judul}</p>
              <p className="font-mono text-xs text-slate-400">Tenggat · {t.deadline ? formatTanggal(t.deadline) : "tanpa tenggat"}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.kelas}`}>{st.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
