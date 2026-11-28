"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, Download } from "lucide-react";
import { formatTanggal } from "@/lib/format";
import { unduhCsv } from "@/lib/csv";
import { StatusBadge } from "./ui";

export default function PimpinanGuruTable({ rows }) {
  const [q, setQ] = useState("");
  const shown = rows.filter((g) => !q || g.nama.toLowerCase().includes(q.toLowerCase()) || g.nip.includes(q));

  function unduh() {
    unduhCsv("aktivitas_guru.csv",
      ["Nama", "NIP", "Status", "Jumlah Kelas", "Jumlah Mapel", "Materi", "Tugas", "Kuis Terbit", "Ujian Terbit", "Draft Asesmen", "Belum Dinilai", "Aktivitas Terakhir"],
      shown.map((g) => [g.nama, g.nip, g.aktif ? "Aktif" : "Nonaktif", g.jumlahKelas, g.jumlahMapel, g.materi, g.tugas, g.kuis, g.ujian, g.draft, g.belumDinilai, g.terakhir ? formatTanggal(g.terakhir) : "-"]));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input input-white !pl-11" placeholder="Cari nama atau NIP..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn btn-dark !px-6" onClick={unduh}><Download size={16} /> Unduh CSV</button>
      </div>

      <div className="card overflow-hidden">
        <p className="px-6 py-5 font-mono text-xs text-slate-500">{shown.length} guru</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px]">
            <thead className="bg-plum">
              <tr>
                <th className="th pl-6">Guru</th><th className="th">Kelas / Mapel</th><th className="th">Materi</th><th className="th">Tugas</th>
                <th className="th">Kuis</th><th className="th">Ujian</th><th className="th">Belum Dinilai</th><th className="th">Terakhir Aktif</th><th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.length === 0 && <tr><td className="td pl-6 text-slate-500" colSpan={9}>Tidak ada guru.</td></tr>}
              {shown.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/60">
                  <td className="td pl-6">
                    <Link href={`/pimpinan/guru/${g.id}`} className="font-semibold hover:underline">{g.nama}</Link>
                    <p className="font-mono text-[11px] text-slate-400">{g.nip}</p>
                  </td>
                  <td className="td font-mono text-xs">{g.jumlahKelas} kelas · {g.jumlahMapel} mapel</td>
                  <td className="td">{g.materi}</td>
                  <td className="td">{g.tugas}</td>
                  <td className="td">{g.kuis}</td>
                  <td className="td">{g.ujian}</td>
                  <td className={`td font-bold ${g.belumDinilai ? "text-ember" : ""}`}>{g.belumDinilai}</td>
                  <td className="td font-mono text-xs">{g.terakhir ? formatTanggal(g.terakhir) : "-"}</td>
                  <td className="td"><StatusBadge aktif={g.aktif} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
