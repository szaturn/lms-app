"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { api } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { unduhCsv } from "@/lib/csv";
import { Tabs } from "./ui";

const TABS = [
  { value: "tugas", label: "Tugas" },
  { value: "ujian", label: "Ujian" },
  { value: "kuis", label: "Kuis" },
  { value: "materi", label: "Materi" },
];

// definisi kolom per jenis: [judul kolom, fungsi nilai teks]
const KOLOM = {
  tugas: [["Judul", (r) => r.judul], ["Guru", (r) => r.guru], ["Mapel", (r) => r.mapel], ["Kelas", (r) => r.kelas],
    ["Dibuat", (r) => formatTanggal(r.dibuat)], ["Tenggat", (r) => (r.deadline ? formatTanggal(r.deadline) : "-")],
    ["Terkumpul", (r) => r.terkumpul], ["Dinilai", (r) => r.dinilai]],
  ujian: [["Judul", (r) => r.judul], ["Guru", (r) => r.guru], ["Mapel", (r) => r.mapel], ["Kelas", (r) => r.kelas],
    ["Dibuat", (r) => formatTanggal(r.dibuat)], ["Status", (r) => (r.status === "terbit" ? "Terbit" : "Draft")],
    ["Soal", (r) => r.jumlahSoal], ["Dikerjakan", (r) => r.dikerjakan]],
  materi: [["Judul", (r) => r.judul], ["Guru", (r) => r.guru], ["Mapel", (r) => r.mapel], ["Kelas", (r) => r.kelas],
    ["Diunggah", (r) => formatTanggal(r.dibuat)], ["Lampiran", (r) => [r.pdf ? "PDF" : null, r.tautan ? `${r.tautan} tautan` : null].filter(Boolean).join(" + ") || "-"]],
};
KOLOM.kuis = KOLOM.ujian;

export default function PimpinanAktivitas() {
  const [jenis, setJenis] = useState("tugas");
  const [data, setData] = useState(null);
  const [guru, setGuru] = useState("");
  const [mapel, setMapel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setData(null);
    setGuru("");
    setMapel("");
    setError("");
    api(`/api/pimpinan/aktivitas?jenis=${jenis}`).then((d) => setData(d.rows)).catch((e) => setError(e.message));
  }, [jenis]);

  const kolom = KOLOM[jenis];
  const guruOpsi = data ? [...new Map(data.map((r) => [r.guruId, r.guru])).entries()].sort((a, b) => a[1].localeCompare(b[1])) : [];
  const mapelOpsi = data ? [...new Set(data.map((r) => r.mapel))].sort() : [];
  const shown = (data || []).filter((r) => (!guru || r.guruId === guru) && (!mapel || r.mapel === mapel));
  const jumlahGuru = new Set(shown.map((r) => r.guruId)).size;

  function unduh() {
    unduhCsv(`${jenis}_per_guru.csv`, kolom.map(([h]) => h), shown.map((r) => kolom.map(([, f]) => f(r))));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={TABS} value={jenis} onChange={setJenis} />
        <button className="btn btn-dark !px-6 !py-3" onClick={unduh} disabled={!data || shown.length === 0}><Download size={16} /> Unduh CSV</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="input input-white !w-auto min-w-[200px]" value={guru} onChange={(e) => setGuru(e.target.value)}>
          <option value="">Semua guru</option>
          {guruOpsi.map(([id, nama]) => <option key={id} value={id}>{nama}</option>)}
        </select>
        <select className="input input-white !w-auto min-w-[200px]" value={mapel} onChange={(e) => setMapel(e.target.value)}>
          <option value="">Semua mata pelajaran</option>
          {mapelOpsi.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="card overflow-hidden">
        <p className="px-6 py-5 font-mono text-xs text-slate-500">
          {data ? `${shown.length} ${jenis} dari ${jumlahGuru} guru` : "Memuat..."}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-plum">
              <tr>{kolom.map(([h], i) => <th key={h} className={`th ${i === 0 ? "pl-6" : ""}`}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data && shown.length === 0 && <tr><td className="td pl-6 text-slate-500" colSpan={kolom.length}>Belum ada data.</td></tr>}
              {shown.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  {kolom.map(([h, f], i) => (
                    <td key={h} className={`td ${i === 0 ? "pl-6 font-semibold" : ""} ${["Dibuat", "Diunggah", "Tenggat"].includes(h) ? "font-mono text-xs" : ""}`}>
                      {h === "Guru" && r.guruId ? <Link href={`/pimpinan/guru/${r.guruId}`} className="hover:underline">{f(r)}</Link> : f(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="font-mono text-[11px] text-slate-400">Menampilkan maksimal 1.000 data terbaru. Akses hanya-baca.</p>
    </div>
  );
}
