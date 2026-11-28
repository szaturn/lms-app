import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { detailGuru } from "@/lib/pimpinan";
import { formatTanggal } from "@/lib/format";
import { StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

const kelasNama = (arr) => (arr || []).map((k) => k.nama).join(", ");

function Bagian({ judul, jumlah, children }) {
  return (
    <section className="card overflow-hidden">
      <p className="px-6 py-5 text-lg font-bold">{judul} <span className="font-mono text-xs font-normal text-slate-400">· {jumlah}</span></p>
      {children}
    </section>
  );
}

export default async function Page({ params }) {
  await connectDB();
  let d = null;
  try { d = await detailGuru(params.id); } catch { d = null; }
  if (!d) notFound();
  const { guru, penugasan, materi, tugas, asesmen } = d;
  const mapel = [...new Set(penugasan.map((p) => p.mapel))];

  const Tabel = ({ head, children, kosong, n }) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead className="bg-plum"><tr>{head.map((h, i) => <th key={h} className={`th ${i === 0 ? "pl-6" : ""}`}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {n === 0 ? <tr><td className="td pl-6 text-slate-500" colSpan={head.length}>{kosong}</td></tr> : children}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-5">
      <Link href="/pimpinan/guru" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
        <ArrowLeft size={16} /> Kembali ke daftar guru
      </Link>

      <section className="card p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{guru.nama}</h2>
            <p className="mt-1 font-mono text-xs text-slate-400">NIP {guru.username}{guru.jabatan ? ` · ${guru.jabatan}` : ""}{guru.email ? ` · ${guru.email}` : ""}</p>
          </div>
          <StatusBadge aktif={guru.aktif} />
        </div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-slate-400">Mengajar</p>
        {penugasan.length === 0 ? <p className="mt-1 text-sm text-slate-500">Belum ditugaskan ke kelas/mapel.</p> : (
          <div className="mt-2 space-y-2">
            {mapel.map((m) => (
              <p key={m} className="text-sm"><span className="font-semibold">{m}</span> <span className="font-mono text-xs text-slate-400">· {penugasan.filter((p) => p.mapel === m).map((p) => p.kelasNama).join(", ")}</span></p>
            ))}
          </div>
        )}
      </section>

      <Bagian judul="Tugas & Projek" jumlah={tugas.length}>
        <Tabel head={["Judul", "Mapel · Kelas", "Dibuat", "Tenggat", "Terkumpul", "Dinilai"]} n={tugas.length} kosong="Belum membuat tugas.">
          {tugas.map((t) => (
            <tr key={t._id}>
              <td className="td pl-6 font-semibold">{t.judul} <span className="font-mono text-[11px] font-normal text-slate-400">{t.tipe === "projek" ? "(projek)" : ""}</span></td>
              <td className="td text-sm">{t.mapel} <span className="font-mono text-xs text-slate-400">· {kelasNama(t.kelas)}</span></td>
              <td className="td font-mono text-xs">{formatTanggal(t.createdAt)}</td>
              <td className="td font-mono text-xs">{t.deadline ? formatTanggal(t.deadline) : "-"}</td>
              <td className="td">{t.terkumpul}</td><td className="td">{t.dinilai}</td>
            </tr>
          ))}
        </Tabel>
      </Bagian>

      <Bagian judul="Kuis & Ujian" jumlah={asesmen.length}>
        <Tabel head={["Judul", "Jenis", "Mapel · Kelas", "Status", "Soal", "Dikerjakan"]} n={asesmen.length} kosong="Belum membuat kuis atau ujian.">
          {asesmen.map((a) => (
            <tr key={a._id}>
              <td className="td pl-6 font-semibold">{a.judul}</td>
              <td className="td">{a.jenis === "ujian" ? "Ujian" : "Kuis"}</td>
              <td className="td text-sm">{a.mapel} <span className="font-mono text-xs text-slate-400">· {kelasNama(a.kelas)}</span></td>
              <td className="td">{a.status === "terbit" ? "Terbit" : "Draft"}</td>
              <td className="td">{a.jumlahSoal}</td><td className="td">{a.dikerjakan}</td>
            </tr>
          ))}
        </Tabel>
      </Bagian>

      <Bagian judul="Materi" jumlah={materi.length}>
        <Tabel head={["Judul", "Mapel · Kelas", "Lampiran", "Diunggah"]} n={materi.length} kosong="Belum mengunggah materi.">
          {materi.map((m) => (
            <tr key={m._id}>
              <td className="td pl-6 font-semibold">{m.judul}</td>
              <td className="td text-sm">{m.mapel} <span className="font-mono text-xs text-slate-400">· {kelasNama(m.kelas)}</span></td>
              <td className="td font-mono text-xs">{[m.file ? "PDF" : null, (m.links || []).length ? `${m.links.length} tautan` : null].filter(Boolean).join(" + ") || "-"}</td>
              <td className="td font-mono text-xs">{formatTanggal(m.createdAt)}</td>
            </tr>
          ))}
        </Tabel>
      </Bagian>
    </div>
  );
}
