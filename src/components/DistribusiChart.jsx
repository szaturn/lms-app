// Diagram batang sederhana (server component, tanpa library). Satu batang per jurusan.
// data: [{ label, nilai: { [jurusan]: jumlah } }], series: [{ nama, warna }]
export default function DistribusiChart({ data, series }) {
  if (series.length === 0) return <p className="text-sm text-slate-500">Belum ada kelas, sehingga belum ada data distribusi.</p>;

  const maxVal = Math.max(0, ...data.flatMap((d) => series.map((s) => d.nilai[s.nama] || 0)));
  const max = Math.max(20, Math.ceil(maxVal / 20) * 20);
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);

  return (
    <div>
      <div className="flex">
        <div className="flex h-56 flex-col-reverse justify-between pr-3 font-mono text-[11px] text-slate-400">
          {ticks.map((t) => <span key={t}>{Math.round(t)}</span>)}
        </div>
        <div className="relative h-56 flex-1">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end justify-around px-2">
            {data.map((d) => (
              <div key={d.label} className="flex h-full items-end gap-1">
                {series.map((s) => (
                  <div
                    key={s.nama}
                    className="w-3 rounded-t-md sm:w-5"
                    style={{ height: `${((d.nilai[s.nama] || 0) / max) * 100}%`, backgroundColor: s.warna }}
                    title={`${d.label} ${s.nama}: ${d.nilai[s.nama] || 0}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-8 mt-2 flex justify-around font-mono text-xs text-slate-500">
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
        {series.map((s) => (
          <span key={s.nama} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.warna }} /> {s.nama}</span>
        ))}
      </div>
    </div>
  );
}
