"use client";
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { api } from "@/lib/client";
import { unduhCsv, slug } from "@/lib/csv";
import { Tabs, ErrorBox } from "./ui";

const fmt = (n) => (n == null ? "-" : n);
const warna = (n) => (n == null ? "" : n >= 75 ? "text-[#2f8f4e]" : n >= 60 ? "text-[#c5701b]" : "text-red-600");

export default function PimpinanNilai() {
  const [opsi, setOpsi] = useState(null);
  const [mapel, setMapel] = useState("");
  const [guruId, setGuruId] = useState("");
  const [kelas, setKelas] = useState("");
  const [bobot, setBobot] = useState({ bt: 30, bk: 20, bu: 50 });
  const [tab, setTab] = useState("siswa");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [massal, setMassal] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/pimpinan/nilai/opsi").then((d) => setOpsi(d.opsi)).catch((e) => setError(e.message));
  }, []);

  const mapelOpsi = useMemo(() => [...new Set((opsi || []).map((o) => o.mapel))].sort(), [opsi]);
  const guruOpsi = (opsi || []).filter((o) => o.mapel === mapel);
  const kelasOpsi = guruOpsi.find((o) => o.guruId === guruId)?.kelas || [];
  const guruNama = guruOpsi.find((o) => o.guruId === guruId)?.guru || "";

  useEffect(() => { if (!mapel && mapelOpsi.length) setMapel(mapelOpsi[0]); }, [mapelOpsi, mapel]);
  useEffect(() => {
    if (!mapel) return;
    if (!guruOpsi.some((o) => o.guruId === guruId)) setGuruId(guruOpsi[0]?.guruId || "");
  }, [mapel, opsi]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mapel || !guruId) { setData(null); return; }
    const t = setTimeout(() => {
      setLoading(true);
      const p = new URLSearchParams({ guru: guruId, mapel, bt: bobot.bt, bk: bobot.bk, bu: bobot.bu });
      if (kelas) p.set("kelas", kelas);
      api("/api/pimpinan/nilai?" + p)
        .then((d) => { setData(d); setError(""); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [mapel, guruId, kelas, bobot]);

  function unduh() {
    if (!data) return;
    const nama = `${slug(mapel)}_${slug(guruNama)}`;
    if (tab === "siswa")
      unduhCsv(`nilai_${nama}_siswa.csv`, ["No", "Mapel", "Guru", "Nama", "NISN", "Kelas", "Jurusan", "Rata Tugas", "Rata Kuis", "Ujian", "Nilai Akhir"],
        data.rows.map((r, i) => [i + 1, mapel, guruNama, r.nama, r.nisn, r.kelas, r.jurusan, r.tugas, r.kuis, r.ujian, r.akhir]));
    else if (tab === "kelas")
      unduhCsv(`nilai_${nama}_per_kelas.csv`, ["Mapel", "Guru", "Kelas", "Jurusan", "Jumlah Siswa", "Rata-rata", "Tertinggi", "Terendah"],
        data.perKelas.map((k) => [mapel, guruNama, k.kelas, k.jurusan, k.jumlah, k.rata, k.tertinggi, k.terendah]));
    else
      unduhCsv(`nilai_${nama}_per_jurusan.csv`, ["Mapel", "Guru", "Jurusan", "Jumlah Kelas", "Jumlah Siswa", "Rata-rata", "Tertinggi", "Terendah"],
        data.perJurusan.map((j) => [mapel, guruNama, j.jurusan, j.jumlahKelas, j.jumlah, j.rata, j.tertinggi, j.terendah]));
  }

  async function unduhMassal(mode) {
    setMassal(mode);
    setError("");
    try {
      const d = await api(`/api/pimpinan/nilai/ringkasan?bt=${bobot.bt}&bk=${bobot.bk}&bu=${bobot.bu}`);
      if (mode === "ringkasan")
        unduhCsv("nilai_semua_mapel_guru_ringkasan.csv", ["Guru", "Mapel", "Kelas", "Jurusan", "Jumlah Siswa", "Rata-rata", "Tertinggi", "Terendah"],
          d.ringkasan.map((r) => [r.guru, r.mapel, r.kelas, r.jurusan, r.jumlah, r.rata, r.tertinggi, r.terendah]));
      else
        unduhCsv("nilai_semua_mapel_guru_per_siswa.csv", ["Guru", "Mapel", "Nama", "NISN", "Kelas", "Jurusan", "Rata Tugas", "Rata Kuis", "Ujian", "Nilai Akhir"],
          d.siswa.map((r) => [r.guru, r.mapel, r.nama, r.nisn, r.kelas, r.jurusan, r.tugas, r.kuis, r.ujian, r.akhir]));
    } catch (e) {
      setError(e.message);
    }
    setMassal("");
  }

  if (!opsi) return <p className="text-sm text-slate-500">{error || "Memuat..."}</p>;
  if (opsi.length === 0)
    return <div className="card p-8 text-center text-sm text-slate-500">Belum ada guru yang ditugaskan ke kelas atau mata pelajaran.</div>;

  const setB = (k) => (e) => setBobot({ ...bobot, [k]: e.target.value });
  const totalB = Number(bobot.bt) + Number(bobot.bk) + Number(bobot.bu);

  return (
    <div className="space-y-5">
      <section className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Mata Pelajaran</label>
            <select className="input" value={mapel} onChange={(e) => { setMapel(e.target.value); setKelas(""); }}>
              {mapelOpsi.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Guru</label>
            <select className="input" value={guruId} onChange={(e) => { setGuruId(e.target.value); setKelas(""); }}>
              {guruOpsi.map((o) => <option key={o.guruId} value={o.guruId}>{o.guru}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Kelas</label>
            <select className="input" value={kelas} onChange={(e) => setKelas(e.target.value)}>
              <option value="">Semua kelas</option>
              {kelasOpsi.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Bobot (%) · total {totalB}</label>
            <div className="grid grid-cols-3 gap-2">
              {[["bt", "T"], ["bk", "K"], ["bu", "U"]].map(([k, l]) => (
                <div key={k} className="flex items-center gap-1.5">
                  <span className="font-mono text-xs text-slate-500" title={{ bt: "Tugas", bk: "Kuis", bu: "Ujian" }[k]}>{l}</span>
                  <input className="input !px-2 !py-2" type="number" min={0} value={bobot[k]} onChange={setB(k)} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="font-mono text-[11px] text-slate-400">
          T = tugas, K = kuis, U = ujian. Tugas/asesmen yang lewat tenggat tanpa nilai dihitung 0; komponen yang belum ada dikeluarkan dan bobotnya dinormalkan.
        </p>
      </section>

      <ErrorBox>{error}</ErrorBox>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={[{ value: "siswa", label: "Per Siswa" }, { value: "kelas", label: "Per Kelas" }, { value: "jurusan", label: "Per Jurusan" }]}
          value={tab}
          onChange={setTab}
        />
        <button className="btn btn-dark !px-6 !py-3" onClick={unduh} disabled={!data}><Download size={16} /> Unduh CSV (tampilan ini)</button>
      </div>

      <div className="card overflow-hidden">
        <p className="px-6 py-5 font-mono text-xs text-slate-500">
          {loading ? "Menghitung..." : data ? `${mapel} · ${guruNama} · rata-rata ${fmt(data.rata)}` : ""}
        </p>
        <div className="overflow-x-auto">
          {tab === "siswa" && (
            <table className="w-full min-w-[760px]">
              <thead className="bg-plum"><tr>
                <th className="th w-14 pl-6">No</th><th className="th">Nama</th><th className="th">NISN</th><th className="th">Kelas</th>
                <th className="th">Tugas</th><th className="th">Kuis</th><th className="th">Ujian</th><th className="th">Nilai Akhir</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data && data.rows.length === 0 && <tr><td className="td pl-6 text-slate-500" colSpan={8}>Belum ada siswa.</td></tr>}
                {(data?.rows || []).map((r, i) => (
                  <tr key={r.siswaId}>
                    <td className="td pl-6 font-mono text-xs text-slate-400">{i + 1}</td><td className="td font-semibold">{r.nama}</td>
                    <td className="td font-mono text-[13px]">{r.nisn}</td><td className="td">{r.kelas}</td>
                    <td className="td">{fmt(r.tugas)}</td><td className="td">{fmt(r.kuis)}</td><td className="td">{fmt(r.ujian)}</td>
                    <td className={`td font-bold ${warna(r.akhir)}`}>{fmt(r.akhir)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "kelas" && (
            <table className="w-full min-w-[640px]">
              <thead className="bg-plum"><tr>
                <th className="th pl-6">Kelas</th><th className="th">Jurusan</th><th className="th">Siswa</th><th className="th">Rata-rata</th><th className="th">Tertinggi</th><th className="th">Terendah</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.perKelas || []).map((k) => (
                  <tr key={k.kelasId}>
                    <td className="td pl-6 font-semibold">{k.kelas}</td><td className="td">{k.jurusan}</td><td className="td">{k.jumlah}</td>
                    <td className={`td font-bold ${warna(k.rata)}`}>{fmt(k.rata)}</td><td className="td">{fmt(k.tertinggi)}</td><td className="td">{fmt(k.terendah)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "jurusan" && (
            <table className="w-full min-w-[640px]">
              <thead className="bg-plum"><tr>
                <th className="th pl-6">Jurusan</th><th className="th">Kelas</th><th className="th">Siswa</th><th className="th">Rata-rata</th><th className="th">Tertinggi</th><th className="th">Terendah</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.perJurusan || []).map((j) => (
                  <tr key={j.jurusan}>
                    <td className="td pl-6 font-semibold">{j.jurusan}</td><td className="td">{j.jumlahKelas}</td><td className="td">{j.jumlah}</td>
                    <td className={`td font-bold ${warna(j.rata)}`}>{fmt(j.rata)}</td><td className="td">{fmt(j.tertinggi)}</td><td className="td">{fmt(j.terendah)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <section className="card space-y-3 p-6">
        <h3 className="text-lg font-bold">Unduhan Massal</h3>
        <p className="text-sm text-slate-500">Semua mata pelajaran dan semua guru sekaligus, memakai bobot di atas.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-sand" disabled={!!massal} onClick={() => unduhMassal("ringkasan")}><Download size={16} /> {massal === "ringkasan" ? "Menghitung..." : "Ringkasan per kelas"}</button>
          <button className="btn btn-sand" disabled={!!massal} onClick={() => unduhMassal("siswa")}><Download size={16} /> {massal === "siswa" ? "Menghitung..." : "Detail per siswa"}</button>
        </div>
      </section>
    </div>
  );
}
