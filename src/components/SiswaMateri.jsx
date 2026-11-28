"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { formatTanggal } from "@/lib/format";
import { Pills } from "./ui";
import { LampiranList } from "./LampiranFields";

export default function SiswaMateri() {
  const [data, setData] = useState(null);
  const [mapel, setMapel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/siswa/materi").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-slate-500">Memuat...</p>;
  if (data.tanpaKelas) return <div className="card p-8 text-center text-sm text-slate-500">Anda belum terdaftar di kelas mana pun.</div>;

  const opsi = [...new Set(data.materi.map((m) => m.mapel))];
  const items = [{ value: "", label: "Semua" }, ...opsi.map((m) => ({ value: m, label: m }))];
  const shown = data.materi.filter((m) => !mapel || m.mapel === mapel);

  return (
    <div className="space-y-5">
      {opsi.length > 0 && <Pills items={items} value={mapel} onChange={setMapel} />}
      {shown.length === 0 && <div className="card p-8 text-center text-sm text-slate-500">Belum ada materi.</div>}
      <div className="grid gap-5 lg:grid-cols-2">
        {shown.map((m) => (
          <div key={m._id} className="card p-6">
            <p className="font-mono text-xs text-slate-400">{m.mapel} · {m.guru?.nama || "-"}</p>
            <h3 className="mt-1 text-lg font-bold">{m.judul}</h3>
            {m.deskripsi && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{m.deskripsi}</p>}
            <div className="mt-4"><LampiranList file={m.file} fileNama={m.fileNama} links={m.links} /></div>
            <p className="mt-4 font-mono text-[11px] text-slate-400">Diunggah {formatTanggal(m.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
