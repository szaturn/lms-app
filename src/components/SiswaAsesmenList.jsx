"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { Pills } from "./ui";

const FILTER = [{ value: "", label: "Semua" }, { value: "kuis", label: "Kuis" }, { value: "ujian", label: "Ujian" }];

function badge(a) {
  if (a.attempt?.status === "selesai")
    return a.attempt.dinilai
      ? { t: `Nilai ${a.attempt.nilai}`, c: "bg-[#d9f2df] text-[#2f8f4e]", aksi: "Lihat Hasil" }
      : { t: `Selesai · nilai sementara ${a.attempt.nilai}`, c: "bg-[#fde9d2] text-[#c5701b]", aksi: "Lihat Hasil" };
  if (a.attempt?.status === "mengerjakan") return { t: "Sedang dikerjakan", c: "bg-[#e3e7fb] text-[#4a58d6]", aksi: "Lanjutkan" };
  if (a.jadwal === "belum_dibuka") return { t: "Belum dibuka", c: "bg-slate-100 text-slate-500", aksi: "Detail" };
  if (a.jadwal === "ditutup") return { t: "Ditutup", c: "bg-red-100 text-red-600", aksi: "Detail" };
  return { t: "Dibuka", c: "bg-[#d9f2df] text-[#2f8f4e]", aksi: "Mulai" };
}

export default function SiswaAsesmenList() {
  const [data, setData] = useState(null);
  const [jenis, setJenis] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/siswa/asesmen").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-slate-500">Memuat...</p>;
  if (data.tanpaKelas) return <div className="card p-8 text-center text-sm text-slate-500">Anda belum terdaftar di kelas mana pun.</div>;

  const shown = data.asesmen.filter((a) => !jenis || a.jenis === jenis);

  return (
    <div className="space-y-5">
      <Pills items={FILTER} value={jenis} onChange={setJenis} />
      {shown.length === 0 && <div className="card p-8 text-center text-sm text-slate-500">Belum ada kuis atau ujian.</div>}
      <div className="space-y-4">
        {shown.map((a) => {
          const b = badge(a);
          return (
            <div key={a._id} className="card flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${a.jenis === "ujian" ? "bg-[#fde9d2] text-[#c5701b]" : "bg-[#e3e7fb] text-[#4a58d6]"}`}>{a.jenis === "ujian" ? "Ujian" : "Kuis"}</span>
                  <span className="font-mono text-xs text-slate-400">{a.mapel} · {a.guru}</span>
                </div>
                <p className="mt-1 text-lg font-bold">{a.judul}</p>
                <p className="font-mono text-xs text-slate-400">
                  {a.jumlahSoal} soal · {a.durasiMenit} menit · {a.mulai ? `buka ${formatTanggal(a.mulai)}` : "buka kapan saja"}{a.selesai ? ` · tutup ${formatTanggal(a.selesai)}` : ""}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${b.c}`}>{b.t}</span>
              <Link href={`/siswa/asesmen/${a._id}`} className="btn btn-dark !px-5 !py-2">{b.aksi}</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
